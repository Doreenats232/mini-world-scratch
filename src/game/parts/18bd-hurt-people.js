// ---------- the player can hurt townspeople: punches, bullets and cars wear their health down. Children are never harmed. ----------
const isKid = c => c.job === 'kid' || !!(c.fam && c.fam.kid);
function hurtCitizen(c, n, fromX, fromZ) {
  if (!c || c.dead || c.hidden || isKid(c)) return;
  c.hp = (c.hp === undefined ? 100 : c.hp) - n; c.sit = false; c.returning = false; c.faceT = 0; c.healT = 20;
  const dx = c.pos.x - fromX, dz = c.pos.z - fromZ, d = Math.hypot(dx, dz) || 1;
  spark(new V3(c.pos.x, 1.3, c.pos.z), 0xffffff);
  if (c.hp <= 0) {                                        // knocked out cold; they come round later
    c.hp = 0; if (!c.ko) { c.ko = true; crime(2, 'knocked someone out', 'assault', 3); } c.downT = 30; c.fleeT = 0; c.kv = new V3(dx / d * 4, 0, dz / d * 4); return;
  }
  if (n >= 30 || c.hp < 40) { c.downT = Math.max(c.downT || 0, 2.5); c.kv = new V3(dx / d * 4, 0, dz / d * 4); citizenSay(c, pick(['Aaah!', 'Help me!', 'Please stop!'])); }
  c.fleeT = 8; c.from.set(fromX, 0, fromZ);
}
// a bullet: the nearest adult it reaches before anything else
function shotCitizen(maxDist) {
  const near = citizens.filter(c => !c.hidden && !c.dead && !c.ko && !isKid(c) && dist2(c.pos, P.pos) < maxDist + 2);
  for (const c of near) c.g.updateMatrixWorld(true);
  const hit = gun.intersectObjects(near.map(c => c.g), true)[0]; if (!hit) return null;
  let o = hit.object; while (o && !near.some(c => c.g === o)) o = o.parent;
  return o ? { c: near.find(c => c.g === o), distance: hit.distance, point: hit.point, object: hit.object } : null;
}
function healTick(dt) {
  for (const c of citizens) {
    if (c.hp === undefined || c.hp >= 100) continue;
    if (c.ko && c.downT <= 0.1) { c.ko = false; c.hp = 40; citizenSay(c, pick(['Ugh... my head.', 'What happened?'])); }
    else if (!c.ko) { if (c.healT > 0) c.healT -= dt; else c.hp = Math.min(100, c.hp + 5 * dt); }
  }
}
const _healTraffic = updateTraffic;
updateTraffic = function (dt) { _healTraffic(dt); healTick(dt); };
