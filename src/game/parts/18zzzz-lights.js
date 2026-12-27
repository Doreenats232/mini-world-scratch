// ---------- REAL NIGHT LIGHTS: a small pool of true lights that moves to the nearest street lamps, room lamps and cars ----------
// They light everything around them (people, furniture, walls, road). A fixed pool keeps it affordable.
const mkPool = (n, color, dist, decay) => Array.from({ length: n }, () => { const l = new THREE.PointLight(color, 0, dist, decay); l.visible = false; scene.add(l); return l; });
const NIGHTL = { street: mkPool(8, 0xffd28a, 28, 1.2), room: mkPool(4, 0xffe6b0, 16, 1.1), car: mkPool(3, 0xfff4d6, 20, 1.2), t: 0 };
function lightPlace(pool, spots, power) {   // spots: {x, y, z, d}; nearest ones win
  spots.sort((a, b) => a.d - b.d);
  pool.forEach((l, i) => { const s = spots[i]; l.visible = true; if (!s) { l.intensity = 0; return; } l.position.set(s.x, s.y, s.z); l.intensity = power; });
}
const _lw = new THREE.Vector3();
function nightLightsTick(dt) {
  const n = 1 - dayLight, all = [NIGHTL.street, NIGHTL.room, NIGHTL.car];
  if (n < 0.05 || PL.on) { for (const p of all) for (const l of p) { l.visible = false; l.intensity = 0; } return; }
  const near = (x, z) => (x - P.pos.x) ** 2 + (z - P.pos.z) ** 2;
  const cs = [];   // headlights follow the cars every frame
  for (const c of cars) { const d = near(c.pos.x, c.pos.z); if (d < 3600 && !c.bike) cs.push({ x: c.pos.x + Math.sin(c.h) * 3.6, y: 1.1, z: c.pos.z + Math.cos(c.h) * 3.6, d }); }
  lightPlace(NIGHTL.car, cs, 16 * n);
  if ((NIGHTL.t -= dt) > 0) return; NIGHTL.t = 0.25;
  const st = [];
  for (const [x, z, ax] of lampPos) {
    const d = near(x, z); if (d > 4900) continue;
    const L = 25 + 50 * Math.round(((ax === 0 ? z : x) - 25) / 50), to = Math.sign(L - (ax === 0 ? z : x));
    st.push({ x: x + (ax === 0 ? 0 : to * 0.85), y: 5, z: z + (ax === 0 ? to * 0.85 : 0), d });
  }
  lightPlace(NIGHTL.street, st, 30 * n);
  const rm = [];
  for (const u of useables) if (u.f === 'lamp' && !u.st && u.grp.parent) { u.grp.getWorldPosition(_lw); const d = near(_lw.x, _lw.z); if (d < 1600) rm.push({ x: _lw.x, y: _lw.y + 1.8, z: _lw.z, d }); }
  for (const t of SNOW.torches) { const d = near(t.x, t.z); if (d < 1600) rm.push({ x: t.x, y: t.y, z: t.z, d }); }
  lightPlace(NIGHTL.room, rm, 11 * n);
}
MW.nightLights = NIGHTL;
