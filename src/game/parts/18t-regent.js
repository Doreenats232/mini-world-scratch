// ---------- BRASS REGENT: an engineer the city blamed, back as Nightjar's arch-enemy. Comes at night after 3 arrests, or press K ----------
const RG = { e: null, seen: false, frame: null, night: false, call: false, leaving: 0 };
function rgBuild() {
const M=(c,me=.55,r=.38)=>new THREE.MeshStandardMaterial({color:c,flatShading:true,metalness:me,roughness:r}),G=c=>new THREE.MeshBasicMaterial({color:c});
const brass=M(0xd29a3e),dark=M(0x8a5a22),green=M(0x2f7d4a),deep=M(0x17452b,.3,.6),iron=M(0x34303c),steel=M(0xa9a6b4),lit=G(0xff8a1f),hot=G(0xffe0a0);
const hero=new THREE.Group();scene.add(hero);
function add(p,g,m,x=0,y=0,z=0,rx=0,ry=0,rz=0){const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.castShadow=o.receiveShadow=true;p.add(o);return o}
function ext(pts,d,b=.04){const sh=new THREE.Shape(pts.map(p=>new THREE.Vector2(p[0],p[1]))),g=new THREE.ExtrudeGeometry(sh,{depth:d,bevelThickness:b,bevelSize:b,bevelSegments:1});g.translate(0,0,-d/2);return g}
const B=(w,h,d,b=.04)=>ext([[-w/2+b,-h/2+b],[w/2-b,-h/2+b],[w/2-b,h/2-b],[-w/2+b,h/2-b]],Math.max(.01,d-2*b),b);
const C=(a,b,h,n=8)=>new THREE.CylinderGeometry(a,b,h,n),T=(r,t,n=24)=>new THREE.TorusGeometry(r,t,6,n),cone=(r,h,n=4)=>new THREE.ConeGeometry(r,h,n),ball=r=>new THREE.DodecahedronGeometry(r);
const rivet=(p,x,y,z,m=steel)=>add(p,ball(.035),m,x,y,z);
function cog(r,n){const pts=[];for(let i=0;i<n*4;i++){const a=i/(n*4)*Math.PI*2,q=i%4<2?r:r*.82;pts.push([Math.cos(a)*q,Math.sin(a)*q])}return ext(pts,.1,.02)}
[-1,1].forEach(s=>{const x=.42*s;
 add(hero,B(.44,.62,.46),deep,x,1.22);add(hero,B(.36,.5,.1),brass,x,1.25,.26);
 add(hero,C(.24,.24,.56),iron,x,.86,0,0,0,Math.PI/2);add(hero,cog(.2,8),dark,x+.3*s,.86,0,0,Math.PI/2);add(hero,cone(.2,.4),brass,x,.93,.3,.25,Math.PI/4);
 add(hero,C(.29,.4,.66,6),green,x,.52);[.76,.3].forEach(y=>add(hero,T(y>.5?.3:.38,.035,6),brass,x,y,0,Math.PI/2));
 add(hero,B(.62,.22,.8,.07),iron,x,.13,.1);add(hero,B(.5,.16,.3,.05),brass,x,.2,.38);[-.18,0,.18].forEach(d=>add(hero,cone(.07,.22),steel,x+d,.12,.57,Math.PI/2))});
add(hero,B(1.15,.34,.68),iron,0,1.62);add(hero,B(1.24,.14,.74),dark,0,1.78);add(hero,cog(.21,10),brass,0,1.76,.42);add(hero,ball(.08),lit,0,1.76,.49);
[-.42,-.14,.14,.42].forEach((x,i)=>{const h=i==1||i==2?.68:.54;add(hero,B(.24,h,.07),i%2?green:deep,x,1.55-h/2,.43,-.07);add(hero,B(.25,.07,.1),brass,x,1.56-h,.46);rivet(hero,x,1.48,.49)});
add(hero,C(.55,.5,.4,8),iron,0,1.98).scale.z=.65;[1.86,1.99,2.12].forEach(y=>add(hero,T(.54,.035,8),steel,0,y,0,Math.PI/2).scale.y=.66);
add(hero,C(.98,.66,.86,6),green,0,2.58,0,0,Math.PI/6).scale.z=.66;
[-1,1].forEach(s=>{add(hero,ext([[0,-.3],[.62*s,-.06],[.7*s,.34],[.08*s,.24]],.14),brass,.06*s,2.66,.55);
 add(hero,B(.08,.7,.06),dark,.3*s,2.4,.62,0,0,-.45*s);[[.66,2.9],[.6,2.68],[.18,2.82]].forEach(p=>rivet(hero,p[0]*s,p[1],.68))});
add(hero,C(.26,.26,.16,16),iron,0,2.55,.62,Math.PI/2);add(hero,C(.2,.2,.04,16),G(0x3a1402),0,2.55,.71,Math.PI/2);
const gear=add(hero,cog(.16,9),lit,0,2.55,.75),gear2=add(hero,cog(.08,7),hot,0,2.55,.82);gear.scale.z=gear2.scale.z=.4;add(hero,T(.27,.055),brass,0,2.55,.74);
add(hero,C(.42,.66,.2,8),brass,0,3.05).scale.z=.75;
[-1,1].forEach(s=>{const x=.42*s;add(hero,B(.34,.8,.3),iron,x,2.65,-.6);add(hero,C(.14,.18,.9),dark,x,3.3,-.62);[3.05,3.4,3.72].forEach(y=>add(hero,T(.17,.035,10),brass,x,y,-.62,Math.PI/2));add(hero,C(.12,.12,.05),lit,x,3.77,-.62)});
const head=new THREE.Group();head.position.y=3.42;hero.add(head);
add(head,C(.34,.29,.5,8),brass);add(head,C(.2,.34,.22,8),dark,0,.35);
add(head,B(.52,.17,.1),iron,0,.03,.29);add(head,B(.44,.055,.04),lit,0,.03,.35);add(head,B(.07,.05,.05),hot,0,.03,.36);
add(head,ext([[-.3,.12],[.3,.12],[.11,-.2],[0,-.3],[-.11,-.2]],.12),dark,0,-.12,.28);
add(head,B(.66,.09,.14),brass,0,.17,.27);add(head,B(.07,.34,.08),brass,0,.34,.3);
[-1,1].forEach(s=>{add(head,C(.13,.13,.09,8),iron,.34*s,0,0,0,0,Math.PI/2);add(head,cog(.1,7),brass,.4*s,0,0,0,Math.PI/2);
 add(head,cone(.11,.34),brass,.34*s,.3,0,0,0,-.9*s);add(head,cone(.075,.42),steel,.52*s,.56,0,0,0,-.2*s);[-.14,.14].forEach(a=>rivet(head,a*s*1.6+.02*s,-.08,.33))});
[[-.17,.42],[0,.62],[.17,.42]].forEach(([x,h])=>add(head,cone(.075,h),brass,x,.44+h/2));add(head,ball(.075),lit,0,.46,.19);
function arm(s){const a=new THREE.Group();a.position.set(1.12*s,2.92,0);hero.add(a);
 add(a,ball(.4),iron);add(a,new THREE.SphereGeometry(.56,8,4,0,Math.PI*2,0,Math.PI/2),green,.06*s,.02);add(a,T(.55,.06,8),brass,.06*s,.03,0,Math.PI/2);
 add(a,cog(.34,11),brass,.16*s,.1,.52);add(a,ball(.1),lit,.16*s,.1,.62);[-.22,.2].forEach((d,i)=>add(a,cone(.11,.44-i*.08),steel,(.12+d)*s,.6-i*.06,0,0,0,-(.25+i*.4)*s));
 add(a,B(.32,.5,.34),deep,.08*s,-.56);add(a,C(.19,.19,.42),steel,.1*s,-.84,0,Math.PI/2);
 add(a,C(.32,.22,.62,8),green,.1*s,-1.18);[[-.9,.33],[-1.44,.23]].forEach(([y,r])=>add(a,T(r,.045,8),brass,.1*s,y,0,Math.PI/2));
 add(a,cone(.09,.4),brass,.4*s,-1.02,0,0,0,-.8*s);add(a,B(.1,.3,.08),lit,.1*s,-1.18,.28);
 add(a,B(.36,.24,.34),iron,.1*s,-1.6);[-.12,0,.12].forEach(d=>{add(a,B(.1,.16,.13,.02),steel,.1*s+d,-1.77,.1);add(a,B(.09,.12,.11,.02),dark,.1*s+d,-1.9,.14,-.5)});add(a,B(.1,.2,.13,.02),steel,.1*s-.23*s,-1.66,.12,0,0,-.6*s);return a}
const left=arm(-1),right=arm(1),staff=new THREE.Group();staff.position.set(.1,-1.66,.25);right.add(staff);
add(staff,C(.065,.065,3),iron,0,.3);[-1.1,-.3,.3,1.1,1.6].forEach(y=>add(staff,T(.09,.035,8),brass,0,y,0,Math.PI/2));add(staff,cone(.1,.35),steel,0,-1.35,0,Math.PI);
const orb=add(staff,new THREE.OctahedronGeometry(.23),lit,0,2.1),ring=add(staff,cog(.42,12).clone(),brass,0,2.1),halo=add(staff,T(.3,.03),hot,0,2.1);
{const sh=new THREE.Shape();sh.absarc(0,0,.44,0,Math.PI*2);const h=new THREE.Path();h.absarc(0,0,.3,0,Math.PI*2,true);sh.holes.push(h);ring.geometry=new THREE.ExtrudeGeometry(sh,{depth:.08,bevelEnabled:false})}
for(let i=0;i<8;i++){const a=i*Math.PI/4;add(staff,cone(.06,.2),brass,Math.cos(a)*.52,2.1+Math.sin(a)*.52,.04,0,0,a-Math.PI/2)}
const legs=[-1,1].map(s=>{const g=new THREE.Group();g.position.set(.42*s,1.5,0);const parts=hero.children.filter(o=>o.position.x*s>.1&&o.position.y<1.45&&!(o.position.y>.9&&o.position.z>.4)&&o!==left&&o!==right);parts.forEach(o=>{o.position.sub(g.position);g.add(o)});hero.add(g);return g});
function joint(p,x,y,z,take){const j=new THREE.Group();j.position.set(x,y,z);p.children.filter(take).forEach(o=>{o.position.sub(j.position);j.add(o)});p.add(j);return j}
const knees=legs.map(g=>joint(g,0,-.64,0,o=>o.position.y<=-.55));
const elbows=[left,right].map((a,i)=>joint(a,i?.1:-.1,-.84,0,o=>o.position.y<-.85));
const wrists=elbows.map(e=>joint(e,0,-.66,0,o=>o.position.y<-.67));
let shoot=9;
function pose(dt){shoot+=dt;const k=Math.min(1,dt*10),to=(j,x)=>j.rotation.x+=(x-j.rotation.x)*k,s=Math.sin(step),c=Math.cos(step),walk=step?1:0;
 const lift=hit<.45?hit/.45:hit<.6?1:Math.max(0,1-(hit-.6)/.5),crouch=Math.max(sq,hit>.45&&hit<1.1?Math.sin((hit-.45)/.65*Math.PI):0);
 to(legs[0],walk*s*.45-crouch*.5);to(legs[1],-walk*s*.45-crouch*.5);
 to(knees[0],.06+air+walk*Math.max(0,-c)*.9+crouch*.95);to(knees[1],.06+air+walk*Math.max(0,c)*.9+crouch*.95);
 let ls=-walk*s*.35,le=-.3-walk*Math.max(0,s)*.35,rs=walk*s*.25,re=-.35;
 if(hit<1.1){rs=hit<.5?-2.3*lift:-2.3+1.6*Math.min(1,(hit-.5)/.12);re=hit<.5?-1.3*lift:-.25}
 if(punch<.5){const q=punch/.5;ls=q<.3?.5:-1.55*Math.min(1,(1-q)*2.5);le=q<.3?-2.1:-.05}
 if(shoot<1.3){ls=.6;le=-1.2;rs=.3;re=-1}left.rotation.z+=((shoot<1.3?-.55:0)-left.rotation.z)*k;right.rotation.z+=((shoot<1.3?.4:0)-right.rotation.z)*k;
 const f=Math.min(1,dt*(punch<.5||shoot<.4?26:10));
 left.rotation.x+=(ls-left.rotation.x)*f;elbows[0].rotation.x+=(le-elbows[0].rotation.x)*f;
 right.rotation.x+=(rs-right.rotation.x)*f;elbows[1].rotation.x+=(re-elbows[1].rotation.x)*f;
 to(wrists[0],punch<.5?-.15:.1);to(wrists[1],0);staff.rotation.x=-(right.rotation.x+elbows[1].rotation.x)*(hit<1.1?.45:1);
 hero.position.y=alt+walk*Math.abs(c)*.09-crouch*.38}

const glow=c=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.9,blending:THREE.AdditiveBlending,depthWrite:false});
wrists.forEach(w=>w.children.filter(o=>o!==staff).forEach(o=>w.remove(o)));
function bit(p,x,y,z){const g=new THREE.Group();g.position.set(x,y,z);p.add(g);return g}
const curls=[];
{const w=wrists[0];add(w,B(.14,.32,.4),iron,0,-.14,0);add(w,B(.05,.26,.36),brass,-.09,-.13,0);
 [-.15,-.05,.05,.15].forEach(z=>{add(w,ball(.055),brass,-.07,-.3,z);let p=w,y=-.31,x=0;[.15,.12,.1].forEach((len,n)=>{const j=bit(p,x,y,z&&p===w?z:0);add(j,B(.09,len,.085,.015),n%2?dark:steel,0,-len/2,0);add(j,ball(.04),iron,0,0,0);curls.push(j);p=j;y=-len;x=0})});
 const th=bit(w,.05,-.08,.22);th.rotation.set(-.5,0,.35);add(th,B(.11,.18,.11,.015),steel,0,-.09,0);const tip=bit(th,0,-.18,0);tip.rotation.z=.5;add(tip,B(.095,.13,.095,.015),dark,0,-.06,0)}
{const w=wrists[1];staff.position.set(0,-.2,.24);add(w,B(.36,.4,.14),iron,0,-.17,.07);add(w,B(.3,.3,.04),brass,0,-.16,-.02);
 [-.02,-.12,-.22,-.32].forEach(y=>{add(w,B(.09,.085,.26,.015),steel,.14,y,.18);add(w,ball(.058),brass,.16,y,.33);add(w,B(.24,.085,.09,.015),steel,.02,y,.35);add(w,ball(.04),iron,-.11,y,.34);add(w,B(.08,.085,.16,.015),dark,-.13,y,.26)});
 add(w,B(.11,.11,.24,.015),steel,-.17,.06,.14,0,-.2,0);add(w,ball(.055),brass,-.18,.06,.26);add(w,B(.22,.1,.09,.015),dark,-.07,.07,.3,0,0,.15)}
const ankles=knees.map(k=>joint(k,0,-.6,0,o=>o.position.y<-.58));
const glint=glow(0x7dffb0),ember=glow(0xffb347);
for(let i=0;i<34;i++){const a=i*.75,y=-.9+i*.075;add(staff,B(.035,.06,.035,.005),brass,Math.cos(a)*.085,y,Math.sin(a)*.085,0,-a,0)}
[-.75,.05,.75,1.4].forEach(y=>add(staff,new THREE.OctahedronGeometry(.055),glint,0,y,.09));
for(let i=0;i<4;i++){const p=bit(staff,0,2.1,0);p.rotation.y=i*Math.PI/2;add(p,cone(.07,.55),brass,.3,-.3,0,0,0,-.55);add(p,cone(.045,.5),steel,.42,.22,0,0,0,.35)}
add(staff,cone(.09,.6),ember,0,2.62);
const shards=[0,1,2,3,4].map(()=>add(staff,new THREE.OctahedronGeometry(.075),glint));
const aura=add(staff,ball(.42),glow(0x7dffb0),0,2.1);aura.material.opacity=.22;

  return { hero, legs, knees, ankles, left, right, elbows, staff, head, gear };
}
function rgStory() {
  try { if (localStorage.getItem('mw_regent_story')) return; localStorage.setItem('mw_regent_story', '1'); } catch (_) {}
  const box = document.createElement('div'); box.style.cssText = 'position:fixed;inset:0;z-index:9999;background:#000';
  const f = document.createElement('iframe'); f.src = 'regent-story.html#story'; f.style.cssText = 'width:100%;height:100%;border:0'; box.appendChild(f);
  const skip = document.createElement('button'); skip.textContent = 'Skip'; skip.style.cssText = 'position:absolute;right:12px;bottom:12px;padding:10px 18px'; box.appendChild(skip);
  const close = () => { box.remove(); RG.frame = null; removeEventListener('message', heard); };
  const heard = ev => { if (ev.data === 'rg-story-done') close(); };
  skip.onclick = close; addEventListener('message', heard); setTimeout(close, 60000); document.body.appendChild(box); RG.frame = box;
}
function rgSpawn(x, z) {
  mkEnemy.plain = true; mkEnemy(x, z); mkEnemy.plain = false;
  const e = enemies[enemies.length - 1]; e.mesh.children.forEach(m => m.visible = false); e.mesh.children.forEach(m => m.scale.multiplyScalar(1.6));
  const R = rgBuild(); R.hero.scale.setScalar(0.7); e.mesh.add(R.hero);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1, 0.08, 6, 36), new THREE.MeshBasicMaterial({ color: 0xff9a3a })); ring.rotation.x = Math.PI / 2; ring.visible = false; scene.add(ring);
  const bolt = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 1), new THREE.MeshBasicMaterial({ color: 0x35b8ff })); bolt.visible = false; scene.add(bolt);
  Object.assign(e, { regent: true, R, ring, bolt, hp: 3000, ph: 0, cd: 3, slam: 0, ray: 0, alt: 14, nj: 1 });
  e.pos.y = 14; RG.e = e; msg('⚙️ The Brass Regent has landed!', 4000); return e;
}
function rgRemove() { const e = RG.e; if (!e) return; rgDrop(e); scene.remove(e.ring); scene.remove(e.bolt); arrRemove(e); RG.e = null; RG.leaving = 0; }
function regentStep(e, dt) {
  // he hunts Nightjar; with no Nightjar to fight he prowls the town, and only turns on you if you get close
  const nj = NJ.on && !NJ.dead && !NJ.wounded && dist2(NJ.e.pos, e.pos) < 45 ? NJ.e : null, you = !nj && dist2(P.pos, e.pos) < 14;
  if (nj && e.prey) rgDrop(e);
  if (!nj && !you && !RG.leaving && rgRaid(e, dt)) return;
  if (!nj && !you && (!e.goal || Math.hypot(e.goal.x - e.pos.x, e.goal.z - e.pos.z) < 4)) e.goal = new V3((Math.random() - 0.5) * 160, 0, (Math.random() - 0.5) * 160);
  const foe = nj ? nj.pos : you ? P.pos : e.goal, dx = foe.x - e.pos.x, dz = foe.z - e.pos.z, d = Math.hypot(dx, dz) || 1, R = e.R;
  e.cd -= dt; e.ph += dt * 5;
  if (e.hp < 700 && !RG.leaving) { RG.leaving = 0.01; rgDrop(e); rgFree(); msg('The Regent: "This is not over." He flies off to repair.', 4000); }
  const fly = RG.leaving || d > 16 || (nj && nj.pos.y > 3), roof = njRoofAt(e.pos.x, e.pos.z);
  if (RG.leaving) { RG.leaving += dt; e.pos.y += 9 * dt; if (RG.leaving > 4) return rgRemove(); }
  else if (fly) { const goal = Math.max(roof + 3, foe.y + 2, 6); e.pos.y += Math.max(-9 * dt, Math.min(9 * dt, goal - e.pos.y)); const s = Math.min(d, 9 * dt); e.pos.x += dx / d * s; e.pos.z += dz / d * s; }
  else { const sp = d > 2.8 && !e.slam ? 2.4 : 0; phys(e, dx / d * sp, dz / d * sp, dt); }
  const walk = !fly && d > 2.8 && !e.slam ? 1 : 0, s = Math.sin(e.ph), c = Math.cos(e.ph);
  if (!RG.leaving && !e.slam && !e.ray && e.cd <= 0 && (nj || you) && d < 7) { e.slam = 0.001; e.cd = 4; } else if (!RG.leaving && !e.slam && !e.ray && e.cd <= 0 && (nj || you) && d < 30) { e.ray = 0.001; e.cd = 5; }
  if (e.slam) { const was = e.slam; e.slam += dt; if (was < 0.6 && e.slam >= 0.6) { sfxAt(e.pos, 'hit');
        if (dist2(P.pos, e.pos) < 7 && !inCar) { P.hp = Math.max(1, P.hp - 12); hud(); } if (nj && d < 7) njHurt(Math.random() < 0.5 ? 40 : 10); }
    e.ring.visible = e.slam > 0.6 && e.slam < 1.3; e.ring.position.set(e.pos.x, e.pos.y + 0.15, e.pos.z); e.ring.scale.setScalar(1 + Math.max(0, e.slam - 0.6) * 9); if (e.slam > 1.4) { e.slam = 0; e.ring.visible = false; } }
  if (e.ray) { const was = e.ray; e.ray += dt; const from = new V3(e.pos.x + dx / d * 0.7, e.pos.y + 1.8, e.pos.z + dz / d * 0.7), to = new V3(foe.x, foe.y + 1.2, foe.z);
    e.bolt.visible = e.ray > 0.6; e.bolt.material.color.setHex(Math.random() < 0.5 ? 0x35b8ff : 0xff8a1f); e.bolt.position.copy(from).add(to).multiplyScalar(0.5); e.bolt.position.y += (Math.random() - 0.5) * 0.3; e.bolt.scale.set(1 + Math.random(), 1 + Math.random(), from.distanceTo(to)); e.bolt.lookAt(to);
    if (was < 0.6 && e.ray >= 0.6) { if (nj) njHurt(Math.random() < 0.5 ? 30 : 8); else if (you && !inCar) { P.hp = Math.max(1, P.hp - 10); hud(); } }
    if (e.ray > 1) { e.ray = 0; e.bolt.visible = false; } }
  const k = Math.min(1, dt * 10), to = (j, x) => j.rotation.x += (x - j.rotation.x) * k, q = e.slam ? Math.min(1, e.slam / 0.5) : 0, hit = e.slam > 0.6 ? 1 : 0;
  to(R.legs[0], fly ? -0.3 : walk * s * 0.45 - hit * 0.6); to(R.legs[1], fly ? 0.3 : -walk * s * 0.45 + hit * 0.4);
  to(R.knees[0], fly ? 0.8 : 0.08 + walk * Math.max(0, -c) * 0.9 + hit * 0.9); to(R.knees[1], fly ? 0.4 : 0.08 + walk * Math.max(0, c) * 0.9 + hit * 0.5);
  to(R.right, e.slam ? (hit ? -0.7 : -2.4 * q) : -0.1 + walk * s * 0.2); to(R.elbows[1], e.slam && !hit ? -1.2 : -0.35);
  to(R.left, e.ray ? 0.5 : -walk * s * 0.3); to(R.elbows[0], e.ray ? -0.7 : -0.3);
  R.staff.rotation.x = -(R.right.rotation.x + R.elbows[1].rotation.x) * 0.6;
  e.mesh.position.copy(e.pos); e.mesh.position.y -= hit && !fly ? 0.2 : 0; e.mesh.rotation.y = Math.atan2(dx, dz); e.mesh.rotation.x = fly && !RG.leaving ? 0.25 : 0;
}
function njDuel(dt, J) {   // returns true while Nightjar is fighting the Regent
  const b = njBoss(); if (!njSees() || NJ.wounded || b.dead) { NJ.duel = null; return false; }
  const n = NJ.e, p = n.pos, dx = b.pos.x - p.x, dz = b.pos.z - p.z, d = Math.hypot(dx, dz) || 1;
  if (ARR.job) { if (ARR.job.e.tied) ARR.held.push(ARR.job.e); ARR.job = null; }
  const D = NJ.duel || (NJ.duel = { t: 0, hits: 0 }); NJ.r = null; NJ.act = null; NJ.gliding = false; NJ.yaw = Math.atan2(dx, dz); njChain(J);
  if (d > 2.4 || Math.abs(b.pos.y - p.y) > 2.5) {   // close in, rising over roofs and up to him if he is flying
    const step = Math.min(Math.max(0, d - 1.8), 12 * dt); p.x += dx / d * step; p.z += dz / d * step; const want = Math.max(njRoofAt(p.x, p.z), b.pos.y > 3 ? b.pos.y : 0); p.y += Math.max(-14 * dt, Math.min(14 * dt, want - p.y)); n.vel.set(0, 0, 0);
    NJ.ph += dt * 11; const s = Math.sin(NJ.ph), c = Math.cos(NJ.ph); D.t = 0; D.hits = 0;
    njPose(J, { spine: [0.3, 0, 0], shL: [-s, 0, 0.14], shR: [s, 0, -0.14], elL: [-1.4, 0, 0], elR: [-1.4, 0, 0], hpL: [s, 0, 0], hpR: [-s, 0, 0], knL: [0.1 + Math.max(0, -c) * 1.6, 0, 0], knR: [0.1 + Math.max(0, c) * 1.6, 0, 0] }, 0, dt); return true;
  }
  D.t += dt; n.vel.set(0, 0, 0); const beat = D.t / 0.55, k = Math.floor(beat) % 3, w = Math.sin((beat % 1) * Math.PI);
  njPose(J, { spine: [0.15, k === 0 ? -0.5 * w : k === 1 ? 0.5 * w : 0, 0], shL: [-0.75 - (k === 0 ? 1.2 * w : 0), 0, -0.1], shR: [-0.75 - (k === 1 ? 1.2 * w : 0), 0, 0.1], elL: [-1.9 + (k === 0 ? 1.9 * w : 0), 0, 0], elR: [-1.9 + (k === 1 ? 1.9 * w : 0), 0, 0], hpR: [k === 2 ? -1.6 * w : 0.05, 0, 0], hpL: [-0.2, 0, 0], knL: [0.3, 0, 0], knR: [k === 2 ? 0 : 0.2, 0, 0] }, 0, dt, 1.68);
  if (Math.floor(beat + 0.5) > D.hits) { D.hits++; b.hp -= 55; sfxAt(b.pos, 'hit'); }
  return true;
}
// he hears a kidnapping from anywhere; otherwise he has to be close enough to see the Regent
const njBoss = () => RG.e || GN.e;
function njSees() { const b = njBoss(); return !!b && !(b === RG.e && RG.leaving) && (b.alarm || dist2(NJ.e.pos, b.pos) < 90); }
// ---------- kidnapping: with no Nightjar in sight the Regent attacks townspeople and locks them in his lair ----------
function rgLair() {
  if (RG.lair) return RG.lair;
  const spots = [[200, -200], [-200, -200], [200, 200], [-240, 60], [60, 260], [280, 0]];
  const [x, z] = spots.find(([x, z]) => { for (const b of solids.values()) if (b.max.x > x - 5 && b.min.x < x + 5 && b.max.z > z - 5 && b.min.z < z + 5 && b.max.y > 0.5) return false; return true; }) || spots[0];
  const g = new THREE.Group(), iron = new THREE.MeshLambertMaterial({ color: 0x3a3f46 });
  for (let i = -4; i <= 4; i++) for (const [px, pz] of [[i, -4], [i, 4], [-4, i], [4, i]]) { const bar = new THREE.Mesh(new THREE.BoxGeometry(0.15, 3, 0.15), iron); bar.position.set(px, 1.5, pz); g.add(bar); }
  const beam = new THREE.Mesh(new THREE.BoxGeometry(0.4, 40, 0.4), new THREE.MeshBasicMaterial({ color: 0x2fdc6a, transparent: true, opacity: 0.45 })); beam.position.y = 23; g.add(beam);
  g.position.set(x, 0, z); scene.add(g); return RG.lair = { x, z, held: [] };
}
function rgDrop(e) { const c = e.prey; if (!c) return; e.prey = null; c.taken = false; c.pos.set(e.pos.x, 0, e.pos.z); c.g.position.copy(c.pos); c.g.rotation.x = 0; c.fleeT = 6; }
function rgFree() { const L = RG.lair; if (!L || !L.held.length) return; const n = L.held.length; for (const h of L.held) { h.c.taken = false; h.c.pos.copy(h.from); h.c.g.position.copy(h.from); h.c.g.rotation.x = 0; } L.held = []; msg('🔓 ' + n + ' kidnapped ' + (n > 1 ? 'people are' : 'person is') + ' free', 3500); }
function rgFly(e, x, y, z, dt) { const dx = x - e.pos.x, dz = z - e.pos.z, d = Math.hypot(dx, dz) || 1, s = Math.min(d, 11 * dt); e.pos.x += dx / d * s; e.pos.z += dz / d * s; e.pos.y += Math.max(-9 * dt, Math.min(9 * dt, Math.max(y, njRoofAt(e.pos.x, e.pos.z) + 3) - e.pos.y)); e.mesh.position.copy(e.pos); e.mesh.rotation.set(0.25, Math.atan2(dx, dz), 0); return d; }
const rgTakeable = c => !c.dead && !c.taken && !c.hidden && !c.indoor && c.job !== 'kid';
function rgRaid(e, dt) {   // returns true while he is after someone or carrying them off
  const L = rgLair(); e.ring.visible = e.bolt.visible = false; e.slam = e.ray = 0;
  if (e.prey) {
    const c = e.prey, d = rgFly(e, L.x, 9, L.z, dt); c.pos.set(e.pos.x, Math.max(0, e.pos.y - 1.2), e.pos.z); c.g.position.copy(c.pos); c.g.rotation.x = -1.2;
    if (d < 1) { const i = L.held.length; c.pos.set(L.x - 2 + (i % 3) * 2, 0, L.z - 1 + Math.floor(i / 3) * 2); c.g.position.copy(c.pos); c.g.rotation.x = 0; L.held.push({ c, from: e.from }); e.prey = null; e.rest = 8; }
    return true;
  }
  if ((e.rest = (e.rest || 0) - dt) > 0 || L.held.length >= 4) return false;
  let v = null, best = 90; for (const c of citizens) if (rgTakeable(c)) { const q = dist2(c.pos, e.pos); if (q < best) { best = q; v = c; } }
  if (!v) return false;
  if (rgFly(e, v.pos.x, 0, v.pos.z, dt) < 2.2 && e.pos.y < 4) {
    sfxAt(e.pos, 'hit'); for (const c of citizens) if (rgTakeable(c) && dist2(c.pos, e.pos) < 7) { c.downT = 3; c.sit = false; citizenSay(c, pick(['Help!', 'Aaah!', 'Somebody stop him!'])); }
    e.from = v.pos.clone(); v.taken = true; e.prey = v; e.alarm = true; if (!NJ.dead && !NJ.wounded) NJ.duty = 75; msg('🚨 The Regent has kidnapped someone! Look for the green beam', 4500);
  }
  return true;
}
MW.spawnRegent = rgSpawn;
function regentTick(dt) {
  if (RG.lair && RG.lair.held.length && dist2(P.pos, RG.lair) < 6) rgFree();
  if (RG.e && (RG.e.dead || !enemies.includes(RG.e))) RG.e = null;
  const night = dayLight < 0.3; if (night && !RG.night) RG.visited = false; RG.night = night;
  if (PL.on && PL.id !== 'harbor') return;
  if (!RG.e && night && !RG.visited && ARR.total >= 3) { RG.visited = true; rgStory(); rgSpawn(P.pos.x + 12, P.pos.z + 12); }
  if (RG.e && !night && !RG.call && !RG.leaving) RG.leaving = 0.01;
}
addEventListener('keydown', ev => { if (ev.code !== 'KeyK' || MW.paused || /INPUT|TEXTAREA/.test(ev.target && ev.target.tagName)) return; if (RG.e) { RG.call = false; rgRemove(); msg('The Regent leaves', 2000); } else { RG.call = true; if (ev.shiftKey) try { localStorage.removeItem('mw_regent_story'); } catch (_) {} rgStory(); rgSpawn(P.pos.x + 8, P.pos.z + 8); } });
MW.regent = RG; MW.rgSpawn = rgSpawn;
