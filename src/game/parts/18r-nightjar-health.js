// ---------- NIGHTJAR health (chunk 7): tougher than anyone, but he can be badly hurt and he can die ----------
const NJ_MAX = 300, NJ_KEY = 'mw_nightjar_dead';
function njSaved() { try { return JSON.parse(localStorage.getItem(NJ_KEY)); } catch (_) { return null; } }
function njHurt(n) {
  if (NJ.dead) return; NJ.hp = Math.max(0, (NJ.hp ?? NJ_MAX) - n);
  if (NJ.hp <= 0) { NJ.dead = njSaved() || { x: NJ.e.pos.x, y: Math.max(0, NJ.e.pos.y), z: NJ.e.pos.z }; if (ARR.job && ARR.job.e.tied) ARR.held.push(ARR.job.e); ARR.job = null; NJ.r = null; NJ.act = null; NJ.call = false;
    try { localStorage.setItem(NJ_KEY, JSON.stringify(NJ.dead)); } catch (_) {} msg('🕯️ Nightjar has fallen', 5000); }
  else if (NJ.hp < 90 && !NJ.wounded) { NJ.wounded = true; NJ.r = null; if (dist2(NJ.e.pos, P.pos) < 60) msg('🩸 Nightjar is badly hurt and heads for home', 3000); }
}
function njRevive() { NJ.dead = null; NJ.wounded = false; NJ.hp = NJ_MAX; try { localStorage.removeItem(NJ_KEY); } catch (_) {} if (NJ.base) NJ.e.pos.set(NJ.base.x, 0.2, NJ.base.z + 1); if (NJ.g) { NJ.g.g.rotation.x = 0; NJ.g.last = null; } }
function njLife(dt, J) {   // returns true when he is dead
  if (!NJ.dead && njSaved()) { NJ.dead = njSaved(); NJ.hp = 0; }
  if (NJ.dead) {
    const d = NJ.dead; NJ.e.pos.set(d.x, d.y, d.z); njChain(J); J.g.visible = true; J.cape.visible = false;
    J.g.position.set(d.x, d.y + 0.2, d.z); J.g.rotation.set(-Math.PI / 2, 0, 0); J.hips.rotation.set(0, 0, 0); J.hips.position.y = 1.75;
    for (const n of ['spine', 'head', 'elL', 'elR', 'hpL', 'hpR', 'knL', 'knR']) J[n].rotation.set(0, 0, 0); J.shL.rotation.set(0, 0, 0.7); J.shR.rotation.set(0, 0, -0.5);
    if (!J.shroud) { J.shroud = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.04, 2.1), new THREE.MeshLambertMaterial({ color: 0x07070a })); scene.add(J.shroud); }
    J.shroud.visible = true; J.shroud.position.set(d.x, d.y + 0.04, d.z - 0.7); return true;
  }
  if (J.shroud) J.shroud.visible = false;
  if (NJ.wounded && NJ.hp > 220) NJ.wounded = false;
  // gang members around him strike and shoot; he protects himself far better when he is not tied up in another fight
  for (const e of THUGS.list) {
    if (e.dead || e.tied) continue; e.njcd = (e.njcd ?? 1) - dt; if (e.njcd > 0) continue;
    const q = dist2(e.pos, NJ.e.pos), gun = e.thug === 'gunner'; if (q > (gun ? 14 : 2.4) || Math.abs(e.pos.y - NJ.e.pos.y) > (gun ? 8 : 2)) continue;
    e.njcd = gun ? 2.2 : 1.6; e.swing = 0.45;
    if (Math.random() < (ARR.job ? 0.35 : 0.65)) { if (gun && !ARR.job && !NJ.act) NJ.act = { k: 'side flip', u: 0 }; continue; }   // dodged, or stopped by the suit
    njHurt(gun ? 38 : e.thug === 'panga' || e.thug === 'ninja' ? 16 : 9); sfxAt(NJ.e.pos, 'hit'); if (NJ.dead) break;
  }
  return false;
}
MW.njHurt = njHurt; MW.njRevive = njRevive;
