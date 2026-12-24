// ---------- NIGHTJAR (chunk 2): the city's night guardian. Out after dark; press J to call him or send him off ----------
const NJ = { on: false, call: false, e: mkEnt(0, 1, 0, 0.4, 2.1), t: 0, tx: 0, tz: 0, ph: 0, act: null, next: 4, yaw: 0, g: null };
function njBuild() {
  const g = new THREE.Group(), M = c => new THREE.MeshLambertMaterial({ color: c, side: THREE.DoubleSide });
  const suit = M(0x3d4a66), dark = M(0x14182a), black = M(0x07070a), skin = M(0xb9805c), gold = M(0xe0a526), teal = M(0x22b5a5), amber = new THREE.MeshBasicMaterial({ color: 0xffb020 });
  const part = (p, w, h, d, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); p.add(o); return o; };
  const joint = (p, x, y, z = 0) => { const j = new THREE.Group(); j.position.set(x, y, z); p.add(j); return j; };
  const hips = joint(g, 0, 1.75); part(hips, 0.56, 0.24, 0.34, teal); part(hips, 0.6, 0.09, 0.36, gold, 0, 0.08, 0);
  const spine = joint(hips, 0, 0.12); part(spine, 0.7, 0.8, 0.38, suit, 0, 0.42, 0);
  [0, 1, 2].forEach(i => { part(spine, 0.34 - i * 0.08, 0.055, 0.03, gold, -0.02 + i * 0.04, 0.6 - i * 0.085, 0.205).rotation.z = 0.35; });
  [-0.34, 0.34].forEach(x => part(spine, 0.14, 0.14, 0.46, gold, x, 0.8, 0));
  const head = joint(spine, 0, 0.96); part(head, 0.48, 0.5, 0.44, skin, 0, 0.27, 0); part(head, 0.52, 0.16, 0.48, dark, 0, 0.49, 0); part(head, 0.52, 0.42, 0.08, dark, 0, 0.3, -0.22);
  part(head, 0.5, 0.12, 0.04, black, 0, 0.31, 0.22); [-0.1, 0.1].forEach(x => part(head, 0.06, 0.06, 0.03, amber, x, 0.31, 0.245)); part(head, 0.07, 0.14, 0.3, teal, 0, 0.63, -0.02);
  const J = { g, hips, spine, head };
  [['L', 1], ['R', -1]].forEach(([n, s]) => {
    const sh = joint(spine, 0.47 * s, 0.7), el = joint(sh, 0, -0.6); part(sh, 0.22, 0.32, 0.24, suit, 0, -0.08, 0); part(sh, 0.18, 0.34, 0.19, skin, 0, -0.4, 0);
    part(el, 0.2, 0.48, 0.21, dark, 0, -0.25, 0); part(el, 0.24, 0.22, 0.25, gold, 0, -0.33, 0); part(el, 0.17, 0.18, 0.18, skin, 0, -0.6, 0);
    const hp = joint(hips, 0.17 * s, -0.1), kn = joint(hp, 0, -0.78); part(hp, 0.25, 0.8, 0.27, suit, 0, -0.39, 0); part(kn, 0.23, 0.72, 0.25, suit, 0, -0.36, 0); part(kn, 0.27, 0.16, 0.4, dark, 0, -0.79, 0.07);
    part(hp, 0.14, 0.5, 0.17, M(0xd8dee8), 0.05 * s, -0.3, 0.22); part(hp, 0.29, 0.06, 0.32, black, 0, -0.18, 0);
    J['sh' + n] = sh; J['el' + n] = el; J['hp' + n] = hp; J['kn' + n] = kn;
  });
  g.scale.setScalar(0.68); scene.add(g);
  // cape: cloth pinned to the shoulders (world space)
  const CW = 7, CH = 10, geo = new THREE.PlaneGeometry(1, 1, CW - 1, CH - 1), cape = new THREE.Mesh(geo, black); cape.frustumCulled = false; scene.add(cape);
  return Object.assign(J, { cape, geo, CW, CH, pts: [], was: [], last: null });
}
function njCape(J, dt) {
  const { CW, CH, pts, was, spine } = J, pos = J.geo.attributes.position; if (!pos || pos.count < CW * CH) return;
  J.g.updateMatrixWorld(true);
  const home = i => { const k = Math.floor(i / CW) / (CH - 1); return spine.localToWorld(new V3((i % CW / (CW - 1) - 0.5) * (0.76 + k * 0.7), 0.8 - k * 2.5, -0.25 - k * 0.1)); };
  const top = home(3), fresh = !J.last || J.last.distanceTo(top) > 2; J.last = top.clone();
  const back = new V3(-Math.sin(NJ.yaw), 0, -Math.cos(NJ.yaw));
  for (let i = 0; i < CW * CH; i++) {
    if (fresh || i < CW) { pts[i] = home(i); if (fresh) was[i] = pts[i].clone(); continue; }
    const v = pts[i].clone().sub(was[i]).multiplyScalar(0.93); was[i].copy(pts[i]); pts[i].add(v); pts[i].y -= 7 * dt * dt;
  }
  if (NJ.gliding) { const fx = Math.sin(NJ.yaw), fz = Math.cos(NJ.yaw); for (let i = CW; i < CW * CH; i++) { const k = Math.floor(i / CW) / (CH - 1), s = (i % CW / (CW - 1) - 0.5) * (0.5 + k * 2.6), back2 = k * 1.7, wave = Math.sin(NJ.t * 9 - k * 5) * 0.08 * k;
      const goal = new V3(top.x + fz * s - fx * back2, top.y - k * 0.35 + wave, top.z - fx * s - fz * back2); pts[i].lerp(goal, Math.min(1, dt * 14)); was[i].copy(pts[i]); }
    for (let i = 0; i < CW * CH; i++) pos.setXYZ(i, pts[i].x, pts[i].y, pts[i].z); pos.needsUpdate = true; J.geo.computeVertexNormals(); return; }
  const tie = (a, b, len, pin) => { const d = pts[b].clone().sub(pts[a]), l = d.length() || 1; d.multiplyScalar((l - len) / l / (pin ? 1 : 2)); if (!pin) pts[a].add(d); pts[b].sub(d); };
  for (let n = 0; n < 4; n++) for (let i = 0; i < CW * CH; i++) { const k = Math.floor(i / CW) / (CH - 1); if (i >= CW && i % CW < CW - 1) tie(i, i + 1, (0.76 + k * 0.7) / (CW - 1) * 0.68); if (i < CW * (CH - 1)) tie(i, i + CW, 2.5 / (CH - 1) * 0.68, i < CW); }
  for (let i = CW; i < CW * CH; i++) {   // keep the cloth behind his back and above the ground
    const d = (pts[i].x - NJ.e.pos.x) * back.x + (pts[i].z - NJ.e.pos.z) * back.z; if (d < 0.18) { pts[i].x += back.x * (0.18 - d); pts[i].z += back.z * (0.18 - d); }
    if (pts[i].y < NJ.e.pos.y + 0.03) pts[i].y = NJ.e.pos.y + 0.03;
  }
  for (let i = 0; i < CW * CH; i++) pos.setXYZ(i, pts[i].x, pts[i].y, pts[i].z);
  pos.needsUpdate = true; J.geo.computeVertexNormals();
}
const NJ_ACTS = ['backflip', 'front flip', 'side flip', 'combo'];
// secret base: a hidden bunker far from everyone, on the first clear patch of ground found
function njBaseSpot() {
  for (const [x, z] of [[-430, 430], [430, 430], [-430, -430], [520, 300], [-520, 200], [300, 560]]) {
    let clear = true; for (const b of solids.values()) if (b.max.x > x - 12 && b.min.x < x + 12 && b.max.z > z - 12 && b.min.z < z + 12 && b.max.y > 0.5) { clear = false; break; }
    if (clear) return { x, z };
  }
  return { x: -430, z: 430 };
}
function njBaseBuild() {
  const b = NJ.base = njBaseSpot(), g = new THREE.Group(), M = c => new THREE.MeshLambertMaterial({ color: c });
  const add = (w, h, d, m, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); g.add(o); };
  const rock = M(0x4a4f57), dark = M(0x1b1f2b), gold = M(0xe0a526);
  add(14, 0.1, 12, dark, 0, 0.06, 0); add(14, 4, 1, rock, 0, 2, -6); add(1, 4, 8, rock, -7, 2, -2); add(1, 4, 8, rock, 7, 2, -2); add(15, 0.6, 8, rock, 0, 4.3, -2);   // cave-like shell, open front
  add(2.4, 0.5, 1.1, M(0xd8dee8), -4, 0.35, -4); add(0.7, 0.2, 1, M(0xffffff), -4.8, 0.7, -4);           // cot
  add(1.6, 1.1, 0.8, M(0xf2f2f2), -1.2, 0.6, -5); add(0.5, 0.15, 0.05, M(0xc0392b), -1.2, 0.8, -4.57); add(0.15, 0.5, 0.05, M(0xc0392b), -1.2, 0.8, -4.57);   // medical cabinet
  add(3, 0.9, 0.9, M(0x5b4632), 3.5, 0.45, -5); add(1.4, 0.9, 0.1, new THREE.MeshBasicMaterial({ color: 0x2ff5df }), 3.5, 1.5, -5.3);   // workbench + screen
  [1.6, 2.4, 3.2].forEach(x => add(0.25, 1.1, 0.15, gold, x + 2.5, 2.2, -5.4));                          // gear rack
  g.position.set(b.x, 0, b.z); scene.add(g);
}
const njNight = () => dayLight < 0.3 && !(dayT > 0.17 && dayT < 0.5);   // heads home before dawn breaks
function njAwake() { return true; }
// ---------- rooftops: chain up a wall, crouch and watch, glide on the cape to the next roof ----------
const njRoofAt = (x, z) => { let h = 0; for (const b of buildings) if (Math.abs(x - b.x) < b.w / 2 + 0.4 && Math.abs(z - b.z) < b.d / 2 + 0.4) h = Math.max(h, b.h); return h; };
function njWall(b, p) {   // the point on the ground just outside the wall nearest to him
  const hw = b.w / 2 + 0.9, hd = b.d / 2 + 0.9, dx = p.x - b.x, dz = p.z - b.z;
  return Math.abs(dx) / hw > Math.abs(dz) / hd ? { x: b.x + Math.sign(dx || 1) * hw, z: b.z + Math.max(-b.d / 2, Math.min(b.d / 2, dz)) } : { x: b.x + Math.max(-b.w / 2, Math.min(b.w / 2, dx)), z: b.z + Math.sign(dz || 1) * hd };
}
function njPick(from, near, not) { const list = buildings.filter(b => b !== not && b.h >= 9 && Math.hypot(b.x - from.x, b.z - from.z) < near); return list.length ? list[Math.floor(Math.random() * list.length)] : null; }
function njClimb(b) { const w = njWall(b, NJ.e.pos); NJ.r = { s: 'run', b, x: w.x, z: w.z, t: 0 }; }
function njGlide(x, y, z, b) { const p = NJ.e.pos, d = Math.hypot(x - p.x, z - p.z); NJ.r = { s: 'glide', b, x0: p.x, y0: p.y, z0: p.z, x, y, z, u: 0, T: Math.max(1.2, d / 13) }; NJ.yaw = Math.atan2(x - p.x, z - p.z); NJ.act = null; }
function njChain(J, top) {
  if (!J.links) { const m = new THREE.MeshLambertMaterial({ color: 0x9aa3b2 }); J.links = []; for (let i = 0; i < 60; i++) { const o = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.3, 0.07), m); scene.add(o); J.links.push(o); } }
  const p = NJ.e.pos, len = top ? Math.hypot(top.x - p.x, top.y - p.y - 1.6, top.z - p.z) : 0, n = Math.min(60, Math.ceil(len / 0.36));
  J.links.forEach((o, i) => { o.visible = i < n; if (!o.visible) return; const k = (i + 0.5) / n; o.position.set(p.x + (top.x - p.x) * k, p.y + 1.6 + (top.y - p.y - 1.6) * k, p.z + (top.z - p.z) * k); o.rotation.y = i % 2 * 1.57; });
}
function njPose(J, T, lean, dt, hipY = 1.75) {
  const k = Math.min(1, dt * 12);
  for (const n of ['spine', 'head', 'shL', 'shR', 'elL', 'elR', 'hpL', 'hpR', 'knL', 'knR']) { const r = J[n].rotation, a = T[n] || [0, 0, 0]; r.x += (a[0] - r.x) * k; r.y += (a[1] - r.y) * k; r.z += (a[2] - r.z) * k; }
  J.hips.position.y = hipY; J.hips.rotation.set(lean, 0, 0); J.g.position.copy(NJ.e.pos); J.g.rotation.y = NJ.yaw; njCape(J, Math.min(dt, 0.025));
}
function njRoof(dt, J, mode) {   // returns true while he is off the ground on his own path
  let r = NJ.r; const e = NJ.e, p = e.pos; NJ.gliding = false;
  if (mode === 'called') { NJ.r = null; njChain(J); return false; }
  if (!r) { if (mode === 'patrol' && (NJ.roofT = (NJ.roofT ?? 4) - dt) <= 0 && e.ground) { const b = njPick(p, 90); NJ.roofT = 8; if (b) njClimb(b); } return false; }
  if (r.s === 'run') { if (mode !== 'patrol') { NJ.r = null; return false; } NJ.tx = r.x; NJ.tz = r.z; r.t += dt; if (Math.hypot(r.x - p.x, r.z - p.z) < 2) { r.s = 'climb'; r.x = p.x; r.z = p.z; e.vel.set(0, 0, 0); NJ.act = null; } else if (r.t > 20) NJ.r = null; return false; }
  const b = r.b;
  if (r.s === 'climb') {
    p.y += 9 * dt; NJ.yaw = Math.atan2(b.x - p.x, b.z - p.z); njChain(J, { x: p.x, y: b.h + 0.4, z: p.z });
    const s = Math.sin(p.y * 3); njPose(J, { shL: [-2.7 - s * 0.3, 0, -0.1], shR: [-2.7 + s * 0.3, 0, 0.1], elL: [-0.3 - Math.max(0, s), 0, 0], elR: [-0.3 - Math.max(0, -s), 0, 0], hpL: [-0.7 - s * 0.6, 0, 0], hpR: [-0.7 + s * 0.6, 0, 0], knL: [1.2, 0, 0], knR: [1.2, 0, 0] }, 0.1, dt);
    if (p.y >= b.h + 0.2) { njChain(J); p.set(p.x + Math.sin(NJ.yaw) * 1.8, b.h, p.z + Math.cos(NJ.yaw) * 1.8); NJ.r = { s: 'perch', b, t: 2 + Math.random() * 2 }; }
    return true;
  }
  if (r.s === 'perch') {
    r.t -= dt; njPose(J, { spine: [0.45, 0, 0], head: [-0.2, Math.sin(NJ.t * 1.2) * 0.8, 0], hpL: [-1.6, 0, 0], hpR: [-0.3, 0, 0], knL: [1.7, 0, 0], knR: [1.9, 0, 0], shL: [-0.8, 0, 0.1], shR: [-0.2, 0, -0.2] }, 0, dt, 0.95);
    if (r.t <= 0) {
      const next = mode === 'patrol' ? njPick(p, 80, b) : null;
      if (next && next.h <= p.y + 3) njGlide(next.x, next.h, next.z, next);
      else { const goal = next || (mode === 'home' ? NJ.base : { x: 0, z: 0 }), dx = goal.x - p.x, dz = goal.z - p.z, d = Math.hypot(dx, dz) || 1, go = Math.min(d, Math.max(18, p.y * 1.6)), x = p.x + dx / d * go, z = p.z + dz / d * go; njGlide(x, njRoofAt(x, z), z, null); }
    }
    return true;
  }
  // glide: an arc that always stays above any roof in the way
  NJ.gliding = true; r.u = Math.min(1, r.u + dt / r.T); const u = r.u, x = r.x0 + (r.x - r.x0) * u, z = r.z0 + (r.z - r.z0) * u;
  let y = r.y0 + (r.y - r.y0) * u + Math.sin(Math.PI * u) * 3; const roof = njRoofAt(x, z); if (roof + 0.6 > y && u < 0.97) y = Math.min(roof + 0.6, p.y + 30 * dt);
  p.set(x, y, z);
  njPose(J, { shL: [-0.2, 0, 1.5], shR: [-0.2, 0, -1.5], hpL: [0.15, 0, 0.1], hpR: [0.15, 0, -0.1], knL: [0.3, 0, 0], knR: [0.3, 0, 0], head: [-0.7, 0, 0] }, Math.sin(Math.PI * u) * 1.1, dt);
  if (u >= 1) { p.y = r.y; e.vel.set(0, 0, 0); NJ.r = r.y > 2 ? { s: 'perch', b: r.b || { h: r.y }, t: 1.5 } : null; NJ.gliding = false; }
  return true;
}
function nightjarTick(dt) {
  const e = NJ.e, want = njAwake();
  if (!NJ.base) { njBaseBuild(); e.pos.set(NJ.base.x, 0.2, NJ.base.z + 1); NJ.hp = 300; }
  if (NJ.dead) NJ.on = true;
  if (want && !NJ.on) { e.vel.set(0, 0, 0); NJ.on = true; NJ.tx = e.pos.x; NJ.tz = e.pos.z; if (!NJ.g) NJ.g = njBuild(); NJ.g.last = null; }
  if (!want) NJ.on = false;
  if (!NJ.g) return; NJ.g.g.visible = NJ.g.cape.visible = NJ.on; if (!NJ.on) return;
  const J = NJ.g; dt = Math.min(dt, 0.05); NJ.t += dt;
  // his own job: patrol at night; if called by day, search for crimes for a while, then go back to base
  const foe = RG.e && !RG.leaving ? RG.e : null;
  if (NJ.duty > 0 && !ARR.job && !foe) { NJ.duty -= dt; if (NJ.duty <= 0 && !njNight() && !NJ.dead) msg('🦉 Nightjar found no trouble and heads back to base', 3000); }
  const mode = !NJ.wounded && (foe || njNight() || NJ.duty > 0) ? 'patrol' : 'home'; if (mode !== NJ.mode) { NJ.mode = mode; NJ.stuck = 0; NJ.tx = e.pos.x; NJ.tz = e.pos.z; }
  if (mode === 'home') { NJ.tx = NJ.base.x; NJ.tz = NJ.base.z - 1; if (dist2(e.pos, NJ.base) < 6) NJ.hp = Math.min(300, NJ.hp + dt * 6); }
  else if (Math.hypot(NJ.tx - e.pos.x, NJ.tz - e.pos.z) < 2) {   // next place to check: where gang members are, else around town
    const gang = THUGS.list.filter(t => !t.dead && !t.tied), g = gang.length && gang[Math.floor(Math.random() * gang.length)], c = g ? g.pos : NJ.duty > 0 && NJ.beat ? NJ.beat : { x: 0, z: 0 }, r = g ? 16 : 120;
    NJ.tx = c.x + (Math.random() - 0.5) * r; NJ.tz = c.z + (Math.random() - 0.5) * r; }
  if (njLife(dt, J)) return;
  if (njDuel(dt, J, mode)) return;
  if (njHunt(dt, J, mode)) return;
  if (njRoof(dt, J, mode)) return;
  const dx = NJ.tx - e.pos.x, dz = NJ.tz - e.pos.z, d = Math.hypot(dx, dz), sp = NJ.act || d < 1.6 ? 0 : d > 40 ? 14 : d > 7 ? 6 : 2.6;
  if (sp) NJ.yaw = Math.atan2(dx, dz);
  const ox = e.pos.x, oz = e.pos.z; phys(e, sp ? dx / d * sp : 0, sp ? dz / d * sp : 0, dt);
  const moved = Math.hypot(e.pos.x - ox, e.pos.z - oz);
  // blocked: leap higher and higher; if a wall still holds him, carry him past it (real climbing comes in chunk 4)
  if (sp && moved < sp * dt * 0.3) { NJ.stuck = (NJ.stuck || 0) + dt; if (e.ground) e.vel.y = 9; if (NJ.stuck > 0.6) { const ax = e.pos.x + dx / d * 2, az = e.pos.z + dz / d * 2, w = buildings.find(b => Math.abs(ax - b.x) < b.w / 2 + 0.5 && Math.abs(az - b.z) < b.d / 2 + 0.5); if (w) { njClimb(w); NJ.r.s = 'climb'; NJ.r.x = e.pos.x; NJ.r.z = e.pos.z; NJ.stuck = 0; } } if (NJ.stuck > 3) { e.pos.x += dx / d * 8; e.pos.z += dz / d * 8; e.pos.y = 25; NJ.stuck = 0; J.last = null; } } else if (sp) NJ.stuck = Math.max(0, (NJ.stuck || 0) - dt);
  NJ.next -= dt; if (!NJ.act && !sp && e.ground && NJ.next <= 0) { NJ.act = { k: NJ_ACTS[Math.floor(Math.random() * 4)], u: 0 }; NJ.next = 5 + Math.random() * 6; }
  // pose
  const T = {}, set = (n, x, y = 0, z = 0) => { T[n] = [x, y, z]; };
  ['spine', 'head', 'elL', 'elR', 'hpL', 'hpR', 'knL', 'knR'].forEach(n => set(n, 0)); set('shL', 0, 0, 0.12); set('shR', 0, 0, -0.12);
  let hipY = 1.75, flipX = 0, flipZ = 0;
  if (sp) { NJ.ph += dt * (sp > 4 ? 11 : 7.5); const s = Math.sin(NJ.ph), c = Math.cos(NJ.ph), a = sp > 4 ? 1 : 0.55; set('hpL', s * a); set('hpR', -s * a); set('knL', 0.1 + Math.max(0, -c) * 1.4); set('knR', 0.1 + Math.max(0, c) * 1.4); set('shL', -s * a, 0, 0.14); set('shR', s * a, 0, -0.14); set('elL', sp > 4 ? -1.4 : -0.4); set('elR', sp > 4 ? -1.4 : -0.4); set('spine', sp > 4 ? 0.3 : 0.07); hipY += Math.abs(c) * 0.08; }
  else set('spine', Math.sin(NJ.t * 1.7) * 0.03);
  if (NJ.act) {
    const A = NJ.act; A.u += dt / (A.k === 'combo' ? 1.5 : 1.1); const u = Math.min(1, A.u);
    if (A.k === 'combo') { const n = Math.floor(u * 3), w = Math.sin((u * 3 % 1) * Math.PI); set('shL', -0.75 - (n === 0 ? w * 1.2 : 0), 0, -0.1); set('shR', -0.75 - (n === 1 ? w * 1.2 : 0), 0, 0.1); set('elL', -1.9 + (n === 0 ? w * 1.9 : 0)); set('elR', -1.9 + (n === 1 ? w * 1.9 : 0)); if (n === 2) { set('hpR', -1.65 * w); set('spine', -0.3 * w); } hipY -= 0.08; }
    else {
      const air = Math.min(1, Math.max(0, (u - 0.18) / 0.64)), r = air * air * (3 - 2 * air), arc = Math.sin(Math.PI * air), dip = u < 0.18 ? Math.sin(Math.PI * u / 0.36) : u > 0.82 ? Math.sin(Math.PI * (1 - u) / 0.36) : 0;
      if (A.k === 'side flip') flipZ = r * 6.283; else flipX = r * 6.283 * (A.k === 'backflip' ? -1 : 1);
      hipY += arc * 1.8 - dip * 0.45; set('hpL', -1.8 * arc - 0.6 * dip); set('hpR', -1.8 * arc - 0.6 * dip); set('knL', 2.1 * arc + 1.2 * dip); set('knR', 2.1 * arc + 1.2 * dip); set('spine', 0.5 * arc); set('shL', -2.4 * arc, 0, 0.2); set('shR', -2.4 * arc, 0, -0.2);
    }
    if (u >= 1) NJ.act = null;
  }
  const k = Math.min(1, dt * 18);
  for (const n in T) { const r = J[n].rotation; r.x += (T[n][0] - r.x) * k; r.y += (T[n][1] - r.y) * k; r.z += (T[n][2] - r.z) * k; }
  J.hips.position.y = hipY; J.hips.rotation.set(flipX, 0, flipZ);
  J.g.position.copy(e.pos); J.g.rotation.y = NJ.yaw;
  njCape(J, Math.min(dt, 0.025));
}
function njSummon(x, z) {   // drop him into an area; from there he works on his own
  if (!NJ.base) return; NJ.r = null; NJ.act = null; NJ.e.vel.set(0, 0, 0); NJ.e.pos.set(x, njRoofAt(x, z) + 6, z); NJ.tx = x; NJ.tz = z; NJ.beat = { x, z }; NJ.duty = 75; if (NJ.g) { NJ.g.last = null; njChain(NJ.g); }
}
addEventListener('keydown', ev => { if (ev.code !== 'KeyJ' || MW.paused || /INPUT|TEXTAREA/.test(ev.target && ev.target.tagName)) return; if (ev.altKey) { njRevive(); msg('Nightjar lives again (testing)', 2500); return; } if (ev.shiftKey && NJ.base) { P.pos.set(NJ.base.x, 1, NJ.base.z + 8); msg('🦉 You found the hidden base', 2600); return; } if (NJ.dead) { msg('Nightjar is gone', 2500); return; } if (NJ.wounded) { msg('🩸 Nightjar is too hurt and stays at base', 2500); return; } njSummon(P.pos.x + 10, P.pos.z + 6); msg('🌙 Nightjar is on patrol', 2600); });
MW.njSummon = njSummon;
MW.nightjar = NJ;
