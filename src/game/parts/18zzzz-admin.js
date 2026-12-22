// ---------- ADMIN MODE (toggle: F9 or the button in the gear panel) ----------
// While on: no damage, no wanted level / police, unlimited money, every pass and clearance unlocked.
// Your real money is kept aside and restored when you turn it off.
var ADMIN = { on: 0, money: 0 };
const _adminPill = document.createElement('div');
_adminPill.textContent = 'ADMIN'; _adminPill.id = 'adminpill';
_adminPill.style.cssText = 'position:fixed;left:14px;top:150px;z-index:50;padding:4px 10px;border-radius:999px;background:#d4112e;color:#fff;font:700 12px system-ui,sans-serif;letter-spacing:1px;display:none;pointer-events:none';
document.body.appendChild(_adminPill);
function adminLabel() { const b = $('adminbtn'); if (b) b.textContent = 'Admin mode: ' + (ADMIN.on ? 'ON' : 'OFF'); _adminPill.style.display = ADMIN.on ? 'block' : 'none'; }
function adminSet(on) {
  on = on ? 1 : 0; if (on === ADMIN.on) { adminLabel(); return; }
  if (on) { ADMIN.money = money; ADMIN.on = 1; } else { ADMIN.on = 0; money = ADMIN.money; }
  try { localStorage.setItem('mw_admin', on ? '1' : '0'); } catch (e) {}
  try { hud(); } catch (e) {}
  adminLabel(); msg(on ? 'ADMIN MODE ON: invincible, no police, free everything' : 'Admin mode off', 2200);
}
function adminTick(dt) {
  if (!ADMIN.on) return;
  money = 999999999; BAG.water = Math.max(BAG.water, 5); BAG.repair = Math.max(BAG.repair, 3);
  P.hp = maxHp();
  if (wanted) { wanted = 0; hudStars(); }
  if (cops.length) clearCops();
  try { A51.pass = Math.max(A51.pass, 3600); NASA.badge = 1; if (PL.on) PL.o2 = 100; } catch (e) {}
}
addEventListener('keydown', e => { if (e.key === 'F9') { e.preventDefault(); adminSet(!ADMIN.on); } });
{ const btn = $('adminbtn'); if (btn) btn.addEventListener('click', () => adminSet(!ADMIN.on));
  let was = '0'; try { was = localStorage.getItem('mw_admin') || '0'; } catch (e) {}
  adminLabel(); if (was === '1') setTimeout(() => adminSet(1), 600); }

{ const nb = $('adminnums'); if (nb) nb.addEventListener('click', () => { if (!ADMIN.on) { msg('Turn admin mode on first (F9)', 1800); return; } let n = 0; for (const r of residents) if (!contactOf(r)) { contacts.push({ r, log: [] }); n++; } msg('📱 Admin: ' + n + ' numbers added to your phone', 2400); }); }

// ---------- admin testing: instant wife (adult women only), and a reset back to how it was before ----------
const TESTKEY = 'mw_fam_before_admin';
const canAdminWed = r => !!(ADMIN.on && r && WOMEN.has(r.name) && !(FAM.spouse && FAM.spouse.id === r.id));
function adminWed(r) {
  if (!canAdminWed(r)) return false;
  try { if (localStorage.getItem(TESTKEY) === null) { famSave(); localStorage.setItem(TESTKEY, localStorage.getItem('mw_fam') || 'null'); } } catch (e) {}
  for (const x of residents) x.fam = 0; // the previous test wife goes back to her own life
  if (!contactOf(r)) contacts.push({ r, log: [], last: Date.now() });
  const m = money; FAM.caught = 0; marry(r); money = m; hud(); return true;
}
function adminFamReset() {
  let s = null; try { s = localStorage.getItem(TESTKEY); } catch (e) {}
  if (s === null) { msg('Nothing to reset', 1800); return; }
  try { if (s === 'null') localStorage.removeItem('mw_fam'); else localStorage.setItem('mw_fam', s); localStorage.removeItem(TESTKEY); } catch (e) {}
  location.reload();
}
const wedBtn = document.createElement('button'), resetBtn = document.createElement('button');
const pillCss = 'position:fixed;left:14px;z-index:50;display:none;padding:8px 12px;border:0;border-radius:16px;color:#fff;font:700 12px system-ui,sans-serif;';
wedBtn.style.cssText = pillCss + 'top:204px;background:#c2185b'; resetBtn.style.cssText = pillCss + 'top:244px;background:#444';
resetBtn.textContent = '↩ Reset test marriage'; resetBtn.onclick = adminFamReset; document.body.append(wedBtn, resetBtn);
let wedTarget = null; wedBtn.onclick = () => { const r = wedTarget && askResident(wedTarget); if (r && canAdminWed(r)) { linkPerson(wedTarget, r); adminWed(r); } };
setInterval(() => {
  const c = ADMIN.on && !inCar && !phoneOpen ? nearestCitizen() : null; const who = c && (c.res || c._askRes || c); wedTarget = c && !['kid', 'guard', 'cop'].includes(c.job) && !c.fam && WOMEN.has(who.name) && !(FAM.spouse && FAM.spouse.id === who.id) ? c : null;
  wedBtn.style.display = wedTarget ? 'block' : 'none'; if (wedTarget) wedBtn.textContent = '⚡ Make ' + (wedTarget.res || wedTarget._askRes || wedTarget).name + ' my wife';
  let has = false; try { has = localStorage.getItem(TESTKEY) !== null; } catch (e) {} resetBtn.style.display = ADMIN.on && has ? 'block' : 'none';
}, 300);
