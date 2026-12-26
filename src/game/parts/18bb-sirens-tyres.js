// ---------- traffic drivers react to shot tyres; police, ambulance and fire truck lights and sirens ----------
function limpStep(c, dt) {                      // the driver loses it: swerves to the flat side, slows and stops
  const a = c.ai; if (a.limp === undefined) { a.limp = 0; c.speed = Math.max(c.speed || 0, 6); c.hurtLook = true; }
  a.limp += dt; c.h += (c.pull || 0) * 0.16 * dt * Math.min(1, c.speed / 5); c.speed = Math.max(0, c.speed - 2.2 * dt);
  const nx = c.pos.x + Math.sin(c.h) * c.speed * dt, nz = c.pos.z + Math.cos(c.h) * c.speed * dt, fx = nx + Math.sin(c.h) * 2.4, fz = nz + Math.cos(c.h) * 2.4;
  const wall = buildings.some(b => Math.abs(fx - b.x) < b.w / 2 && Math.abs(fz - b.z) < b.d / 2), hit = cars.find(o => o !== c && Math.hypot(o.pos.x - fx, o.pos.z - fz) < 2);
  if (wall || hit) { if (c.speed > 2) { damageCar(c, c.speed * 4); if (hit) damageCar(hit, c.speed * 3); } c.speed = 0; }
  else { c.pos.x = nx; c.pos.z = nz; }
  c.mesh.position.copy(c.pos); c.mesh.rotation.y = c.h; animCar(c, dt, 0, 0);
  if (c.speed <= 0.1) { c.speed = 0; c.ai = null; }
}
const SIREN_CARS = /^(police|ambulance|firetruck)$/;
const _sirenEl = document.createElement('button');
_sirenEl.textContent = '🚨 Siren';
_sirenEl.style.cssText = 'position:fixed;right:12px;bottom:210px;z-index:30;display:none;padding:10px 14px;border-radius:10px;border:0;background:#c0392b;color:#fff;font:600 14px sans-serif';
_sirenEl.onclick = () => { if (inCar) inCar.siren = !inCar.siren; };
document.body.appendChild(_sirenEl);
const _barGeo = new THREE.BoxGeometry(0.45, 0.16, 0.3), _barMats = [0xff1020, 0x1040ff].map(h => new THREE.MeshBasicMaterial({ color: h }));
function sirenTick(dt) {
  _sirenEl.style.display = inCar && SIREN_CARS.test(inCar.type) && !inCar.dead ? 'block' : 'none';
  const beat = Math.floor(performance.now() / 180) % 2;
  for (const c of cars) {
    if (!SIREN_CARS.test(c.type)) continue;
    const moved = c.lx !== undefined && Math.hypot(c.pos.x - c.lx, c.pos.z - c.lz) > dt * 1.5; c.lx = c.pos.x; c.lz = c.pos.z;
    if (c.call === undefined) c.call = Math.random() < 0.3;                     // some ambulances and fire engines are on a call
    let on = false;
    if (!c.dead) on = c === inCar ? !!c.siren : moved && (c.type === 'police' ? wanted > 0 || !c.ai : c.call || !c.ai);
    if (on && !c.bar) { c.mesh.updateMatrixWorld(true); const top = new THREE.Box3().setFromObject(c.body).max.y - c.pos.y; c.bar = _barMats.map((m, i) => { const b = new THREE.Mesh(_barGeo, m); b.position.set(i ? -0.3 : 0.3, top + 0.02, 0.2); b.userData.mark = true; b.userData.sharedGeo = true; c.body.add(b); return b; }); }
    if (c.bar) c.bar.forEach((b, i) => { b.visible = on && beat === i; });
    if (on) { c.wail = (c.wail || 0) - dt; if (c.wail <= 0) { c.wail = 0.75; sfxAt(c.pos, 'siren'); } }
  }
}
const _sirenTraffic = updateTraffic;
updateTraffic = function (dt) { _sirenTraffic(dt); sirenTick(dt); };
