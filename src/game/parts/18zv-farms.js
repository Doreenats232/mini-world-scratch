// ---------- FARMS: the tractor works the field and only comes to town to haul produce and tools to a market ----------
const FARMS = [];
// the city grid is full, so farmland lies just outside its west and east edges, level with the nearest markets
function farmBlocks() {
  const mk = buildings.filter(b => b.purpose === 'market'), spots = [];
  for (const x of [-675, 625]) for (let z = -500; z <= 500; z += 50) spots.push({ x, z, d: Math.min(999999, ...mk.map(m => Math.hypot(m.x - x, m.z - z))) });
  spots.sort((a, b) => a.d - b.d);
  const out = []; for (const p of spots) if (out.length < 2 && !out.some(q => Math.hypot(q.x - p.x, q.z - p.z) < 200)) out.push(p);
  return out;
}
function mkFarm(p) {
  const g = new THREE.Group(); g.position.set(p.x, 0, p.z); scene.add(g);
  const lam = c => new THREE.MeshLambertMaterial({ color: c }), add = (geo, c, x, y, z) => { const m = new THREE.Mesh(geo, lam(c)); m.position.set(x, y, z); g.add(m); return m; };
  add(new THREE.BoxGeometry(40, 0.06, 40), 0x6b4a2b, 0, 0.04, 0);
  const crop = new THREE.InstancedMesh(new THREE.ConeGeometry(0.35, 0.8, 6), lam(0x3f9d3a), 14 * 24), m4 = new THREE.Matrix4(); let n = 0;
  for (let i = 0; i < 14; i++) for (let j = 0; j < 24; j++) crop.setMatrixAt(n++, m4.makeTranslation(-17 + i * 2.4, 0.45, -16 + j * 1.2)); g.add(crop);
  for (let i = -20; i <= 20; i += 4) for (const s of [-20, 20]) { add(new THREE.BoxGeometry(0.2, 1, 0.2), 0x8a5a34, i, 0.5, s); if (s < 0 || Math.abs(i) > 4) add(new THREE.BoxGeometry(0.2, 1, 0.2), 0x8a5a34, s, 0.5, i); }
  for (const x of [-18, -12]) for (const z of [13, 18]) add(new THREE.BoxGeometry(0.3, 3, 0.3), 0x8a5a34, x, 1.5, z);
  add(new THREE.BoxGeometry(7.5, 0.25, 6.5), 0xa33a2a, -15, 3.1, 15.5);       // open tool shed
  const car = mkCar(p.x + 12, p.z + 12, Math.PI, 0x1f7a2e, false, 'tractor');
  const d = DAG.tractor, s = 5 * DAG_BIG / (d.max[2] - d.min[2]), t = DAG.trailer;
  const trailer = new THREE.Group(), inner = dagPart('trailer', 'body', s, null); inner.position.set(-t.org[0] * s, 0, -t.org[2] * s); trailer.add(inner); scene.add(trailer);
  const goods = new THREE.Group(); goods.position.y = 1.15 * s; trailer.add(goods);
  const item = (geo, c, x, y, z) => { const m = new THREE.Mesh(geo, lam(c)); m.position.set(x * s, y * s, z * s); goods.add(m); return m; };
  for (const [x, z, c] of [[-0.5, -0.6, 0xe8b33a], [0.5, -0.6, 0xc0392b], [-0.5, 0.2, 0x4f9d3a]]) { item(new THREE.BoxGeometry(0.7 * s, 0.35 * s, 0.6 * s), 0x8a5a34, x, 0.18, z); item(new THREE.IcosahedronGeometry(0.3 * s), c, x, 0.42, z); }
  item(new THREE.CylinderGeometry(0.22 * s, 0.3 * s, 0.6 * s, 8), 0xcdb98a, 0.5, 0.3, 0.2);                            // sack
  item(new THREE.BoxGeometry(0.07 * s, 0.07 * s, 1.6 * s), 0x8a5a34, 0, 0.12, 0.75); item(new THREE.BoxGeometry(0.4 * s, 0.1 * s, 0.14 * s), 0x666b70, 0, 0.12, 1.55); // hoe
  goods.visible = false;
  FARMS.push({ x: p.x, z: p.z, car, trailer, goods, s, st: 'work', t: 20 + Math.random() * 30, path: [], i: 0, row: 0 });
}
function farmPath(f) {
  const mk = buildings.filter(b => b.purpose === 'market').sort((a, b) => Math.hypot(a.x - f.x, a.z - f.z) - Math.hypot(b.x - f.x, b.z - f.z))[0];
  if (!mk) return null;
  const road = v => Math.round((v - 25) / 50) * 50 + 25, gx = f.x + (mk.x >= f.x ? 25 : -25), rz = road(mk.z);
  return [[f.x, f.z], [gx, f.z], [gx, rz], [mk.x, rz]];
}
function farmDrive(f, dt, tx, tz, top) {
  const c = f.car, dx = tx - c.pos.x, dz = tz - c.pos.z, dist = Math.hypot(dx, dz);
  if (dist < 1.2) return true;
  const fx = dx / dist, fz = dz / dist;
  const ahead = p => { const ax = p.x - c.pos.x, az = p.z - c.pos.z, al = ax * fx + az * fz; return al > 0.5 && al < 6 && Math.abs(ax * fz - az * fx) < 2; };
  const block = ahead(P.pos) || cars.some(o => o !== c && ahead(o.pos)) || citizens.some(q => !q.hidden && !q.dead && ahead(q.pos));
  c.speed += ((block ? 0 : top) - c.speed) * Math.min(1, dt * 3);
  const want = Math.atan2(dx, dz), dh = Math.atan2(Math.sin(want - c.h), Math.cos(want - c.h));
  c.h += dh * Math.min(1, dt * 3);
  const step = Math.min(dist, c.speed * dt); c.pos.x += fx * step; c.pos.z += fz * step;
  c.mesh.position.copy(c.pos); c.mesh.rotation.y = c.h; animCar(c, dt, dh, 0);
  return false;
}
function farmTick(dt) {
  for (const f of FARMS) {
    const c = f.car, driven = c === inCar;
    if (driven) f.taken = true;
    else if (f.taken) { if (dist2(c.pos, P.pos) > 120) { f.taken = false; f.st = 'work'; f.t = 20; f.goods.visible = false; c.pos.set(f.x + 12, 0, f.z + 12); c.mesh.position.copy(c.pos); } }
    else if (f.st === 'work') {                                               // plough up and down the field
      const col = f.row % 6, down = col % 2 === 0;
      if (farmDrive(f, dt, f.x - 12 + col * 5, f.z + (down ? -13 : 9), 3)) f.row++;
      f.t -= dt; if (f.t <= 0 && dayLight > 0.5) { f.st = 'load'; f.t = 6; }
    } else if (f.st === 'load') { if (farmDrive(f, dt, f.x, f.z, 3)) { f.t -= dt; if (f.t <= 0) { f.goods.visible = true; f.path = farmPath(f); f.st = f.path ? 'haul' : 'work'; f.t = 40; f.i = 1; } } }
    else if (f.st === 'haul') { if (farmDrive(f, dt, f.path[f.i][0], f.path[f.i][1], 6)) { if (++f.i >= f.path.length) { f.st = 'unload'; f.t = 8; } } }
    else if (f.st === 'unload') { c.speed = 0; f.t -= dt; if (f.t <= 0) { f.goods.visible = false; f.st = 'return'; f.i = f.path.length - 2; } }
    else if (farmDrive(f, dt, f.path[f.i][0], f.path[f.i][1], 6)) { if (--f.i < 0) { f.st = 'work'; f.t = 60; } }
    // trailer follows the drawbar without swinging into the wheels
    const hx = c.pos.x - Math.sin(c.h) * 1.95 * f.s, hz = c.pos.z - Math.cos(c.h) * 1.95 * f.s, L = 2.45 * f.s;
    let diff = Math.atan2(hx - f.trailer.position.x, hz - f.trailer.position.z) - c.h; diff = Math.atan2(Math.sin(diff), Math.cos(diff));
    const a = c.h + Math.max(-0.6, Math.min(0.6, diff)); f.trailer.position.set(hx - Math.sin(a) * L, 0, hz - Math.cos(a) * L); f.trailer.rotation.y = a;
  }
}
farmBlocks().forEach(mkFarm);
const _trafficBase = updateTraffic;
updateTraffic = function (dt) { _trafficBase(dt); farmTick(dt); };
function farmScan() { const o = {}; for (const r of [27, 22, 16, 10]) { let n = 0, ex = []; for (let x = -600; x <= 550; x += 50) for (let z = -600; z <= 550; z += 50) if (!buildings.some(b => Math.abs(b.x - x) < r && Math.abs(b.z - z) < r)) { n++; if (ex.length < 6) ex.push([x, z]); } o[r] = [n, ex]; } return JSON.stringify([o, buildings.length]); }
