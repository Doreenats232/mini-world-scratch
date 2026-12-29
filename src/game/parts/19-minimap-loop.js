// ---------- minimap ----------
const mini = $('mini'), mg = mini.getContext('2d'), MW2 = isTouch ? 150 : 250, MH2 = isTouch ? 104 : 164;
mini.width = MW2 * 2; mini.height = MH2 * 2; mini.style.width = MW2 + 'px'; mini.style.height = MH2 + 'px';
let miniT = 0, miniZoom = 70;
function drawMini() {                              // radar: turns with you, tilted back, zooms out as you speed up
  const W = MW2 * 2, H = MH2 * 2, bar = 14, mapH = H - bar, cx = W / 2, cy = mapH * 0.64, TILT = 0.78;
  miniZoom += ((inCar ? 75 + Math.min(70, Math.abs(inCar.speed || 0) * 3) : 55) - miniZoom) * 0.12;
  const sc = W / 2 / miniZoom, yaw = inCar ? inCar.h + Math.PI : P.yaw, cs = Math.cos(yaw), sn = Math.sin(yaw), px = P.pos.x, pz = P.pos.z, lim = miniZoom * 1.7;
  mg.clearRect(0, 0, W, H); mg.save(); mg.beginPath(); mg.rect(0, 0, W, mapH); mg.clip();
  mg.fillStyle = '#4a5a43'; mg.fillRect(0, 0, W, mapH);
  mg.translate(cx, cy); mg.scale(1, TILT); mg.rotate(yaw); mg.scale(sc, sc); mg.translate(-px, -pz);
  mg.fillStyle = '#6a6d70'; mg.fillRect(-625, -625, 1200, 1200);
  mg.fillStyle = '#c9ccce'; for (let k = -13; k <= 11; k++) { mg.fillRect(k * 50 + 18.5, -632, 13, 1214); mg.fillRect(-632, k * 50 + 18.5, 1214, 13); }
  mg.fillStyle = '#3b3e42';
  for (const b of cityFoot) if (Math.abs((b.min.x + b.max.x) / 2 - px) < lim && Math.abs((b.min.z + b.max.z) / 2 - pz) < lim) mg.fillRect(b.min.x, b.min.z, b.max.x - b.min.x, b.max.z - b.min.z);
  mapMiniRoute(mg, sc);
  mg.setTransform(1, 0, 0, 1, 0, 0);
  const toS = (x, z, clamp) => { const dx = x - px, dz = z - pz; let sx = cx + (dx * cs - dz * sn) * sc, sy = cy + (dx * sn + dz * cs) * sc * TILT; const inside = sx > 8 && sx < W - 8 && sy > 8 && sy < mapH - 8;
    if (clamp && !inside) { const t = Math.min((sx < cx ? cx - 12 : W - 12 - cx) / Math.abs(sx - cx || 1), (sy < cy ? cy - 12 : mapH - 12 - cy) / Math.abs(sy - cy || 1)); sx = cx + (sx - cx) * t; sy = cy + (sy - cy) * t; } return [sx, sy, inside]; };
  const blip = (x, z, col, r, clamp, glyph) => { const [sx, sy, inside] = toS(x, z, clamp); if (!inside && !clamp) return; mg.fillStyle = col; mg.strokeStyle = '#000'; mg.lineWidth = 2; mg.beginPath(); mg.arc(sx, sy, r, 0, 6.2832); mg.fill(); mg.stroke(); if (glyph) { mg.font = Math.round(r * 1.25) + 'px sans-serif'; mg.textAlign = 'center'; mg.textBaseline = 'middle'; mg.fillStyle = '#fff'; mg.fillText(glyph, sx, sy + 1); } };
  for (const p of places()) blip(p.x, p.z, PLACE_TYPES[p.type][1], 9, false, PLACE_TYPES[p.type][0]);
  for (const cr of cars) if (cr !== inCar) { const [sx, sy, inside] = toS(cr.pos.x, cr.pos.z); if (inside) { mg.fillStyle = 'rgba(255,255,255,.75)'; mg.fillRect(sx - 3, sy - 3, 6, 6); } }
  for (const e of enemies) if (!e.dead) blip(e.pos.x, e.pos.z, '#e53935', 6);
  for (const e of cops) if (!e.dead) blip(e.pos.x, e.pos.z, Math.floor(performance.now() / 250) % 2 ? '#2f6bff' : '#e53935', 7, true);
  for (const r of net.remotes.values()) blip(r.pos.x, r.pos.z, '#00e5ff', 7, true);
  for (const r of residents) if (r.vis && r.vis.st !== 'riding' && r.vis.st !== 'back') { const at = brPos(r); blip(at.x, at.z, '#ff4fc3', 7, true); }
  for (const n of npcs) blip(n.pos.x, n.pos.z, '#' + n.col.toString(16).padStart(6, '0'), 8, true, n.name ? n.name[0] : '');
  if (gwp) blip(gwp.x, gwp.z, '#b14cff', 10, true);
  const [nx, ny] = toS(px, pz - 4000, true); mg.fillStyle = '#000'; mg.beginPath(); mg.arc(nx, ny, 11, 0, 6.2832); mg.fill(); mg.fillStyle = '#fff'; mg.font = 'bold 15px sans-serif'; mg.textAlign = 'center'; mg.textBaseline = 'middle'; mg.fillText('N', nx, ny + 1);
  mg.save(); mg.translate(cx, cy); if (!inCar) mg.rotate(0); mg.fillStyle = '#fff'; mg.strokeStyle = '#000'; mg.lineWidth = 2.5; mg.beginPath(); mg.moveTo(0, -15); mg.lineTo(11, 12); mg.lineTo(0, 6); mg.lineTo(-11, 12); mg.closePath(); mg.fill(); mg.stroke(); mg.restore();
  mg.restore();
  const half = W / 2 - 2, meter = (x, val, col, back) => { mg.fillStyle = back; mg.fillRect(x, mapH + 3, half, bar - 4); mg.fillStyle = col; mg.fillRect(x, mapH + 3, half * Math.max(0, Math.min(1, val)), bar - 4); };
  meter(0, P.hp / 100, P.hp < 30 ? '#e53935' : '#57a85a', '#1f3a22');
  meter(half + 4, inCar ? inCar.hp / 100 : wanted / 5, inCar ? '#4a9fd8' : '#e5c03a', inCar ? '#1c3347' : '#3d3519');
}

// ---------- loop ----------
hud();
for (let i = 0; i < 6; i++) spawnEnemy();
msg(isTouch ? 'FIGHT mode: SHOOT and PUNCH buttons (MODE = build)' : 'FIGHT mode: click = shoot, F = punch, Q = build mode', 5000);
logLine('Press T (or CHAT) to talk to Archie, Mason and Ranger. ⚙ = set your relay key.', 'ev');
if (!REL.key) setTimeout(() => logLine('Your NPCs are in scripted mode (no AI key). Tap ⚙, paste your RelayAPI key and press Test connection so they can really talk and think.', 'ev'), 4000);
let last = performance.now(), spawnT = 0;
ren.setAnimationLoop(now => {
  if (MW.paused) { // title screen / pause menu: the city keeps living, the player is frozen
    const d0 = Math.min((now - last) / 1000, 0.05); last = now;
    if (MW.title) { clock += d0; const a = clock * 0.1; cam.position.set(P.pos.x + Math.sin(a) * 30, 11 + Math.sin(a * 0.7) * 2, P.pos.z + Math.cos(a) * 30); cam.lookAt(P.pos.x, 3, P.pos.z); cam.updateMatrixWorld(); skyMesh.position.copy(cam.position); cullTick(d0); updateSky(d0); if (!PL.on) { updateCitizens(d0); updateTraffic(d0); } if (typeof glbFrameTick === 'function') glbFrameTick(d0); }
    ren.render(scene, cam); return;
  }
  const _t0 = performance.now(); PERF.fr = now - last; const dt = Math.min((now - last) / 1000, 0.05); last = now; clock += dt; cool -= dt; if (typeof adminTick === 'function') adminTick(dt);
  cityT -= dt; if (cityT <= 0) { cityT = 0.3; updateCity(); } cullTick(dt); if (typeof glbFrameTick === 'function') glbFrameTick(dt);
  updateSky(dt); nightjarTick(dt); thugsTick(dt); arrestsTick(dt); legendTick(dt); regentTick(dt); geenyTick(dt); cmdTick(dt); updateUse(dt); elevTick(dt); carFxTick(dt); fxTick(dt); nightLightsTick(dt); snowTick(dt); gpsTick(dt); if (!PL.on) { updateCitizens(dt); instLife(dt); policeTick(dt); bankTick(dt); prisonTick(dt); updateResidents(dt); updateTraffic(dt); } updateViewmodel(dt); updateFx(dt); updateCarFx(dt); updateSoldiers(dt);
  { const pre = isTouch ? 'Tap DOOR: ' : 'Press E: '; let ht = ''; let carNear = null; if (!inCar) for (const c of cars) if (!c.dead && dist2(c.pos, P.pos) < 5) { carNear = c; break; } if (!inCar && !shopOpen) { if (shopNear()) ht = pre + 'open shop'; else { const u = nearestUse(), sv = u ? null : carServiceTarget(); if (u) ht = pre + USEN[u.f]; else if (sv) ht = pre + carServiceText(sv); else if (carNear) ht = pre + (carNear.bike ? 'get on bike' : 'open door'); else { const cz = nearestCitizen(); if (cz) ht = pre + 'talk to ' + cz.name + ' (' + (cz.label || cz.job) + ')'; } } } if (isTouch) { const cb = $('car'), want = !shopOpen && (inCar || !!ht); const lbl = inCar ? (inCar.bike ? 'OFF' : 'EXIT') : (carNear && !shopNear() && !nearestUse() ? 'DOOR' : 'USE'); if (cb._w !== want) { cb._w = want; cb.style.display = want ? 'flex' : 'none'; } if (cb._l !== lbl) { cb._l = lbl; cb.textContent = lbl; } } if (ht !== hintTxt) { hintTxt = ht; $('hint').textContent = ht; $('hint').style.display = ht ? 'block' : 'none'; } }
  miniT -= dt; if (miniT <= 0) { miniT = 0.066; if (!PL.on) drawMini(); }
  if (SLEEP.on) sleepTick(dt); else if (inCar) driveCar(dt); else if (enter) updateEnter(dt); else playerStep(dt);
  ridersTick(); taxiTick(dt); speedoTick();
  updatePlayerModel(dt); if (typeof spaceTick === 'function') spaceTick(dt); carHeatTick(dt); carLidTick(dt); if (typeof hungerTick === 'function') hungerTick(dt); if (typeof homeLifeTick === 'function') homeLifeTick(dt); if (typeof couchTick === 'function') couchTick(dt); if (!inCar) engHudHide();
  if (held && mode === 'fight' && !inCar && !A51.fly) shoot();
  for (let i = enemies.length - 1; i >= 0; i--) { if (!enemies[i]) continue; if (enemies[i].dead) enemies.splice(i, 1); else enemyStep(enemies[i], dt); }
  spawnT -= dt; if (!PL.on && spawnT <= 0 && enemies.length < (inSlum(P.pos.x, P.pos.z) ? 18 : 10)) { spawnEnemy(); spawnT = 3; }
  for (let i = cops.length - 1; i >= 0; i--) { if (!cops[i]) continue; if (cops[i].dead) cops.splice(i, 1); else copStep(cops[i], dt); }
  if (wanted > 0) {
    copLeaveT = 5; copT -= dt; if (copT <= 0 && cops.length < wanted * 2) { spawnCop(); copT = 1.5; }
    calmT = cops.some(c => dist2(c.pos, P.pos) < 60) ? 0 : calmT + dt;
    if (calmT > 10 || clock - lastCrime > 60) { wanted--; calmT = 0; lastCrime = clock; hudStars(); }
  } else if (cops.length) { copLeaveT -= dt; if (copLeaveT <= 0) clearCops(); }
  if (net.client) { for (const n of npcs) if (n.tp) n.pos.lerp(n.tp, Math.min(1, dt * 10)); } else for (const n of npcs) npcStep(n, dt);
  updateDoors(dt);
  cam.updateMatrixWorld();
  for (const n of npcs) npcVisuals(n, dt);
  updateRemotes(dt);
  netT -= dt; if (net.on && netT <= 0) { netT = 0.1; netTick(); }
  for (let i = grow.length - 1; i >= 0; i--) { const g = grow[i]; g.t += dt * 4; const s = Math.min(1, 0.2 + g.t); g.m.scale.setScalar(s); if (s >= 1) grow.splice(i, 1); }
  for (const nd of nodes) { if (nd.left < nd.max) { nd.regen += dt; if (nd.regen > 6) { nd.regen = 0; nd.left++; nd.mesh.visible = true; nd.mesh.scale.setScalar(0.45 + 0.55 * nd.left / nd.max); } } }
  flashV = Math.max(0, flashV - dt * 1.5); $('flash').style.opacity = flashV;
  PERF.js = performance.now() - _t0; ren.render(scene, cam);
});
