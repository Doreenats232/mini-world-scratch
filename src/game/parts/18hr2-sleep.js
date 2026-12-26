// ---------- Sleeping: you really lie down; a partner who lives with you gets in beside you ----------
const SLEEP = { on: false, t: 0, u: null, wife: null, slept: false, el: document.createElement('div') };
SLEEP.el.style.cssText = 'position:fixed;inset:0;background:#000;color:#fff;display:flex;align-items:center;justify-content:center;font:bold 28px sans-serif;z-index:55;pointer-events:none;opacity:0';
document.body.appendChild(SLEEP.el);
function bedSpot(side, along) { // bed-local -> world; the headboard is at -z
  const s = Math.sin(SLEEP.rot), c = Math.cos(SLEEP.rot); return new V3(SLEEP.pos.x + side * c + along * s, 0, SLEEP.pos.z - side * s + along * c);
}
function sleepStart(u) {
  if (SLEEP.on) return;
  u.grp.updateWorldMatrix(true, false); const p = new V3(), q = new THREE.Quaternion(); u.grp.getWorldPosition(p); u.grp.getWorldQuaternion(q);
  if (!u.grp.children.length) p.z -= 1.35; // New Harbor beds use an empty "use" point in front of the bed
  SLEEP.pos = p; SLEEP.rot = new THREE.Euler().setFromQuaternion(q, 'YXZ').y; SLEEP.on = true; SLEEP.t = 0; SLEEP.u = u; SLEEP.slept = false; SLEEP.back = P.pos.clone();
  const b = u.owner, w = b && b.purpose === 'myhome' && b.int ? b.int.wife : null;
  SLEEP.wife = w && !w.dead && !FAM.caught ? w : null; if (SLEEP.wife) SLEEP.wife.fleeT = SLEEP.wife.downT = 0; // a scare from earlier must not keep her out of bed
  sfx('click');
}
function sleepTick(dt) {
  SLEEP.t += dt; const t = SLEEP.t; if (SLEEP.wife) SLEEP.wife.fleeT = SLEEP.wife.downT = 0;
  const at = bedSpot(-0.42, 0.8); P.pos.set(at.x, 0, at.z);
  const eye = bedSpot(-1.9, 1.9), head = bedSpot(0, -0.1); cam.position.set(eye.x, 2.4, eye.z); cam.lookAt(head.x, 0.6, head.z);
  SLEEP.el.style.opacity = String(Math.max(0, Math.min(1, t < 7 ? (t - 5.4) / 1 : 8.2 - t)));
  SLEEP.el.textContent = SLEEP.wife ? '💕 Zzz…' : '😴 Zzz…';
  if (t > 6.6 && !SLEEP.slept) { SLEEP.slept = true; sleepRest(); }
  if (t > 8.2) sleepEnd();
}
function sleepRest() {
  const mine = SLEEP.u.owner && SLEEP.u.owner.purpose === 'myhome';
  if (SLEEP.wife && FAM.spouse && FAM.liveIn === FAM.spouse.id && !FAM.preg && FAM.kids.length < 4 && FAM.age < 55 && Math.random() < 0.5) FAM.preg = { t: (1.27 - dayT) % 1, told: 0 };
  dayT = 0.27; famSave(); if (mine) { P.hp = maxHp(); hud(); }
}
function sleepEnd() {
  SLEEP.on = false; SLEEP.el.style.opacity = '0'; SLEEP.wife = null; P.pos.copy(SLEEP.back);
  if (pmod) { pmod.root.rotation.x = 0; pmod.last.copy(P.pos); }
  msg('☀️ Good morning! You slept well', 2500);
}
