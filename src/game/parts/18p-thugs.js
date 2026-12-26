// ---------- THUGS (chunk 5): five kinds of street gang members; most cause trouble by day, a few at night ----------
const THUGS = { list: [], t: 0, say: 0, n: 0 };
const THUG_KINDS = ['thug', 'ninja', 'panga', 'chain', 'gunner'];
const THUG_NAME = { thug: 'A thug', ninja: 'A ninja', panga: 'A panga gangster', chain: 'A chain fighter', gunner: 'A gunman' };
function thugLook(kind) {
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const H = mkHuman({ role: 'thug', skin: pick([0xf1c8a5, 0xc68e5e, 0x8d5a3b, 0x6b4028]), shirt: kind === 'ninja' ? 0x111111 : pick([0x7a1f2b, 0x2f4f3a, 0x333640, 0x8a5a14]), pants: kind === 'ninja' ? 0x111111 : pick([0x222222, 0x2c3347, 0x4a4036]), hair: 0x15100c });
  const box = (p, w, h, d, c, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), HMt(c)); m.position.set(x, y, z); p.add(m); return m; };
  const elbowR = H.aR.children.find(c => c.isGroup) || H.aR, w = new THREE.Group(); w.position.set(0, -0.36, 0.05); elbowR.add(w);
  box(H.g, 0.45, 0.09, 0.45, 0xa01822, 0, 1.95, 0);                       // red bandana
  if (kind !== 'ninja') for (const a of [H.aL, H.aR]) [-0.08, -0.16, -0.24].forEach((y, i) => { box(a.children.find(c => c.isGroup) || a, 0.17, 0.03, 0.17, 0x16564f, 0, y, 0).rotation.z = i % 2 ? 0.4 : -0.4; });   // tattoos
  if (kind === 'ninja') { box(H.g, 0.45, 0.17, 0.45, 0x111111, 0, 1.68, 0); box(w, 0.04, 0.95, 0.08, 0xcfd6e0, 0, -0.5, 0); }
  if (kind === 'panga') { box(w, 0.04, 0.45, 0.14, 0xcfd6e0, 0, -0.28, 0); box(w, 0.04, 0.26, 0.2, 0xcfd6e0, 0, -0.6, 0.03); }
  if (kind === 'chain') for (let i = 0; i < 9; i++) box(w, 0.07, 0.09, 0.03, 0x8d96a5, 0, -i * 0.1, 0).rotation.y = i % 2 * 1.57;
  if (kind === 'gunner') { box(w, 0.09, 0.32, 0.12, 0x111111, 0, -0.12, 0); box(w, 0.08, 0.09, 0.18, 0x111111, 0, 0.02, -0.1); }
  return H;
}
function spawnThug(x, z, kind = THUG_KINDS[THUGS.n++ % 5]) {
  mkEnemy.plain = true; mkEnemy(x, z); mkEnemy.plain = false;
  const e = enemies[enemies.length - 1]; e.mesh.children.forEach(m => m.visible = false);   // the old blocks stay as the hit box
  const H = thugLook(kind); e.mesh.add(H.g);
  Object.assign(e, { thug: kind, H, hp: kind === 'gunner' ? 60 : 90, ph: 0, angry: 0, tx: x, tz: z, cd: 1, swing: 0 });
  THUGS.list.push(e); return e;
}
function thugVictim(e) { let best = null, d = 16; for (const c of citizens) { const p = c.pos || (c.g && c.g.position) || (c.mesh && c.mesh.position); if (!p || Math.abs(p.y - e.pos.y) > 2) continue; const q = dist2(p, e.pos); if (q < d) { d = q; best = p; } } return best; }
function thugStep(e, dt) {   // called from enemyStep for thugs only
  if (thugFightStep(e, dt)) return;
  if (e.tied) return;
  const you = inCar ? null : P.pos, dp = you ? dist2(you, e.pos) : 1e9, ninja = e.thug === 'ninja', gun = e.thug === 'gunner';
  if (e.hp < (gun ? 60 : 90)) e.angry = 12; e.angry = Math.max(0, e.angry - dt); e.cd -= dt; e.swing = Math.max(0, e.swing - dt);
  const onYou = you && (dp < 3 || (e.angry > 0 && dp < 25)), victim = onYou ? you : thugVictim(e);
  if (!victim && dist2({ x: e.tx, z: e.tz }, e.pos) < 2) { e.tx = e.pos.x + (Math.random() - 0.5) * 40; e.tz = e.pos.z + (Math.random() - 0.5) * 40; }
  const tx = victim ? victim.x : e.tx, tz = victim ? victim.z : e.tz, dx = tx - e.pos.x, dz = tz - e.pos.z, d = Math.hypot(dx, dz) || 1;
  const reach = gun ? 9 : e.thug === 'chain' ? 2.4 : 1.6, sp = d > reach ? (onYou ? (ninja ? 5.5 : 3.8) : 1.8) : 0;
  const ox = e.pos.x, oz = e.pos.z; phys(e, dx / d * sp, dz / d * sp, dt);
  const moved = Math.hypot(e.pos.x - ox, e.pos.z - oz); if (sp && moved < sp * dt * 0.3) { if (e.ground) e.vel.y = ninja ? 11 : 7; if (!victim) e.tx = e.pos.x - dx, e.tz = e.pos.z - dz; }
  if (victim && d <= reach + 0.2 && e.cd <= 0) {
    e.cd = gun ? 2.2 : 1.4; e.swing = 0.45;
    if (onYou) { if (!gun || Math.random() < 0.5) { P.hp = Math.max(1, P.hp - (gun ? 9 : e.thug === 'panga' ? 8 : 5)); hud(); } sfxAt(e.pos, 'hit'); }
    else if (dp < 30 && THUGS.say <= 0) { msg(THUG_NAME[e.thug] + ' is causing trouble nearby!', 2200); THUGS.say = 20; }
  }
  e.ph += dt * (sp > 3 ? 11 : 7); const s = sp ? Math.sin(e.ph) * 0.7 : 0, H = e.H, sw = e.swing > 0 ? Math.sin(e.swing / 0.45 * Math.PI) : 0;
  H.lL.rotation.x = s; H.lR.rotation.x = -s; H.aL.rotation.x = -s; H.aR.rotation.x = gun && victim && d <= reach + 1 ? -1.57 : sw ? -2.4 * sw : s;
  e.mesh.position.copy(e.pos); if (d > 0.3) e.mesh.rotation.y = Math.atan2(dx, dz);
}
function thugsTick(dt) {
  THUGS.say -= dt; THUGS.t -= dt; if (THUGS.t > 0 || (PL.on && PL.id !== 'harbor')) return; THUGS.t = 3;
  THUGS.list = THUGS.list.filter(e => !e.dead && enemies.includes(e));
  for (const e of THUGS.list.slice()) if (!e.tied && dist2(e.pos, P.pos) > 170) { scene.remove(e.mesh); e.mesh.children.forEach(m => { const i = enemyMeshes.indexOf(m); if (i >= 0) enemyMeshes.splice(i, 1); }); enemies.splice(enemies.indexOf(e), 1); THUGS.list.splice(THUGS.list.indexOf(e), 1); }
  const want = dayLight > 0.5 ? 8 : 3; if (THUGS.list.filter(e => !e.tied).length >= want) return;
  for (let t = 0; t < 10; t++) { const v = Math.random() < 0.5, k = Math.round((v ? P.pos.x : P.pos.z) / 50 - 0.5) + Math.floor(Math.random() * 3) - 1, a = (v ? P.pos.z : P.pos.x) + (Math.random() - 0.5) * 140, x = v ? k * 50 + 25 : a, z = v ? a : k * 50 + 25;
    if (Math.hypot(x - P.pos.x, z - P.pos.z) > 28) { spawnThug(x, z); break; } }
}
MW.thugs = THUGS; MW.spawnThug = spawnThug;
