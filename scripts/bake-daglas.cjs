const T=require('three'),fs=require('fs');
const U='/mnt/user-data/uploads/',O='/mnt/user-data/outputs/';
const SRC={family:U+'3D_Family_Car',taxi:U+'3D_Taxi',police:U+'3D_Police_Car',lorry:U+'3D_Lorry',van:U+'3D_Van',ambulance:O+'3D_Ambulance',firetruck:O+'3D_Fire_Truck',sports:O+'3D_Sports_Car',suv:O+'3D_SUV',matatu:O+'3D_Matatu',bus:O+'3D_Bus',bed:O+'3D_Bed'};
const out={},decals=[];
const cap=(n,lim)=>{const B=T[n];T[n]=class extends B{constructor(...a){lim.forEach((l,i)=>{if(l&&a[i]!==undefined&&typeof a[i]=='number')a[i]=Math.min(a[i],l)});super(...a)}}};
cap('BoxGeometry',[0,0,0,6,4,6]);cap('SphereGeometry',[0,10,8]);cap('CylinderGeometry',[0,0,0,10]);cap('TorusGeometry',[0,0,8,16]);cap('ConeGeometry',[0,0,10]);cap('CircleGeometry',[0,14]);
const EG=T.ExtrudeGeometry;T.ExtrudeGeometry=class extends EG{constructor(s,o){super(s,Object.assign({},o,{curveSegments:5,bevelSegments:Math.min(2,o.bevelSegments||2)}))}};
function el(){const ops=[];const ctx=new Proxy({},{get:(t,k)=>(...a)=>{ops.push([k,...a]);return {addColorStop(){}}},set:(t,k,v)=>{ops.push(['=',k,v]);return true}});
 const e={style:{},dataset:{},ops,append(){},prepend(){},setAttribute(){},addEventListener(){},appendChild(){},querySelectorAll:()=>[],getContext:()=>ctx,classList:{add(){},toggle(){}}};return e}
T.WebGLRenderer=function(){return{shadowMap:{},domElement:el(),setSize(){},setPixelRatio(){},render(){}}};
T.PMREMGenerator=function(){const t={texture:null};return{fromScene:()=>t,compileEquirectangularShader(){},dispose(){}}};
SRC.boda=O+'3D_Boda_Boda';
SRC.tractor=O+'3D_Tractor';SRC.trailer=O+'3D_Tractor';
for(const [name,file] of Object.entries(SRC)){
 const h=fs.readFileSync(file+'.html','utf8'),a=h.lastIndexOf('<script'),code=h.slice(h.indexOf('>',a)+1,h.lastIndexOf('</script>'));
 const ids={};for(const m of h.matchAll(/id="(\w+)"/g))ids[m[1]]=el();
 const env=Object.assign({THREE:T,document:{createElement:el,body:el(),querySelectorAll:()=>[],getElementById:i=>ids[i],querySelector:()=>el(),addEventListener(){}},window:{},innerWidth:400,innerHeight:800,devicePixelRatio:1,localStorage:{getItem:()=>null,setItem(){}},addEventListener(){},requestAnimationFrame(){},dispatchEvent(){},performance:{now:()=>0},CustomEvent:function(){},AudioContext:function(){},navigator:{}},ids);
 const want=name=='bed'?'(drape(0,0,0,0),{root:bed,parts:{}})':'{root:car,paint,wheels,parts:{hood:bonnet,trunk:boot,doorL:doors.find(d=>d.side<0).g,doorR:doors.find(d=>d.side>0).g}}';
 const W2=name=='boda'?'(rider.visible=false,pass.visible=false,{root:bike,paint,wheels:[front,rear].map((w,i)=>({s:w.s,front:!i})),parts:{}})':want;
 const W3=name=='tractor'?'{root:car,paint,wheels,parts:{driver:man}}':name=='trailer'?'{root:trailer,parts:{}}':W2;
 const r=new Function(...Object.keys(env),/\}\)\(\);\s*$/.test(code)?code.replace(/\}\)\(\);\s*$/,';globalThis.__B='+W3+'})();')+';return globalThis.__B':code+';return '+W3)(...Object.values(env));
 out[name]=bake(r);console.log(name,JSON.stringify(out[name]).length)}
function bake({root,paint,wheels=[],parts}){
 root.updateMatrixWorld(true);const bb=new T.Box3(),meshes=[];
 (function walk(o){if(!o.visible)return;const m=o.material;if(o.isMesh&&!(m.isMeshBasicMaterial&&m.transparent&&!m.map)){meshes.push(o);}o.children.forEach(walk)})(root);
 const pivots={...parts};wheels.forEach((w,i)=>pivots['w'+i]=w.s);
 const pos={};for(const k in pivots)pos[k]=pivots[k].getWorldPosition(new T.Vector3());
 const G={},V=new T.Vector3(),N=new T.Vector3();
 const finite=new Set();for(const me of meshes){let key='body';for(let p=me;p;p=p.parent){const k=Object.keys(pivots).find(k=>pivots[k]===p);if(k){key=k;break}}
  const m=me.material,g=me.geometry,P=g.attributes.position,nm=new T.Matrix3().getNormalMatrix(me.matrixWorld),o=pos[key]||new T.Vector3();
  let kind=m===paint?'paint':m.map&&m.map.image&&m.map.image.ops?'d'+dec(m.map.image):m.transparent?'glass':'solid';
  const part=G[key]=G[key]||{},b=part[kind]=part[kind]||{p:[],n:[],c:[],u:[],i:[]},base=b.p.length/3,c=m.color;
  if(!g.attributes.normal)g.computeVertexNormals();
  for(let i=0;i<P.count;i++){V.fromBufferAttribute(P,i).applyMatrix4(me.matrixWorld).sub(o);b.p.push(V.x,V.y,V.z);N.fromBufferAttribute(g.attributes.normal,i).applyMatrix3(nm).normalize();b.n.push(N.x,N.y,N.z);
   const vc=g.attributes.color;b.c.push(vc?vc.getX(i):c.r,vc?vc.getY(i):c.g,vc?vc.getZ(i):c.b);if(kind[0]=='d')b.u.push(g.attributes.uv.getX(i),g.attributes.uv.getY(i))}
  const I=g.index?g.index.array:[...Array(P.count).keys()],flip=me.matrixWorld.determinant()<0;
  for(let i=0;i<I.length;i+=3){const ok=[I[i],I[i+1],I[i+2]].every(j=>{V.fromBufferAttribute(P,j).applyMatrix4(me.matrixWorld);if(!isFinite(V.x+V.y+V.z))return false;if(!(m.map&&m.transparent))bb.expandByPoint(V);return true});if(ok)b.i.push(base+I[i],base+I[i+(flip?2:1)],base+I[i+(flip?1:2)])}}
 const enc=(A,x)=>Buffer.from(new A(x).buffer).toString('base64');
 for(const k in G)for(const t in G[k]){const b=G[k][t];G[k][t]={p:enc(Int16Array,b.p.map(v=>Math.round(v*1000))),n:enc(Int8Array,b.n.map(v=>Math.round(v*127))),c:enc(Uint8Array,b.c.map(v=>Math.round(v*255))),u:b.u.length?enc(Float32Array,b.u):'',i:enc(Uint32Array,b.i)}}
 const w0=wheels[0]&&new T.Box3().setFromObject(wheels[0].s);
 return {org:root.position.toArray(),min:bb.min.toArray(),max:bb.max.toArray(),wr:w0?(w0.max.y-w0.min.y)/2:0,pos:Object.fromEntries(Object.entries(pos).map(([k,v])=>[k,v.toArray()])),front:wheels.map(w=>w.front?1:0),paint:paint?paint.color.getHex():0,G}}
function dec(c){const s=JSON.stringify({w:c.width,h:c.height,ops:c.ops});let i=decals.indexOf(s);if(i<0)i=decals.push(s)-1;return i}
out.decals=decals.map(JSON.parse);
fs.writeFileSync('/home/claude/game/src/game/assets/daglas.json',JSON.stringify(out));
