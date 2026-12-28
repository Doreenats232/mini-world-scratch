// ---------- THE FROST COMMANDER: head of the kingdom's army in Snow Land. Guards the king, hunts jail escapees, optional AI ----------
const cmdRig = (function () {
const T = THREE, S = new T.Group();
const mat=(c,m=0,r=.8,e=0)=>new T.MeshStandardMaterial({color:c,metalness:m,roughness:r,emissive:e});
const armor=mat(0x222a3b,.65,.3),trim=mat(0x9fb3c8,.8,.25),fur=mat(0xf1f5f8,0,1),skin=mat(0xd9b3a0),dark=mat(0x10131c),ice=mat(0xc8efff,.2,.1,0x1d5d7a),cloth=mat(0x6f9cbc,0,.9);cloth.side=T.DoubleSide;
function add(p,g,m,x=0,y=0,z=0){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;p.add(o);return o}
const box=(w,h,d)=>new T.BoxGeometry(w,h,d),cyl=(a,b,h,n=14)=>new T.CylinderGeometry(a,b,h,n),ball=r=>new T.SphereGeometry(r,16,12),cone=(r,h,n=6)=>new T.ConeGeometry(r,h,n),ring=(r,t)=>new T.TorusGeometry(r,t,6,24);
function piv(p,x,y,z){const g=new T.Group();g.position.set(x,y,z);p.add(g);return g}
function flake(p,x,y,z,s){const g=piv(p,x,y,z);for(let i=0;i<3;i++){const b=add(g,box(s*.09,s,.03),trim);b.rotation.z=i*Math.PI/3;[-.32,.32].forEach(h=>{const c=add(b,box(s*.36,s*.06,.03),trim,0,h*s)})}add(g,ball(s*.1),ice,0,0,.02);return g}
const hero=piv(S,0,0,0),body=piv(hero,0,0,0);
const legs=[-1,1].map(s=>{const l=piv(body,s*.27,1.5,0);add(l,cyl(.22,.17,.75),armor,0,-.37);add(l,ball(.18),trim,0,-.75,.04);const k=piv(l,0,-.75,0);add(k,cyl(.18,.15,.65),armor,0,-.35);add(k,ring(.17,.025),trim,0,-.55).rotation.x=Math.PI/2;add(k,box(.32,.2,.5),armor,0,-.65,.1);return{l,k}});
const torso=piv(body,0,1.5,0);
add(torso,cyl(.42,.4,.35),dark,0,.1);
for(let i=0;i<5;i++){const y=.3+i*.17,r=.42+i*.045;add(torso,cyl(r+.02,r-.02,.17),armor,0,y).scale.z=.65;add(torso,ring(r,.018),trim,0,y-.08).rotation.x=Math.PI/2;torso.children[torso.children.length-1].scale.y=.65}
flake(torso,0,.93,.43,.5);
add(torso,cyl(.47,.47,.13),dark,0,.1).scale.z=.7;add(torso,cyl(.14,.14,.06),trim,0,.1,.34).rotation.x=Math.PI/2;add(torso,ball(.07),ice,0,.1,.38);
add(torso,box(.26,.85,.06),dark,0,-.42,.34);
[-1,1].forEach(s=>{for(let i=0;i<3;i++){const p=add(torso,box(.36,.25,.09),armor,s*.33,-.1-i*.22,.26-i*.01);p.rotation.y=s*.35;add(p,box(.36,.03,.1),trim,0,-.11)}});
for(let i=0;i<150;i++){const a=i/150*Math.PI*2,j=Math.random(),f=add(torso,cone(.05,.3,4),fur,Math.cos(a)*(.45+j*.14),1.13+Math.random()*.16-(Math.sin(a)>.5?.1:0),Math.sin(a)*(.3+j*.1));f.rotation.set(Math.PI-Math.sin(a)*.8,0,Math.cos(a)*-.8)}
const head=piv(torso,0,1.45,.03);
add(head,ball(.24),skin).scale.set(.9,1.1,.9);
add(head,new T.SphereGeometry(.29,20,12,0,Math.PI*2,0,1.25),armor,0,.04);
add(head,new T.CylinderGeometry(.28,.27,.42,20,1,true,.85,Math.PI*2-1.7),armor,0,-.08);
add(head,box(.05,.22,.05),armor,0,.08,.26);
[-1,1].forEach(s=>{add(head,ball(.028),mat(0x7fd8ff,0,.3,0x2277aa),s*.08,.05,.21);const b=add(head,box(.13,.035,.05),fur,s*.09,.11,.22);b.rotation.z=s*.3;const m=add(head,cone(.05,.3),fur,s*.1,-.11,.24);m.rotation.z=s*2.2});
add(head,cone(.035,.12),skin,0,-.02,.24).rotation.x=.3;
const mouth=add(head,ball(.05),dark,0,-.14,.21);
const beard=add(head,cone(.2,.75,10),fur,0,-.55,.23);beard.rotation.x=Math.PI-.12;beard.scale.z=.45;
[-1,1].forEach(s=>add(head,cone(.09,.5),fur,s*.14,-.32,.2).rotation.z=Math.PI-s*.15);
add(head,cyl(.3,.3,.09,20),trim,0,.2);
for(let i=0;i<14;i++){const a=i/14*Math.PI*2,h=i%2?.24:.44+(i==0?.14:0),s=add(head,cone(.05,h),i%2?trim:ice,Math.sin(a)*.28,.24+h/2,Math.cos(a)*.28);s.rotation.set(Math.cos(a)*.15,0,-Math.sin(a)*.15)}
const arms=[-1,1].map(s=>{const a=piv(torso,s*.68,1.02,0);add(a,ball(.3),armor).scale.y=.85;add(a,ring(.13,.02),trim,0,.02,.29);flake(a,0,.02,.29,.2);
for(let i=0;i<4;i++){const p=add(a,cone(.045,.3+(i%2)*.14),ice,s*(.02+i*.07),.34-i*.04,-.05);p.rotation.z=-s*(.1+i*.15)}
add(a,cyl(.17,.14,.55),armor,s*.04,-.35);const e=piv(a,s*.06,-.62,0);add(e,ball(.14),trim);add(e,cyl(.17,.12,.5),armor,0,-.27);add(e,ring(.14,.022),trim,0,-.45).rotation.x=Math.PI/2;add(e,box(.22,.24,.24),armor,0,-.62);a.rotation.z=s*.22;return{a,e,s}});
arms.forEach(({a,e,s})=>{for(let i=0;i<4;i++){add(e,box(.045,.14,.09),trim,-.08+i*.053,-.74,.1);add(e,ball(.028),trim,0,-.08-i*.11,.165-i*.012)}add(e,cone(.07,.3),ice,s*.1,.02,-.12).rotation.x=-2.2;for(let i=0;i<3;i++)add(a,ring(.31-i*.035,.016),trim,0,-.02-i*.09).rotation.x=Math.PI/2});
legs.forEach(({l,k})=>{add(k,ball(.14),trim,0,0,.14);add(k,cone(.06,.25),ice,0,.1,.2).rotation.x=.7;add(k,box(.05,.45,.03),trim,0,-.32,.18);add(k,box(.34,.06,.14),trim,0,-.6,.31);for(let i=0;i<3;i++)add(l,ring(.2-i*.012,.014),trim,0,-.18-i*.18).rotation.x=Math.PI/2});
for(let r=0;r<3;r++)for(let i=0;i<24;i++){const a=i/24*Math.PI*2;add(torso,ball(.022),trim,Math.cos(a)*(.46+r*.085),.34+r*.34,Math.sin(a)*(.46+r*.085)*.65);if(r==0)add(torso,ring(.05,.012),trim,Math.cos(a)*.44,-.02,Math.sin(a)*.32).rotation.y=-a}
for(let i=0;i<90;i++){const x=(Math.random()-.5)*.34*(1-i/130),f=add(head,cyl(.008,.002,.3+Math.random()*.35,3),fur,x,-.3-i*.004,.27-Math.abs(x)*.3);f.rotation.z=x*.8}
const sword=piv(arms[0].e,0,-.66,.1);add(sword,box(.1,.1,.35),dark);add(sword,box(.55,.1,.09),trim,0,0,.22);add(sword,box(.17,.05,1.7),ice,0,0,1.1);add(sword,cone(.1,.4,4),ice,0,0,2.1).rotation.x=Math.PI/2;sword.visible=false;
const cn=document.createElement('canvas');cn.width=cn.height=256;const c=cn.getContext('2d');c.fillStyle='#1c2436';c.fillRect(0,0,256,256);c.strokeStyle='#8fa6c4';c.lineWidth=2;for(let x=0;x<4;x++)for(let y=0;y<4;y++){const X=x*64+32,Y=y*64+32;c.strokeRect(X-29,Y-29,58,58);for(let q=0;q<4;q++){c.beginPath();c.arc(X+Math.cos(q*1.57)*11,Y+Math.sin(q*1.57)*11,10,q*1.57-2.4,q*1.57+2.4);c.stroke()}c.fillStyle='#c8dcf0';c.fillRect(X-27,Y-27,4,4);c.fillRect(X+23,Y+23,4,4)}
const tx=new T.CanvasTexture(cn);armor.color.set(0xffffff);armor.map=armor.bumpMap=tx;armor.bumpScale=.03;armor.needsUpdate=true;
const split=(p,y)=>{const w=piv(p,0,y,0);p.children.filter(o=>o!==w&&o.position.y<y-.03).forEach(o=>{w.add(o);o.position.y-=y});return w};
arms.forEach(g=>g.w=split(g.e,-.52));legs.forEach(g=>g.f=split(g.k,-.55));
const aura=[];for(let i=0;i<40;i++)aura.push(add(hero,new T.OctahedronGeometry(.035),ice));
add(torso,cyl(.035,.035,1.05),trim,0,1.1,-.43).rotation.z=Math.PI/2;[-1,1].forEach(s=>{add(torso,cyl(.12,.12,.07),trim,s*.5,1.1,-.43).rotation.x=Math.PI/2;add(torso,ball(.05),ice,s*.5,1.1,-.48);add(torso,box(.09,.06,.5),trim,s*.5,1.14,-.22)});
sword.position.set(0,-.2,.08);sword.scale.setScalar(1.2);add(sword,ball(.08),ice,0,0,-.24);for(let z=-.14;z<.16;z+=.07)add(sword,ring(.075,.015),trim,0,0,z);
const fingers=[];arms.forEach((g,i)=>{g.w.children.filter(o=>o!==sword&&o.position.y<-.17).forEach(o=>g.w.remove(o));for(let n=0;n<5;n++){const th=n==4,a=piv(g.w,th?-g.s*.13:-.08+n*.053,th?-.1:-.2,.07);add(a,box(.046,.11,.06),armor,0,-.05);const b=piv(a,0,-.11,0);add(b,box(.04,.09,.05),trim,0,-.04);fingers.push({a,b,i,c:.3})}});
const crown=piv(head,0,0,0);head.children.filter(o=>o!==crown&&o.position.y>.19).forEach(o=>crown.add(o));
const J=[...legs.flatMap(g=>[g.l,g.k,g.f]),...arms.flatMap(g=>[g.a,g.e,g.w]),torso,head],P=J.map(()=>[0,0,0]);
function shard(x,y,z,vx,vy,vz,life){const o=new T.Mesh(cone(.09,.6,5),ice);o.position.set(x,y,z);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(vx,vy,vz).normalize());fx.push({o,t:0,life,v:[vx,vy,vz]});S.add(o)}
const capeG=new T.PlaneGeometry(1,2.1,6,10),cape=add(torso,capeG,cloth,0,.05,-.42),base=capeG.attributes.position.array.slice();

sword.visible = true; return { hero, body, legs, arms, torso, head, sword };
})();
const CMD = { key: '', url: 'https://api.openai.com/v1', model: 'gpt-6-luna', mode: 'patrol', log: [], busy: false, t: 0, wp: 0, next: 40, caught: 0, hit: 0 };
try { const s = JSON.parse(localStorage.getItem('mw-commander-ai') || '{}'); for (const k of ['key', 'url', 'model']) if (s[k]) CMD[k] = s[k]; } catch (e) {}
const cmdG = cmdRig.hero; cmdG.scale.setScalar(0.62); cmdG.position.set(SNOW.x + 3, 0.1, SNOW.z - 18); scene.add(cmdG);
function cmdMan(body, trim, x, z, crown) {
  const g = new THREE.Group(), m = c => new THREE.MeshLambertMaterial({ color: c });
  const put = (geo, c, y, px = 0) => { const o = new THREE.Mesh(geo, m(c)); o.position.set(px, y, 0); g.add(o); };
  for (const s of [-.18, .18]) put(new THREE.BoxGeometry(.24, .8, .26), 0x222222, .4, s);
  put(new THREE.CylinderGeometry(.3, .45, .9, 8), body, 1.2); put(new THREE.SphereGeometry(.26, 12, 10), 0xc68b63, 1.9);
  if (crown) put(new THREE.CylinderGeometry(.3, .22, .3, 6, 1, true), trim, 2.2);
  g.position.set(x, 0.1, z); scene.add(g); return g;
}
const cmdKing = cmdMan(0x9b1c2c, 0xd9a92e, SNOW.x, SNOW.z - 24.6, true); cmdKing.position.y = 1;
// the kingdom jail, in the castle yard
const CJAIL = { x: SNOW.x + 25, z: SNOW.z + 20 };
for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283, b = new THREE.Mesh(new THREE.CylinderGeometry(.08, .08, 3, 6), new THREE.MeshLambertMaterial({ color: 0x333842 })); b.position.set(CJAIL.x + Math.cos(a) * 3, 1.5, CJAIL.z + Math.sin(a) * 3); scene.add(b); }
const cmdPris = [0, 1, 2].map(i => ({ g: cmdMan(0xd9731f, 0, CJAIL.x - 1.2 + i * 1.2, CJAIL.z), out: false, i }));
const cmdSay = s => { if (Math.hypot(P.pos.x - cmdG.position.x, P.pos.z - cmdG.position.z) < 60) msg('❄️ Commander: ' + s, 4500); };
function cmdEscape() {
  const e = cmdPris.find(p => !p.out); if (!e) return; e.out = true; const a = Math.random() * 6.283; e.dx = Math.cos(a); e.dz = Math.sin(a);
  cmdSay('A prisoner has escaped the jail!');
}
function cmdGo(x, z, v, dt) {
  const q = cmdG.position, dx = x - q.x, dz = z - q.z, d = Math.hypot(dx, dz);
  if (d < 0.3) return d;
  cmdG.rotation.y = Math.atan2(dx, dz); q.x += dx / d * Math.min(d, v * dt); q.z += dz / d * Math.min(d, v * dt); CMD.moving = v; return d;
}
function cmdTick(dt) {
  const q = cmdG.position, near = Math.hypot(P.pos.x - SNOW.x, P.pos.z - SNOW.z) < 190;
  if (!near && CMD.mode !== 'follow') return;
  CMD.t += dt; CMD.moving = 0; CMD.hit = Math.max(0, CMD.hit - dt);
  if ((CMD.next -= dt) <= 0) { CMD.next = 45 + Math.random() * 45; cmdEscape(); }
  const run = cmdPris.find(p => p.out);
  for (const p of cmdPris) if (p.out) {
    const g = p.g.position; if (Math.hypot(g.x - SNOW.x, g.z - SNOW.z) < 30) { g.x += p.dx * 3 * dt; g.z += p.dz * 3 * dt; } p.g.rotation.y = Math.atan2(p.dx, p.dz);
  }
  if (run && CMD.mode !== 'follow') {
    if (cmdGo(run.g.position.x, run.g.position.z, 6, dt) < 1.6) { run.out = false; run.g.position.set(CJAIL.x - 1.2 + run.i * 1.2, .1, CJAIL.z); CMD.hit = .6; CMD.caught++; cmdSay('Got him. Back to your cell.'); }
  } else if (CMD.mode === 'follow') cmdGo(P.pos.x - 2, P.pos.z - 2, 7, dt);
  else if (CMD.mode === 'guard') { if (cmdGo(SNOW.x + 3, SNOW.z - 22, 3, dt) < 0.4) cmdG.rotation.y = 0; }
  else { const w = [[3, -19], [3, 8], [20, 18], [0, 30], [-20, 12], [-3, -10]][CMD.wp]; if (cmdGo(SNOW.x + w[0], SNOW.z + w[1], 2.4, dt) < 0.4) CMD.wp = (CMD.wp + 1) % 6; }
  q.y = 0.1;
  const { legs, arms, torso } = cmdRig, sw = CMD.moving ? Math.sin(CMD.t * (CMD.moving > 4 ? 11 : 6)) * (CMD.moving > 4 ? .8 : .5) : 0;
  legs.forEach((l, i) => { const s = i ? -1 : 1; l.l.rotation.x = sw * s; l.k.rotation.x = Math.max(0, -sw * s); });
  arms.forEach((a, i) => { a.a.rotation.x = -sw * (i ? -1 : 1) * .7; a.e.rotation.x = -.4; });
  torso.rotation.y = sw * .2;
  if (CMD.hit > 0) { arms[0].a.rotation.x = -2.6 * Math.sin(CMD.hit / .6 * 3.14); arms[0].e.rotation.x = -.2; }
}
function cmdOrder(a) { if (['patrol', 'guard', 'follow'].includes(a)) CMD.mode = a; }
async function cmdAsk(text) {
  const low = text.toLowerCase(), plain = ['follow', 'guard', 'patrol'].find(w => low.includes(w));
  if (!CMD.key) { cmdOrder(plain); msg('❄️ Commander: ' + (plain ? 'Yes. I will ' + plain + '.' : 'Order me to follow, guard or patrol.'), 4000); return; }
  if (CMD.busy) return; CMD.busy = true;
  const duty = 'You are the Frost Commander in the video game MiniWorld: head of the army of the snow kingdom. Your duties: lead the army in wars, protect the king, and hunt enemies who escape the kingdom jail. The army is not in the game yet. ' +
    'You are loyal, brief and speak like a soldier. Keep it family friendly. Now: your order is ' + CMD.mode + ', prisoners loose ' + cmdPris.filter(p => p.out).length + ', prisoners caught ' + CMD.caught + '. ' +
    'Answer ONLY as JSON: {"say":"1 or 2 short sentences","action":"none|patrol|guard|follow"}.';
  try {
    const res = await fetch(CMD.url.replace(/\/+$/, '') + '/chat/completions', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + CMD.key }, body: JSON.stringify({ model: CMD.model, messages: [{ role: 'system', content: duty }, ...CMD.log, { role: 'user', content: text }] }) });
    const data = await res.json().catch(() => ({})); if (!res.ok) throw new Error((data.error && data.error.message) || 'error ' + res.status);
    const out = String(data.choices[0].message.content || ''); let j = null; try { j = JSON.parse(out.slice(out.indexOf('{'), out.lastIndexOf('}') + 1)); } catch (e) {}
    const say = String((j && j.say) || out).slice(0, 300); CMD.log.push({ role: 'user', content: text }, { role: 'assistant', content: out }); CMD.log.splice(0, Math.max(0, CMD.log.length - 16));
    msg('❄️ Commander: ' + say, 7000); if (j) cmdOrder(j.action);
  } catch (e) { msg('❄️ Commander AI: ' + String(e.message).slice(0, 140), 5000); }
  CMD.busy = false;
}
const cmdBox = document.createElement('div');
cmdBox.style.cssText = 'position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:90;display:none;width:min(320px,90vw);padding:16px;border-radius:16px;background:#151821;color:#fff;font:13px system-ui,sans-serif';
cmdBox.innerHTML = '<b>❄️ Army commander</b><p>OpenAI API key (optional). It stays in this browser. Your orders are sent to the AI service and each reply costs a little.</p>' +
  [['key', 'API key', 'password'], ['model', 'Model', 'text'], ['url', 'API address', 'text'], ['order', 'Give him an order', 'text']].map(f => '<label>' + f[1] + '<input data-k="' + f[0] + '" type="' + f[2] + '" style="width:100%;margin:2px 0 8px;padding:7px;box-sizing:border-box"></label>').join('') +
  '<button data-do="send">Send order</button> <button data-do="save">Save key</button> <button data-do="forget">Forget key</button> <button data-do="close">Close</button>';
document.body.appendChild(cmdBox);
const cmdField = k => cmdBox.querySelector('[data-k="' + k + '"]');
function cmdSettings() { for (const k of ['key', 'model', 'url']) cmdField(k).value = CMD[k]; cmdBox.style.display = 'block'; if (document.exitPointerLock) document.exitPointerLock(); }
const cmdSave = () => { try { localStorage.setItem('mw-commander-ai', JSON.stringify({ key: CMD.key, url: CMD.url, model: CMD.model })); } catch (e) {} };
cmdBox.addEventListener('keydown', e => e.stopPropagation());
cmdBox.addEventListener('click', e => {
  const d = e.target.dataset.do; if (!d) return;
  if (d === 'save') { for (const k of ['key', 'model', 'url']) CMD[k] = cmdField(k).value.trim(); cmdSave(); msg('❄️ Commander settings saved', 2500); }
  if (d === 'forget') { CMD.key = ''; CMD.log = []; cmdSave(); }
  if (d === 'send') { const t = cmdField('order').value.trim(); if (t) cmdAsk(t); cmdField('order').value = ''; }
  cmdBox.style.display = 'none';
});
{ const rk = document.getElementById('relkey'), b = document.createElement('button'); b.type = 'button'; b.textContent = '❄️ Army commander AI'; b.onclick = cmdSettings;
  if (rk) (rk.closest('label') || rk).insertAdjacentElement('beforebegin', b); }
MW.commander = CMD; MW.cmdSettings = cmdSettings;
