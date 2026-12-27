// ---------- SNOW LAND: snowy hills you can walk over, and a castle you can go inside. Z takes you there and back ----------
function snowH(x, z) {   // ground height; 0 outside the snow land and flat around the castle
  const dx = x, dz = z + 900, r = Math.hypot(dx, dz); if (r > 175 || r < 55) return 0;
  const edge = Math.min(1, (r - 55) / 30, (175 - r) / 30), road = dz > 0 ? Math.min(1, Math.max(0, (Math.abs(dx) - 6) / 14)) : 1;
  let h = 0; for (const [hx, hz, hr, hh] of [[-105, -20, 45, 17], [100, 35, 40, 13], [30, -115, 55, 24], [-60, 95, 35, 9], [-75, -100, 40, 14], [115, -60, 38, 16], [70, 105, 32, 8]]) h += hh * Math.exp(-((dx - hx) ** 2 + (dz - hz) ** 2) / (hr * hr * 0.4));
  return h * edge * road;
}
const SNOW = { x: 0, z: -900, torches: [], flakes: null, back: null };
(function buildSnow() {
  const lam = (c, extra) => new THREE.MeshLambertMaterial({ color: c, ...extra }), stone = lam(0x8d929c), dark = lam(0x5f6470), roof = lam(0x2f4a7a), wood = lam(0x6b4423), red = lam(0x9b1c2c), gold = lam(0xd9a92e), white = lam(0xf6f9ff);
  const g = new THREE.Group(); g.position.set(SNOW.x, 0, SNOW.z); scene.add(g);
  // the land
  const geo = new THREE.PlaneGeometry(350, 350, 110, 110).rotateX(-Math.PI / 2), p = geo.attributes.position, col = [], c = new THREE.Color();
  for (let i = 0; i < p.count; i++) { const h = snowH(p.getX(i), p.getZ(i) + SNOW.z); p.setY(i, h + 0.08); c.setHex(0xeef4ff).lerp(new THREE.Color(0xb9cdee), Math.min(1, h / 24) * 0.7 + Math.random() * 0.12); col.push(c.r, c.g, c.b); }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals(); g.add(new THREE.Mesh(geo, lam(0xffffff, { vertexColors: true })));
  let n = 0;
  const box = (mat, x, y, z, w, h, d, solid = true) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y + h / 2, z); g.add(m); if (solid) solids.set('snow' + n++, new THREE.Box3(new V3(SNOW.x + x - w / 2, y, SNOW.z + z - d / 2), new V3(SNOW.x + x + w / 2, y + h, SNOW.z + z + d / 2))); return m; };
  const teeth = (x0, z0, x1, z1, y) => { const k = Math.floor(Math.hypot(x1 - x0, z1 - z0) / 3); for (let i = 0; i <= k; i++) box(stone, x0 + (x1 - x0) * i / k, y, z0 + (z1 - z0) * i / k, 1.4, 1.2, 1.4, false); };
  // outer wall with a wide gate facing the city
  box(stone, 0, 0, -35, 72, 10, 3); box(stone, -35, 0, 0, 3, 10, 70); box(stone, 35, 0, 0, 3, 10, 70);
  box(stone, -21, 0, 35, 30, 10, 3); box(stone, 21, 0, 35, 30, 10, 3); box(stone, 0, 7, 35, 12, 3, 3); box(wood, -6.6, 0, 38, 0.6, 7, 5); box(wood, 6.6, 0, 38, 0.6, 7, 5);
  for (const [a, b, c2, d] of [[-35, -35, 35, -35], [-35, 35, 35, 35], [-35, -35, -35, 35], [35, -35, 35, 35]]) teeth(a, b, c2, d, 10);
  // round towers with pointed snowy roofs
  for (const [x, z, h] of [[-35, -35, 18], [35, -35, 18], [-35, 35, 16], [35, 35, 16], [-9, 37, 14], [9, 37, 14]]) {
    const t = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 4, h, 12), stone); t.position.set(x, h / 2, z); g.add(t);
    solids.set('snow' + n++, new THREE.Box3(new V3(SNOW.x + x - 3, 0, SNOW.z + z - 3), new V3(SNOW.x + x + 3, h, SNOW.z + z + 3)));
    const cone = new THREE.Mesh(new THREE.ConeGeometry(4.6, 7, 12), roof); cone.position.set(x, h + 3.5, z); g.add(cone);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(1.7, 2.6, 12), white); cap.position.set(x, h + 5.9, z); g.add(cap);
  }
  // the great hall (keep): open doorway, high ceiling
  box(dark, 0, 0, -28, 34, 12, 1.5); box(dark, -17, 0, -13, 1.5, 12, 30); box(dark, 17, 0, -13, 1.5, 12, 30);
  box(dark, -10.5, 0, 2, 13, 12, 1.5); box(dark, 10.5, 0, 2, 13, 12, 1.5); box(dark, 0, 6, 2, 8, 6, 1.5); box(roof, 0, 12, -13, 37, 1, 33, false); box(white, 0, 13, -13, 30, 0.5, 26, false); teeth(-17, 2, 17, 2, 13);
  for (const x of [-9, 9]) for (const z of [-4, -13, -22]) box(stone, x, 0, z, 1.6, 12, 1.6);
  // inside: red carpet, throne, two long tables with benches, banners and torches
  box(red, 0, 0.09, -11, 4, 0.04, 30, false); box(stone, 0, 0, -25, 9, 0.35, 4, false);
  box(gold, 0, 0.35, -25.5, 2, 1, 1.6); box(gold, 0, 1.35, -26.2, 2, 2.8, 0.3, false); box(red, 0, 1.36, -25.4, 1.6, 0.15, 1.2, false);
  for (const x of [-12.5, 12.5]) { box(wood, x, 0, -13, 2.4, 1, 14); for (const s of [-2, 2]) box(wood, x + s, 0, -13, 0.6, 0.55, 14); }
  for (const x of [-5, 5]) box(red, x, 6, -27.1, 2.4, 5, 0.15, false);
  for (const [x, z] of [[-15.9, -6], [-15.9, -20], [15.9, -6], [15.9, -20], [-6, -26.9], [6, -26.9], [-7.5, 36.8], [7.5, 36.8]]) {
    box(wood, x, 3, z, 0.25, 0.9, 0.25, false); const f = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.8, 7), new THREE.MeshBasicMaterial({ color: 0xffa531 })); f.position.set(x, 4.3, z); g.add(f); SNOW.torches.push({ x: SNOW.x + x, y: 4.3, z: SNOW.z + z });
  }
  // snowy pine trees on the slopes
  const trunk = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.35, 0.45, 2, 6), wood, 160), leaf = new THREE.InstancedMesh(new THREE.ConeGeometry(2.2, 5, 8), lam(0x2e5b47), 160), top = new THREE.InstancedMesh(new THREE.ConeGeometry(1.1, 2.2, 8), white, 160), m4 = new THREE.Matrix4();
  for (let i = 0; i < 160;) { const a = Math.random() * 6.283, r = 58 + Math.random() * 110, x = Math.cos(a) * r, z = Math.sin(a) * r; if (z > 0 && Math.abs(x) < 14) continue; const y = snowH(x, z + SNOW.z); trunk.setMatrixAt(i, m4.makeTranslation(x, y + 1, z)); leaf.setMatrixAt(i, m4.makeTranslation(x, y + 4, z)); top.setMatrixAt(i, m4.makeTranslation(x, y + 5.7, z)); i++; }
  g.add(trunk, leaf, top);
  // falling snow that stays around you
  const f = new Float32Array(1500 * 3); for (let i = 0; i < f.length; i += 3) { f[i] = Math.random() * 60 - 30; f[i + 1] = Math.random() * 25; f[i + 2] = Math.random() * 60 - 30; }
  const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.BufferAttribute(f, 3)); SNOW.flakes = new THREE.Points(fg, new THREE.PointsMaterial({ color: 0xffffff, size: 0.16 })); SNOW.flakes.frustumCulled = false; SNOW.flakes.visible = false; scene.add(SNOW.flakes);
})();
function snowTick(dt) {
  const F = SNOW.flakes, near = Math.hypot(P.pos.x - SNOW.x, P.pos.z - SNOW.z) < 190; F.visible = near; if (!near) return;
  F.position.set(P.pos.x, P.pos.y - 2, P.pos.z); const a = F.geometry.attributes.position;
  for (let i = 0; i < a.count; i++) { let y = a.getY(i) - (2 + (i % 5) * 0.4) * dt; if (y < 0) y += 25; a.setY(i, y); } a.needsUpdate = true;
}
addEventListener('keydown', ev => {
  if (ev.code !== 'KeyZ' || MW.paused || /INPUT|TEXTAREA/.test(ev.target && ev.target.tagName)) return;
  if (inCar) { msg('Get out of the car first', 2000); return; }
  if (Math.hypot(P.pos.x - SNOW.x, P.pos.z - SNOW.z) < 190) { const b = SNOW.back || { x: 25, z: 25 }; P.pos.set(b.x, 1, b.z); msg('Back to town', 2000); }
  else { SNOW.back = { x: P.pos.x, z: P.pos.z }; P.pos.set(SNOW.x, 1, SNOW.z + 75); msg('❄️ Snow land. Walk through the gate into the castle. Z takes you back', 4500); }
});
MW.snow = SNOW; MW.snowH = snowH;
