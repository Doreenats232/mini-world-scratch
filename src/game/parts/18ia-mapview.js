// ---------- MAP BIRD VIEW: tap a place on the map to see it from above in a side card, with details. The map stays open ----------
const MV = { el: null, cv: null, rt: null, spot: null, W: 440, H: 280 };
function mapViewShot(x, z) {   // one picture of the real world from above the spot
  if (!ren.setRenderTarget) return;
  const W = MV.W, H = MV.H, v = new THREE.PerspectiveCamera(48, W / H, 1, 900); v.position.set(x + 34, 62, z + 48); v.lookAt(x, 3, z);
  const rt = MV.rt || (MV.rt = new THREE.WebGLRenderTarget(W, H)), fog = scene.fog, bg = scene.background, hi = hemi.intensity, si = sun.intensity, sky = skyMesh.visible, shown = [];
  try {
    for (const c of scene.children) if (!c.visible && (c.userData._cul || c.userData._glbHid || c.userData._vehLod)) { c.visible = true; shown.push(c); }   // bring back what distance hiding switched off
    scene.fog = null; scene.background = new THREE.Color(0x87ceeb); skyMesh.visible = false; hemi.intensity = 1.1; sun.intensity = 1.2;   // always bright, even at night
    ren.setRenderTarget(rt); ren.render(scene, v);
    const px = new Uint8Array(W * H * 4); ren.readRenderTargetPixels(rt, 0, 0, W, H, px);
    const g = MV.cv.getContext('2d'), img = g.createImageData(W, H), lut = Uint8Array.from({ length: 256 }, (_, i) => Math.round(255 * Math.pow(i / 255, 1 / 2.2)));
    for (let y = 0; y < H; y++) for (let i = 0; i < W; i++) { const a = ((H - 1 - y) * W + i) * 4, b = (y * W + i) * 4; img.data[b] = lut[px[a]]; img.data[b + 1] = lut[px[a + 1]]; img.data[b + 2] = lut[px[a + 2]]; img.data[b + 3] = 255; }
    g.putImageData(img, 0, 0);
  } catch (err) { console.warn('bird view', err); }
  ren.setRenderTarget(null); scene.fog = fog; scene.background = bg; hemi.intensity = hi; sun.intensity = si; skyMesh.visible = sky; for (const c of shown) c.visible = false;
}
function mapViewClose() { MV.spot = null; if (MV.el) MV.el.style.display = 'none'; }
function mapViewOpen(spot) {   // spot: {x, z, name, type}
  if (!MV.el) {
    MV.el = document.createElement('div'); MV.el.style.cssText = 'position:absolute;right:10px;bottom:64px;width:min(340px,86vw);background:#101a30;border:2px solid #ff2d95;border-radius:12px;overflow:hidden;box-shadow:0 8px 28px #000a;z-index:2';
    MV.cv = document.createElement('canvas'); MV.cv.width = MV.W; MV.cv.height = MV.H; MV.cv.style.cssText = 'display:block;width:100%';
    MV.info = document.createElement('div'); MV.info.style.cssText = 'padding:8px 10px;line-height:1.5'; MV.btns = document.createElement('div'); MV.btns.style.cssText = 'display:flex;gap:6px;padding:0 10px 10px';
    MV.btns.append(mkBtn('🧭 Set route', () => { const s = MV.spot; if (!s) return; setWaypoint(s.tx, s.tz, s.name, s.type); bmInfo.textContent = route ? '📍 ' + s.name + ' · ' + Math.round(route.len) + ' m — follow the pink line' : 'Route set'; mapViewClose(); }, '#ff2d95'), mkBtn('✕ Close view', mapViewClose, '#555'));
    MV.el.append(MV.cv, MV.info, MV.btns); bmEl.appendChild(MV.el);
  }
  MV.spot = spot; MV.el.style.display = 'block';
  const me = inCar ? inCar.pos : P.pos, d = Math.hypot(spot.x - me.x, spot.z - me.z), t = PLACE_TYPES[spot.type];
  const around = places().filter(p => p.name !== spot.name && Math.hypot(p.x - spot.x, p.z - spot.z) < 90).sort((a, b) => Math.hypot(a.x - spot.x, a.z - spot.z) - Math.hypot(b.x - spot.x, b.z - spot.z)).slice(0, 3);
  MV.info.textContent = '';
  for (const [text, style] of [[(t ? t[0] + ' ' : '📍 ') + spot.name, 'font-weight:700;font-size:15px'], [(t ? t[2] + ' · ' : '') + Math.round(d) + ' m away · about ' + Math.round(d / 5) + ' s on foot, ' + Math.round(d / 12) + ' s by car', 'opacity:.8'], [around.length ? 'Nearby: ' + around.map(p => p.name).join(', ') : 'Nothing else marked nearby', 'opacity:.8']]) { const row = document.createElement('div'); row.textContent = text; row.style.cssText = style; MV.info.appendChild(row); }
  mapViewShot(spot.x, spot.z);
}
MW.mapView = { open: mapViewOpen, close: mapViewClose, state: MV };
// the tapped place stands out: an enlarged, pulsing ring on the map
function mapViewMark() {
  const s = MV.spot; if (!s) return; const g = bmc.getContext('2d'), x = bmc.width / 2 + (s.x - bmv.cx) * bmv.s, y = bmc.height / 2 + (s.z - bmv.cz) * bmv.s, r = 26 + Math.sin(performance.now() / 180) * 5;
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.strokeStyle = '#ff2d95'; g.lineWidth = 4; g.beginPath(); g.arc(x, y - 8, r, 0, 6.283); g.stroke(); g.fillStyle = 'rgba(255,45,149,.18)'; g.fill(); g.restore();
}
