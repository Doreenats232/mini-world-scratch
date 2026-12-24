// ---------- LEGEND (chunk 8): nobody knows who he is, but the city notices: photos, talk and posters ----------
const LEG_KEY = 'mw_legend', LEG = { sightings: 0, posters: [], meshes: [], t: 4, flash: null, ft: 0, thanked: null, loaded: false, mourned: false };
const LEG_TALK = ['Did you see that? Someone on the rooftops!', 'I got a photo of the night guardian!', 'Whoever you are… thank you.', 'He saved our street last night.', 'Nobody knows his name.'];
function legSave() { try { localStorage.setItem(LEG_KEY, JSON.stringify({ sightings: LEG.sightings, posters: LEG.posters })); } catch (_) {} }
function legArt(kind) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 340; const x = c.getContext('2d'); if (!x) return null;
  const r = (col, a, b, w, h) => { x.fillStyle = col; x.fillRect(a, b, w, h); };
  if (kind === 'photo') { r('#0d1430', 0, 0, 256, 340); r('#232c52', 0, 250, 90, 90); r('#1b2344', 170, 210, 86, 130); } else r('#efe6cf', 0, 0, 256, 340);
  r('#07070a', 70, 130, 116, 140); r('#3d4a66', 100, 135, 56, 80); r('#b9805c', 106, 92, 44, 44); r('#07070a', 102, 88, 52, 24); r('#ffb020', 112, 114, 10, 7); r('#ffb020', 134, 114, 10, 7);
  [0, 1, 2].forEach(i => r('#e0a526', 114 + i * 4, 150 + i * 12, 28 - i * 7, 6));
  x.textAlign = 'center'; x.font = 'bold 30px sans-serif'; x.fillStyle = kind === 'photo' ? '#ffffff' : '#14182a';
  x.fillText(kind === 'memorial' ? 'WE REMEMBER' : kind === 'photo' ? 'WHO IS HE?' : 'THANK YOU', 128, 46);
  x.font = 'bold 20px sans-serif'; x.fillText('NIGHT GUARDIAN', 128, 305); return new THREE.CanvasTexture(c);
}
function legShow(p) {
  const g = new THREE.Group(), tex = legArt(p.k);
  const post = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.4, 0.12), new THREE.MeshLambertMaterial({ color: 0x5b4632 })); post.position.y = 0.7; g.add(post);
  const board = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.6, 0.06), new THREE.MeshBasicMaterial(tex ? { map: tex } : { color: 0xefe6cf })); board.position.y = 2.1; g.add(board);
  g.position.set(p.x, 0, p.z); g.rotation.y = p.ry || 0; scene.add(g); LEG.meshes.push(g);
}
function legPoster(k, near) {   // a clear bit of pavement near the spot
  for (let i = 0; i < 20; i++) {
    const x = near.x + (Math.random() - 0.5) * 14, z = near.z + (Math.random() - 0.5) * 14; if (njRoofAt(x, z) || LEG.posters.some(p => Math.hypot(p.x - x, p.z - z) < 2)) continue;
    const p = { k, x: +x.toFixed(1), z: +z.toFixed(1), ry: +(Math.atan2(near.x - x, near.z - z)).toFixed(2) }; LEG.posters.push(p); legShow(p);
    while (LEG.posters.length > 12) { LEG.posters.shift(); scene.remove(LEG.meshes.shift()); } legSave(); return p;
  }
}
function legendTick(dt) {
  if (!LEG.loaded) { LEG.loaded = true; try { const s = JSON.parse(localStorage.getItem(LEG_KEY)); if (s) { LEG.sightings = s.sightings || 0; LEG.posters = s.posters || []; LEG.posters.forEach(legShow); } } catch (_) {} }
  if (LEG.thanked === null) LEG.thanked = ARR.total;
  if (ARR.total > LEG.thanked) { LEG.thanked = ARR.total; legPoster('thanks', arrSpot(P.pos)); msg('📌 A thank-you poster for the night guardian went up by the police station', 3500); }
  if (NJ.dead && !LEG.mourned) { LEG.mourned = true; legPoster('memorial', NJ.dead); }
  if (!NJ.dead) LEG.mourned = false;
  if (LEG.flash && (LEG.ft -= dt) <= 0) { scene.remove(LEG.flash); LEG.flash = null; }
  LEG.t -= dt; if (LEG.t > 0 || !NJ.on || NJ.dead || NJ.call || dayLight > 0.3) return; LEG.t = 6;
  for (const c of citizens) {
    const q = c.pos || (c.g && c.g.position) || (c.mesh && c.mesh.position); if (!q || dist2(q, NJ.e.pos) > 22 || Math.random() > 0.35) continue;
    LEG.sightings++; LEG.t = 25; LEG.flash = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff })); LEG.flash.position.set(q.x, (q.y || 0) + 1.6, q.z); LEG.ft = 0.15; scene.add(LEG.flash);
    if (dist2(q, P.pos) < 45) msg('📸 "' + LEG_TALK[LEG.sightings % LEG_TALK.length] + '"', 2600);
    if (LEG.sightings % 3 === 1) legPoster('photo', q); else legSave(); break;
  }
}
MW.legend = LEG; MW.legPoster = legPoster;
