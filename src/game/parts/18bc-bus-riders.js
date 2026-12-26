// ---------- townspeople really use the bus and matatu: walk to the door, climb in, sit, ride, get off ----------
const BUS_RE = /^(bus|matatu)$/;
function busDoor(v) { const x = (CAR_TYPES[v.type] || CAR_TYPES.sedan).W / 2 + 0.6, z = 0.4, s = Math.sin(v.h), k = Math.cos(v.h); return { x: v.pos.x + x * k + z * s, z: v.pos.z - x * s + z * k }; }
function busSeat(v, c) {          // a seated copy of this person, in their own colours
  const L = (CAR_TYPES[v.type] || CAR_TYPES.sedan).L, seats = v.seats || (v.seats = []), n = [...Array(v.type === 'bus' ? 12 : 8).keys()].find(i => !seats[i]);
  if (n === undefined) return false;
  if (v.seatY === undefined) { v.mesh.updateMatrixWorld(true); v.seatY = (new THREE.Box3().setFromObject(v.body).max.y - v.pos.y) * 0.45; }
  const g = new THREE.Group(), col = o => { let m = null; o && o.traverse(q => { if (!m && q.isMesh && !Array.isArray(q.material)) m = q.material; }); return m || HMt(0x2456a8); };
  const box = (w, h, d, m, y, z) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(0, y, z); b.userData.mark = true; g.add(b); };
  box(0.38, 0.5, 0.24, col(c.aL), 0.25, 0); box(0.26, 0.28, 0.26, HMt(0x8d5a3b), 0.66, 0); box(0.36, 0.14, 0.42, col(c.lL), 0, 0.18);
  g.position.set(n % 2 ? 0.45 : -0.45, v.seatY, L * 0.14 - Math.floor(n / 2) * (L * 0.1)); v.body.add(g); seats[n] = g; return n;
}
function busLeave(c) {            // step down at the door and carry on with their day
  const b = c.bus, v = b.v; c.bus = null; c.hidden = false; c.g.visible = true;
  if (b.seat !== undefined && v.seats && v.seats[b.seat]) { v.seats[b.seat].removeFromParent(); v.seats[b.seat] = null; }
  if (cars.includes(v)) { const d = busDoor(v); c.pos.x = d.x; c.pos.z = d.z; }
  c.busCool = 60;
}
function busRider(c, dt) {
  const b = c.bus, v = b.v;
  if (!cars.includes(v) || v.dead || c.fleeT > 0 || c.downT > 0) return busLeave(c);
  if (b.seat === undefined) {                                     // walking to the door
    const d = busDoor(v), dx = d.x - c.pos.x, dz = d.z - c.pos.z, l = Math.hypot(dx, dz); b.t += dt;
    if (l < 0.5 && v.speed < 0.6) { const n = busSeat(v, c); if (n === false) return busLeave(c); b.seat = n; b.ride = 25 + Math.random() * 30; c.hidden = true; c.g.visible = false; return; }
    if (b.t > 14 || l > 40) return busLeave(c);
    const step = Math.min(l, 2.2 * dt); if (l > 0.01) { c.pos.x += dx / l * step; c.pos.z += dz / l * step; c.yaw = c.vyaw = Math.atan2(dx, dz); animWalk(c, 2.2, dt); v.stopT = Math.max(v.stopT || 0, 1); }
    c.g.position.set(c.pos.x, 0, c.pos.z); c.g.rotation.y = c.vyaw; c.g.rotation.x = 0; return;
  }
  c.pos.x = v.pos.x; c.pos.z = v.pos.z; b.ride -= dt;
  if (b.ride <= 0) { v.stopT = Math.max(v.stopT || 0, 2); if (v.speed < 0.6 || !v.ai) busLeave(c); }
}
function busTick(dt) {
  for (const c of citizens) if (c.busCool > 0) c.busCool -= dt;
  for (const v of cars) {
    if (!BUS_RE.test(v.type) || v.dead) continue;
    if (v.stopT > 0) v.stopT -= dt;
    v.nextStop = (v.nextStop === undefined ? 2 : v.nextStop) - dt;
    if (v.nextStop > 0 || !v.ai || v === inCar) continue; v.nextStop = 2;
    const near = citizens.filter(c => !c.bus && !c.hidden && !c.dead && !c.taken && !c.indoor && !c.res && !c.fam && !c.bike && !(c.busCool > 0) && !(c.fleeT > 0) && dist2(c.pos, v.pos) < 18).slice(0, 3);
    if (near.length) { for (const c of near) c.bus = { v, t: 0 }; v.stopT = 3; v.nextStop = 25; }
  }
}
const _busTraffic = updateTraffic;
updateTraffic = function (dt) { _busTraffic(dt); busTick(dt); };
