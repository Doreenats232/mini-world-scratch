// ---------- arena-style car damage: dents, bullet holes, cracking then shattering glass, broken lamps, slow flats, engine fire, boot cargo ----------
function ownGeo(m) { if (!m.userData.orig) { m.userData.orig = m.geometry; m.userData.origShared = m.userData.sharedGeo; m.geometry = m.geometry.clone(); m.userData.sharedGeo = false; } return m.geometry; }
// push the metal in around a world point, along a world direction
function carDent(c, point, dir, depth, radius) {
  c.mesh.updateMatrixWorld(true);
  const v = new V3(), meshes = []; c.body.traverse(m => { if (m.isMesh && m.geometry.attributes.position && m.userData.role !== 'glass' && !m.userData.mark && m.material !== CARBEAM && m.material !== CARSHADOW) meshes.push(m); });
  for (const m of meshes) {
    if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere();
    const bs = m.geometry.boundingSphere.clone().applyMatrix4(m.matrixWorld); if (bs.center.distanceTo(point) > bs.radius + radius) continue;
    const P0 = m.geometry.attributes.position, inv = m.matrixWorld.clone().invert(), lp = point.clone().applyMatrix4(inv), s = m.getWorldScale(new V3()).x || 1, r = radius / s, ld = dir.clone().transformDirection(inv).multiplyScalar(depth / s);
    let geo = null;
    for (let i = 0; i < P0.count; i++) { v.fromBufferAttribute(P0, i); const d = v.distanceTo(lp); if (d >= r) continue; if (!geo) geo = ownGeo(m); v.addScaledVector(ld, 1 - d / r); geo.attributes.position.setXYZ(i, v.x, v.y, v.z);
      const col = geo.attributes.color; if (col && col.getX(i) > 0.75 && col.getY(i) > 0.65 && d < r * 0.8) col.setXYZ(i, 0.03, 0.03, 0.03), col.needsUpdate = true; }   // smashed lamp
    if (geo) { geo.attributes.position.needsUpdate = true; geo.computeBoundingSphere(); }
  }
}
const _holeGeo = new THREE.CircleGeometry(0.045, 10), _holeMat = new THREE.MeshBasicMaterial({ color: 0x050505, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4 });
const _crackMat = new THREE.LineBasicMaterial({ color: 0xffffff });
function carMark(c, obj, point, dir) {
  c.body.updateMatrixWorld(true); obj.position.copy(point).addScaledVector(dir, -0.015); obj.lookAt(point.clone().sub(dir)); obj.userData.mark = true; obj.userData.sharedGeo = true;
  scene.add(obj); c.body.attach(obj); (c.marks = c.marks || []).push(obj); if (c.marks.length > 30) c.marks.shift().removeFromParent();
}
// one bullet: a hole or a crack exactly where it landed
function carShot(c, hit, dir) {
  if (!c || c.bike || !hit) return;
  const m = hit.object, point = hit.point;
  if (m && m.userData.role === 'glass') {
    const pts = []; for (let i = 0; i < 9; i++) { const a = i * 0.7 + Math.random() * 0.3, r = 0.12 + Math.random() * 0.2; pts.push(new V3(0, 0, 0), new V3(Math.cos(a) * r, Math.sin(a) * r, 0)); }
    carMark(c, new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), _crackMat), point, dir);
    (c.glassHits = c.glassHits || []).push(point.clone().sub(c.pos));
    if (c.glassHits.filter(q => q.distanceTo(point.clone().sub(c.pos)) < 0.9).length >= 3) shatterGlass(c, point);
    return;
  }
  carMark(c, new THREE.Mesh(_holeGeo, _holeMat), point, dir); carDent(c, point, dir, 0.05, 0.22);
}
function shatterGlass(c, point) {
  c.mesh.updateMatrixWorld(true);
  for (const m of c.glass) {
    if (!m.geometry.index) continue;
    const inv = m.matrixWorld.clone().invert(), lp = point.clone().applyMatrix4(inv), r = 0.75 / (m.getWorldScale(new V3()).x || 1), P0 = m.geometry.attributes.position, tri = new THREE.Triangle(), q = new V3();
    let geo = null; const I = m.geometry.index.array;
    for (let i = 0; i < I.length; i += 3) { tri.a.fromBufferAttribute(P0, I[i]); tri.b.fromBufferAttribute(P0, I[i + 1]); tri.c.fromBufferAttribute(P0, I[i + 2]); if (tri.closestPointToPoint(lp, q).distanceTo(lp) > r) continue; if (!geo) geo = ownGeo(m); geo.index.array[i + 1] = geo.index.array[i + 2] = I[i]; }
    if (geo) geo.index.needsUpdate = true;
  }
  for (const o of (c.marks || []).slice()) if (o.isLineSegments && o.getWorldPosition(new V3()).distanceTo(point) < 0.9) { o.removeFromParent(); c.marks.splice(c.marks.indexOf(o), 1); }
  for (let i = 0; i < 4; i++) spark(point, 0xbfe6ff); sfxAt(c.pos, 'hit');
}
function carRepairLook(c) {
  c.mesh.traverse(m => { if (m.userData.orig) { m.geometry.dispose(); m.geometry = m.userData.orig; m.userData.sharedGeo = m.userData.origShared; delete m.userData.orig; } });
  for (const o of c.marks || []) o.removeFromParent(); c.marks = []; c.glassHits = []; c.hurtLook = false; c.burn = 0;
}
// slow air loss, sag, and a steady pull toward the shot side
function carTyres(c, dt) {
  let pull = 0, lean = 0;
  for (const w of c.wheels) {
    if (!w.flat) { w.air = 0; continue; }
    const right = w.pivot.position.x < 0 ? 1 : -1, y0 = w.y0 !== undefined ? w.y0 : (w.y0 = w.pivot.position.y);
    w.air = Math.min(1, (w.air || 0) + dt / 1.1); w.pivot.scale.set(1, 1 - 0.28 * w.air, 1 - 0.1 * w.air); w.pivot.position.y = y0 * (1 - 0.28 * w.air);
    pull -= right * (w.front ? 5 : 3) * w.air; lean += right * 0.035 * w.air;
  }
  if (c.flats || c.sagging) { c.pull = pull; if (!c.dead) c.body.rotation.z += (lean - c.body.rotation.z) * Math.min(1, dt * 4); c.sagging = c.flats > 0; }
}
// luggage you can see in the boot, the cargo bed or the back of a van
const _lugEl = document.createElement('div');
_lugEl.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);bottom:150px;z-index:30;display:none;gap:8px';
_lugEl.innerHTML = ['📦 Load boot', '↩ Take out'].map(t => '<button style="padding:10px 14px;border-radius:10px;border:0;background:#2d6cdf;color:#fff;font:600 14px sans-serif">' + t + '</button>').join(' ');
document.body.appendChild(_lugEl);
let lugCar = null;
function carLoad(c) {
  const list = c.lug = c.lug || []; if (list.length >= 6) return msg('The boot is full', 1200);
  const n = list.length, L = (CAR_TYPES[c.type] || CAR_TYPES.sedan).L, open = /truck|garbage/.test(c.type);
  const b = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.28, 0.36), new THREE.MeshLambertMaterial({ color: [0x8a5a34, 0x2f6fd0, 0xc0392b][n % 3] }));
  b.position.set((n % 3 - 1) * 0.48, (open ? 1.2 : 0.85) + Math.floor(n / 3) * 0.29, -L * 0.36); b.userData.mark = true; c.body.add(b); list.push(b); c.lugT = 6; sfxAt(c.pos, 'hit');
}
function carUnload(c) { const b = c.lug && c.lug.pop(); if (b) { b.removeFromParent(); c.lugT = 6; } else msg('The boot is empty', 1200); }
_lugEl.children[0].onclick = () => lugCar && carLoad(lugCar); _lugEl.children[1].onclick = () => lugCar && carUnload(lugCar);
function carHitsTick(c, dt) {
  carTyres(c, dt);
  if (c.hurtLook && c.hp >= 99 && !c.dead) carRepairLook(c);
  if (c.lugT > 0) { c.lugT -= dt; if (c.trunk) c.trunk.rotation.x = 0.9; }
  if (c.burn > 0) { c.burn -= dt; c.speed *= Math.max(0, 1 - dt * 1.5); if (c.burn <= 0) burnOut(c); }
}
function lugPanel() {
  lugCar = null;
  if (!inCar && !shopOpen) lugCar = cars.find(c => !c.bike && !c.dead && Math.hypot(c.pos.x - Math.sin(c.h) * 2.6 - P.pos.x, c.pos.z - Math.cos(c.h) * 2.6 - P.pos.z) < 2.2) || null;
  _lugEl.style.display = lugCar ? 'flex' : 'none';
}
