// sets/plant_front.js: the front of the egg grading centre, by day (shot 24 of "oeufs-crus" v2: the traveller walks to the entrance, his carton under his arm).
// An exterior at its own ORIGIN (-9000, 0, -3000), far from the other sets (diner z -6000, kitchen -3000, market -9000, plant -12000, tatami 6000, street 9000, car park x 8000 z 4000)
// and their sky domes. Local units: metres, Y up, forecourt y = 0. The film camera stands on the forecourt (x ≈ .2, z ≈ 5.5, 55 cm high) and looks toward -Z: +X is screen right.
//   the hall      a clean white panel hall, 8 m high, front in the plane z = -20 (x -3.3..34): pale-blue band under the parapet, a big painted egg emblem (a white egg with a yolk
//                 on a blue disc, no lettering), roof vents; LOADING DOCK x -3.3...9: a 1 m platform with a yellow edge, a half-open roller shutter, a blue canopy, a small white
//                 box truck backed against it (cab toward the camera), stacks of pale-blue egg crates on the platform and on pallets
//   the wing      a low white office wing (3.4 m) on the right (x > .9, z -20..-2.8) with a window strip and a hedge along its side wall; its front corner is cut at 60 degrees:
//                 the GLAZED ENTRANCE (two glass leaves in an aluminium frame, blue canopy, a small plate with the kanji 卵 "egg" and a painted egg, door mat, two potted shrubs)
//   forecourt     concrete slabs, an asphalt drive in front of the dock, white bay lines, a zebra path to the entrance, a flag pole with a waving flag (painted egg), a clipped hedge
//                 near the camera (soft foreground), trees behind the hall's left end; sky: the kit's painted dome with heaps.
// Exports: ORIGIN, CAM (local camera keys a / b of the film shot), build(ctx, o). Importing it registers the light state 'plant_front' in L.STATES (a copy of the kit's 'hill'
//   sunny day with this set's sun, haze, post and shadow box; core/layout.js is not edited).
// build(ctx, o) -> { group, at(x, y, z) -> WORLD Vector3, state() (light state + sky + shadow box), show(on) (group and sky dome), set({ t }) (the flag waves, pure function of t),
//   anchors (LOCAL arrays): walkA / walkB (the traveller's path across the forecourt to the door, three-quarter to the camera), door (centre of the sill), handle, emblem (centre),
//   cam { a, b } ([x, y, z, tx, ty, tz, fov]), sky, buildMs }.
// Light: call state() every frame the set is on screen (another set's state must be applied again when the film leaves).
import * as THREE from 'three';
import * as M from '../kit/mat.js';
import * as L from '../core/layout.js';
import { canvasTex } from '../core/util.js';
const { G, rng, rgb, mixc, mul, pn, hash2, vnoise } = M;
const PI = Math.PI, C = h => new THREE.Color(h), V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), lerp = (a, b, t) => a + (b - a) * t;

export const ORIGIN = V3(-9000, 0, -3000);
export const CAM = { a: [.2, .55, 5.5, .45, .9, -3.5, 41], b: [.3, .6, 5.0, .47, .93, -3.5, 40] };
const HALL_Z = -20, HALL_X0 = -3.3, HALL_H = 8, WING_X = .9, WING_H = 3.4, DOOR_P = [.9, -4.9], DOOR_A = -PI / 3, DOOR_W = 2.42;   // the cut corner: from DOOR_P, 2.42 m along (.5, 0, .866)

// ── light state: sunny day, sun 31° high from behind the camera's left shoulder (the hall front, the entrance and the walker are lit, shadows fall back and to the right) ──
const SD = (x, y, z) => V3(x, y, z).normalize();
export const POST_FRONT = { ...L.POST_YARD, bloom: .3, fogH: .004, fogMax: .3, sat: 1.42, contrast: .86, expo: .98, vig: .18, cs: 0, split: .8, shTint: [.84, .91, 1.18], hiTint: [1.08, 1.0, .9] };
export const SH_FRONT = { half: 26, cx: ORIGIN.x - 1, cz: ORIGIN.z - 8, near: 10, far: 210, bias: -.0003, normalBias: .025 };
if (!L.STATES.plant_front) L.STATES.plant_front = { ...L.STATES.hill, sun: SD(-.55, .52, .65), col: [1.0, .93, .8], I: 7.0, env: .85, fog: ['#dbe6f4', .0009], night: 0, lamps: 0,
  sky: ['#2f6fd0', '#cfe3ff', '#6a6660'], clouds: .5, post: POST_FRONT, shadow: SH_FRONT, puppet: { key: [1.0, .96, .9], amb: [.80, .85, 1.0] },
  label: 'egg centre forecourt, sunny day: sun 31° high from behind the camera on the left, blue sky with heaps' };

// ── baked materials (UV in metres / tile) ──
const tex = (key, n, fn, tile, o = {}) => M.memo('pfront_' + key, () => { const t = M.bake(n, fn, { strength: o.strength ?? 1.6, rough: true, rep: [1 / tile, 1 / (o.tileV ?? tile)] });
  return new THREE.MeshStandardMaterial({ map: t.map, normalMap: t.normalMap, roughnessMap: t.roughnessMap, roughness: 1, metalness: o.metal ?? 0, envMapIntensity: o.env ?? .6 }); });
const concreteM = () => tex('conc', 256, (u, v) => { const e = Math.min(u, 1 - u, v, 1 - v), n = pn(u, v, 6, 3), sp = vnoise(u * 90, v * 90), j = e < .012, c = mul(rgb('#c9c6bd'), (.88 + n * .16 + sp * .05) * (j ? .6 : 1)); return [c[0], c[1], c[2], j ? .1 : .6 + sp * .2, .9]; }, 3, { strength: 1.2 });
const asphaltM = () => tex('asph', 256, (u, v) => { const n = pn(u, v, 7, 3), sp = vnoise(u * 150, v * 150), c = mul(rgb('#5a5860'), .8 + n * .28 + (sp > .72 ? .2 : 0) - (sp < .2 ? .1 : 0)); return [c[0], c[1], c[2], .4 + sp * .5, .9]; }, 2.2, { strength: 1.4 });
// white sandwich panels: a joint every metre, fine ribs between
const panelM = () => tex('panel', 256, (u, v) => { const j = Math.min(u, 1 - u) < .012, rib = .5 + .5 * Math.sin(u * PI * 16), n = pn(u, v, 5, 2), c = mul(rgb('#e6e9ea'), (.93 + rib * .05 + n * .04) * (j ? .78 : 1)); return [c[0], c[1], c[2], j ? 0 : .5 + rib * .5, .55]; }, 1, { strength: 1.3, env: .8 });
const shutterM = () => tex('shut', 64, (u, v) => { const f = (v * 8) % 1, r = Math.sin(f * PI), c = mul(rgb('#c3ced4'), .74 + r * .32); return [c[0], c[1], c[2], r, .5]; }, .8, { strength: 2.4, metal: .3 });
const hedgeM = () => tex('hedge', 128, (u, v) => { const n = pn(u, v, 14, 4), g = vnoise(u * 70, v * 70), c = mixc(rgb('#2f6a34'), rgb('#5f9a45'), n * .7 + g * .3); return [c[0], c[1], c[2], g, .9]; }, .9, { strength: 2.6 });
const col = (hex, rough = .8, o = {}) => new THREE.MeshStandardMaterial({ color: C(hex), roughness: rough, metalness: o.metal ?? 0, envMapIntensity: o.env ?? .7, ...(o.emissive ? { emissive: C(o.emissive), emissiveIntensity: o.eI ?? 1 } : {}), ...(o.side ? { side: o.side } : {}) });

// ── a builder that collects geometry per material and merges it (one draw call per material) ──
function kit() {
  const map = new Map(), add = (mat, geo) => { if (!map.has(mat)) map.set(mat, []); map.get(mat).push(geo); return geo; };
  const xf = (geo, x, y, z, rx = 0, ry = 0, rz = 0) => geo.applyMatrix4(new THREE.Matrix4().compose(V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V3(1, 1, 1)));
  return { add, xf,
    b(mat, x0, x1, y0, y1, z0, z1, r = 0) { const w = Math.abs(x1 - x0), h = Math.abs(y1 - y0), d = Math.abs(z1 - z0), geo = G.boxUV(r > 0 ? G.rbox(w, h, d, r) : new THREE.BoxGeometry(w, h, d)); return add(mat, xf(geo, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)); },
    cyl(mat, x, y0, y1, z, r0, r1 = r0, seg = 14) { return add(mat, xf(new THREE.CylinderGeometry(r1, r0, y1 - y0, seg), x, (y0 + y1) / 2, z)); },
    sph(mat, x, y, z, r, sy = 1, seg = 10) { const s = new THREE.SphereGeometry(r, seg, Math.max(6, seg - 2)); s.scale(1, sy, 1); return add(mat, xf(s, x, y, z)); },
    wheel(mat, x, y, z, r, w) { return add(mat, xf(new THREE.CylinderGeometry(r, r, w, 18), x, y, z, 0, 0, PI / 2)); },
    done(g) { for (const [mat, list] of map) { const m = new THREE.Mesh(list.length > 1 ? G.merge(list) : list[0], mat); m.castShadow = m.receiveShadow = true; g.add(m); } map.clear(); } };
}

// painted egg: a white egg with a yolk (the centre's emblem, no lettering); drawn around (0, 0), about 340 px high at s = 1
function eggPaint(c, s = 1, line = '#2c5f93') {
  c.save(); c.scale(s, s); c.rotate(-.16);
  c.beginPath(); c.moveTo(0, -170); c.bezierCurveTo(95, -170, 135, -20, 135, 45); c.bezierCurveTo(135, 125, 75, 170, 0, 170); c.bezierCurveTo(-75, 170, -135, 125, -135, 45); c.bezierCurveTo(-135, -20, -95, -170, 0, -170); c.closePath();
  c.fillStyle = '#fffdf6'; c.fill(); c.lineWidth = 13; c.strokeStyle = line; c.stroke();
  c.beginPath(); c.arc(6, 52, 60, 0, 2 * PI); c.fillStyle = '#f6b21c'; c.fill(); c.beginPath(); c.arc(-14, 32, 15, 0, 2 * PI); c.fillStyle = 'rgba(255,255,255,.8)'; c.fill();
  c.restore();
}

export async function build(ctx, o = {}) {
  const t00 = performance.now(), g = new THREE.Group(); g.name = 'plant_front'; g.position.copy(ORIGIN); ctx.scene.add(g);
  await Promise.all(['700 40px "Yu Gothic"', '700 40px Meiryo'].map(f => document.fonts.load(f, '卵').catch(() => 0)));
  const K = kit(), R = rng(o.seed ?? 41);
  const m = { conc: concreteM(), asph: asphaltM(), panel: panelM(), shut: shutterM(), hedge: hedgeM(), concD: col('#a9a59c', .9), plinth: col('#8f9499', .85), line: col('#f1eee4', .7), yellow: col('#f2c230', .7),
    blue: col('#8fc3e8', .6, { env: .9 }), blueD: col('#3f79b0', .55, { env: .9 }), cap: col('#6f8496', .5, { metal: .3 }), white: M.paint('#f2f1ec', { deep: .92 }), dark: col('#23262b', .7), black: col('#17171a', .85),
    glassD: col('#1b2a38', .1, { env: 1.9 }), alu: M.steel(.4), steel: M.steel(.35), rubber: col('#18181a', .85), crate: col('#9cc4e4', .55), crateD: col('#6f9fc6', .6), pulp: col('#b9b3a4', .95), egg: col('#fbf6ea', .5),
    wood: M.wood({ col: '#b98a57', boards: 5, tile: 1.2, worn: .25, seed: 21 }), lamp: col('#fff3c4', .4, { emissive: '#ffe9a8', eI: .6 }), orange: col('#f08a2a', .5, { emissive: '#e07018', eI: .4 }),
    terra: col('#b0633f', .85), leaf: col('#4f8a3c', .8), leafD: col('#2f6a34', .8), trunk: col('#5c4433', .9), mat: col('#3a4a5c', .95) };

  // ── ground: concrete forecourt, the asphalt drive in front of the dock, painted lines, the zebra path to the entrance ──
  K.b(m.conc, -80, 60, -.3, 0, -70, 30);
  K.b(m.asph, -80, WING_X - .7, 0, .006, -18.4, -9.4); K.b(m.line, -80, WING_X - .7, .006, .012, -9.62, -9.48); K.b(m.yellow, -3.3, .1, .006, .012, -18.0, -17.88);
  for (const x of [-3.05, -.95]) K.b(m.line, x - .06, x + .06, .006, .012, -17.9, -13.2);                                   // the truck's bay
  for (let i = 0; i < 5; i++) K.b(m.yellow, -.6 + i * .28, -.48 + i * .28, .006, .012, -17.6, -16.2);                           // hatched strip beside the bay
  for (const x of [-2.4, -4.9, -7.4]) K.b(m.line, x - .06, x + .06, 0, .008, -8.4, -3.6);                                     // visitor bays on the forecourt
  for (let i = 0; i < 8; i++) { const z = 2.6 - i * .78, x = .2 + i * .1; K.b(m.line, x - .85, x + .85, 0, .008, z - .2, z + .2); }   // zebra path from the camera to the entrance
  { const ar = [[-1.9, -11.2, .1, 1.6], [-1.9, -10.25, .34, .3], [-1.9, -10.0, .22, .2], [-1.9, -9.85, .1, .14]]; for (const [x, z, hw, d] of ar) K.b(m.line, x - hw, x + hw, .006, .012, z - d / 2, z + d / 2); }   // arrow on the drive

  // ── the hall: white panels on a grey plinth, pale-blue band, parapet, roof vents, downpipe, wall lamps ──
  K.b(m.panel, HALL_X0, 34, .5, HALL_H, -52, HALL_Z); K.b(m.plinth, HALL_X0 - .03, 34, 0, .55, -52, HALL_Z + .04); K.b(m.blue, HALL_X0 - .02, 34, 7.0, 7.5, -52, HALL_Z + .03);
  K.b(m.cap, HALL_X0 - .1, 34.1, HALL_H, HALL_H + .16, -52.1, HALL_Z + .1); K.cyl(m.cap, HALL_X0 + .22, .55, HALL_H, HALL_Z + .08, .06);
  for (const [x, z] of [[-1.6, -23], [.2, -25.5]]) { K.cyl(m.steel, x, HALL_H + .16, HALL_H + .75, z, .38, .38, 16); K.cyl(m.cap, x, HALL_H + .75, HALL_H + .95, z, .5, .12, 16); }
  K.b(m.steel, -2.9, -2.2, HALL_H + .16, HALL_H + .7, -24.5, -23.6);
  // loading dock: platform, yellow edge, rubber bumpers, steps, half-open roller shutter (dark inside), personnel door, canopy on tie rods
  K.b(m.concD, HALL_X0, WING_X, 0, 1.0, HALL_Z, -18.4); K.b(m.yellow, HALL_X0, WING_X, .9, 1.004, -18.42, -18.38);
  for (const x of [-2.75, -1.25]) K.b(m.black, x - .12, x + .12, .45, .95, -18.4, -18.3, .02);
  for (let i = 0; i < 3; i++) K.b(m.concD, .15, WING_X, 0, .75 - i * .25, -18.4 - .001, -18.1 + i * .28);
  K.b(m.dark, -3.0, -1.0, 1.0, 2.25, HALL_Z, HALL_Z + .03); K.b(m.shut, -3.0, -1.0, 2.25, 3.5, HALL_Z, HALL_Z + .06); K.b(m.cap, -3.0, -1.0, 2.2, 2.3, HALL_Z + .02, HALL_Z + .09);
  for (const x of [-3.06, -.94]) K.b(m.cap, x - .06, x + .06, 1.0, 3.6, HALL_Z, HALL_Z + .1); K.b(m.cap, -3.12, -.88, 3.5, 3.62, HALL_Z, HALL_Z + .1);
  K.b(m.blueD, -.55, .3, 1.0, 3.0, HALL_Z, HALL_Z + .05); K.b(m.glassD, -.38, .13, 2.1, 2.75, HALL_Z + .05, HALL_Z + .06); K.b(m.steel, .12, .2, 1.95, 2.03, HALL_Z + .05, HALL_Z + .1);
  K.b(m.blue, HALL_X0, WING_X, 3.78, 3.92, HALL_Z, -17.3); K.b(m.cap, HALL_X0, WING_X, 3.74, 3.78, -17.42, -17.3);
  for (const x of [-3.1, -1.2, .7]) { const rod = new THREE.CylinderGeometry(.02, .02, 2.1, 6); K.add(m.steel, K.xf(rod, x, 4.45, -18.75, .98)); }
  for (const x of [-3.15, -.75]) { K.b(m.cap, x - .08, x + .08, 3.5, 3.62, HALL_Z + .1, HALL_Z + .3); K.b(m.lamp, x - .06, x + .06, 3.44, 3.5, HALL_Z + .14, HALL_Z + .28); }
  // the emblem: a painted disc on the wall
  { const tx = canvasTex(512, 512, (c, w) => { c.clearRect(0, 0, w, w); c.beginPath(); c.arc(256, 256, 254, 0, 2 * PI); c.fillStyle = '#f4f6f6'; c.fill(); c.beginPath(); c.arc(256, 256, 236, 0, 2 * PI); c.fillStyle = '#7fb6e2'; c.fill();
      c.translate(256, 262); eggPaint(c, 1.02); }, { aniso: 16 });
    const em = new THREE.Mesh(new THREE.CircleGeometry(1.32, 56), new THREE.MeshStandardMaterial({ map: tx, roughness: .75 })); em.position.set(-1.7, 5.4, HALL_Z + .07); em.receiveShadow = true; g.add(em);
    K.add(m.cap, K.xf(new THREE.CylinderGeometry(1.36, 1.36, .05, 56), -1.7, 5.4, HALL_Z + .035, PI / 2)); }

  // ── egg crates: pale-blue plastic crates in stacks, the top one shows its tray of eggs ──
  const crate = (x, y, z, n, eggs = true) => { for (let i = 0; i < n; i++) { const yy = y + i * .29, dx = (hash2(x * 7 + i, z) - .5) * .03; K.b(m.crate, x - .3 + dx, x + .3 + dx, yy, yy + .28, z - .2, z + .2, .02); K.b(m.crateD, x - .305 + dx, x + .305 + dx, yy + .2, yy + .26, z - .205, z + .205, .012); }
    if (eggs) { const yy = y + n * .29; K.b(m.pulp, x - .27, x + .27, yy - .04, yy, z - .17, z + .17, .01); for (let a = 0; a < 5; a++) for (let b = 0; b < 3; b++) K.sph(m.egg, x - .2 + a * .1, yy + .02, z - .1 + b * .1, .04, 1.25, 8); } };
  const pallet = (x, z) => { K.b(m.wood, x - .62, x + .62, .11, .15, z - .42, z + .42); for (const dz of [-.36, 0, .36]) K.b(m.wood, x - .62, x + .62, 0, .11, z + dz - .05, z + dz + .05); };
  crate(.45, 1.0, -19.2, 4); crate(-.2, 1.0, -19.35, 3, false); crate(-.7, 1.0, -18.9, 2);
  pallet(-.35, -13.6); for (const [dx, dz, n] of [[-.31, -.21, 4], [.31, -.21, 4], [-.31, .21, 3], [.31, .21, 4]]) crate(-.35 + dx, .15, -13.6 + dz, n, n === 4 ? dx > 0 : true);
  pallet(.2, -10.2); crate(.2 - .31, .15, -10.2, 3); crate(.2 + .31, .15, -10.2, 2);

  // ── the low office wing: side wall with a window strip and a hedge, front wall, blue band; the cut corner is the entrance (below) ──
  K.b(m.panel, WING_X, 22, .4, WING_H, HALL_Z, DOOR_P[1]); K.b(m.panel, 2.11, 22, .4, WING_H, DOOR_P[1], -2.8); K.b(m.plinth, WING_X - .03, 22, 0, .45, HALL_Z, DOOR_P[1]); K.b(m.plinth, 2.08, 22, 0, .45, DOOR_P[1], -2.77);
  K.b(m.blue, WING_X - .02, 22, 2.86, 3.14, HALL_Z, DOOR_P[1] - .02); K.b(m.blue, 2.13, 22, 2.86, 3.14, DOOR_P[1], -2.78); K.b(m.cap, WING_X - .08, 22.1, WING_H, WING_H + .12, HALL_Z, DOOR_P[1] + .06); K.b(m.cap, 2.0, 22.1, WING_H, WING_H + .12, DOOR_P[1], -2.72);
  for (let z = -18.2; z < -7; z += 2.3) { K.b(m.glassD, WING_X - .03, WING_X, 1.1, 2.2, z, z + 1.7); K.b(m.blueD, WING_X - .06, WING_X, 1.02, 1.1, z - .06, z + 1.76); K.b(m.alu, WING_X - .05, WING_X, 2.2, 2.26, z - .04, z + 1.74); K.b(m.alu, WING_X - .05, WING_X, 1.1, 2.2, z + .82, z + .88); }
  K.b(m.hedge, .2, WING_X - .08, 0, .72, -17.4, -6.6, .1);
  { const D = new THREE.Group(); D.position.set(DOOR_P[0], 0, DOOR_P[1]); D.rotation.y = DOOR_A; g.add(D); const E = kit();   // door frame: local x along the wall (0..2.42), local +z = out of the wall
    E.b(m.panel, 0, DOOR_W, 2.45, WING_H, -.14, 0); E.b(m.panel, 0, .3, .4, 2.45, -.14, 0); E.b(m.panel, 2.12, DOOR_W, .4, 2.45, -.14, 0); E.b(m.plinth, -.02, .3, 0, .45, -.14, .03); E.b(m.plinth, 2.12, DOOR_W + .02, 0, .45, -.14, .03);
    E.b(m.blue, 0, DOOR_W, 2.86, 3.14, 0, .02); E.b(m.cap, -.06, DOOR_W + .06, WING_H, WING_H + .12, -.2, .08);
    for (const [a, b] of [[.3, .36], [2.06, 2.12], [1.18, 1.24]]) E.b(m.alu, a, b, 0, 2.45, -.09, .03); E.b(m.alu, .3, 2.12, 2.38, 2.45, -.09, .03); E.b(m.alu, .36, 2.06, 0, .1, -.08, .02);
    for (const [a, b] of [[.36, 1.18], [1.24, 2.06]]) { E.b(m.glassD, a, b, .1, 2.38, -.05, -.03); E.b(m.blue, a, b, 1.0, 1.06, -.03, -.022); }
    for (const x of [1.1, 1.32]) { E.cyl(m.steel, x, .85, 1.45, .07, .016, .016, 8); for (const y of [.9, 1.4]) E.b(m.steel, x - .012, x + .012, y - .012, y + .012, -.03, .07); }
    E.b(m.blue, -.12, DOOR_W + .12, 2.5, 2.62, 0, 1.15); E.b(m.cap, -.12, DOOR_W + .12, 2.46, 2.5, 1.05, 1.15); E.b(m.lamp, .9, 1.52, 2.46, 2.5, .3, .6);
    E.b(m.mat, .45, 1.97, 0, .014, .12, .95);
    for (const x of [.02, 2.4]) { E.add(m.terra, E.xf(G.lathe([[.13, 0], [.19, .34], [.21, .37], [.17, .37]], 14), x, 0, .42)); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = .06 + R() * .12; E.sph(i % 3 ? m.leaf : m.leafD, x + Math.cos(a) * r, .5 + R() * .3, .42 + Math.sin(a) * r, .13 + R() * .06, 1, 8); } }
    E.done(D);
    // the small plate above the door: the kanji for "egg" and a painted egg (no brand)
    const tx = canvasTex(512, 196, (c, w, h) => { c.fillStyle = '#f6f7f5'; c.fillRect(0, 0, w, h); c.strokeStyle = '#3f79b0'; c.lineWidth = 10; c.strokeRect(6, 6, w - 12, h - 12);
      c.save(); c.translate(150, 98); eggPaint(c, .42); c.restore(); c.fillStyle = '#2c5f93'; c.font = '700 150px "Yu Gothic", Meiryo, "MS Gothic", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('卵', 330, 104); }, { aniso: 16 });
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(1.02, .39), new THREE.MeshStandardMaterial({ map: tx, roughness: .7 })); pl.position.set(DOOR_W / 2, 2.83, 1.1); D.add(pl); E.b(m.cap, DOOR_W / 2 - .53, DOOR_W / 2 + .53, 2.62, 3.04, 1.06, 1.095); E.done(D); }   // it stands on the canopy's front edge

  // ── the small white box truck at the dock (cab toward the camera), kei size 3.4 x 1.48 x 1.9 m ──
  { const Tg = new THREE.Group(); Tg.position.set(-2.0, 0, -16.5); Tg.rotation.y = .05; g.add(Tg); const E = kit();
    for (const z of [1.12, -1.05]) for (const s of [-1, 1]) { E.wheel(m.rubber, s * .63, .27, z, .27, .2); E.wheel(m.alu, s * .735, .27, z, .14, .02); }
    E.b(m.dark, -.68, .68, .28, .5, -1.68, 1.66); E.b(m.white, -.74, .74, .5, 1.9, -1.7, .56, .03); E.b(m.blue, -.746, .746, .92, 1.14, -1.66, .52); E.b(m.blue, -.7, .7, 1.7, 1.83, .5, .566);
    E.b(m.white, -.72, .72, .5, 1.62, .6, 1.7, .09); E.b(m.glassD, -.6, .6, 1.04, 1.5, 1.68, 1.708); for (const s of [-1, 1]) E.b(m.glassD, s * .722 - .006, s * .722 + .006, 1.06, 1.48, .95, 1.5);
    E.b(m.dark, -.73, .73, .36, .56, 1.6, 1.75, .03); E.b(m.dark, -.3, .3, .66, .8, 1.69, 1.708); for (const s of [-1, 1]) { E.b(m.lamp, s * .5 - .11, s * .5 + .11, .66, .82, 1.69, 1.712, .01); E.b(m.orange, s * .68 - .03, s * .68 + .03, .68, .8, 1.67, 1.71); E.b(m.dark, s * .8 - .05, s * .8 + .05, 1.22, 1.42, 1.38, 1.42, .01); E.b(m.dark, s * .76 - .04, s * .76 + .04, 1.3, 1.33, 1.38, 1.5); }
    E.b(m.yellow, -.17, .17, .4, .52, 1.75, 1.757); E.b(m.blueD, -.2, .2, .88, .93, 1.7, 1.708);
    E.done(Tg); }

  // ── flag pole with a waving flag (white, a painted egg), the foreground hedge with a concrete edge, trees behind the hall's left end ──
  K.cyl(m.concD, -1.9, 0, .3, -13, .28, .24, 16); K.cyl(m.steel, -1.9, .3, 7.5, -13, .07, .04, 10); K.sph(m.yellow, -1.9, 7.56, -13, .09);
  const ftx = canvasTex(384, 256, (c, w, h) => { c.fillStyle = '#fbfbf8'; c.fillRect(0, 0, w, h); c.fillStyle = '#8fc3e8'; c.fillRect(0, h - 44, w, 44); c.fillRect(0, 0, w, 18); c.translate(w / 2, h / 2 - 10); eggPaint(c, .5); });
  const fgeo = new THREE.PlaneGeometry(1.5, 1.0, 12, 4); fgeo.translate(.75, 0, 0); const fbase = fgeo.attributes.position.array.slice();
  const flag = new THREE.Mesh(fgeo, new THREE.MeshStandardMaterial({ map: ftx, roughness: .85, side: THREE.DoubleSide })); flag.position.set(-1.85, 6.85, -13); flag.castShadow = true; g.add(flag);
  K.b(m.hedge, -1.9, -.12, 0, .42, 3.25, 3.9, .12); K.b(m.concD, -1.95, -.07, 0, .1, 3.2, 3.95, .02);
  for (const [x, z, h, r] of [[-6.5, -34, 5.2, 3.0], [-10.5, -31, 6, 3.4], [-4.6, -40, 6.4, 3.3], [-15, -36, 5.6, 3.2], [-8.5, -44, 7, 3.8], [-20, -30, 5, 3]]) { K.cyl(m.trunk, x, 0, h * .6, z, .25, .18, 8);
    for (let i = 0; i < 5; i++) { const a = i * 2.5; K.sph(i % 2 ? m.leaf : m.leafD, x + Math.cos(a) * r * .35, h * .72 + (i % 3) * .5, z + Math.sin(a) * r * .35, r * (.62 + R() * .2), .85, 10); } }
  K.done(g);

  // ── sky (the kit's painted dome) and its light, baked once for the state ──
  const SKY = await import('../world/sky_simple.js');
  SKY.SKIES.plant_front = SKY.SKIES.plant_front || { ...SKY.SKIES.spring, cover: .58, seed: 4.2 };
  const sky = o.sky || await SKY.build(ctx, { state: 'spring' }), domeRot = o.skyRot ?? 2.2;
  const placeSky = () => { sky.set('plant_front'); sky.dome.position.copy(ORIGIN); sky.dome.rotation.set(0, domeRot, 0); sky.dome.visible = true; };
  ctx.setState('plant_front', false, true); placeSky(); sky.bake('plant_front', 1.0);

  const at = (x = 0, y = 0, z = 0) => V3(ORIGIN.x + x, ORIGIN.y + y, ORIGIN.z + z);
  const dl = (x, y, z) => [DOOR_P[0] + x * .5 - z * .866, y, DOOR_P[1] + x * .866 + z * .5];             // door-frame local -> set local
  const anchors = { walkA: [-.75, 0, -4.4], walkB: [1.0, 0, -3.1], door: dl(DOOR_W / 2, 0, .1), handle: dl(1.1, 1.15, .08), emblem: [-1.7, 5.4, HALL_Z], cam: CAM };
  const api = { group: g, at, anchors, sky,
    state() { ctx.setState('plant_front', false, true); placeSky(); },
    show(on) { g.visible = on; if (!o.sky) sky.dome.visible = on; },
    set({ t = 0 } = {}) { const p = fgeo.attributes.position; for (let i = 0; i < p.count; i++) { const x = fbase[i * 3], y = fbase[i * 3 + 1], k = x / 1.5; p.setZ(i, k * (.13 * Math.sin(x * 4.2 - t * 5.2) + .05 * Math.sin(x * 9 - t * 8.1 + y * 3))); p.setY(i, y - k * k * .1 + k * .03 * Math.sin(t * 2.3 + x * 2)); }
      p.needsUpdate = true; fgeo.computeVertexNormals(); flag.rotation.y = -.25 + .08 * Math.sin(t * .9); } };
  api.set({ t: 0 }); api.buildMs = performance.now() - t00;
  return api;
}

// demo: ?m=sets/plant_front  (the film shot; t moves the camera from key a to key b over 1.4 s)
export async function demo(ctx) {
  const S = await build(ctx), W = c => [...S.at(c[0], c[1], c[2]).toArray(), ...S.at(c[3], c[4], c[5]).toArray(), c[6]];
  return { dur: 1.4, update(t) { const u = Math.min(1, t / 1.4), c = W(CAM.a.map((v, i) => v + (CAM.b[i] - v) * u)); S.state(); S.set({ t }); ctx.setCam(c.slice(0, 3), c.slice(3, 6), c[6]); ctx.setFocus(9, { max: 1.2 }); } };
}
