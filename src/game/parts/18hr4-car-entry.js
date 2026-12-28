// ---------- the approved car-entry moves: open the door, one leg over the sill, duck, sit, bring the other leg in, shut it ----------
const dagEntry = c => !!(pmod && !c.bike && DAGCARS[c.type] && c.doors && c.doors.some(o => o.sx < 0) && pmod.root.getObjectByName('mixamorigLeftUpLeg'));
function dagSteps(c) {          // written as distance out from the car's middle, along the driver's side
  const d = carDims(c), T = CAR_TYPES[c.type], k = T.W / 2.3, W = T.W / 2, door = c.doors.find(o => o.sx < 0);
  const sx = -d.seatX + 0.02, sz = d.seatZ + 0.24 * k, h = door.pivot.position.z - 0.42 * k, sit = d.eyeY - 0.93, stand = pmod.hipH || 1;
  const f = (x, z, y = 0.09) => [x, y, z], inY = Math.max(0.09, sit - 0.34), over = sit - 0.03;
  let p = { x: W + 0.34, y: stand, z: h - 0.4 * k, yaw: Math.PI / 2, lean: 0, door: 0, sit: 0, grab: 0, wheel: 0, fa: f(W + 0.32, h - 0.3 * k), fb: f(W + 0.36, h - 0.55 * k) };
  return [[0, {}], [0.6, { grab: 1, lean: 0.2 }],
    [0.9, { door: 1.05, x: W + 0.59, z: h - 0.55 * k, lean: 0.05, fa: f(W + 0.56, h - 0.4 * k), fb: f(W + 0.64, h - 0.7 * k) }],
    [0.8, { x: W + 0.18, z: h - 0.05, yaw: 0, grab: 0, fa: f(W + 0.04, h + 0.08), fb: f(W + 0.34, h - 0.12) }],
    [0.6, { fa: f(W - 0.02, h, over), lean: 0.2, sit: 0.3 }], [0.6, { fa: f(sx + 0.45, (h + sz) / 2 + 0.25, over - 0.05), x: W - 0.08, z: (h + sz) / 2, y: (stand + sit) / 2 + 0.1, lean: 0.45, sit: 0.6 }],
    [0.7, { fa: f(sx - 0.16, sz + 0.55, inY), x: sx + 0.45, y: sit + 0.04, z: sz, lean: 0.45, sit: 1 }], [0.6, { fb: f(W - 0.02, sz + 0.27, over), x: sx + 0.12, y: sit, lean: 0.25 }],
    [0.6, { fb: f(sx + 0.18, sz + 0.55, inY), x: sx, lean: 0 }], [0.6, { grab: 1, door: 0.9, lean: 0.05 }], [0.8, { door: 0 }], [0.6, { grab: 0, wheel: 1 }]]
    .map(([t, o]) => p = { ...p, ...o, d: t });
}
function dagFrame(K, t) {
  let i = 1, at = 0; while (i < K.length - 1 && t > at + K[i].d) at += K[i++].d;
  const a = K[i - 1], b = K[i], u = _sst(Math.max(0, Math.min(1, (t - at) / b.d))), o = {};
  for (const n in b) o[n] = Array.isArray(a[n]) ? a[n].map((v, j) => v + (b[n][j] - v) * u) : a[n] + (b[n] - a[n]) * u;
  return o;
}
const dagLen = K => K.reduce((n, p) => n + p.d, 0), DAG_SPEED = 1.8;
const dagSpot = (c, K) => { c.mesh.updateMatrixWorld(true); return c.mesh.localToWorld(new V3(-K[0].x, 0, K[0].z)); };
function dagEnterStep(e, dt) {
  const c = e.c; e.dag = true; if (!e.K) { e.K = dagSteps(c); e.u = -1; }
  if (e.u < 0) {                                        // walk up beside the door
    const tg = dagSpot(c, e.K), dx = tg.x - P.pos.x, dz = tg.z - P.pos.z, d = Math.hypot(dx, dz); e.walk = (e.walk || 0) + dt;
    if (d < 0.25 || e.walk > 3) { e.u = 0; P.pos.x = tg.x; P.pos.z = tg.z; sfx('dooropen'); } else { const s = Math.min(d, 4 * dt); P.pos.x += dx / d * s; P.pos.z += dz / d * s; e.face = Math.atan2(dx, dz); }
    return;
  }
  e.u += dt * DAG_SPEED; const p = dagFrame(e.K, e.u); carDoorSet(c, p.door || null);
  c.mesh.updateMatrixWorld(true); const w = c.mesh.localToWorld(new V3(-p.x, 0, p.z)); P.pos.x = w.x; P.pos.z = w.z;
  if (e.u >= dagLen(e.K)) { sfx('door'); carDoorSet(c, null); enter = null; enterGo = true; toggleCar(); enterGo = false; c.doorT = 0; }
}
function dagLeaveStep(l, dt) {
  const c = l.c; l.dag = true; if (!l.K) { l.K = dagSteps(c); l.u = dagLen(l.K); }
  l.u -= dt * DAG_SPEED; const p = dagFrame(l.K, Math.max(0, l.u)); carDoorSet(c, p.door || null);
  c.speed = 0; c.mesh.updateMatrixWorld(true); const w = c.mesh.localToWorld(new V3(-p.x, 0, p.z)); P.pos.set(w.x, 0, w.z);
  if (l.u <= 0) { sfx('door'); carDoorSet(c, null); c.hold = 0; c.doorT = 0; inCar = null; leaving = null; if (c.rider) c.rider.visible = false; stopEngine(); P.vel.set(0, 0, 0); P.yaw = c.h + Math.PI; P.pitch = 0; }
}
// bones: turn each limb so the hand or foot reaches its spot, knees and elbows bending a chosen way
function dagAim(j, child, goal) { j.updateWorldMatrix(true, true); const o = j.getWorldPosition(new V3()), a = child.getWorldPosition(new V3()).sub(o).normalize(), b = goal.clone().sub(o).normalize(), q = new THREE.Quaternion().setFromUnitVectors(a, b), w = j.getWorldQuaternion(new THREE.Quaternion()), inv = j.parent.getWorldQuaternion(new THREE.Quaternion()).invert(); j.quaternion.copy(inv.multiply(q.multiply(w))); }
function dagLimb(top, mid, end, target, pole, w) {
  if (!(w > 0) || !top || !mid || !end) return; top.updateWorldMatrix(true, true);
  const A = top.getWorldPosition(new V3()), M = mid.getWorldPosition(new V3()), E0 = end.getWorldPosition(new V3()), a = A.distanceTo(M), b = M.distanceTo(E0), goal = E0.lerp(target, Math.min(1, w)), dir = goal.clone().sub(A);
  const d = Math.min(a + b - 0.01, Math.max(Math.abs(a - b) + 0.01, dir.length())); dir.normalize();
  const x = (a * a + d * d - b * b) / (2 * d), h = Math.sqrt(Math.max(0, a * a - x * x)), side = pole.clone().addScaledVector(dir, -pole.dot(dir)).normalize();
  const knee = A.clone().addScaledVector(dir, x).addScaledVector(side, h); dagAim(top, mid, knee); dagAim(mid, end, A.clone().addScaledVector(dir, d));
}
function dagEntryPose(dt) {
  const s = enter && enter.dag ? enter : leaving, c = s.c, r = pmod.root, g = n => r.getObjectByName('mixamorig' + n);
  if (r.parent !== scene) carDetachPmod();
  r.visible = true; r.scale.setScalar(1);
  const walking = s === enter && s.u < 0; soldAnim(pmod, walking ? 'Walk' : 'Idle'); pmod.mixer.update(dt);
  if (!pmod.footQ) { r.rotation.set(0, 0, 0); r.updateMatrixWorld(true); pmod.footQ = ['Left', 'Right'].map(n => g(n + 'Foot').getWorldQuaternion(new THREE.Quaternion())); pmod.hipH = g('Hips').getWorldPosition(new V3()).y - r.position.y; }
  if (walking) { r.position.set(P.pos.x, 0, P.pos.z); r.rotation.set(0, s.face || 0, 0); return; }
  const p = dagFrame(s.K, Math.max(0, s.u)), face = c.h + p.yaw; c.mesh.updateMatrixWorld(true);
  const car = v => c.mesh.localToWorld(new V3(-v[0], v[1], v[2])), at = car([p.x, p.y, p.z]);
  r.rotation.set(0, face, 0); r.position.set(at.x, at.y - pmod.hipH, at.z); r.updateMatrixWorld(true);
  const f = new V3(Math.sin(face), 0, Math.cos(face)), left = new V3(f.z, 0, -f.x), axis = left.clone();
  const spine = g('Spine'); if (spine) { const pw = spine.parent.getWorldQuaternion(new THREE.Quaternion()), q = new THREE.Quaternion().setFromAxisAngle(axis, p.lean); spine.quaternion.premultiply(pw).premultiply(q).premultiply(pw.invert()); }
  const legW = Math.min(1, p.sit / 0.3 + (p.yaw < Math.PI / 4 ? 1 - p.yaw / (Math.PI / 4) : 0));
  ['Left', 'Right'].forEach((n, i) => {
    const out = left.clone().multiplyScalar(i ? -1 : 1), stand = new V3(at.x, 0.09, at.z).addScaledVector(out, 0.14), foot = g(n + 'Foot');
    dagLimb(g(n + 'UpLeg'), g(n + 'Leg'), foot, stand.lerp(car(i ? p.fb : p.fa), legW), f.clone().addScaledVector(out, 0.3).add(new V3(0, 0.6 * p.sit, 0)), 1);
    foot.parent.updateWorldMatrix(true, false); foot.quaternion.copy(foot.parent.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(r.getWorldQuaternion(new THREE.Quaternion()).multiply(pmod.footQ[i])));
  });
  ['Left', 'Right'].forEach((n, i) => {
    const out = left.clone().multiplyScalar(i ? -1 : 1), pole = out.clone().multiplyScalar(0.6).add(new V3(0, -1, 0)).addScaledVector(f, -0.4), limb = [g(n + 'Arm'), g(n + 'ForeArm'), g(n + 'Hand')];
    if (p.grab > 0 && i === 1) dagLimb(...limb, doorPoint(c, p.sit > 0.5), pole, p.grab);
    else if (p.sit > 0) { const d = carDims(c); dagLimb(...limb, car([-d.seatX + (i ? 0.16 : -0.16), d.eyeY - 0.55, d.seatZ + 0.85]), pole, p.wheel || (i ? 0 : p.sit * 0.6)); }
  });
}
