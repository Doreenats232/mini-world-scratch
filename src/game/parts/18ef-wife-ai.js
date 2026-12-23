// ---------- your wife's AI: any wife gets it at once. The key is typed by the player and stays in this browser only ----------
const WAI = { key: '', url: 'https://api.openai.com/v1', model: 'gpt-6-luna', texts: true, facts: [], logs: {}, busy: false, next: 180 };
try { Object.assign(WAI, JSON.parse(localStorage.getItem('mw-wife-ai') || '{}'), { busy: false }); } catch (e) {}
const waiSave = () => { try { localStorage.setItem('mw-wife-ai', JSON.stringify({ key: WAI.key, url: WAI.url, model: WAI.model, texts: WAI.texts, facts: WAI.facts, logs: WAI.logs })); } catch (e) {} };
const waiIsWife = r => !!(FAM.spouse && r && r.id === FAM.spouse.id);
const waiOn = () => !!(FAM.spouse && WAI.key);
const waiWife = () => residents.find(waiIsWife);
function waiPrompt() {
  const r = waiWife(), h = Math.floor(dayT * 24);
  return 'You are ' + FAM.spouse.name + ', the adult wife of the player in the video game MiniWorld. Stay in character: warm, natural, curious and honest, with your own opinions. ' +
    'You care about him, worry when something is wrong, and like learning about his past: now and then ask one question about it, never pushing. Keep it family friendly. Reply in the language he uses, in 1 to 3 short sentences. ' +
    'If he talks about real distress or wanting to harm himself, care about him and urge him to reach a real person and local emergency help. ' +
    'Game facts now: hour ' + h + ':00, his health ' + Math.round(P.hp) + ', hunger level ' + Math.round(HUN.v ?? 100) + ', money $' + Math.round(money) + ', you are ' + (r ? resStatus(r) : 'at home') + '. ' +
    'What you remember about him: ' + (WAI.facts.join('; ') || 'nothing yet') + '. ' +
    'Answer ONLY as JSON: {"say":"your words","action":"none|follow|come|taxi|stop","remember":"a new lasting fact he just told you, or empty"}. Use an action only when he asks and you agree.';
}
async function waiAsk(text, deliver, unprompted) {
  if (WAI.busy) return; WAI.busy = true;
  const id = FAM.spouse.name, log = WAI.logs[id] || (WAI.logs[id] = []);
  const user = { role: 'user', content: unprompted ? '(He has not written. Send him a short message first: check on him, or ask about his past.)' : text };
  try {
    const res = await fetch(WAI.url.replace(/\/+$/, '') + '/chat/completions', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + WAI.key }, body: JSON.stringify({ model: WAI.model, messages: [{ role: 'system', content: waiPrompt() }, ...log.slice(-14), user] }) });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error((data.error && data.error.message) || 'error ' + res.status);
    let out = String(data.choices[0].message.content || ''), j = null; try { j = JSON.parse(out.slice(out.indexOf('{'), out.lastIndexOf('}') + 1)); } catch (e) {}
    const say = String((j && j.say) || out).slice(0, 500);
    if (!unprompted) log.push(user); log.push({ role: 'assistant', content: say }); log.splice(0, Math.max(0, log.length - 30));
    if (j && j.remember) { WAI.facts.push(String(j.remember).slice(0, 160)); WAI.facts.splice(0, Math.max(0, WAI.facts.length - 40)); }
    waiSave(); deliver(say); if (j && j.action && !unprompted) waiAct(j.action);
  } catch (e) { msg('🧠 Wife AI: ' + String(e.message).slice(0, 140), 5000); if (!unprompted) deliver("Sorry love, I didn't catch that. Say it again?"); }
  WAI.busy = false;
}
function waiAct(a) {
  const r = waiWife(); if (!r) return; const quiet = () => true;
  if (a === 'follow') brStart(r, { kind: 'follow' });
  else if (a === 'come') brComeOver(r, quiet, false);
  else if (a === 'taxi') taxiBook([r], taxiPlace('home'));
  else if (a === 'stop' && r.vis) { unmatRes(r); r.vis = null; }
}
// returns true when the wife's AI takes the message
function waiTry(r, text, face) {
  if (!waiOn() || !waiIsWife(r)) return false;
  waiAsk(text, s => { if (face && r.c) citizenSay(r.c, s); else { phoneNotify(r, s); if (phoneOpen) renderPhone(); } }); return true;
}
function waiFace(text) {
  if (!waiOn()) return false; const c = citizens.find(x => x.name === FAM.spouse.name && (x.fam || (x.res && waiIsWife(x.res))) && Math.hypot(x.pos.x - P.pos.x, x.pos.z - P.pos.z) < 6);
  if (!c) return false; logLine('You: ' + text, 'me'); waiAsk(text, s => { citizenSay(c, s); logLine(c.name + ': ' + s, 'ev'); }); return true;
}
setInterval(() => { // she can write first
  if (!waiOn() || !WAI.texts || document.hidden) return; const r = waiWife(); if (!r || !contactOf(r)) return;
  WAI.next -= 10; if (P.hp < 40) WAI.next = Math.min(WAI.next, 20);
  if (WAI.next <= 0) { WAI.next = 240 + Math.random() * 240; waiAsk('', s => phoneNotify(r, s), true); }
}, 10000);
const waiBox = document.createElement('div');
waiBox.style.cssText = 'position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:90;display:none;width:min(320px,90vw);padding:16px;border-radius:16px;background:#151821;color:#fff;font:13px system-ui,sans-serif';
waiBox.innerHTML = '<b>🧠 Wife AI</b><p>Paste your own OpenAI API key. It stays in this browser. What you type to her is sent to the AI service, and each reply costs a little.</p>' +
  ['key', 'model', 'url'].map(k => '<label>' + ({ key: 'API key', model: 'Model', url: 'API address' })[k] + '<input data-k="' + k + '" type="' + (k === 'key' ? 'password' : 'text') + '" style="width:100%;margin:2px 0 8px;padding:7px;box-sizing:border-box"></label>').join('') +
  '<label><input type="checkbox" data-k="texts"> She can text me first</label><div style="margin-top:10px"><button data-do="save">Save</button> <button data-do="forget">Forget key and memories</button> <button data-do="close">Close</button></div>';
document.body.appendChild(waiBox);
const waiField = k => waiBox.querySelector('[data-k="' + k + '"]');
function waiSettings() { for (const k of ['key', 'model', 'url']) waiField(k).value = WAI[k]; waiField('texts').checked = WAI.texts; waiBox.style.display = 'block'; if (document.exitPointerLock) document.exitPointerLock(); }
waiBox.addEventListener('keydown', e => e.stopPropagation());
waiBox.addEventListener('click', e => {
  const d = e.target.dataset.do; if (!d) return;
  if (d === 'save') { for (const k of ['key', 'model', 'url']) WAI[k] = waiField(k).value.trim(); WAI.texts = waiField('texts').checked; waiSave(); msg(WAI.key ? '🧠 Saved. Say hi to your wife.' : 'No key: she uses the simple brain.', 2500); }
  if (d === 'forget') { WAI.key = ''; WAI.facts = []; WAI.logs = {}; waiSave(); }
  waiBox.style.display = 'none';
});
