// ---------- Nightjar's arena fighting in the game: combos, knee to the head, kicks, flips, ice / fire / bolas / hook, and a gang that fights back ----------
const NJFX = [];                                   // flying gadgets
const _njM = c => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.9 });
function njThrow(kind, e) {
  const p = NJ.e.pos, g = new THREE.Group(), add = (geo, c, x = 0) => { const m = new THREE.Mesh(geo, _njM(c)); m.position.x = x; g.add(m); };
  if (kind === 'fire') { add(new THREE.ConeGeometry(0.22, 0.8, 8), 0xff5a10); add(new THREE.SphereGeometry(0.16, 8, 6), 0xffd23a); }
  else if (kind === 'ice') for (let i = 0; i < 5; i++) add(new THREE.OctahedronGeometry(0.14), 0x9fdcff, (i - 2) * 0.12);
  else if (kind === 'bolas') for (const x of [-0.35, 0.35]) add(new THREE.SphereGeometry(0.13, 8, 6), 0x555b66, x);
  else add(new THREE.TorusGeometry(0.16, 0.05, 6, 10, 4.5), 0x9aa0a8);
  const line = kind === 'hook' || kind === 'bolas' ? new THREE.Line(new THREE.BufferGeometry().setFromPoints([new V3(), new V3()]), new THREE.LineBasicMaterial({ color: 0xe0a526 })) : null;
  g.position.set(p.x, p.y + 1.9, p.z); scene.add(g); if (line) { line.frustumCulled = false; scene.add(line); }
  NJFX.push({ kind, e, g, line, u: 0, from: g.position.clone() }); sfxAt(p, 'hit');
}
function njFxTick(dt) {
  for (let i = NJFX.length - 1; i >= 0; i--) {
    const f = NJFX[i], e = f.e, to = new V3(e.pos.x, e.pos.y + 1.1, e.pos.z); f.u = Math.min(1, f.u + dt / 0.45);
    f.g.position.lerpVectors(f.from, to, f.u); f.g.position.y += Math.sin(f.u * Math.PI) * 0.6; f.g.rotation.y += dt * 18; f.g.rotation.z += dt * 9;
    if (f.line) { const a = f.line.geometry.attributes.position; a.setXYZ(0, NJ.e.pos.x, NJ.e.pos.y + 1.7, NJ.e.pos.z); a.setXYZ(1, f.g.position.x, f.g.position.y, f.g.position.z); a.needsUpdate = true; }
    if (f.u < 1) continue;
    if (!e.dead && !e.tied) {
      if (f.kind === 'ice') { e.stun = 2.6; if (!e.ice) { e.ice = new THREE.Group(); for (let k = 0; k < 14; k++) { const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.2 + Math.random() * 0.16), _njM(0xbfe9ff)); m.position.set((Math.random() - 0.5) * 0.7, 0.2 + Math.random() * 1.6, (Math.random() - 0.5) * 0.5); m.rotation.set(k, k * 2, 0); e.ice.add(m); } e.mesh.add(e.ice); } }
      else if (f.kind === 'fire') { e.stun = 1.5; e.burnT = 2; }
      else if (f.kind === 'bolas') { e.stun = 2; e.down = 2; }
      else { const dx = NJ.e.pos.x - e.pos.x, dz = NJ.e.pos.z - e.pos.z, d = Math.hypot(dx, dz) || 1, pull = Math.max(0, d - 1.6); move(e, 'x', dx / d * pull); move(e, 'z', dz / d * pull); e.stun = 0.8; }
    }
    scene.remove(f.g); if (f.line) scene.remove(f.line); NJFX.splice(i, 1);
  }
}
// name, seconds, pose at the moment of impact, what it does to him
const NJ_MOVES = {
  jab:      [0.4,  { shL: [-1.65, 0, 0], elL: [0, 0, 0], spine: [0.15, -0.4, 0] }, 'head'],
  cross:    [0.45, { shR: [-1.65, 0, 0], elR: [0, 0, 0], spine: [0.2, 0.55, 0] }, 'head'],
  hook:     [0.5,  { shL: [-1.4, 0, 0.9], elL: [-1.2, 0, 0], spine: [0.1, -0.9, 0] }, 'side'],
  uppercut: [0.55, { shR: [-2.3, 0, 0], elR: [-1.0, 0, 0], spine: [-0.25, 0.4, 0] }, 'chin'],
  ribs:     [0.55, { shR: [-0.7, 0, -0.5], elR: [-1.0, 0, 0], spine: [0.55, 0.7, 0], knL: [0.6, 0, 0], knR: [0.6, 0, 0] }, 'body'],
  knee:     [0.8,  { shL: [-1.7, 0, -0.2], shR: [-1.7, 0, 0.2], elL: [-0.5, 0, 0], elR: [-0.5, 0, 0], hpR: [-2.0, 0, 0], knR: [2.0, 0, 0], spine: [0.2, 0, 0] }, 'knee'],
  kick:     [0.6,  { hpR: [-1.75, 0, 0], knR: [0.05, 0, 0], spine: [-0.3, 0, 0] }, 'body'],
  flipkick: [0.9,  { hpL: [-1.5, 0, 0], hpR: [-1.5, 0, 0], knL: [1.2, 0, 0], knR: [0.2, 0, 0] }, 'chin'],
};
const NJ_COMBOS = [['jab', 'hook', 'uppercut'], ['jab', 'cross', 'ribs'], ['knee'], ['cross', 'kick'], ['ribs', 'hook', 'flipkick']];
function njReact(e, type, w) {
  const m = e.mesh, H = e.H; m.rotation.x = 0; m.rotation.z = 0;
  if (type === 'head') m.rotation.x = -0.45 * w; else if (type === 'chin') m.rotation.x = -0.8 * w; else if (type === 'side') m.rotation.z = 0.55 * w;
  else { m.rotation.x = 0.75 * w; H.aL.rotation.x = H.aR.rotation.x = -1.2 * w; }
}
function njFight(dt, J, j, e, dx, dz, d) {
  const n = NJ.e; NJ.yaw = Math.atan2(dx, dz); e.angry = 0; e.cd = Math.max(e.cd, 0.3);
  if (!j.queue || !j.queue.length) { j.queue = NJ_COMBOS[(j.combo = (j.combo === undefined ? Math.floor(Math.random() * 5) : j.combo + 1) % 5)].slice(); j.mt = 0; j.done1 = false; }
  const name = j.queue[0], [len, pose, type] = NJ_MOVES[name]; j.mt += dt; const u = Math.min(1, j.mt / len), w = Math.sin(u * Math.PI);
  const want = name === 'kick' || name === 'flipkick' ? 1.7 : name === 'knee' ? 1.0 : 1.3; phys(n, Math.abs(d - want) > 0.15 ? dx / d * (d - want) * 5 : 0, Math.abs(d - want) > 0.15 ? dz / d * (d - want) * 5 : 0, dt);
  const T = { shL: [-0.75, 0, -0.1], shR: [-0.75, 0, 0.1], elL: [-1.9, 0, 0], elR: [-1.9, 0, 0], hpL: [-0.25, 0, 0], hpR: [0.2, 0, 0], knL: [0.35, 0, 0], knR: [0.3, 0, 0], spine: [0.15, Math.sin(j.mt * 9) * 0.12, 0] };
  for (const k in pose) T[k] = T[k] ? T[k].map((v, i) => v + (pose[k][i] - v) * w) : pose[k].map(v => v * w);
  let lean = 0, hipY = 1.68 - (name === 'ribs' ? 0.3 * w : 0);
  if (name === 'flipkick') { lean = -(u * u * (3 - 2 * u)) * 6.283; hipY += w * 1.5; }
  njPose(J, T, lean, dt, hipY);
  if (!j.done1 && u >= 0.5) {                     // the blow lands, unless he blocks or slips it
    j.done1 = true; const big = name === 'knee' || name === 'flipkick', r = Math.random();
    if (!big && !(e.stun > 0) && r < 0.18) { e.block = 0.5; sfxAt(e.pos, 'hit'); j.queue = [name]; j.combo = j.combo || 0; }
    else if (!big && !(e.stun > 0) && r < 0.28) { move(e, 'x', -dz / d * 0.9); move(e, 'z', dx / d * 0.9); }
    else { j.hits += big ? 2 : 1; e.react = { type: type === 'knee' ? 'chin' : type, t: 0.4 }; spark(new V3(e.pos.x, e.pos.y + (type === 'body' ? 1.1 : 1.7), e.pos.z), 0xffe9a0); sfxAt(e.pos, 'hit');
      const push = big || j.queue.length === 1 ? 0.6 : 0.2; move(e, 'x', dx / d * push); move(e, 'z', dz / d * push); }
  }
  if (u >= 1) { j.queue.shift(); j.mt = 0; j.done1 = false; }
}
// gadgets on the way in: one every few seconds while he closes on the target
function njGadget(j, e, d) {
  if (NJ.t < (NJ.gadgetAt || 0) || d < 4 || d > 18 || e.stun > 0) return;
  NJ.gadgetAt = NJ.t + 3.5; const list = e.thug === 'gunner' ? ['ice', 'fire'] : ['bolas', 'hook', 'ice', 'fire']; njThrow(list[Math.floor(Math.random() * list.length)], e);
}
// per thug: frozen, burning, knocked down, blocking and flinching, and the gang ganging up on Nightjar
function thugFightStep(e, dt) {
  if (e.tied) { if (e.ice) { e.mesh.remove(e.ice); e.ice = null; } return false; }
  if (e.burnT > 0) { e.burnT -= dt; if (Math.random() < dt * 12) puff(new V3(e.pos.x, e.pos.y + 1.2, e.pos.z), Math.random() < 0.6 ? 0xff7a1a : 0x333333, 1.6, 0.5, 0.45); }
  if (e.ice && !(e.stun > 0)) { e.mesh.remove(e.ice); e.ice = null; }
  const H = e.H;
  if (e.down > 0) { e.down -= dt; e.stun = Math.max(e.stun || 0, e.down); e.mesh.position.copy(e.pos); e.mesh.position.y += 0.35; e.mesh.rotation.x = -1.45; H.lL.rotation.x = Math.sin(e.down * 14) * 0.5; H.lR.rotation.x = -H.lL.rotation.x; if (e.down <= 0) e.mesh.rotation.x = 0; e.stun -= dt; return true; }
  if (e.react) { e.react.t -= dt; njReact(e, e.react.type, Math.max(0, Math.sin(e.react.t / 0.4 * Math.PI))); e.mesh.position.copy(e.pos); if (e.react.t <= 0) { e.react = null; e.mesh.rotation.x = e.mesh.rotation.z = 0; } return true; }
  if (e.block > 0) { e.block -= dt; H.aL.rotation.x = H.aR.rotation.x = -2.2; e.mesh.position.copy(e.pos); return true; }
  if (e.stun > 0) { e.stun -= dt; e.mesh.position.copy(e.pos); return true; }
  const j = ARR.job; if (!j || j.s !== 'fight' || !NJ.e) return false;
  const p = NJ.e.pos, dx = p.x - e.pos.x, dz = p.z - e.pos.z, d = Math.hypot(dx, dz);
  if (e === j.e) return true;                                   // the one being beaten is moved by the combo
  if (d > 14) return false;
  const gun = e.thug === 'gunner', reach = gun ? 8 : e.thug === 'chain' ? 2.6 : e.thug === 'panga' ? 2.2 : 1.6, side = (THUGS.list.indexOf(e) % 2 ? 1 : -1) * 0.7;
  if (d > reach) phys(e, (dx / d - dz / d * side) * 3, (dz / d + dx / d * side) * 3, dt); else phys(e, 0, 0, dt);
  e.cd -= dt; e.swing = Math.max(0, e.swing - dt);
  if (d <= reach + 0.2 && e.cd <= 0) { e.cd = gun ? 2.4 : 1.5 + Math.random(); e.swing = 0.45; if (gun) spark(new V3(e.pos.x, e.pos.y + 1.4, e.pos.z), 0xffd23a); if (Math.random() < 0.55) { njHurt(gun ? 10 : e.thug === 'panga' || e.thug === 'ninja' ? 7 : 4); sfxAt(p, 'hit'); } }
  e.ph += dt * 9; const s = d > reach ? Math.sin(e.ph) * 0.7 : 0, sw = e.swing > 0 ? Math.sin(e.swing / 0.45 * Math.PI) : 0;
  H.lL.rotation.x = s; H.lR.rotation.x = -s; H.aL.rotation.x = -s; H.aR.rotation.x = gun ? -1.57 : sw ? -2.4 * sw : s;
  e.mesh.position.copy(e.pos); e.mesh.rotation.y = Math.atan2(dx, dz); return true;
}
const _njTickBase = nightjarTick;
nightjarTick = function (dt) { _njTickBase(dt); njFxTick(dt); };
MW.fx = NJFX; MW.njThrow = njThrow;
