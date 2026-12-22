// ---------- taxis: book from your phone, the driver goes fast by road, passengers walk up, sit in the back and ride ----------
const TAXI = { jobs: [], pick: new Set(['me']) };
const roadSnap = p => Math.abs(p.x - roadLn(p.x)) < Math.abs(p.z - roadLn(p.z)) ? { x: roadLn(p.x), z: p.z, v: 1 } : { x: p.x, z: roadLn(p.z), v: 0 };
function roadPath(from, to) {
  const A = roadSnap(from), B = roadSnap(to), H = roadLn(B.z), V = roadLn(B.x), path = [A];
  path.push(A.v ? { x: A.x, z: H } : { x: V, z: A.z }, { x: V, z: H }, { x: V, z: B.z }, B); return path;
}
const taxiOf = who => TAXI.jobs.find(j => j.queue.includes(who) || j.aboard.includes(who));
const riderPos = who => who === 'me' ? P.pos : brPos(who);
const taxiPlace = to => { const b = myHomeB() || nearestBld(P.pos), d = doorPt(b); return to === 'home' ? { x: d.x, z: d.z, name: 'your place' } : { x: P.pos.x, z: P.pos.z, name: 'where you are' }; };
function taxiBook(riders, dest) {
  riders = riders.filter(w => !taxiOf(w)).slice(0, 3); if (!riders.length) return null;
  const fare = 20 * riders.length; if (money < fare) { msg('🚕 The ride costs $' + fare, 2000); return null; } money -= fare; hud();
  const first = riderPos(riders[0]), stop = roadSnap(first), sx = stop.v ? stop.x : stop.x - 60, sz = stop.v ? stop.z - 60 : stop.z;
  const car = mkCar(sx, sz, stop.v ? 0 : Math.PI / 2, 0xf5c518, false, 'taxi', true); car.ai = null; car.cm = { taxi: 1 }; car.keepOcc = true;
  const j = { car, queue: [...riders], aboard: [], dest, stage: 'pickup', path: [stop], t: 0, away: 0 };
  for (const w of riders) if (w !== 'me') { const pos = brPos(w); if (w.c && w.c.indoor) unmatRes(w); else if (w.car) { if (w.car !== inCar) removeCar(w.car); w.car = null; } w.vis = { st: 'taxi', pos, h: 0, nav: {} }; }
  TAXI.jobs.push(j); taxiSeats(j); msg('🚕 Taxi booked to ' + dest.name + ' · $' + fare, 2500); return j;
}
function taxiSeats(j) {
  let i = 0; const list = [{ seat: 0, name: 'Moses', seed: 'taxi-driver' }];
  for (const w of j.aboard) list.push({ seat: [2, 3, 1][i++], name: w === 'me' ? 'You' : w.name, seed: w === 'me' ? 'the-player' : w.id + w.name });
  setOccupants(j.car, list);
}
function taxiDrive(j, dt) { // fast on the straights, slower into corners; true when at the end of the path
  const c = j.car, p = j.path[0]; if (!p) { c.speed = 0; return true; }
  const dx = p.x - c.pos.x, dz = p.z - c.pos.z, d = Math.hypot(dx, dz), sp = d < 12 ? Math.max(6, d * 2.4) : 28, s = Math.min(d, sp * dt);
  if (d < 0.3) { j.path.shift(); return !j.path.length; }
  c.pos.x += dx / d * s; c.pos.z += dz / d * s; const h = Math.atan2(dx, dz), dh = Math.atan2(Math.sin(h - c.h), Math.cos(h - c.h)); c.h += dh * Math.min(1, dt * 9);
  c.speed = sp; c.mesh.position.copy(c.pos); c.mesh.rotation.y = c.h; animCar(c, dt, dh, 0); return false;
}
function taxiDrop(j, w) {
  const c = j.car, side = carLocal(c, -2.2, 0, -0.5 - j.aboard.indexOf(w) * 0.9);
  if (w === 'me') { P.pos.set(side.x, 0, side.z); P.vel.set(0, 0, 0); msg('🚕 You have arrived', 2000); return; }
  w.vis = { st: 'cmd', pos: new V3(side.x, 0, side.z), h: 0, nav: {}, task: { kind: 'go', x: j.dest.x + j.aboard.indexOf(w) * 1.2, z: j.dest.z, place: j.dest.name } };
}
function taxiEnd(j) { TAXI.jobs.splice(TAXI.jobs.indexOf(j), 1); if (j.car !== inCar) removeCar(j.car); }
function taxiTick(dt) {
  for (const j of [...TAXI.jobs]) {
    const c = j.car;
    if (c === inCar || c.dead) { for (const w of [...j.queue, ...j.aboard]) if (w !== 'me') w.vis = null; TAXI.jobs.splice(TAXI.jobs.indexOf(j), 1); continue; }
    if (j.stage === 'pickup') {
      const there = taxiDrive(j, dt), door = carLocal(c, -1.8, 0, -0.9);
      for (const w of [...j.queue]) if (w !== 'me') { // waiting, or walking up to the back door
        const v = w.vis; if (!v || v.st !== 'taxi') { j.queue.splice(j.queue.indexOf(w), 1); continue; }
        const at = there && j.queue[0] === w && navStep(v.nav, v.pos, door, 3.2, dt, 1.2);
        visPlace(w, { x: v.pos.x, z: v.pos.z, h: v.nav.h || 0, m: 'walk' }, dt, !there || j.queue[0] !== w);
        if (there && j.queue[0] === w) j.t += dt;
        if (at || j.t > 25) { unmatRes(w); j.queue.shift(); j.aboard.push(w); j.t = 0; taxiSeats(j); phoneNotify(w, "I'm in the taxi, in the back seat."); }
      }
      if (there && j.queue[0] === 'me' && Math.hypot(P.pos.x - c.pos.x, P.pos.z - c.pos.z) < 9 && !inCar) { j.queue.shift(); j.aboard.push('me'); j.t = 0; taxiSeats(j); }
      if (!j.queue.length) { if (!j.aboard.length) { taxiEnd(j); continue; } j.stage = 'ride'; j.path = roadPath(c.pos, j.dest); }
      else if (there) { const next = riderPos(j.queue[0]), s = roadSnap(next); if (Math.hypot(s.x - c.pos.x, s.z - c.pos.z) > 14) j.path = roadPath(c.pos, next); }
    } else if (j.stage === 'ride') {
      if (taxiDrive(j, dt)) { for (const w of j.aboard) taxiDrop(j, w); for (const w of j.aboard) if (w !== 'me') phoneNotify(w, "I've arrived at " + j.dest.name + '.'); j.aboard = []; taxiSeats(j); j.stage = 'leave'; j.path = [roadSnap({ x: c.pos.x + Math.sin(c.h) * 40, z: c.pos.z + Math.cos(c.h) * 40 })]; }
    } else { j.away += dt; if (taxiDrive(j, dt) || j.away > 5) taxiEnd(j); }
    for (const w of j.aboard) { if (w === 'me') { P.pos.set(c.pos.x, 0, c.pos.z); P.vel.set(0, 0, 0); cam.position.set(c.pos.x - Math.sin(c.h) * 8, 4.2, c.pos.z - Math.cos(c.h) * 8); cam.lookAt(c.pos.x, 1.2, c.pos.z); } else if (w.vis) w.vis.pos.set(c.pos.x, 0, c.pos.z); }
  }
}
// the phone app: choose who rides, then where to
function taxiApp(body, mk) {
  body.appendChild(mk('div', 'pp-sub', '<div style="padding:6px;max-width:none">Who is riding? (up to 3, $20 each)</div>'));
  const row = (who, name) => { const d = mk('div', 'pp-row', '<div><div class="pp-name">' + (TAXI.pick.has(who) ? '✅ ' : '⬜ ') + ppEsc(name) + '</div></div>'); d.onclick = () => { if (!TAXI.pick.delete(who)) TAXI.pick.add(who); renderPhone(); }; body.appendChild(d); };
  row('me', 'Me'); for (const c of contacts) row(c.r, c.r.name);
  for (const [to, label] of [['home', '🏠 Taxi to my place'], ['here', '📍 Taxi to where I am']]) { const b = mk('button', 'pp-green', label); b.onclick = () => { if (taxiBook([...TAXI.pick], taxiPlace(to))) { TAXI.pick = new Set(['me']); closePhone(); } }; body.appendChild(b); }
}
// someone you met in the street stays that same person, so they can answer and come with you
function linkPerson(c, r) { if (!c.g || r.c === c || r.vis) return; unmatRes(r); r.c = c; c.res = r; c.job = 'commuter'; c.faceT = 0; r.vis = { st: 'hang', pos: c.pos.clone(), h: c.yaw, t: 120 }; }
