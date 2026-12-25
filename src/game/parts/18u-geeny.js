// ---------- MR GEENY (chunk 1): the betrayed genie. Comes at night, steals souls into shadow servants. U or the genie button calls him ----------
const GN = { e: null, souls: [], night: false, visited: false, call: false, wait: 0 };
function gnBuild() {
const T=THREE,V=(x,y,z)=>new T.Vector3(x,y,z);let now=0;
const M=(c,o={})=>new T.MeshStandardMaterial(Object.assign({color:c,roughness:.55,flatShading:true},o));
const skin=M(0x6e1420,{flatShading:false}),armor=M(0x17121c,{metalness:.45}),gold=M(0xa06a22,{metalness:.7,roughness:.3}),
 dark=M(0x140c22),bone=M(0xeadcb4),hair=M(0x16080c),eye=new T.MeshBasicMaterial({color:0xff2a00});
function add(p,geo,m,x=0,y=0,z=0,rx=0,ry=0,rz=0){const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.castShadow=true;p.add(o);return o}
const grp=(p,x=0,y=0,z=0)=>{const g=new T.Group();g.position.set(x,y,z);p.add(g);return g};
const ball=(r,d=2)=>new T.IcosahedronGeometry(r,d),cyl=(a,b,h,n=10)=>new T.CylinderGeometry(a,b,h,n),cone=(r,h,n=7)=>new T.ConeGeometry(r,h,n),
 box=(x,y,z)=>new T.BoxGeometry(x,y,z),ring=(r,t,a=6.29)=>new T.TorusGeometry(r,t,8,24,a);
function plate(pts,d){const s=new T.Shape();pts.forEach((p,i)=>s[i?'lineTo':'moveTo'](p[0],p[1]));
 return new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:.05,bevelThickness:.05,bevelSegments:2})}

// Mr Geeny
const G=grp(scene),body=grp(G),chest=grp(body,0,2,0);
add(chest,cyl(.82,.48,1.25,12),skin,0,.35,0).scale.z=.7;
[-1,1].forEach(s=>{
 add(chest,plate([[0,0],[s*.7,.15],[s*.62,.7],[0,.6]],.14),armor,s*.04,.2,.45);
 add(chest,plate([[0,0],[s*.38,.08],[s*.3,.3],[0,.28]],.1),armor,s*.04,-.12,.34);
 [[.14,.82],[.62,.84],[.6,.4]].forEach(r=>add(chest,ball(.05,0),gold,s*r[0],r[1],.66));
});
add(chest,new T.OctahedronGeometry(.16),eye,0,.55,.68);add(chest,ring(.22,.04),gold,0,.55,.66);
add(chest,cyl(.55,.55,.24,14),gold,0,-.3,0).scale.z=.75;
for(let i=0;i<5;i++)add(chest,plate([[-.14,0],[.14,0],[0,-.55-(i==2?.2:0)]],.05),armor,(i-2)*.25,-.4,.4-Math.abs(i-2)*.07);
const head=grp(chest,0,1.15,0);
add(head,cyl(.24,.3,.35),skin,0,.05,0);add(head,ball(.55),skin,0,.55,0).scale.set(1,1.1,.95);
add(head,box(.52,.22,.3),skin,0,.2,.3);add(head,cone(.11,.34),skin,0,.48,.6,1.9);
add(head,box(.34,.07,.08),dark,0,.24,.48);
[-1,1].forEach(s=>{
 add(head,ball(.11,1),dark,s*.2,.65,.46);add(head,ball(.065,1),eye,s*.2,.65,.54);
 add(head,box(.36,.09,.14),hair,s*.22,.81,.5,0,0,s*.4);
 add(head,cone(.035,.15),bone,s*.11,.2,.52,3.14);
 add(head,cone(.13,.42),skin,s*.62,.6,0,0,0,-s*1.25);add(head,ring(.09,.025),gold,s*.62,.36,.02);
 [[.34,1.05,.17,.45,-.6],[.54,1.38,.12,.4,-.15],[.53,1.7,.065,.34,.35]].forEach(h=>add(head,cone(h[2],h[3]),bone,s*h[0],h[1],0,0,0,s*h[4]));
 add(head,ring(.17,.05,4.4),hair,s*.34,.33,.5,0,0,s>0?3.6:1.2);
});
add(head,cone(.18,.6),hair,0,-.07,.42,3.35);
add(head,cyl(.17,.22,.2),gold,0,1.15,-.05);add(head,cone(.17,.7),dark,0,1.55,-.12,-.35);
const arms=[-1,1].map(s=>{
 const sh=grp(chest,s*.95,.8,0);
 add(sh,ball(.4,1),armor,0,.05,0).scale.y=.75;add(sh,ring(.38,.05),gold,0,0,0,1.57);
 [-1,0,1].forEach(i=>add(sh,cone(.08,.4),bone,s*(.12+.06*i),.42-.06*Math.abs(i),i*.2,i*.4,0,-s*.35));
 add(sh,cyl(.22,.18,.75),skin,0,-.4,0);
 const el=grp(sh,0,-.8,0);add(el,ball(.19),skin);add(el,cyl(.27,.2,.6),armor,0,-.35,0);
 [-.1,-.6].forEach(y=>add(el,ring(.25,.035),gold,0,y,0,1.57));
 const hand=grp(el,0,-.75,0);add(hand,box(.34,.3,.18),skin,0,-.08,0);
 const fingers=[-1.5,-.5,.5,1.5].map(i=>{const a=grp(hand,i*.085,-.22,0);add(a,box(.075,.2,.09),skin,0,-.09,0);
  const b=grp(a,0,-.2,0);add(b,box(.068,.16,.08),skin,0,-.07,0);add(b,cone(.04,.14),dark,0,-.2,0,3.14);return[a,b]});
 add(hand,box(.09,.22,.09),skin,-s*.21,-.12,.05,0,0,-s*.6);
 return{s,sh,el,fingers};
});
const tail=[...Array(16)].map((_,i)=>add(G,ball(.46-i*.025),M(0x1a0508,{transparent:true,opacity:.92-i*.025,emissive:i%3?0x2a0000:0x991500,flatShading:false})));

[-1,1].forEach(s=>[0,1,2].forEach(i=>add(chest,ball(.13,1),skin,s*.14,.08-i*.19,.36-i*.04).scale.set(1,.7,.5)));
add(chest,ball(.17,1),bone,0,-.3,.46);[-.06,.06].forEach(x=>add(chest,ball(.04,0),dark,x,-.28,.61));
const steel=M(0xcfd6e6,{metalness:.8,roughness:.25});
// demon parts: wings, flaming horns, spine spikes
const wingMat=M(0x3a050c,{side:T.DoubleSide,emissive:0x1a0000});
const bone3=(p,s,len,rise,drop,i)=>{const sh=new T.Shape();sh.moveTo(0,0);sh.lineTo(s*len,rise);
 sh.quadraticCurveTo(s*len*.85,rise-drop*.5,s*len*.9,rise-drop);sh.quadraticCurveTo(s*len*.55,-drop*.55,s*len*.3,-drop*(1.05-i*.15));sh.quadraticCurveTo(s*len*.2,-drop*.45,0,-drop*.7);
 add(p,new T.ShapeGeometry(sh,8),wingMat);add(p,cyl(.035,.07-i*.012,Math.hypot(len,rise),7),dark,s*len/2,rise/2,.03,0,0,Math.atan2(-s*len,rise));
 add(p,ball(.09-i*.015,1),armor,0,0,.03);add(p,cone(.05,.25),bone,s*len,rise+.08,.03)};
const wings=[-1,1].map(s=>{const root=grp(chest,s*.3,.75,-1),a=grp(root);bone3(a,s,1.05,.8,1.3,0);
 const b=grp(a,s*1.05,.8,0);bone3(b,s,1,.35,1.45,1);const c=grp(b,s*1,.35,0);bone3(c,s,1.05,-.3,.9,2);
 add(chest,cyl(.06,.06,.45,8),steel,s*.3,.75,-.8,1.57);add(chest,ring(.14,.04),steel,s*.3,.75,-.62);
 return{s,parts:[a,b,c].map(g=>({g,y:0,v:0}))}});
// cloth cape hung on metal eyelets
[-1,1].forEach(s=>{add(chest,box(.34,.22,.12),steel,s*.72,.97,.3);add(chest,box(.14,.07,.95),steel,s*.72,1.07,-.15);
 add(chest,ring(.12,.04),steel,s*.75,.95,-.66);add(chest,ball(.05,0),gold,s*.72,.97,.38)});
for(let i=0;i<11;i++)add(chest,ring(.07,.018),steel,-.6+i*.12,.95-Math.sin(i/10*3.14)*.18,-.68,0,i%2?1.2:0,0);
const CW=8,CH=12,cg=new T.PlaneGeometry(1.5,2.7,CW,CH),cape=add(chest,cg,M(0x2a0309,{side:T.DoubleSide,flatShading:false,roughness:.8}));cape.frustumCulled=false;
let pts=null,links=[],rest=[];
function capeStep(dt){const N=(CW+1)*(CH+1);G.updateMatrixWorld(true);
 const local=i=>{const x=i%(CW+1)/CW-.5,r=Math.floor(i/(CW+1))/CH;return V(x*(1.5+r*.8),.95-r*2.7,-.7-r*.15)};
 if(!pts){pts=[...Array(N)].map((_,i)=>{const p=chest.localToWorld(local(i));return{p,o:p.clone()}});
  for(let i=0;i<N;i++){const x=i%(CW+1),add2=j=>links.push([i,j,pts[i].p.distanceTo(pts[j].p)]);
   if(x<CW)add2(i+1);if(i+CW+1<N)add2(i+CW+1);if(x<CW&&i+CW+2<N)add2(i+CW+2);if(x>0&&i+CW<N)add2(i+CW);if(i+2*(CW+1)<N)add2(i+2*(CW+1))}}
 pts.forEach((q,i)=>{const vel=q.p.clone().sub(q.o).multiplyScalar(.96);q.o.copy(q.p);q.p.add(vel);q.p.y-=14*dt*dt;q.p.x+=Math.sin(now*3+i*.4)*.5*dt*dt;q.p.z-=(1.5+Math.sin(now*2+i*.2))*dt*dt});
 const pin=()=>{for(let x=0;x<=CW;x++)pts[x].p.copy(chest.localToWorld(local(x)))};
 for(let it=0;it<5;it++){pin();links.forEach(l=>{const a=pts[l[0]].p,b=pts[l[1]].p,d=b.clone().sub(a),n=d.length()||1;d.multiplyScalar((n-l[2])/n*.5);a.add(d);b.sub(d)})}
 pin();const pa=cg.attributes.position;
 pts.forEach((q,i)=>{const l=chest.worldToLocal(q.p.clone());if(i>CW&&Math.abs(l.x)<1&&l.z>-.66&&l.y>-2.2){l.z=-.66;q.p.copy(chest.localToWorld(l.clone()))}
  if(q.p.y<.06){q.p.y=.06;q.o.lerp(q.p,.5)}const f=chest.worldToLocal(q.p.clone());pa.setXYZ(i,f.x,f.y,f.z)});
 pa.needsUpdate=true;cg.computeVertexNormals()}
for(let i=0;i<5;i++)add(chest,cone(.09,.45-i*.04),bone,0,.9-i*.28,-.72,-1.9);
const flames=[-1,1].map(s=>add(head,cone(.09,.4),new T.MeshBasicMaterial({color:0xff6a00,transparent:true,opacity:.85,blending:T.AdditiveBlending,depthWrite:false}),s*.56,2.02,0));

G.scale.setScalar(.62);
// extra body detail
const lava=new T.MeshBasicMaterial({color:0xff3b00});
[-1,1].forEach(s=>{
 add(chest,ball(.3,1),skin,s*.3,.62,.42).scale.set(1.15,.8,.55);
 add(chest,cyl(.07,.12,.55,6),skin,s*.3,1.08,.05,0,0,s*.75);
 [[.42,.3,.7],[.3,.14,-.8],[.45,0,.5]].forEach(r=>add(chest,box(.025,.24,.03),lava,s*r[0],r[1],.52,0,0,r[2]));
 add(head,box(.025,.2,.03),lava,s*.33,.45,.48,0,0,s*.5);
 for(let i=0;i<6;i++)add(chest,ring(.07,.018),gold,s*(.55-i*.09),-.42-Math.sin(i/5*3.14)*.28,.5,0,i%2?1.2:0,0);
});
arms.forEach((a,i)=>{a.sh.name='sh'+i;add(a.sh,ball(.25,1),skin,0,-.33,.05).scale.set(1,1.4,1);[-.2,-.38,-.56].forEach(y=>add(a.el,cone(.06,.28),bone,a.s*.27,y,-.05,0,0,-a.s*2))});
// summoned weapons, held in his right hand
const palm=arms[1].fingers[0][0].parent,flame=new T.MeshBasicMaterial({color:0xff5a00,transparent:true,opacity:.8,blending:T.AdditiveBlending,depthWrite:false});
const weapons=[0,1,2].map(n=>{const w=grp(palm,0,-.2,.06);w.visible=false;
 if(n==0){add(w,cyl(.07,.07,3.2),dark,0,0,.6,1.57);const sh=new T.Shape();sh.moveTo(0,0);sh.quadraticCurveTo(-.9,.35,-1.6,-.5);sh.quadraticCurveTo(-.8,-.05,0,-.35);
  add(w,new T.ExtrudeGeometry(sh,{depth:.05,bevelEnabled:false}),steel,0,0,2.1,1.57);add(w,ball(.17,0),lava,0,0,2.15)}
 if(n==1){add(w,cyl(.06,.06,3),dark,0,0,.6,1.57);add(w,box(1,.1,.1),gold,0,0,2.1);[-.45,0,.45].forEach(x=>{add(w,cone(.1,.85,5),steel,x,0,2.55,1.57);add(w,cone(.06,.25),flame,x,0,3.1,1.57)})}
 if(n==2){add(w,cyl(.06,.06,.5),dark,0,0,0,1.57);add(w,box(.7,.14,.14),gold,0,0,.32);add(w,box(.26,.06,2),steel,0,0,1.4);add(w,cone(.13,.4,4),steel,0,0,2.6,1.57);
  for(let i=0;i<6;i++)add(w,cone(.12,.55,5),flame,0,.08,.6+i*.33,.5)}
 return w});
let flapT=0,swing=0,struck=false,held=-1;
return { G, body, head, arms, wings, tail, flames, step(dt, t, mv, fly, cast) { now = t;
  wings.forEach(w=>w.parts.forEach((q,i)=>{const x=Math.sin(t*(fly?11:4)-i*.9)*(.55-i*.05)+(i?0:.2);q.v+=((x-q.y)*(90-i*25)-q.v*(9-i*1.5))*dt;q.y+=q.v*dt;q.g.rotation.y=w.s*q.y*.8;q.g.rotation.z=w.s*q.y*.45*(i?1:.5)}));
  tail.forEach((o,i)=>{const u=i/15;o.position.set(Math.sin(t*3-i*.55)*u*.6,1.55-u*1.4,-u*u*.9-mv*u*1.2+Math.cos(t*3-i*.55)*u*.4)});
  flames.forEach(f=>f.scale.set(1,.8+Math.random()*.7,1)); body.position.y=Math.sin(t*2.2)*.14;
  arms.forEach(a=>{const k=Math.min(1,dt*9);a.sh.rotation.x+=((cast?-1.5:-.25)-a.sh.rotation.x)*k;a.sh.rotation.z+=(a.s*(cast?.15:.35)-a.sh.rotation.z)*k;a.el.rotation.x+=((cast?-.35:-.6)-a.el.rotation.x)*k;a.fingers.forEach(f=>f[0].rotation.x=f[1].rotation.x=cast?-.1:-.4)});
  capeStep(dt); } };
}
function gnShadow() {
  const H = mkHuman({ role: 'shadow', skin: 0x0b0712, shirt: 0x0b0712, pants: 0x07050d, hair: 0x07050d }), m = new THREE.MeshBasicMaterial({ color: 0xa855ff });
  for (const x of [-0.08, 0.08]) { const o = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.05, 0.03), m); o.position.set(x, 1.9, 0.22); H.g.add(o); }
  for (const a of [H.aL, H.aR]) { const k = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.55), new THREE.MeshBasicMaterial({ color: 0xcfd6e6 })); k.position.set(0, -0.72, 0.25); a.add(k); }
  scene.add(H.g); return H;
}
function gnSpawn(x, z) {
  mkEnemy.plain = true; mkEnemy(x, z); mkEnemy.plain = false;
  const e = enemies[enemies.length - 1]; e.mesh.children.forEach(m => { m.visible = false; m.scale.multiplyScalar(1.6); });
  const R = gnBuild(); e.mesh.add(R.G); Object.assign(e, { gn: true, R, hp: 6000, pw: 1.5, pn: 0, power: null, cd: 4, cast: 0, prey: null });
  GN.e = e; msg('🧞 The sky turns red… Mr Geeny has come for souls', 4500); return e;
}
const GNFX = [];
function gnFx(mesh, life, up) { scene.add(mesh); GNFX.push({ mesh, t: 0, life, up }); return mesh; }
const gnGlow = (c, o = 0.85) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
function gnRing(p, c, size, y = 0.2) { const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.12, 6, 40), gnGlow(c)); m.rotation.x = Math.PI / 2; m.position.set(p.x, p.y + y, p.z); gnFx(m, 0.9, (o, k) => { o.scale.setScalar(1 + k * size); o.material.opacity = 1 - k; }); }
function gnBits(p, c, n) { for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.12 + Math.random() * 0.18), gnGlow(c)); m.position.set(p.x, p.y + 0.6, p.z); const v = new V3((Math.random() - 0.5) * 12, Math.random() * 9, (Math.random() - 0.5) * 12); gnFx(m, 0.8 + Math.random() * 0.6, (o, k, dt) => { v.y -= 12 * dt; o.position.addScaledVector(v, dt); o.material.opacity = 1 - k; }); } }
function gnFlash() { if (!GN.veil) { const d = document.createElement('div'); d.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:5;background:radial-gradient(transparent 35%, #a00000);opacity:0;transition:opacity .4s'; document.body.appendChild(d); GN.veil = d; } GN.veil.style.opacity = 0.75; GN.red = 1.6; }
function gnPeople(at, r) { return citizens.filter(c => rgTakeable(c) && dist2(c.pos, at) < r); }
function gnHarm(at, r, dmg) {   // everyone else near the blast: thugs, you and Nightjar
  for (const t of THUGS.list) if (!t.dead && !t.tied && dist2(t.pos, at) < r) damageEnemy(t, 45, true);
  if (dist2(P.pos, at) < r && !inCar) { P.hp = Math.max(1, P.hp - dmg); hud(); }
  if (NJ.on && !NJ.dead && dist2(NJ.e.pos, at) < r) njHurt(dmg);
}
function gnHold(c, life, up) {   // pin a townsperson for a moment, then let them go
  c.taken = true; const sy = c.g.scale.y, y = c.pos.y, m = new THREE.Group(); let done = false;
  gnFx(m, life, (o, k, dt) => { up(c, k, dt, y, sy); if (k >= 1 && !done) { done = true; c.taken = false; c.g.scale.y = sy; c.g.position.y = y; c.g.rotation.x = 0; c.fleeT = 6; } });
}
const GN_POWERS = [
  ['SAND PIT', (e, at) => {
    for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.RingGeometry(i * 1.6 + 0.3, i * 1.6 + 1.7, 40), new THREE.MeshLambertMaterial({ color: [0x6b4a1e, 0x946a2c, 0xc9973f, 0xe6c372][i], side: THREE.DoubleSide })); m.rotation.x = -Math.PI / 2; m.position.set(at.x, at.y + 0.08 + i * 0.01, at.z); gnFx(m, 4, (o, k, dt) => { o.rotation.z += dt * (5 - i); o.scale.setScalar(Math.max(0.01, Math.min(1, k * 6, (1 - k) * 6))); }); }
    for (const c of gnPeople(at, 7)) gnHold(c, 4, (c, k, dt, y) => { c.g.position.y = y - Math.min(1, k * 1.6, (1 - k) * 4) * 1.5; c.g.rotation.y += dt * 4; });
    gnBits(at, 0xe6c372, 40); gnHarm(at, 7, 18); }],
  ['GRAVITY CURSE', (e, at) => {
    for (const h of [0.2, 1.5, 3]) gnRing(at, 0x8844ff, 11, h);
    for (const c of gnPeople(at, 11)) { gnRing(c.pos, 0x6688ff, 1.5); gnHold(c, 3, (c, k, dt, y, sy) => { c.g.scale.y = sy * (k < 0.85 ? 0.4 : 1); }); }
    gnHarm(at, 11, 22); }],
  ['THUNDER BOMB', (e, at) => {
    const from = new V3(e.pos.x, e.pos.y + 6, e.pos.z), to = at.clone(), orb = new THREE.Mesh(new THREE.IcosahedronGeometry(1.2, 1), gnGlow(0xff6a00)); let hit = false; orb.position.copy(from);
    gnFx(orb, 1.2, (o, k) => { const u = Math.max(0, (k - 0.55) / 0.4); o.position.lerpVectors(from, to, Math.min(1, u * u)); o.scale.setScalar(0.2 + Math.min(1, k * 2));
      if (u >= 1 && !hit) { hit = true; o.visible = false; gnFlash(); gnRing(to, 0xffaa33, 12); gnRing(to, 0xffffff, 7, 1); gnBits(to, 0xffaa22, 60);
        let p = new V3(to.x, to.y + 22, to.z); for (let i = 1; i <= 8; i++) { const q = new V3(to.x + (i < 8 ? Math.random() * 3 - 1.5 : 0), to.y + 22 - i * 2.75, to.z + (i < 8 ? Math.random() * 3 - 1.5 : 0)), b = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.25, p.distanceTo(q)), gnGlow(0xaaddff)); b.position.copy(p).add(q).multiplyScalar(0.5); b.lookAt(q); gnFx(b, 0.35, () => {}); p = q; }
        for (const c of gnPeople(to, 9)) { c.downT = 4; c.sit = false; citizenSay(c, pick(['Aaah!', 'Run!', 'Help us!'])); } gnHarm(to, 9, 30); } }); }],
  ['SOUL HARVEST', (e) => {
    const list = gnPeople(e.pos, 18).slice(0, Math.min(3, 6 - GN.souls.length));
    for (const c of list) { const from = c.pos.clone(); c.taken = true; c.g.rotation.x = -1.45; c.g.position.y = 0.3; const H = gnShadow(); H.g.position.set(c.pos.x, 0, c.pos.z); GN.souls.push({ c, H, from, cd: 1 }); gnRing(c.pos, 0xa855ff, 3); gnBits(c.pos, 0xa855ff, 20); } }]
];
function gnUlt(e, dt) {   // returns true while he is casting a great power
  if (e.power) { e.power.t += dt; if (e.power.t < 1) return true; const [name, run] = GN_POWERS[e.power.i]; run(e, e.power.at); gnFlash(); e.power = null; e.pw = 4; return false; }
  if ((e.pw -= dt) > 0 || e.cast) return false;
  const nj = NJ.on && !NJ.dead && dist2(NJ.e.pos, e.pos) < 30 ? NJ.e.pos : null, c = gnPeople(e.pos, 30)[0];
  const t = nj || (dist2(P.pos, e.pos) < 30 ? P.pos : c && c.pos); if (!t) return false;
  const i = e.pn++ % GN_POWERS.length; e.power = { i, t: 0, at: t.clone() }; e.alarm = true; if (!NJ.dead && !NJ.wounded) NJ.duty = 90;
  msg('🔥 Mr Geeny unleashes ' + GN_POWERS[i][0] + '!', 3000); gnRing(e.pos, 0xff2200, 5); gnBits(e.pos, 0xff3300, 25); return true;
}
function gnFxTick(dt) {
  for (let i = GNFX.length - 1; i >= 0; i--) { const f = GNFX[i]; f.t += dt; const k = Math.min(1, f.t / f.life); f.up(f.mesh, k, dt); if (k >= 1) { scene.remove(f.mesh); GNFX.splice(i, 1); } }
  if (GN.veil && GN.red > 0 && (GN.red -= dt) <= 0) GN.veil.style.opacity = 0;
}
function gnFree() {
  for (const s of GN.souls) { scene.remove(s.H.g); const c = s.c; c.taken = false; c.g.rotation.x = 0; c.pos.copy(s.from); c.g.position.copy(s.from); }
  if (GN.souls.length) msg('✨ The stolen souls return to their bodies', 3500); GN.souls = [];
}
function gnRemove() { const e = GN.e; if (!e) return; if (e.prey) { e.prey.taken = false; e.prey = null; } arrRemove(e); GN.e = null; gnFree(); }
function gnStep(e, dt) {
  const t = performance.now() / 1000, near = dist2(P.pos, e.pos) < 10 && !inCar;
  let goal = null, mv = 0;
  e.cd -= dt;
  if (gnUlt(e, dt)) { e.mesh.position.copy(e.pos); e.R.step(dt, t, 0, 0, true); return; }
  if (e.hp < 800) { msg('Mr Geeny: "You have not seen the last of me!"', 4000); return gnRemove(); }
  if (!e.prey && e.cd <= 0 && GN.souls.length < 6) { let best = 400; for (const c of citizens) if (rgTakeable(c)) { const q = dist2(c.pos, e.pos); if (q < best) { best = q; e.prey = c; } } }
  if (e.prey && !e.cast && !rgTakeable(e.prey)) e.prey = null;
  if (e.prey) goal = e.prey.pos; else if (dist2(P.pos, e.pos) > 4) goal = P.pos;
  const d = goal ? Math.hypot(goal.x - e.pos.x, goal.z - e.pos.z) : 0;
  if (e.prey && d < 3.5) {
    const c = e.prey; e.cast += dt; c.taken = true; c.g.position.y = Math.min(1.4, e.cast * 1.6);
    if (e.cast > 1) { const from = c.pos.clone(); c.g.position.y = 0.3; c.g.rotation.x = -1.45; const H = gnShadow(); H.g.position.set(c.pos.x, 0, c.pos.z); GN.souls.push({ c, H, from, cd: 1 }); e.prey = null; e.cast = 0; e.cd = 3; msg('👻 A soul rises as his shadow (' + GN.souls.length + '/6)', 3000); }
  } else if (goal && d > 2.5) {
    const s = Math.min(d, 9 * dt); e.pos.x += (goal.x - e.pos.x) / d * s; e.pos.z += (goal.z - e.pos.z) / d * s; mv = 1;
    e.pos.y += (Math.max(0, njRoofAt(e.pos.x, e.pos.z)) - e.pos.y) * Math.min(1, dt * 3);
  }
  e.mesh.position.copy(e.pos); if (goal) e.mesh.rotation.y = Math.atan2(goal.x - e.pos.x, goal.z - e.pos.z);
  e.R.step(dt, t, mv, mv, !!e.cast);
  if (near && e.cd <= 5 && (e.hit = (e.hit || 0) - dt) <= 0) { e.hit = 3; P.hp = Math.max(1, P.hp - 8); hud(); sfxAt(e.pos, 'hit'); }
  GN.souls.forEach((s, i) => {
    const g = s.H.g, hunt = dist2(P.pos, g.position) < 12 && !inCar, a = i * 1.05, tx = hunt ? P.pos.x : e.pos.x + Math.cos(a) * 3, tz = hunt ? P.pos.z : e.pos.z + Math.sin(a) * 3;
    const dx = tx - g.position.x, dz = tz - g.position.z, q = Math.hypot(dx, dz), go = q > (hunt ? 1.4 : 0.4);
    if (go) { const v = Math.min(q, (hunt ? 7 : 10) * dt); g.position.x += dx / q * v; g.position.z += dz / q * v; g.rotation.y = Math.atan2(dx, dz); }
    const w = go ? Math.sin(t * 15 + i) * 0.7 : 0; s.H.lL.rotation.x = w; s.H.lR.rotation.x = -w; s.H.aL.rotation.x = -w;
    s.cd -= dt; const stab = hunt && !go; s.H.aR.rotation.x = stab ? -1.4 + Math.sin(t * 8) * 0.6 : w;
    if (stab && s.cd <= 0) { s.cd = 2.5; P.hp = Math.max(1, P.hp - 3); hud(); }
  });
}
function geenyTick(dt) {
  gnFxTick(dt);
  if (GN.e && (GN.e.dead || !enemies.includes(GN.e))) { GN.e = null; gnFree(); msg('Mr Geeny is defeated!', 4000); }
  const night = dayLight < 0.3; if (night && !GN.night) { GN.visited = false; GN.wait = 0; } GN.night = night;
  if (PL.on) return;
  if (night && !GN.e && !GN.visited && !RG.e && ARR.total >= 5) { GN.wait += dt; if (GN.wait > 45) { GN.visited = true; GN.call = false; gnSpawn(P.pos.x + 14, P.pos.z + 14); } }
  if (GN.e && !night && !GN.call) { msg('Dawn drives Mr Geeny back into hiding', 3500); gnRemove(); }
}
function gnToggle() { if (MW.paused) return; if (GN.e) { gnRemove(); msg('Mr Geeny vanishes', 2000); } else { GN.call = true; gnSpawn(P.pos.x + 9, P.pos.z + 9); } }
addEventListener('keydown', ev => { if (ev.code === 'KeyU' && !/INPUT|TEXTAREA/.test(ev.target && ev.target.tagName)) gnToggle(); });
{ const b = document.createElement('button'); b.textContent = '🧞'; b.title = 'Call Mr Geeny (U)'; b.style.cssText = 'position:fixed;left:8px;top:42%;z-index:50;font-size:22px;padding:6px 9px;border-radius:10px;border:1px solid #f4c430;background:#2a0a18'; b.onclick = () => { gnToggle(); b.blur(); }; document.body.appendChild(b); }
MW.geeny = GN; MW.gnSpawn = gnSpawn;
