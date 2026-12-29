// ---------- the badly hurt are collected by ambulance; those who die are fetched by their family and buried (adults only) ----------
const CASES = [];
const HOSP = (() => {                              // open grass east of the city, beyond the farms
  const z = 25, x = 692, g = new THREE.Group(), lam = c => new THREE.MeshLambertMaterial({ color: c });
  const box = (w, h, d, c, px, py, pz) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), lam(c)); m.position.set(px, py, pz); g.add(m); };
  box(22, 9, 14, 0xf2f4f6, x + 6, 4.5, z + 16); box(3.6, 1, 0.3, 0xd0121c, x + 6, 6.6, z + 8.9); box(1, 3.6, 0.3, 0xd0121c, x + 6, 6.6, z + 8.9); box(4, 3.2, 0.2, 0x335a75, x + 6, 1.6, z + 8.95);
  box(30, 0.05, 26, 0x4f7a3a, x + 6, 0.03, z - 22);                                  // cemetery
  for (let i = -14; i <= 14; i += 2) for (const s of [-13, 13]) box(0.18, 0.9, 0.18, 0x55585e, x + 6 + i, 0.45, z - 22 + s);
  scene.add(g); return { x, z, g, graves: 0 };
})();
function grave(name) {
  const i = HOSP.graves++ % 24, x = HOSP.x - 4 + (i % 6) * 4, z = HOSP.z - 30 + Math.floor(i / 6) * 5, lam = c => new THREE.MeshLambertMaterial({ color: c });
  const g = new THREE.Group(), add = (w, h, d, c, y, pz) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), lam(c)); m.position.set(0, y, pz); g.add(m); };
  add(1.2, 0.2, 2.2, 0x6b4a2b, 0.12, 0); add(0.14, 1.1, 0.14, 0xe8e4d8, 0.6, -1.2); add(0.6, 0.14, 0.14, 0xe8e4d8, 0.85, -1.2); g.position.set(x, 0, z); g.userData.name = name; HOSP.g.add(g);
}
function medPerson(x, z, shirt, pants) {
  const H = mkHuman({ skin: 0x8d5a3b, shirt, pants, hair: 0x15100c }); H.g.position.set(x, 0, z); scene.add(H.g); return H;
}
function medWalk(H, tx, tz, dt, sp) {
  const dx = tx - H.g.position.x, dz = tz - H.g.position.z, d = Math.hypot(dx, dz);
  if (d < 0.2) { H.lL.rotation.x = H.lR.rotation.x = 0; return true; }
  const s = Math.min(d, (sp || 2.8) * dt); H.g.position.x += dx / d * s; H.g.position.z += dz / d * s; H.g.rotation.y = Math.atan2(dx, dz);
  H.ph = (H.ph || 0) + dt * 8; H.lL.rotation.x = Math.sin(H.ph) * 0.6; H.lR.rotation.x = -H.lL.rotation.x; return false;
}
function medDrive(car, tx, tz, dt) {
  const dx = tx - car.pos.x, dz = tz - car.pos.z, d = Math.hypot(dx, dz);
  if (d < 1) { car.speed = 0; return true; }
  car.speed = Math.min(14, 3 + d * 0.7); car.h = Math.atan2(dx, dz); const s = Math.min(d, car.speed * dt);
  car.pos.x += dx / d * s; car.pos.z += dz / d * s; car.mesh.position.copy(car.pos); car.mesh.rotation.y = car.h; animCar(car, dt, 0, 0); return false;
}
function lieAt(c, x, y, z, yaw) {                   // lay the person flat, centred on this spot
  c.pos.x = x; c.pos.z = z; c.g.rotation.order = 'YXZ'; c.g.rotation.set(-Math.PI / 2, yaw, 0); c.g.position.set(x + Math.sin(yaw), y, z + Math.cos(yaw)); animStand(c);
}
function medCase(c, dead) {
  if (c.med || isKid(c)) return;
  const wound = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.2, 0.05), new THREE.MeshLambertMaterial({ color: 0x7a1212 })); wound.position.set(0.08, 1.3, 0.19); c.g.add(wound);
  c.med = { c, dead, st: 'call', t: 3, wound, yaw: c.g.rotation.y, x: c.pos.x, z: c.pos.z }; c.sit = false; CASES.push(c.med);
  crime(dead ? 3 : 2, dead ? 'killed someone' : 'wounded someone', 'assault', dead ? 4 : 3);
  msg(dead ? 'Someone has died. An ambulance was called.' : 'Someone is badly hurt. An ambulance was called.', 3000);
}
function medClear(k) {
  if (k.amb) removeCar(k.amb); for (const H of k.crew || []) scene.remove(H.g); k.amb = null; k.crew = null;
}
function medEnd(k) {
  medClear(k); CASES.splice(CASES.indexOf(k), 1); const c = k.c; c.med = null; c.g.remove(k.wound); c.g.rotation.order = 'XYZ'; c.g.rotation.set(0, 0, 0);
}
function medTick(dt) {
  for (const k of CASES.slice()) {
    const c = k.c; if (!citizens.includes(c)) { medClear(k); CASES.splice(CASES.indexOf(k), 1); continue; }
    k.t -= dt;
    // the road point nearest the patient, and which way that road runs
    const lx = Math.round((k.x - 25) / 50) * 50 + 25, lz = Math.round((k.z - 25) / 50) * 50 + 25, onX = Math.abs(lx - k.x) < Math.abs(lz - k.z), road = onX ? [lx, k.z] : [k.x, lz], far = onX ? [lx, k.z - 60] : [k.x - 60, lz];
    if (k.st === 'call') {
      lieAt(c, k.x, 0.2, k.z, k.yaw);
      if (k.t <= 0 && CASES.filter(o => o.amb).length < 2) { k.amb = mkCar(far[0], far[1], 0, 0xffffff, false, 'ambulance'); k.st = 'drive'; k.t = 20; }
    } else if (k.st === 'drive') {
      lieAt(c, k.x, 0.2, k.z, k.yaw);
      if (medDrive(k.amb, road[0], road[1], dt) || k.t <= 0) { k.crew = [medPerson(road[0] + 1.5, road[1], 0xf4f4f4, 0x1246b8), medPerson(road[0] - 1.5, road[1], 0xf4f4f4, 0x1246b8)]; k.st = 'fetch'; k.t = 25; }
    } else if (k.st === 'fetch') {
      lieAt(c, k.x, 0.2, k.z, k.yaw);
      const a = medWalk(k.crew[0], k.x + 1.2, k.z, dt), b = medWalk(k.crew[1], k.x - 1.2, k.z, dt);
      if ((a && b) || k.t <= 0) { k.st = 'load'; k.t = 25; }
    } else if (k.st === 'load') {
      const a = medWalk(k.crew[0], road[0] + 0.8, road[1], dt, 2), b = medWalk(k.crew[1], road[0] - 0.8, road[1], dt, 2), p = k.crew[0].g.position, q = k.crew[1].g.position;
      lieAt(c, (p.x + q.x) / 2, 0.95, (p.z + q.z) / 2, Math.atan2(p.x - q.x, p.z - q.z));
      if ((a && b) || k.t <= 0) { c.hidden = true; c.g.visible = false; for (const H of k.crew) scene.remove(H.g); k.crew = null; k.st = 'away'; k.t = 6; }
    } else if (k.st === 'away') {
      medDrive(k.amb, far[0], far[1], dt);
      if (k.t <= 0) { k.amb.pos.set(HOSP.x - 45, 0, HOSP.z); k.st = 'arrive'; k.t = 15; }
    } else if (k.st === 'arrive') {
      if (medDrive(k.amb, HOSP.x + 2, HOSP.z + 4, dt) || k.t <= 0) { if (!k.dead && c.hp < 15 && Math.random() < 0.25) k.dead = true; k.st = k.dead ? 'family' : 'treat'; k.t = k.dead ? 30 : 25; medClear(k); }
    } else if (k.st === 'treat') {
      if (k.t <= 0) { c.hp = 100; c.hidden = false; c.g.visible = true; c.pos.x = HOSP.x + 2; c.pos.z = HOSP.z; medEnd(k); citizenSay(c, 'The doctors saved me.'); }
    } else if (k.st === 'family') {                  // relatives collect the body and carry it across to the cemetery
      if (!k.crew) { k.crew = [medPerson(HOSP.x - 22, HOSP.z, 0x222222, 0x111111), medPerson(HOSP.x - 20, HOSP.z + 2, 0x222222, 0x111111), medPerson(HOSP.x - 24, HOSP.z - 2, 0x3a1f4a, 0x111111)]; msg('A family has come to collect their relative.', 3000); }
      const at = k.crew.map((H, i) => medWalk(H, HOSP.x + 6 + (i - 1) * 1.6, HOSP.z + 6, dt, 2.2));
      if (at.every(Boolean) || k.t <= 0) { c.g.visible = true; k.st = 'bury'; k.t = 30; }
    } else {
      const at = k.crew.map((H, i) => medWalk(H, HOSP.x + 6 + (i - 1) * 1.3, HOSP.z - 18 - (i === 2 ? 2 : 0), dt, 1.6)), p = k.crew[0].g.position, q = k.crew[1].g.position;
      lieAt(c, (p.x + q.x) / 2, 0.95, (p.z + q.z) / 2, Math.atan2(p.x - q.x, p.z - q.z));
      if (at.every(Boolean) || k.t <= 0) { grave(c.name || 'A neighbour'); medEnd(k); removeCitizen(c); }
    }
  }
}
const _medTraffic = updateTraffic;
updateTraffic = function (dt) { _medTraffic(dt); medTick(dt); };
