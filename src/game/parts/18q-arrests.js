// ---------- ARRESTS (chunk 6): Nightjar hunts thugs at night, ties them up, leaves them for the police ----------
const ARR = { job: null, held: [], officers: null, total: 0 };
function arrSpot(from) {   // outside the nearest police station, on the side that is clear of walls
  let st = null, d = 1e9; for (const b of institutions) if (b.purpose === 'police') { const q = Math.hypot(b.x - from.x, b.z - from.z); if (q < d) { d = q; st = b; } }
  if (!st) return { x: 0, z: 0 };
  const x = st.x + Math.sin(st.ry) * (st.w / 2 + 3), z = st.z + Math.cos(st.ry) * (st.d / 2 + 3); return { x, z };
}
function arrBind(e, kind) {
  const g = new THREE.Group(), M = c => new THREE.MeshBasicMaterial({ color: c, wireframe: kind === 'cage' });
  if (kind === 'cage') { const m = new THREE.Mesh(new THREE.SphereGeometry(1.3, 12, 8), M(0xffd34d)); m.position.y = 1; g.add(m); }
  else for (const y of [0.45, 0.65, 1.25, 1.45]) { const m = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.035, 6, 18), M(0xe0a526)); m.rotation.x = Math.PI / 2; m.position.y = y; g.add(m); }
  e.mesh.add(g); e.bind = g; e.tied = true; e.swing = 0; e.H.aL.rotation.x = e.H.aR.rotation.x = e.H.lL.rotation.x = e.H.lR.rotation.x = 0;
}
function arrLay(e) { e.mesh.position.copy(e.pos); e.mesh.rotation.x = -1.45; e.mesh.position.y = e.pos.y + 0.35; }
function arrRemove(e) {
  scene.remove(e.mesh); e.mesh.children.forEach(m => { const i = enemyMeshes.indexOf(m); if (i >= 0) enemyMeshes.splice(i, 1); });
  for (const list of [enemies, THUGS.list]) { const i = list.indexOf(e); if (i >= 0) list.splice(i, 1); }
}
function njHunt(dt, J, mode) {   // returns true while Nightjar is busy with a thug
  const n = NJ.e, p = n.pos; let j = ARR.job;
  if (j && (j.e.dead || !enemies.includes(j.e) || mode === 'called' || NJ.wounded)) { if (j.e.tied && !j.done) ARR.held.push(j.e); ARR.job = j = null; }
  if (!j) {
    if (mode !== 'patrol' || (NJ.r && NJ.r.s !== 'run')) return false;
    let best = null, d = 70; for (const e of THUGS.list) { const q = dist2(e.pos, p); if (!e.dead && !e.tied && !(e.skip > NJ.t) && q < d) { d = q; best = e; } }
    if (!best) return false; NJ.r = null; NJ.act = null; j = ARR.job = { e: best, s: 'chase', t: 0, hits: 0, stuck: 0 };
    if (dist2(p, P.pos) < 45) msg('🦉 Nightjar spotted a gang member', 2000);
  }
  const e = j.e, dx = e.pos.x - p.x, dz = e.pos.z - p.z, d = Math.hypot(dx, dz) || 1; j.t += dt;
  const run = () => { NJ.ph += dt * 11; const s = Math.sin(NJ.ph), c = Math.cos(NJ.ph); return { spine: [0.3, 0, 0], hpL: [s, 0, 0], hpR: [-s, 0, 0], knL: [0.1 + Math.max(0, -c) * 1.6, 0, 0], knR: [0.1 + Math.max(0, c) * 1.6, 0, 0], shL: [-s, 0, 0.14], shR: [s, 0, -0.14], elL: [-1.4, 0, 0], elR: [-1.4, 0, 0] }; };
  if (j.s === 'chase') {
    NJ.yaw = Math.atan2(dx, dz); const ox = p.x, oz = p.z; phys(n, dx / d * 7, dz / d * 7, dt);
    if (Math.hypot(p.x - ox, p.z - oz) < 7 * dt * 0.3) { j.stuck += dt; if (n.ground) n.vel.y = 11; }
    njPose(J, run(), 0, dt); if (d < 1.9) { j.s = 'fight'; j.t = 0; } else if (j.stuck > 3 || d > 90) { e.skip = NJ.t + 25; ARR.job = null; }
    return true;
  }
  if (j.s === 'fight') {
    NJ.yaw = Math.atan2(dx, dz); e.angry = 0; e.cd = Math.max(e.cd, 0.3); phys(n, d > 1.5 ? dx / d * 3 : 0, d > 1.5 ? dz / d * 3 : 0, dt);
    const beat = j.t / 0.55, k = Math.floor(beat) % 3, w = Math.sin((beat % 1) * Math.PI);
    const T = { spine: [0.15, k === 0 ? -0.5 * w : k === 1 ? 0.5 * w : 0, 0], shL: [-0.75 - (k === 0 ? 1.2 * w : 0), 0, -0.1], shR: [-0.75 - (k === 1 ? 1.2 * w : 0), 0, 0.1], elL: [-1.9 + (k === 0 ? 1.9 * w : 0), 0, 0], elR: [-1.9 + (k === 1 ? 1.9 * w : 0), 0, 0], hpR: [k === 2 ? -1.6 * w : 0.05, 0, 0], hpL: [-0.2, 0, 0], knL: [0.3, 0, 0], knR: [k === 2 ? 0 : 0.2, 0, 0] };
    njPose(J, T, 0, dt, 1.68);
    e.mesh.rotation.x = -0.5 * (beat % 1 > 0.5 ? w : 0);
    if (Math.floor(beat + 0.5) > j.hits) { j.hits++; sfxAt(e.pos, 'hit'); move(e, 'x', dx / d * 0.25); move(e, 'z', dz / d * 0.25); if (j.hits % 2 === 0) njHurt(e.thug === 'gunner' ? 12 : 5); }
    if (ARR.job !== j) return true;
    if (j.hits >= 6) { arrBind(e, Math.random() < 0.5 ? 'cage' : 'bolas'); j.s = 'carry'; j.spot = arrSpot(p); }
    return true;
  }
  // carry: swing to the police station, rising over any roof in the way
  const sx = j.spot.x - p.x, sz = j.spot.z - p.z, sd = Math.hypot(sx, sz) || 1, step = Math.min(sd, 11 * dt);
  NJ.yaw = Math.atan2(sx, sz); p.x += sx / sd * step; p.z += sz / sd * step;
  const roof = njRoofAt(p.x + sx / sd * 3, p.z + sz / sd * 3), want = roof ? roof + 1 : 0; p.y += Math.max(-14 * dt, Math.min(20 * dt, want - p.y)); n.vel.set(0, 0, 0);
  const T = run(); T.shL = [-1.3, 0, -0.3]; T.shR = [-1.3, 0, 0.3]; T.elL = T.elR = [-0.6, 0, 0]; njPose(J, T, 0, dt);
  e.pos.set(p.x + Math.sin(NJ.yaw) * 0.9, p.y + 0.5, p.z + Math.cos(NJ.yaw) * 0.9); arrLay(e); e.mesh.rotation.y = NJ.yaw + 1.57;
  if (sd < 1.5 && p.y < 0.6) { const i = ARR.held.length; e.pos.set(j.spot.x + (i % 4) * 1.1 - 1.6, 0, j.spot.z + Math.floor(i / 4)); arrLay(e); ARR.held.push(e); j.done = true; ARR.job = null; NJ.tx = p.x; NJ.tz = p.z; }
  return true;
}
function arrestsTick(dt) {   // morning: two officers walk out and collect everyone he left
  for (const e of ARR.held) if (!e.dead) arrLay(e);
  const morning = dayT > 0.25 && dayT < 0.5; if (!ARR.held.length) return;
  if (!ARR.officers && morning) {
    const a = ARR.held[0].pos; ARR.officers = { t: 0, list: [-1, 1].map(s => { const H = mkHuman({ role: 'guard', skin: 0x8d5a3b, shirt: 0x1f3a75, pants: 0x14213d, hair: 0x15100c }); H.g.position.set(a.x + s * 6, 0, a.z + 6); scene.add(H.g); return H; }) };
  }
  const O = ARR.officers; if (!O) return; O.t += dt; const a = ARR.held[0].pos;
  O.list.forEach((H, i) => { const q = H.g.position, dx = a.x + i - q.x, dz = a.z + 1 - q.z, d = Math.hypot(dx, dz); if (d > 0.3) { const s = Math.min(d, 2.5 * dt); q.x += dx / d * s; q.z += dz / d * s; H.g.rotation.y = Math.atan2(dx, dz); } const w = d > 0.3 ? Math.sin(O.t * 9) * 0.7 : 0; H.lL.rotation.x = w; H.lR.rotation.x = -w; H.aL.rotation.x = -w; H.aR.rotation.x = w; });
  if (O.t > 6) { const c = ARR.held.length; ARR.total += c; ARR.held.forEach(arrRemove); ARR.held = []; O.list.forEach(H => scene.remove(H.g)); ARR.officers = null; msg('🚓 Police collected ' + c + ' gang member' + (c > 1 ? 's' : '') + ' Nightjar left for them', 3500); }
}
MW.arrests = ARR;
