// ---------- NPC brain: built in, no API. Understands requests, remembers them, and really does them ----------
const brMem = r => r.mem || (r.mem = { task: null, bought: {}, pleads: 0 });
function brPos(r) {
  if (r.vis && r.vis.pos) return r.vis.pos.clone();
  if (r.c) return r.c.pos.clone();
  if (r.car) return r.car.pos.clone();
  const b = r.st === 'work' ? r.wb : r.hb; return new V3(b.x, 0, b.z);
}
function brSay(r, t, face) { if (face && r.c) citizenSay(r.c, t); else phoneNotify(r, t); }
function brStart(r, task) {
  const pos = brPos(r); unmatRes(r);
  r.vis = { st: 'cmd', pos, h: 0, t: 0, task }; brMem(r).task = task;
}
function brainTry(r, text, face) {
  const t = ' ' + String(text).toLowerCase().replace(/[^a-z0-9' ]/g, ' ').replace(/\s+/g, ' ') + ' ', m = brMem(r);
  const reply = s => { if (face) brSay(r, s, true); else setTimeout(() => brSay(r, s), 900); return true; };
  const please = /\b(please|pls|plz|come on|for me|i beg)\b/.test(t);
  // questions about what I was asked to do
  if (/\bdid (you|u)\b/.test(t)) {
    const item = Object.keys(m.bought).pop();
    if (m.task && m.task.kind === 'buy') return reply(m.task.got ? 'Yes, I got the ' + m.task.item + '.' : "Not yet, I'm on my way to buy the " + m.task.item + '.');
    if (/\b(buy|bought|get|got)\b/.test(t)) {
      if (item) return reply('Yes, I bought the ' + item + '.');
      return reply("No, I haven't. You can ask me: buy bread.");
    }
    return reply(m.task ? "I'm still on it." : "I don't remember you asking me that.");
  }
  if (/\b(stop|never mind|nevermind|you can go|go home|bye)\b/.test(t)) {
    if (!r.vis) return reply('Okay, see you.');
    const from = nearestBld(brPos(r)); unmatRes(r); r.vis = { st: 'back', el: 0, rt: buildRoute(from, r.hb), dst: from, retries: 0, wait: 0 }; m.task = null;
    return reply('Okay, heading home.');
  }
  let task = null, yes = '';
  const buy = t.match(/\bbuy (?:me )?(?:a |an |some |the )?([a-z ]+?) $/);
  if (buy) {
    const shop = buildings.filter(b => b.purpose === 'market').sort((a, b) => brPos(r).distanceTo(new V3(a.x, 0, a.z)) - brPos(r).distanceTo(new V3(b.x, 0, b.z)))[0];
    if (!shop) return reply("I don't know any shop.");
    task = { kind: 'buy', item: buy[1].trim(), x: shop.x, z: shop.z, got: false }; yes = "Okay, I'll go and buy " + task.item + '.';
  } else if (/\btree\b/.test(t) && /\b(wait|go|stand|meet|be)\b/.test(t)) {
    const n = nearestNode(P.pos, 'wood'); if (!n) return reply("I don't see a tree.");
    task = { kind: 'go', x: n.pos.x + 1.5, z: n.pos.z, place: 'the tree' }; yes = "Okay, I'll wait by that tree.";
  } else if (/\b(my (place|house|home)|our (place|house|home))\b/.test(t)) {
    const b = myHomeB(); if (!b) return reply("I don't know where you live.");
    task = { kind: 'go', x: b.x, z: b.z + 6, place: 'your place' }; yes = "Alright, I'll go to your place and wait.";
  } else if (/\b(follow|walk|come with|let's go|lets go)\b/.test(t)) {
    task = { kind: 'follow' }; yes = /walk/.test(t) ? 'A walk sounds nice. Lead the way!' : 'Right behind you.';
  } else if (/\b(wait here|stay here|wait for me|stay there|wait there)\b/.test(t)) {
    task = { kind: 'go', x: P.pos.x + 1.5, z: P.pos.z, place: 'here' }; yes = "Okay, I'll wait right here.";
  }
  if (!task) return false;
  // they can say no: it depends on affection, the hour, work, and how nicely you ask
  const like = FAM.aff[r.id] || 0; if (please) m.pleads++;
  const score = 0.6 + like / 200 + m.pleads * 0.25 - (r.st === 'work' ? 0.35 : 0) - (dayLight < 0.25 ? 0.35 : 0);
  if (score < 0.5) return reply(r.st === 'work' ? "I'm at work right now... I can't just leave." : "It's late. I'd rather not.");
  m.pleads = 0; if (task.kind === 'buy') delete m.bought[task.item];
  brStart(r, task); return reply(yes);
}
function brainMove(r, dt) {
  const v = r.vis, k = v.task; let x = k.x, z = k.z, near = 1.2, sp = 2.6;
  if (k.kind === 'follow') { x = P.pos.x; z = P.pos.z; near = 2.5; sp = 5; }
  const dx = x - v.pos.x, dz = z - v.pos.z, d = Math.hypot(dx, dz), moving = d > near;
  if (moving) { v.h = Math.atan2(dx, dz); const s = Math.min(d, sp * dt); v.pos.x += dx / d * s; v.pos.z += dz / d * s; }
  visPlace(r, { x: v.pos.x, z: v.pos.z, h: v.h, m: 'walk' }, dt, !moving);
  if (moving) return;
  if (k.kind === 'buy' && !k.got) {
    k.got = true; r.mem.bought[k.item] = true; phoneNotify(r, 'Got the ' + k.item + '. Bringing it to you.'); k.kind = 'follow';
    r.mem.task = null;
  } else if (k.kind === 'go' && !k.there) { k.there = true; phoneNotify(r, "I'm at " + k.place + ', waiting.'); }
}
