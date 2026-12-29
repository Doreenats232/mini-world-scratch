# MiniWorld (React + Vite shell around the Three.js game)

- `src/game/parts/*.js` are joined into `src/game/game.js` by `scripts/build-game.sh` (edit parts, not game.js; if `parts/` is empty, edit `game.js` directly).
- `src/App.tsx` is the React shell (title screen, HUD). `npm run build` -> `dist/` (relative base `./`, works on GitHub Pages, Capacitor APK and Electron).
- CI (`.github/workflows/pages.yml`) builds and publishes GitHub Pages on every push to `main`. The old EXE/APK/release workflow is parked in `.github/workflows-disabled/build-release.yml` (it needs a `dist` npm script and a `debug.keystore` file that are not in the repo yet).
- Android icon files live in `resources/android-res/`; Capacitor config in `capacitor.config.json`.
- NEW HARBOR (2nd country): `src/game/parts/18hpa-country.js`. Airport in the NE corner of the home city (x 900, z -900), ticket $250, flight fades like the NASA rocket. The country is its own map at z=9000 (hooks: `PLN.harbor`, `plTick`/`planetLeave`/`updateSky` check `PL.id === 'harbor'`). Buildings are 3 Quaternius Downtown MegaKit GLBs (CC0, `assets/country`, simplified + texture-shrunk with gltf-transform) drawn with InstancedMesh and culled by distance. Courier jobs at the kiosk next to the return desk. Saves are off while abroad (same as planets).
- CAR REALISM: `07e-car-realism.js` + `07c-car-physics.js` (pedals, friction, grip circle, real steering angle, brake/reverse lights, steering wheel). Entering/leaving a car in third person is a choreography (walk to door, bend, pull door, climb in, shut door; reverse to get out) using two-bone IK on the soldier rig (`carPose`/`ik2`). Doors: real hinged door on box cars, a painted proxy door + dark opening on the 3D cars.
- SPACE: `18zzzzz-space.js`. UFO has no ceiling; speed scales with altitude; Earth globe (40 km radius), Moon, atmosphere shell; landing near the Moon runs `ufoMoonLand` (no NASA needed). Sky shader (sun, moon phases, stars, clouds) is in `02b-graphics.js`; colours follow sun height (`skyRamp`).
- ADMIN MODE: F9 or gear panel (`18zzzz-admin.js`). GRAPHICS: manual Low/Med/High is saved, auto-adjust is an opt-in checkbox.
- Smoke test: `npm i --no-save jsdom && node scripts/smoke.mjs` (set `ONLY=regex` to run some steps).
- CAR ENGINE/LIDS: `07f-car-engine.js`. `CARFEAT` says which vehicle types have a bonnet/boot (cab-over lorries have no bonnet, tractors no boot, the mid-engine sports car has its engine at the back). E at the front/back of a car opens the lid (G closes), boot opens the storage panel. Engine temperature `c.temp`, coolant `c.cool`; hot engines steam, lose power, and blow if you keep driving past ~128C. Water jugs (sinks are free or shop), repair kit, medkit (H) live in `BAG`.

- DAGLAS MODELS: `06d2-daglas.js` draws the cars, boda and bed from `assets/daglas.json`, baked from his preview pages by `scripts/bake-daglas.cjs`. Tractor, sofa and dining set are the old ones.
- FARMS: `18zv-farms.js`, two farms just outside the city edge; the tractor works the field and drives to a market only to haul goods.
- CAR DAMAGE: `07b2-car-hits.js` (arena style: dents, holes, glass, lamps, slow flats, boot cargo). Cars burn 15 s and burn out; they no longer explode.
- NIGHTJAR FIGHTS: `18q2-fight-moves.js` (arena combos, knee, flips, ice/fire/bolas/hook, gang blocks, dodges and attacks him).
- SIRENS/TYRES: `18bb-sirens-tyres.js`.
- BED ANIMATION: `18hr3-bed-anim.js` (sit, swing legs in, lie back, duvet pulls up).
- BUS: `18bc-bus-riders.js` (townspeople board, sit and get off buses and matatus).
- Pickup, tow truck, fuel tanker and Daglas's fridge (two French doors): baked by scripts/bake-extra.cjs. Re-run it after bake-daglas.cjs, which overwrites daglas.json without them.
- DRIVERS: `18ec2-drivers.js` (driver sits at the wheel; player shown in third person).
- CAR ENTRY: `18hr4-car-entry.js` replaces the older walk-in choreography for his cars; cars are 1.25x (`DAG_BIG`).
- HURTING PEOPLE: `18bd-hurt-people.js` (adults only; knocked out, never killed; children are never harmed).
- MEDICAL: `18be-medical.js` (ambulance, hospital and cemetery east of the city, family burial; adults only).
- MAP: GTA-style radar in `19-minimap-loop.js`, legend in `18zw-gtamap.js`.
