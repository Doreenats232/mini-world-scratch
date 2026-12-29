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
  if (storyNow === storyDone) { storyDone++; try { localStorage.setItem('mw-story-done', String(storyDone)); } catch (err) {} }
  msg('📖 ' + STORY[storyNow].name + ' finished', 3000); storyMenu();
});
storyBtn.onclick = storyMenu;
