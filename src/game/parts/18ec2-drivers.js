// ---------- whoever drives sits in the driver's seat, behind the real steering wheel; no more cars driving themselves ----------
const DAG_EYE = { family: [-0.36, 1.6, -0.36], taxi: [-0.36, 1.6, -0.36], police: [-0.36, 1.6, -0.36], sports: [-0.36, 1.4, -0.36], suv: [-0.36, 2.04, -0.36],
  van: [-0.41, 1.84, -0.3], ambulance: [-0.41, 1.84, -0.3], matatu: [-0.41, 1.84, -0.3], lorry: [-0.47, 2.08, -0.2], firetruck: [-0.47, 2.08, -0.2], pickup: [-0.47, 2.08, -0.2], towtruck: [-0.47, 2.08, -0.2], tanker: [-0.47, 2.08, -0.2], bus: [-0.5, 2.32, -0.45] };
const _dimsBase = carDims;
carDims = function (c) {
  const d = _dimsBase(c), spec = DAGCARS[c.type], eye = spec && DAG_EYE[spec[0]];
  if (eye && !d.dag) {
    const m = DAG[spec[0]], s = spec[1] * DAG_BIG / (m.max[2] - m.min[2]);
    d.seatX = (eye[0] - (m.min[0] + m.max[0]) / 2) * s; d.eyeY = (eye[1] - m.min[1]) * s; d.seatZ = (eye[2] - (m.min[2] + m.max[2]) / 2) * s + 0.04; d.seatY = d.eyeY - 1.42 * 0.92; d.dag = true;
  }
  return d;
};
function driversTick() {
  for (const c of cars) {
    if (c.bike || c.type === 'tractor') continue;
    if (c === inCar) {                                   // you, seen from outside
      if (!c.me) { const d = carDims(c), m = seatedPerson('you', 'you', true); m.position.set(d.seatX, d.seatY || 0, d.seatZ); if (d.dag) m.scale.setScalar(0.92); c.body.add(m); c.me = m; }
      c.me.visible = !RIDERS.inside; continue;
    }
    if (c.me) { c.me.removeFromParent(); c.me.geometry.dispose(); c.me = null; }
    const moving = c.lx2 !== undefined && Math.hypot(c.pos.x - c.lx2, c.pos.z - c.lz2) > 0.02; c.lx2 = c.pos.x; c.lz2 = c.pos.z;
    if (moving && !c.occ && !c.dead) { setOccupants(c, [stranger(0)]); c.autoDriver = true; }     // police patrols and anything else on the move
    else if (!moving && c.autoDriver && !c.ai && Math.abs(c.speed || 0) < 0.1) { c.still = (c.still || 0) + 1; if (c.still > 90) { setOccupants(c, []); c.autoDriver = false; c.still = 0; } }
    else c.still = 0;
  }
}
const _drvTraffic = updateTraffic;
updateTraffic = function (dt) { _drvTraffic(dt); driversTick(); };
