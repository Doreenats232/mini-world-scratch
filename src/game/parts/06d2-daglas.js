import DAG from './assets/daglas.json';
// ---------- Daglas's own vehicles and bed, baked from his preview pages by scripts/bake-daglas.cjs ----------
const _dagGeo = {}, _dagMat = {};
const _dagBytes = (s, A) => new A(Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer);
function dagGeos(name) {
  if (_dagGeo[name]) return _dagGeo[name];
  const out = {}, lin = new THREE.Color();
  for (const part in DAG[name].G) out[part] = Object.entries(DAG[name].G[part]).map(([kind, b]) => {
    const geo = new THREE.BufferGeometry(), c = Float32Array.from(_dagBytes(b.c, Uint8Array), v => v / 255);
    for (let i = 0; i < c.length; i += 3) { lin.setRGB(c[i], c[i + 1], c[i + 2], THREE.SRGBColorSpace); c[i] = lin.r; c[i + 1] = lin.g; c[i + 2] = lin.b; }
    geo.setAttribute('position', new THREE.BufferAttribute(Float32Array.from(_dagBytes(b.p, Int16Array), v => v / 1000), 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(_dagBytes(b.n, Int8Array), 3, true));
    geo.setAttribute('color', new THREE.BufferAttribute(c, 3));
    if (b.u) geo.setAttribute('uv', new THREE.BufferAttribute(_dagBytes(b.u, Float32Array), 2));
    geo.setIndex(new THREE.BufferAttribute(_dagBytes(b.i, Uint32Array), 1));
    return [kind, geo];
  });
  return (_dagGeo[name] = out);
}
function dagMat(kind, tint) {
  const key = kind + (kind === 'paint' && tint != null ? tint : '');
  if (_dagMat[key]) return _dagMat[key];
  let m;
  if (kind === 'glass') m = new THREE.MeshStandardMaterial({ vertexColors: true, transparent: true, opacity: 0.3, roughness: 0.08, metalness: 0.5, depthWrite: false, side: THREE.DoubleSide });
  else if (kind[0] === 'd') {                       // lettering and badges: replay the page's canvas drawing
    const d = DAG.decals[+kind.slice(1)], cv = document.createElement('canvas'); cv.width = d.w; cv.height = d.h; const x = cv.getContext('2d');
    for (const [k, ...a] of d.ops) { if (k === '=') x[a[0]] = a[1]; else if (typeof x[k] === 'function') x[k](...a); }
    const map = new THREE.CanvasTexture(cv); map.colorSpace = THREE.SRGBColorSpace;
    m = new THREE.MeshBasicMaterial({ map, transparent: true, alphaTest: 0.1, side: THREE.DoubleSide });
  } else if (kind === 'paint' && tint != null) m = new THREE.MeshStandardMaterial({ color: tint, roughness: 0.3, metalness: 0.35, side: THREE.DoubleSide });
  else m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.45, metalness: 0.25, side: THREE.DoubleSide });
  return (_dagMat[key] = m);
}
function dagPart(name, part, s, tint) {
  const g = new THREE.Group();
  for (const [kind, geo] of dagGeos(name)[part] || []) { const m = new THREE.Mesh(geo, dagMat(kind, tint)); m.scale.setScalar(s); m.userData.sharedGeo = true; m.userData.sharedMat = true; if (kind === 'paint') m.userData.role = 'paint'; if (kind === 'glass') m.userData.role = 'glass'; g.add(m); }
  return g;
}
const DAG_BIG = 1.25;                                    // cars a size up, so people fit inside
// game type -> [his model, length in the world, recolour to the car's colour?]
const DAGCARS = { sedan: ['family', 4.6, 1], sedan_sports: ['family', 4.6, 1], hatch: ['family', 4.2, 1], suv: ['suv', 4.8, 1], suv_luxury: ['suv', 4.9, 1],
  sport: ['sports', 4.5, 1], race: ['sports', 4.5, 1], taxi: ['taxi', 4.6], police: ['police', 4.7], ambulance: ['ambulance', 5.6], firetruck: ['firetruck', 6.4],
  van: ['van', 5.4, 1], delivery: ['van', 5.4, 1], delivery_flat: ['van', 5.4, 1], truck: ['lorry', 6.0, 1], truck_flat: ['lorry', 6.0, 1], garbage: ['lorry', 6.2, 1],
  matatu: ['matatu', 5.4], bus: ['bus', 7.6], tractor: ['tractor', 5.0],
  pickup: ['pickup', 5.0, 1], towtruck: ['towtruck', 6.2], tanker: ['tanker', 6.4] };
function mkDag(typeName, col) {
  const spec = DAGCARS[typeName]; if (!spec) return null;
  const [name, L0, recolour] = spec, L = L0 * DAG_BIG, d = DAG[name], s = L / (d.max[2] - d.min[2]), W = (d.max[0] - d.min[0]) * s;
  const off = new THREE.Vector3(-(d.min[0] + d.max[0]) / 2, -d.min[1], -(d.min[2] + d.max[2]) / 2);
  const tint = recolour ? col : null, g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const place = (part, parent) => { const p = dagPart(name, part, s, tint); p.position.fromArray(d.pos[part]).add(off).multiplyScalar(s); parent.add(p); return p; };
  const main = dagPart(name, 'body', s, tint); main.position.copy(off).multiplyScalar(s); body.add(main);
  const hood = d.pos.hood ? place('hood', body) : null, boot = d.pos.trunk ? place('trunk', body) : null;
  if (d.pos.driver) place('driver', body);
  const trunk = ['family', 'suv', 'sports', 'taxi', 'police'].includes(name) ? boot : null;   // vans and lorries have rear doors, not a lifting boot
  const doors = [['doorL', -1], ['doorR', 1]].filter(([p]) => d.pos[p]).map(([part, sx]) => ({ sx, pivot: place(part, body) }));
  const wheels = d.front.map((front, i) => { const pivot = new THREE.Group(), spin = dagPart(name, 'w' + i, s, null); pivot.position.fromArray(d.pos['w' + i]).add(off).multiplyScalar(s); pivot.add(spin); g.add(pivot); return { pivot, spin, front: !!front }; });
  g.add(new THREE.Mesh(new THREE.PlaneGeometry(2.6, 6).rotateX(-Math.PI / 2).translate(0, 0.05, L / 2 + 3.3), CARBEAM), new THREE.Mesh(new THREE.PlaneGeometry(W + 0.5, L + 0.5).rotateX(-Math.PI / 2).translate(0, 0.045, 0), CARSHADOW));
  CAR_TYPES[typeName] = { ...(CAR_TYPES[typeName] || CAR_TYPES.sedan), L, W, hoodL: L * 0.25 };
  return { g, body, wheels, wr: d.wr * s, hood, trunk, doors };
}
// his fridge, a bit taller than a person, with both French doors on their own hinges
function dagFridge(g) {
  const d = DAG.fridge, s = 2.2 / (d.max[1] - d.min[1]), off = new THREE.Vector3(-(d.min[0] + d.max[0]) / 2, -d.min[1], 0);
  const f = new THREE.Group(); f.position.z = -0.03 - 0.86 * s; g.add(f);
  const place = part => { const p = dagPart('fridge', part, s, null); p.position.fromArray(part === 'body' ? d.org : d.pos[part]).add(off).multiplyScalar(s); f.add(p); return p; };
  const main = dagPart('fridge', 'body', s, null); main.position.copy(off).multiplyScalar(s); f.add(main);
  g.userData.pivot = place('doorL'); g.userData.pivot2 = place('doorR');
}
// the bed, sized to the old bed's footprint (headboard at -z as before)
function dagBed(g) {
  const d = DAG.bed, sx = 1.8 / (d.max[0] - d.min[0]), sz = 1.95 / (d.max[2] - d.min[2]), bed = dagPart('bed', 'body', 1, null);
  bed.scale.set(sx, sx, sz); bed.position.set(-(d.min[0] + d.max[0]) / 2 * sx, -d.min[1] * sx, -(d.min[2] + d.max[2]) / 2 * sz); g.add(bed);
}
