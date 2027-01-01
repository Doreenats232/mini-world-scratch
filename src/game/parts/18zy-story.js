// ---------- STORY MODE: chapters play one by one; each unlocks when the one before is finished ----------
// To add a chapter: put its page in public/story/ and set its file here. The page sends 'story-done' when it ends.
const STORY = [
  { name: 'Chapter 1: Taken', file: 'story/taken.html' },
  { name: 'Chapter 2', file: '' },
  { name: 'Chapter 3', file: '' },
];
let storyDone = 0, storyNow = -1;
try { storyDone = Math.min(STORY.length, +localStorage.getItem('mw-story-done') || 0); } catch (e) {}
const storyBtn = document.createElement('button');
storyBtn.type = 'button'; storyBtn.textContent = '📖 Story mode';
storyBtn.style.cssText = 'position:fixed;left:0;top:45%;z-index:60;padding:10px 14px;border:0;border-radius:0 12px 12px 0;background:#151821dd;color:#fff;font:600 13px system-ui,sans-serif';
const storyBox = document.createElement('div');
storyBox.style.cssText = 'position:fixed;inset:0;z-index:95;display:none;background:#000e;color:#fff;font:14px system-ui,sans-serif';
document.body.append(storyBtn, storyBox);
function storyMenu() {
  storyNow = -1; storyBox.innerHTML = ''; storyBox.style.display = 'block';
  if (document.exitPointerLock) document.exitPointerLock();
  const list = document.createElement('div'); list.style.cssText = 'max-width:320px;margin:12vh auto;padding:0 16px';
  list.innerHTML = '<h2>📖 Story mode</h2>';
  const add = (text, locked, fn) => {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = text; b.disabled = locked; b.onclick = fn;
    b.style.cssText = 'display:block;width:100%;margin:8px 0;padding:12px;border-radius:10px;border:1px solid #667;background:#222838;color:#fff;font:inherit;opacity:' + (locked ? .45 : 1);
    list.appendChild(b);
  };
  STORY.forEach((c, i) => {
    const locked = i > storyDone || !c.file;
    add((i < storyDone ? '✅ ' : locked ? '🔒 ' : '▶ ') + c.name + (!c.file ? ' (coming soon)' : ''), locked, () => storyPlay(i));
  });
  if (storyStep >= 0) add('▶ Continue mission', false, () => { storyClose(); storyShow(); });
  add('Close', false, storyClose);
  storyBox.appendChild(list);
}
function storyPlay(i) {
  if (i > storyDone || !STORY[i].file) return;
  storyNow = i; storyBox.innerHTML = '';
  const f = document.createElement('iframe'); f.src = STORY[i].file; f.allow = 'autoplay'; f.style.cssText = 'width:100%;height:100%;border:0';
  const x = document.createElement('button'); x.type = 'button'; x.textContent = '✕ Back'; x.onclick = storyMenu;
  x.style.cssText = 'position:absolute;right:10px;top:10px;padding:8px 12px;border-radius:8px;border:1px solid #888;background:#222c;color:#fff';
  storyBox.append(f, x);
}
function storyClose() { storyNow = -1; storyBox.innerHTML = ''; storyBox.style.display = 'none'; }
window.addEventListener('message', e => {
  const f = storyBox.querySelector('iframe');
  if (e.data !== 'story-done' || storyNow < 0 || !f || e.source !== f.contentWindow) return;
  if (storyNow === 0) { storyClose(); storyMission(0); return; }             // chapter 1 carries on in the game
  storyFinish(storyNow); storyMenu();
});
function storyFinish(i) {
  if (i === storyDone) { storyDone++; try { localStorage.setItem('mw-story-done', String(storyDone)); } catch (e) {} }
  msg('📖 ' + STORY[i].name + ' finished', 3000);
}
// ---------- Chapter 1, the part you play: hospital → home → the crossroad ----------
const storyHud = document.createElement('div');
storyHud.style.cssText = 'position:fixed;left:50%;top:64px;transform:translateX(-50%);z-index:55;display:none;width:min(340px,86vw);padding:10px 14px;border-radius:12px;background:#000b;color:#fff;font:13px/1.45 system-ui,sans-serif;text-align:center;pointer-events:none';
document.body.appendChild(storyHud);
const storyHome = () => (FAM.home ? { x: FAM.home.x, z: FAM.home.z } : { x: 25, z: 25 });
const STEPS = [
  { at: () => ({ x: HOSP.x + 6, z: HOSP.z + 1 }), goal: 'Talk to your mother outside the ward', say: 'Mother: “The doctor says rest.” Jojo: “I have her bracelet, Mama.” Mother: “…I have never seen that before.”' },
  { at: storyHome, goal: 'Go home and look for proof of Amina', say: 'Her room is a store room. Every photo shows only two people. Behind one frame: “Amina, 6 years” in your own handwriting.' },
  { at: () => ({ x: 0, z: 0 }), goal: 'Go back to the crossroad where the lorry hit you', say: 'A torn black sleeve, and a gold casino chip inside it: MAMA NYX. Somebody DOES remember that night.' },
];
let storyStep = -1, storyMark = null, storyWait = 0;
try { const v = localStorage.getItem('mw-story-step'); if (v !== null) storyStep = +v; } catch (e) {}
function storySave() { try { if (storyStep < 0) localStorage.removeItem('mw-story-step'); else localStorage.setItem('mw-story-step', String(storyStep)); } catch (e) {} }
function storyUnmark() { if (storyMark) { scene.remove(storyMark); storyMark = null; } }
function storyShow() {
  const st = STEPS[storyStep], t = st.at(); storyUnmark();
  storyMark = new THREE.Group();
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.4, 0.12, 8, 32), new THREE.MeshBasicMaterial({ color: 0xffd23f })); ring.rotation.x = Math.PI / 2; ring.position.y = 0.2; storyMark.add(ring);
  if (storyStep === 0) storyMark.add(mkHuman({ skin: 0x8d5a3b, shirt: 0x9b2f4f, pants: 0x5a2440, hair: 0x15100c }).g);
  storyMark.position.set(t.x, 0, t.z); scene.add(storyMark);
  setWaypoint(t.x, t.z, st.goal, 'story');
  storyHud.textContent = '🎯 ' + st.goal; storyHud.style.display = 'block';
}
function storyMission(step) {
  storyStep = step; storySave();
  if (step === 0) { if (typeof inCar !== 'undefined' && inCar) msg('Get out of the vehicle to start at the hospital', 3000); else P.pos.set(HOSP.x + 6, 1, HOSP.z - 7); }
  storyShow();
}
setInterval(() => {
  if (storyStep < 0 || !storyMark || Date.now() < storyWait) return;
  const st = STEPS[storyStep], me = (typeof inCar !== 'undefined' && inCar) ? inCar.pos : P.pos;
  if (Math.hypot(me.x - storyMark.position.x, me.z - storyMark.position.z) > 4) return;
  storyUnmark(); clearWaypoint(); storyHud.textContent = st.say; storyHud.style.display = 'block'; storyWait = Date.now() + 9000;
  storyStep++; const last = storyStep >= STEPS.length; if (last) { storyStep = -1; storyFinish(0); } storySave();
  setTimeout(() => { if (last) storyHud.style.display = 'none'; else if (storyStep >= 0) storyShow(); }, 9000);
}, 250);
storyBtn.onclick = storyMenu;
