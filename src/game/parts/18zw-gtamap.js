// ---------- pause-map legend (nearest of each kind) and the new places on the map ----------
PLACE_TYPES.hospital = ['✚', '#d32f2f', 'Hospital']; PLACE_TYPES.farm = ['🌾', '#558b2f', 'Farm']; PLACE_TYPES.grave = ['✝', '#616161', 'Cemetery'];
EXTRA_PLACES.push({ x: HOSP.x + 6, z: HOSP.z + 6, type: 'hospital', name: 'City Hospital', b: null }, { x: HOSP.x + 6, z: HOSP.z - 22, type: 'grave', name: 'Cemetery', b: null },
  ...FARMS.map((f, i) => ({ x: f.x, z: f.z, type: 'farm', name: 'Farm ' + (i + 1), b: null })));
placeList = null;
const bmLeg = document.createElement('div'); bmLeg.className = 'bm-legend'; bmEl.appendChild(bmLeg);
function legendFill() {
  const me = inCar ? inCar.pos : P.pos, far = p => Math.hypot(p.x - me.x, p.z - me.z);
  bmLeg.innerHTML = '<h4>MAP LEGEND</h4>';
  for (const t in PLACE_TYPES) {
    const best = places().filter(p => p.type === t).sort((a, b) => far(a) - far(b))[0]; if (!best) continue;
    const row = document.createElement('div'); row.textContent = PLACE_TYPES[t][0] + '  ' + PLACE_TYPES[t][2] + ' · ' + Math.round(far(best)) + ' m';
    row.onclick = () => { bmv.cx = best.x; bmv.cz = best.z; bmv.s = Math.max(bmv.s, 1.6); setWaypoint(best.x, best.z, best.name, t); };
    bmLeg.appendChild(row);
  }
}
const _openMapBase = openMap;
openMap = function () { _openMapBase(); if (mapOpen) legendFill(); };
