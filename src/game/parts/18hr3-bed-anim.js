// ---------- getting into bed: sit on the edge, swing the legs in, lie back, pull the duvet up ----------
const BED_KEYS = [ // time, side from the bed's middle, hip height, along, turned toward the bed (0 facing out, 1 lying), lean back, thigh, knee
  [0, 1.3, 1.0, 0, 0, 0, 0, 0], [0.7, 1.15, 1.0, 0, 0, 0, 0, 0], [1.7, 0.95, 0.56, 0, 0, -0.1, -1.55, 1.5], [2.2, 0.95, 0.56, 0, 0, 0.1, -1.55, 1.5],
  [2.9, 0.7, 0.62, 0, 0.55, 0.7, -1.75, 1.0], [3.7, 0.42, 0.58, 0, 1, 1.57, -1.57, 0]];
function bedPose(t, sx) {        // sx: -1 the player's side of the bed, 1 the partner's
  let i = 1; while (i < BED_KEYS.length - 1 && t > BED_KEYS[i][0]) i++;
  const a = BED_KEYS[i - 1], b = BED_KEYS[i]; let u = Math.max(0, Math.min(1, (t - a[0]) / (b[0] - a[0]))); u = u * u * (3 - 2 * u);
  const v = a.map((n, k) => n + (b[k] - n) * u), at = bedSpot(sx * v[1], v[3]);
  return { x: at.x, y: v[2], z: at.z, yaw: SLEEP.rot + sx * (Math.PI / 2) * (1 - v[4]), tilt: v[5], thigh: v[6], knee: v[7] };
}
// put a figure's hips at the pose's point; returns nothing, the caller bends the legs
function bedRoot(root, P0, hipH) {
  root.rotation.order = 'YXZ'; root.rotation.set(-P0.tilt, P0.yaw, 0);
  const off = new V3(0, hipH, 0).applyQuaternion(root.quaternion); root.position.set(P0.x - off.x, P0.y - off.y, P0.z - off.z);
}
function bedPoseNPC(c) {
  const p = bedPose(SLEEP.t, 1), s = c.g.scale.y || 1; bedRoot(c.g, p, c.lL.position.y * s);
  for (const leg of [c.lL, c.lR]) { leg.rotation.set(p.thigh + p.tilt, 0, 0); const k = leg.children.find(o => o.isGroup); if (k) k.rotation.x = p.knee; }
  for (const arm of [c.aL, c.aR]) { arm.rotation.set(SLEEP.t > 3.7 && SLEEP.t < 4.8 ? -1.3 * Math.sin((SLEEP.t - 3.7) / 1.1 * Math.PI) : 0, 0, 0); const k = arm.children.find(o => o.isGroup); if (k) k.rotation.x = 0; }
}
const _bq = new THREE.Quaternion(), _bq2 = new THREE.Quaternion(), _bx = new V3();
function bedBend(bone, root, angle) {      // turn a skeleton bone about the body's left-right axis
  if (!bone) return; bone.parent.updateWorldMatrix(true, false); bone.parent.getWorldQuaternion(_bq); _bx.set(1, 0, 0).applyQuaternion(root.quaternion);
  _bq2.setFromAxisAngle(_bx, angle); bone.quaternion.premultiply(_bq).premultiply(_bq2).premultiply(_bq.invert());
}
function bedPosePlayer(pm) {
  const r = pm.root, g = n => r.getObjectByName('mixamorig' + n) || r.getObjectByName('mixamorig:' + n);
  if (pm.hipH === undefined) { r.updateMatrixWorld(true); const h = g('Hips'); pm.hipH = h ? h.getWorldPosition(new V3()).y - r.position.y : 1; if (!(pm.hipH > 0.5 && pm.hipH < 1.6)) pm.hipH = 1; }
  const p = bedPose(SLEEP.t, -1); bedRoot(r, p, pm.hipH); r.updateMatrixWorld(true);
  for (const side of ['Left', 'Right']) { bedBend(g(side + 'UpLeg'), r, p.thigh + p.tilt); const k = g(side + 'Leg'); if (k) { k.parent.updateWorldMatrix(true, false); bedBend(k, r, p.knee); } }
}
// the duvet drapes over whoever is in the bed
let duvetM = null;
function bedDuvet() {
  if (!SLEEP.on) { if (duvetM) duvetM.visible = false; return; }
  if (!duvetM) { duvetM = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, 30, 24), new THREE.MeshLambertMaterial({ color: 0x8a9bb8, side: THREE.DoubleSide })); duvetM.frustumCulled = false; scene.add(duvetM); }
  const k = Math.max(0, Math.min(1, (SLEEP.t - 3.6) / 1.1)); duvetM.visible = k > 0; if (!k) return;
  const P0 = duvetM.geometry.attributes.position;
  for (let j = 0, n = 0; j <= 24; j++) for (let i = 0; i <= 30; i++, n++) {
    const x = (i / 30 - 0.5) * 1.9, along = 0.98 - j / 24 * 1.45 * k;                     // unrolls from the foot up to the chest
    const bump = s => Math.exp(-Math.pow((x - s) / 0.22, 4)), body = Math.max(bump(-0.42), SLEEP.wife ? bump(0.42) : 0);
    const at = bedSpot(x, along); P0.setXYZ(n, at.x, 0.5 + body * 0.3 - Math.max(0, Math.abs(x) - 0.88) * 2.5 + Math.sin(x * 11 + along * 6) * 0.012, at.z);
  }
  P0.needsUpdate = true; duvetM.geometry.computeVertexNormals();
}
const _bedTraffic = updateTraffic;
updateTraffic = function (dt) { _bedTraffic(dt); bedDuvet(); };
