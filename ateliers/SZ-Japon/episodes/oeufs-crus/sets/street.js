// sets/street.js: the street in front of the small Tokyo counter diner, in the morning (shot 2 of "oeufs-crus" v2: the traveller walks to the door).
// An exterior at its own ORIGIN (0, 0, 9000), far from the other sets (diner z = -6000, kitchen -3000, plant -12000). Local units: metres, Y up, asphalt y = 0, pavement y = CURB (.12).
// Local plan: the row of house fronts stands in the plane z = 0 and faces +Z; pavement z 0..1.8 (yellow tactile strip, curb), then the road (green painted shoulder, white edge line).
// The film camera stands on the road (x ≈ 1.5, z ≈ 5.2) and looks toward -X -Z: the fronts recede to the left, the sun comes from behind its right shoulder.
//   x -4.0..-.5   the restaurant: dark wooden front, lattice window, red paper lantern, sliding lattice door (x -2.7..-1.2) with an indigo noren, menu plaques, sign board with a bowl,
//                 beer crates and potted plants, a tiled pent roof over the front and a tiled gable roof; a bicycle leans under the window
//   x < -4.05     neighbour A (cream, two floors: striped awning, shutter, balcony, air conditioner) with a vending machine against it;   x > -.45  neighbour B (pale tiles, three floors)
//   behind (z < -6): a utility pole with crossarms, a transformer and wires across the sky, towers of 30-95 m, and a red-and-white lattice tower (TOWER, 162 m) 225 m away
// Exports: ORIGIN, CURB, TOWER (foot, local), TOWER_H, CAM (local camera keys a / b of the film shot), build(ctx, o). Importing it registers the light state 'street_am' in L.STATES
//   (a copy of the kit's 'hill' sunny morning with this set's sun, haze, post and shadow box).
// build(ctx, o) -> { group, at(x, y, z) -> WORLD Vector3, state() (light state + sky + shadow box of this set), show(on) (group and sky dome), set({ t }) (noren and lantern sway, pure function of t),
//   anchors (LOCAL arrays): walkA / walkB (the traveller's path on the pavement), door (centre of the door sill), noren (hem of the noren, where a hand pushes it), lantern (centre), sign (centre),
//   tower (top), cam { a, b } ([x, y, z, tx, ty, tz, fov]), sky, buildMs }.
// Light: call state() every frame the set is on screen (another set's state must be applied again when the film leaves). The sky is the kit's painted dome (world/sky_simple.js, preset 'spring').
import * as THREE from 'three';
import * as M from '../kit/mat.js';
import * as L from '../core/layout.js';
import { canvasTex } from '../core/util.js';
const { G, rng, rgb, mixc, mul, pn, hash2, vnoise } = M;
const PI = Math.PI, C = h => new THREE.Color(h), V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), lerp = (a, b, t) => a + (b - a) * t;

export const ORIGIN = V3(0, 0, 9000);
export const CURB = .12;
export const TOWER = [-110, 0, -190], TOWER_H = 162;
export const CAM = { a: [1.75, 1.22, 5.5, -2.55, 2.12, 0, 60], b: [1.45, 1.36, 5.12, -2.5, 2.18, 0, 58.5] };
const R0 = -4.0, R1 = -.5, DOOR = [-2.7, -1.2], EAVE = 2.95, WALL_TOP = 3.5, RIDGE = [4.35, -2.4];   // restaurant front x0 / x1, door opening, top of the ground floor, top of the wall, ridge [y, z]

// ── light state: sunny morning, sun 30° high from behind the camera's right shoulder (the fronts and the walker's face are lit, shadows fall back and to the left) ──
const SD = (x, y, z) => V3(x, y, z).normalize();
export const POST_STREET = { ...L.POST_YARD, bloom: .34, fogH: .004, fogMax: .34, sat: 1.46, contrast: .86, expo: 1.06, vig: .18, cs: 0, split: .8, shTint: [.84, .91, 1.18], hiTint: [1.09, 1.0, .88] };
export const SH_STREET = { half: 24, cx: ORIGIN.x - 3, cz: ORIGIN.z - 1, near: 10, far: 210, bias: -.0003, normalBias: .025 };
if (!L.STATES.street_am) L.STATES.street_am = { ...L.STATES.hill, sun: SD(.60, .52, .61), col: [1.0, .9, .74], I: 7.6, env: .82, fog: ['#dbe6f4', .0011], night: 0, lamps: .3,
  sky: ['#2f6fd0', '#cfe3ff', '#6a6660'], clouds: .5, post: POST_STREET, shadow: SH_STREET, puppet: { key: [1.0, .95, .88], amb: [.80, .85, 1.0] },
  label: 'Tokyo side street, sunny morning: warm sun 30° high from behind the camera on the right, blue sky with heaps, light haze on the towers' };

// ── baked materials (UV in metres / tile) ──
const tex = (key, n, fn, tile, o = {}) => M.memo('street_' + key, () => { const t = M.bake(n, fn, { strength: o.strength ?? 1.6, rough: true, rep: [1 / tile, 1 / (o.tileV ?? tile)] });
  return new THREE.MeshStandardMaterial({ map: t.map, normalMap: t.normalMap, roughnessMap: t.roughnessMap, roughness: 1, metalness: o.metal ?? 0, envMapIntensity: o.env ?? .6 }); });
const asphaltM = () => tex('asph', 256, (u, v) => { const n = pn(u, v, 7, 3), sp = vnoise(u * 150, v * 150), c = mul(rgb('#55525c'), .78 + n * .3 + (sp > .72 ? .22 : 0) - (sp < .2 ? .12 : 0)); return [c[0], c[1], c[2], .4 + sp * .5, .9]; }, 2.2, { strength: 1.4 });
const paverM = () => tex('paver', 256, (u, v) => { const bu = u * 6, bv = v * 6, row = Math.floor(bv), fu = (bu + (row % 2) * .5) % 1, fv = bv % 1, e = Math.min(fu, 1 - fu, fv, 1 - fv), t = hash2(Math.floor(bu + (row % 2) * .5), row), n = pn(u, v, 9, 5);
  const c = mul(mixc(rgb('#c9b7a2'), rgb('#b59f8c'), t), (.9 + n * .16) * (e < .035 ? .62 : 1)); return [c[0], c[1], c[2], e < .035 ? .2 : .6 + n * .1, .86]; }, 1.8, { strength: 1.5 });
const tactileM = () => tex('tact', 128, (u, v) => { const fu = (u * 4) % 1, fv = (v * 4) % 1, d = Math.hypot(fu - .5, fv - .5), dot = d < .3, c = mul(rgb('#f2c230'), dot ? 1.06 : .9); return [c[0], c[1], c[2], dot ? .9 : .3, .7]; }, .3, { strength: 2.2 });
const tileM = () => tex('kawara', 256, (u, v) => { const bu = u * 4, bv = v * 4, fu = bu % 1, fv = bv % 1, rib = Math.sin(fu * PI), lap = fv < .1 ? fv / .1 : 1, t = hash2(Math.floor(bu), Math.floor(bv)), n = pn(u, v, 8, 2);
  const c = mul(mixc(rgb('#56617a'), rgb('#434c63'), t), (.72 + rib * .42 + n * .1) * (.7 + .3 * lap)); return [c[0], c[1], c[2], rib * .7 + lap * .3, .42]; }, 1.1, { strength: 3, env: 1 });
const stuccoM = (key, hex) => tex('stucco' + key, 128, (u, v) => { const n = pn(u, v, 6, 4), g = vnoise(u * 60, v * 60), c = mul(rgb(hex), .92 + n * .1 + g * .04); return [c[0], c[1], c[2], n * .5 + g * .5, .9]; }, 2, { strength: .8 });
const shutterM = () => tex('shut', 64, (u, v) => { const f = (v * 8) % 1, r = Math.sin(f * PI), c = mul(rgb('#9db7bd'), .72 + r * .36); return [c[0], c[1], c[2], r, .5]; }, .8, { strength: 2.4, metal: .3 });
// a facade with a grid of windows (4 bays x 4 floors per 12 m tile): wall colour, glass colour; glass towers get thin mullions only
const facadeM = (key, wall, glass, o = {}) => tex('fac' + key, 256, (u, v) => { const bu = u * 4, bv = v * 4, fu = bu % 1, fv = bv % 1, a = o.glass ? .05 : .18, b = o.glass ? .08 : .3, win = fu > a && fu < 1 - a && fv > b && fv < (o.glass ? .97 : .82);
  const t = hash2(Math.floor(bu) + (o.seed || 0), Math.floor(bv)), n = pn(u, v, 6, 3), c = win ? mul(rgb(glass), .7 + t * .55) : mul(rgb(wall), .9 + n * .14); return [c[0], c[1], c[2], win ? .25 : .6, win ? .16 : .86]; }, 12, { strength: 1.2, env: 1.2, tileV: o.tileV ?? 12 });
const col = (hex, rough = .8, o = {}) => new THREE.MeshStandardMaterial({ color: C(hex), roughness: rough, metalness: o.metal ?? 0, envMapIntensity: o.env ?? .7, ...(o.emissive ? { emissive: C(o.emissive), emissiveIntensity: o.eI ?? 1 } : {}), ...(o.side ? { side: o.side } : {}) });

// ── a builder that collects geometry per material and merges it (one draw call per material) ──
function kit() {
  const map = new Map(), add = (mat, geo) => { if (!map.has(mat)) map.set(mat, []); map.get(mat).push(geo); return geo; };
  const xf = (geo, x, y, z, rx = 0, ry = 0, rz = 0) => geo.applyMatrix4(new THREE.Matrix4().compose(V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V3(1, 1, 1)));
  const K = { add, xf,
    b(mat, x0, x1, y0, y1, z0, z1, r = 0) { const w = Math.abs(x1 - x0), h = Math.abs(y1 - y0), d = Math.abs(z1 - z0), geo = G.boxUV(r > 0 ? G.rbox(w, h, d, r) : new THREE.BoxGeometry(w, h, d)); return add(mat, xf(geo, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)); },
    cyl(mat, x, y0, y1, z, r0, r1 = r0, seg = 14) { return add(mat, xf(new THREE.CylinderGeometry(r1, r0, y1 - y0, seg), x, (y0 + y1) / 2, z)); },
    beam(mat, a, b, th, th2 = th) { const A = V3(...a), B = V3(...b), d = B.clone().sub(A), len = d.length(), geo = new THREE.BoxGeometry(th, len, th2);
      geo.applyMatrix4(new THREE.Matrix4().compose(A.clone().add(B).multiplyScalar(.5), new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), d.normalize()), V3(1, 1, 1))); return add(mat, geo); },
    // a sloped slab (roof): from the low edge [yA, zA] up to [yB, zB], x0..x1, thickness th; UV in metres
    slope(mat, x0, x1, yA, zA, yB, zB, th = .08) { const len = Math.hypot(yB - yA, zB - zA), geo = G.boxUV(new THREE.BoxGeometry(x1 - x0, th, len)); return add(mat, xf(geo, (x0 + x1) / 2, (yA + yB) / 2, (zA + zB) / 2, Math.atan2(yB - yA, zA - zB))); },
    wire(mat, a, b, sag = .5, r = .018) { const pts = []; for (let i = 0; i <= 8; i++) { const u = i / 8; pts.push([lerp(a[0], b[0], u), lerp(a[1], b[1], u) - sag * 4 * u * (1 - u), lerp(a[2], b[2], u)]); } return add(mat, G.tube(pts, r, 5)); },
    done(g) { for (const [mat, list] of map) { const m = new THREE.Mesh(list.length > 1 ? G.merge(list) : list[0], mat); m.castShadow = m.receiveShadow = true; g.add(m); } map.clear(); } };
  return K;
}

export async function build(ctx, o = {}) {
  const t00 = performance.now(), g = new THREE.Group(); g.name = 'street'; g.position.copy(ORIGIN); ctx.scene.add(g);
  const K = kit(), R = rng(o.seed ?? 77);
  const m = { asph: asphaltM(), paver: paverM(), tact: tactileM(), tile: tileM(), shut: shutterM(), curb: col('#b9b4aa', .9), line: col('#f1eee4', .7), green: col('#4f9a6a', .85), stone: col('#8f8a84', .9),
    wood: M.wood({ col: '#6a4630', boards: 10, tile: 1.6, worn: .22, seed: 31 }), woodL: M.wood({ col: '#b98a57', boards: 6, tile: 1.2, worn: .12, seed: 33 }), post: M.timber('#4a3122', { tile: 1.0, worn: .2, seed: 35 }),
    plaster: stuccoM('cream', '#efe2c8'), stA: stuccoM('a', '#ead7b6'), paper: col('#fff0cf', .9, { emissive: '#ffd9a0', eI: .55 }), indigo: col('#28457f', .95, { side: THREE.DoubleSide }), white: col('#f6f1e6', .8),
    red: col('#d6402c', .6, { emissive: '#c8301c', eI: .5 }), black: col('#1d1a1c', .6), dark: col('#2a2624', .8), terra: col('#b0633f', .85), leaf: col('#4f8a3c', .75), leafD: col('#2f6a34', .75), flower: col('#f07a8c', .7),
    crate: col('#f0b62a', .6), bottle: col('#6a4a26', .3), steel: M.steel(.35), iron: M.iron(.5), rubber: col('#18181a', .85), bike: M.paint('#3fae9a', { deep: .8 }), saddle: col('#6a4028', .6),
    vend: M.paint('#f2efe8', { deep: .92 }), vendR: M.paint('#d8382c', { deep: .85 }), glassD: col('#1c2630', .12, { env: 1.6 }), conc: col('#aaa69c', .9), yellow: col('#f2c230', .7),
    awnG: col('#3c8f6e', .85), sign: col('#2f8f9a', .6), acu: col('#d9d6cc', .6), rail: col('#5c5a58', .5, { metal: .5 }),
    tred: col('#e0482c', .5, { env: 1 }), twhite: col('#f4f1ea', .5, { env: 1 }), tdeck: col('#e9e6df', .45, { env: 1 }),
    facB: facadeM('B', '#cfd8da', '#40607a', { tileV: 9 }), fac1: facadeM('1', '#e3cfae', '#3d5a78', { seed: 3 }), fac2: facadeM('2', '#7fa6c4', '#5b8fbf', { glass: true, seed: 5 }), fac3: facadeM('3', '#d59b84', '#44546a', { seed: 7 }),
    fac4: facadeM('4', '#eeeae2', '#4a6a8a', { seed: 9 }), fac5: facadeM('5', '#6f93b5', '#86b4d8', { glass: true, seed: 11 }), fac6: facadeM('6', '#c9b79a', '#3f566e', { seed: 13 }) };

  // ── ground: road, painted shoulder, edge line, curb, pavement with the yellow tactile strip, a manhole ──
  K.b(m.asph, -60, 50, -.3, 0, 1.8, 40); K.b(m.green, -60, 50, 0, .006, 2.42, 3.25); K.b(m.line, -60, 50, 0, .008, 2.22, 2.36); K.b(m.line, -60, 50, 0, .008, 3.31, 3.39);
  for (let x = -30; x < 20; x += 3.2) K.b(m.line, x, x + 1.6, 0, .008, 5.6, 5.72);                       // dashed centre line
  K.b(m.curb, -60, 50, -.2, CURB, 1.62, 1.8, .012); K.b(m.paver, -60, 50, -.2, CURB, -1, 1.62); K.b(m.tact, -60, 50, CURB, CURB + .008, 1.1, 1.4);
  K.cyl(m.iron, -.9, 0, .012, 2.9, .33, .33, 24); K.cyl(m.dark, -.9, .012, .016, 2.9, .27, .27, 24);

  // ── the restaurant ──
  const z0 = -5;
  K.b(m.stone, R0, R1, CURB, .34, -.06, .03); K.b(m.wood, R0, R1, .34, EAVE, -.1, 0); K.b(m.wood, R0, R0 + .12, 0, WALL_TOP, z0, 0); K.b(m.wood, R1 - .12, R1, 0, WALL_TOP, z0, 0);          // plinth, plank front, side walls
  for (const x of [R0 + .07, -3.02, DOOR[0] - .07, DOOR[1] + .07, R1 - .07]) K.b(m.post, x - .07, x + .07, CURB, EAVE, -.02, .07, .008);                                                  // posts
  K.b(m.post, R0, R1, EAVE - .16, EAVE, -.02, .09, .008); K.b(m.post, DOOR[0], DOOR[1], 2.05, 2.17, -.02, .08, .006);                                                                       // head beam, door lintel
  // lattice window (left of the door): paper pane, vertical slats, sill with two small pots
  K.b(m.paper, -3.85, -3.1, 1.0, 1.98, -.03, .0); for (let i = 0; i <= 9; i++) { const x = lerp(-3.85, -3.1, i / 9); K.b(m.post, x - .014, x + .014, 1.0, 1.98, 0, .035); }
  for (const y of [.97, 1.5, 2.0]) K.b(m.post, -3.9, -3.05, y - .02, y + .02, 0, .045); K.b(m.woodL, -3.92, -3.03, .93, .97, 0, .14, .006);
  // sliding door: two lattice leaves (paper panes, kumiko bars, a solid lower panel), the right one a hand's width open; dark inside
  K.b(m.dark, DOOR[0], DOOR[1], CURB, 2.05, -.16, -.12); K.b(m.stone, DOOR[0], DOOR[1], CURB, CURB + .03, -.1, .06);
  for (const [a, b, zz] of [[DOOR[0] + .02, -1.97, -.07], [-1.93, DOOR[1] - .1, -.035]]) { K.b(m.paper, a + .05, b - .05, .78, 1.97, zz - .008, zz); K.b(m.woodL, a + .05, b - .05, CURB + .08, .74, zz - .012, zz + .004);
    for (const x of [a, b - .05]) K.b(m.woodL, x, x + .05, CURB + .03, 2.03, zz - .015, zz + .02); for (const y of [CURB + .05, .76, 1.99]) K.b(m.woodL, a, b, y - .025, y + .025, zz - .015, zz + .02);
    for (let i = 1; i < 5; i++) { const x = lerp(a + .05, b - .05, i / 5); K.b(m.woodL, x - .009, x + .009, .78, 1.97, zz, zz + .012); } for (const y of [1.08, 1.38, 1.68]) K.b(m.woodL, a + .05, b - .05, y - .009, y + .009, zz, zz + .012); }
  // menu plaques (blank wooden tablets with ink strokes) right of the door, a small lattice vent above them
  for (let i = 0; i < 3; i++) { const x = -1.02 + i * .16; K.b(m.woodL, x, x + .12, 1.2, 1.78, 0, .022, .004); for (let j = 0; j < 4; j++) K.b(m.black, x + .05, x + .07, 1.3 + j * .11, 1.37 + j * .11, .022, .025); }
  K.b(m.woodL, -1.06, -.58, 1.82, 1.86, 0, .05, .004);
  // standing menu board (A-frame, chalk-green panel with cream lines) at the left door post
  { const x = -2.98, z = .5; K.beam(m.woodL, [x - .2, CURB, z + .16], [x - .2, CURB + .86, z], .035); K.beam(m.woodL, [x + .2, CURB, z + .16], [x + .2, CURB + .86, z], .035); K.beam(m.woodL, [x - .2, CURB, z - .16], [x - .2, CURB + .86, z], .035); K.beam(m.woodL, [x + .2, CURB, z - .16], [x + .2, CURB + .86, z], .035);
    const p = G.boxUV(new THREE.BoxGeometry(.4, .62, .016)); K.add(m.awnG, K.xf(p, x, CURB + .5, z + .085, -.19)); for (let j = 0; j < 4; j++) { const q = new THREE.BoxGeometry(.26 - (j % 2) * .07, .022, .004); K.add(m.white, K.xf(q, x - (j % 2) * .035, CURB + .68 - j * .1, z + .062 + j * .019, -.19)); } }
  // pent roof over the front (tiles on boards, brackets), plaster wall above with beams and the sign board, gable roof with a ridge
  K.slope(m.tile, R0 - .25, R1 + .25, 2.56, .95, EAVE + .02, -.02, .07); K.slope(m.woodL, R0 - .2, R1 + .2, 2.51, .93, EAVE - .03, -.02, .03); K.b(m.post, R0 - .25, R1 + .25, 2.5, 2.57, .9, .96, .006);
  for (const x of [R0 + .07, DOOR[0] - .07, DOOR[1] + .07, R1 - .07]) K.beam(m.post, [x, 2.25, .06], [x, 2.62, .78], .06);
  K.b(m.plaster, R0, R1, EAVE, WALL_TOP, -.1, -.02); for (const x of [R0 + .06, -2.9, -1.0, R1 - .06]) K.b(m.post, x - .06, x + .06, EAVE, WALL_TOP, -.03, .02); K.b(m.post, R0, R1, WALL_TOP - .12, WALL_TOP, -.03, .03);
  K.slope(m.tile, R0 - .3, R1 + .3, WALL_TOP - .06, .42, RIDGE[0], RIDGE[1], .09); K.slope(m.tile, R0 - .3, R1 + .3, WALL_TOP - .06, 2 * RIDGE[1] - .42, RIDGE[0], RIDGE[1], .09); K.b(m.post, R0 - .3, R1 + .3, WALL_TOP - .12, WALL_TOP - .04, .34, .42);
  { const r = new THREE.CylinderGeometry(.11, .11, R1 - R0 + .7, 10); K.add(m.tile, K.xf(r, (R0 + R1) / 2, RIDGE[0] + .06, RIDGE[1], 0, 0, PI / 2)); for (const x of [R0 - .34, R1 + .34]) K.b(m.dark, x - .05, x + .05, RIDGE[0] - .08, RIDGE[0] + .26, RIDGE[1] - .13, RIDGE[1] + .13, .02); }
  K.b(m.wood, R0 + .12, R1 - .12, WALL_TOP - .1, RIDGE[0] - .1, RIDGE[1] - .06, RIDGE[1] + .06);                                                    // gable fill (hidden from the film camera, closes the roof)
  // potted plants, beer crates with bottles
  const pot = (x, z, s, kind) => { K.add(m.terra, K.xf(G.lathe([[.1 * s, 0], [.15 * s, .26 * s], [.165 * s, .28 * s], [.13 * s, .28 * s]], 14), x, CURB, z));
    if (kind === 'bamboo') { for (let i = 0; i < 5; i++) { const a = i * 1.3, dx = Math.cos(a) * .05 * s, dz = Math.sin(a) * .05 * s, h = (.9 + R() * .5) * s; K.cyl(m.leafD, x + dx, CURB + .26 * s, CURB + h, z + dz, .012, .008, 5);
        for (let j = 0; j < 4; j++) { const y = CURB + h * (.45 + j * .16), b = a + j * 2.1; const lf = new THREE.SphereGeometry(.09 * s, 6, 5); lf.scale(1.5, .35, .6); K.add(j % 2 ? m.leaf : m.leafD, K.xf(lf, x + dx + Math.cos(b) * .1 * s, y, z + dz + Math.sin(b) * .1 * s, 0, -b, .5)); } } }
    else { for (let i = 0; i < 9; i++) { const a = i * 2.4, r = (.05 + R() * .1) * s, lf = new THREE.SphereGeometry((.1 + R() * .05) * s, 7, 6); K.add(i % 3 ? m.leaf : m.leafD, K.xf(lf, x + Math.cos(a) * r, CURB + (.36 + R() * .22) * s, z + Math.sin(a) * r)); }
      if (kind === 'flower') for (let i = 0; i < 6; i++) { const a = i * 1.9; K.add(m.flower, K.xf(new THREE.SphereGeometry(.035 * s, 6, 5), x + Math.cos(a) * .12 * s, CURB + (.5 + R() * .12) * s, z + Math.sin(a) * .12 * s)); } } };
  pot(-1.02, .3, 1.25, 'bamboo'); pot(-3.25, .32, 1.0, 'flower'); pot(-.72, .26, .8, 'bush'); pot(-3.62, 1.06 - .8, .7, 'bush');
  K.b(m.crate, -1.04, -.6, CURB, CURB + .3, .5, .84, .012); K.b(m.dark, -1.0, -.68, CURB + .285, CURB + .302, .54, .8);
  for (let i = 0; i < 6; i++) K.cyl(m.bottle, -.95 + (i % 3) * .11, CURB + .3, CURB + .42, .6 + Math.floor(i / 3) * .14, .03, .014, 8);
  // sign board above the door: a wooden plank with a painted bowl of rice and an egg (no lettering)
  { const tx = canvasTex(512, 160, (c, w, h) => { c.fillStyle = '#e9d3a4'; c.fillRect(0, 0, w, h); c.strokeStyle = '#6a4630'; c.lineWidth = 10; c.strokeRect(5, 5, w - 10, h - 10);
      c.fillStyle = '#28457f'; c.beginPath(); c.moveTo(176, 78); c.lineTo(336, 78); c.quadraticCurveTo(326, 136, 256, 136); c.quadraticCurveTo(186, 136, 176, 78); c.fill();
      c.fillStyle = '#fffaf0'; c.beginPath(); c.ellipse(256, 76, 76, 30, 0, PI, 0); c.fill(); c.fillStyle = '#f5a51e'; c.beginPath(); c.arc(256, 56, 17, 0, 2 * PI); c.fill();
      c.strokeStyle = '#1d1a1c'; c.lineWidth = 9; c.lineCap = 'round'; for (const x of [70, 108, 404, 442]) { c.beginPath(); c.moveTo(x, 44); c.lineTo(x, 116); c.stroke(); } });
    const sg = new THREE.Mesh(new THREE.BoxGeometry(1.5, .46, .04), [m.woodL, m.woodL, m.woodL, m.woodL, new THREE.MeshStandardMaterial({ map: tx, roughness: .8 }), m.woodL]); sg.position.set(-1.95, 3.2, .03); sg.castShadow = sg.receiveShadow = true; g.add(sg); }
  // red paper lantern left of the door (hangs from the pent roof), swaying part
  const lant = new THREE.Group(); lant.position.set(-2.95, 2.5, .52); g.add(lant);
  { const body = G.mesh(G.lathe([[.05, -.62], [.13, -.6], [.2, -.5], [.225, -.38], [.2, -.26], [.13, -.16], [.05, -.14]], 18), m.red); lant.add(body);
    for (const y of [-.63, -.13]) lant.add(G.mesh(new THREE.CylinderGeometry(.075, .075, .05, 14), m.black, 0, y, 0)); lant.add(G.mesh(new THREE.CylinderGeometry(.006, .006, .14, 5), m.black, 0, -.05, 0));
    for (let i = 1; i < 6; i++) { const y = -.6 + i * .075, r = [.165, .21, .226, .21, .165][i - 1]; lant.add(G.mesh(new THREE.TorusGeometry(r, .006, 5, 20), m.black, 0, y, 0, PI / 2)); }
    lant.add(G.mesh(new THREE.BoxGeometry(.05, .22, .004), m.black, 0, -.38, .226)); }
  // noren: four indigo cloth panels on a bamboo rod, each with a white disc; they sway in set()
  const noren = []; K.add(m.woodL, K.xf(new THREE.CylinderGeometry(.016, .016, 1.62, 8), -1.95, 2.03, .11, 0, 0, PI / 2));
  for (let i = 0; i < 4; i++) { const w = .355, x = DOOR[0] + .05 + (i + .5) * (1.4 / 4), p = new THREE.Group(); p.position.set(x, 2.03, .11); const geo = new THREE.PlaneGeometry(w, .62, 6, 4); geo.translate(0, -.31, 0);
    const pos = geo.attributes.position; for (let k = 0; k < pos.count; k++) pos.setZ(k, Math.sin(pos.getX(k) * 9 + i * 1.7) * .012 * (-pos.getY(k) / .62)); geo.computeVertexNormals();
    const cl = new THREE.Mesh(geo, m.indigo); cl.castShadow = cl.receiveShadow = true; p.add(cl); const d = new THREE.Mesh(new THREE.CircleGeometry(.075, 20), m.white); d.position.set(0, -.36, .006); p.add(d); g.add(p); noren.push(p); }

  // ── a bicycle under the window (side stand, leaning a little), parallel to the front ──
  { const b = new THREE.Group(); b.position.set(-3.55, CURB, .62); b.rotation.set(-.1, .06, 0); g.add(b); const tb = (pts, r, mat) => b.add(G.mesh(G.tube(pts, r, 6), mat));
    for (const x of [-.52, .52]) { b.add(G.mesh(new THREE.TorusGeometry(.31, .022, 7, 26), m.rubber, x, .33, 0)); b.add(G.mesh(new THREE.TorusGeometry(.285, .008, 5, 26), m.steel, x, .33, 0)); b.add(G.mesh(new THREE.CylinderGeometry(.03, .03, .06, 8), m.steel, x, .33, 0, PI / 2));
      for (let i = 0; i < 7; i++) { const a = i * PI / 7; b.add(G.mesh(new THREE.BoxGeometry(.56, .004, .004), m.steel, x, .33, 0, 0, 0, a)); } }
    tb([[-.52, .33, 0], [-.2, .36, 0], [-.05, .3, 0]], .016, m.bike); tb([[-.05, .3, 0], [-.22, .78, 0]], .017, m.bike); tb([[-.05, .3, 0], [.36, .6, 0], [.42, .82, 0]], .02, m.bike); tb([[-.52, .33, 0], [-.22, .7, 0]], .012, m.bike);
    tb([[.52, .33, 0], [.46, .62, 0], [.42, .82, 0], [.4, .98, 0]], .016, m.steel); tb([[.4, .98, -.26], [.34, 1.0, -.12], [.4, .98, 0], [.34, 1.0, .12], [.4, .98, .26]], .012, m.steel); tb([[-.22, .7, 0], [-.23, .86, 0]], .013, m.steel);
    b.add(G.mesh(G.rbox(.26, .06, .17, .025), m.saddle, -.25, .89, 0)); b.add(G.mesh(new THREE.BoxGeometry(.3, .22, .34), m.rail, .66, .9, 0)); b.add(G.mesh(new THREE.BoxGeometry(.27, .2, .31), m.dark, .66, .915, 0));
    b.add(G.mesh(new THREE.BoxGeometry(.36, .02, .14), m.steel, -.58, .68, 0)); tb([[-.1, .3, .05], [-.2, .02, .16]], .01, m.steel); b.add(G.mesh(new THREE.CylinderGeometry(.045, .045, .03, 10), m.steel, -.05, .3, .04, PI / 2)); }

  // ── neighbour A (left): cream house with a striped awning over a shutter, sign band, balcony, air conditioner; the vending machine stands against it ──
  { const a0 = -11.5, a1 = -4.05; K.b(m.stA, a0, a1, 0, 5.7, -7, -.04); K.b(m.conc, a0 - .1, a1 + .06, 5.7, 5.92, -7.1, .06); K.b(m.stone, a0, a1, CURB, .4, -.05, .0);
    K.b(m.shut, -8.6, -5.7, CURB, 2.3, -.02, .01); K.b(m.rail, -8.7, -5.6, 2.3, 2.42, -.03, .04); K.b(m.sign, a0 + .3, a1 - .25, 2.95, 3.5, -.03, .05, .01); K.b(m.white, -8.9, -6.2, 3.08, 3.37, .05, .058);
    const st = canvasTex(256, 32, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#f6efdc' : '#3c8f6e'; c.fillRect(i * 32, 0, 32, h); } }), awn = new THREE.Mesh(new THREE.BoxGeometry(3.4, .03, 1.05), new THREE.MeshStandardMaterial({ map: st, roughness: .9 }));
    awn.position.set(-7.15, 2.62, .46); awn.rotation.x = .38; awn.castShadow = awn.receiveShadow = true; g.add(awn);
    for (const x of [-9.6, -6.1]) { K.b(m.glassD, x - .65, x + .65, 3.95, 5.1, -.03, .0); K.b(m.white, x - .7, x + .7, 3.89, 3.95, -.03, .05); K.b(m.white, x - .7, x + .7, 5.1, 5.16, -.03, .03); K.b(m.white, x - .03, x + .03, 3.95, 5.1, 0, .02); }
    K.b(m.rail, -10.4, -5.2, 3.72, 3.78, .0, .55); K.b(m.rail, -10.4, -5.2, 4.6, 4.64, .5, .55); for (let x = -10.4; x <= -5.19; x += .26) K.b(m.rail, x - .012, x + .012, 3.78, 4.6, .52, .545);
    K.b(m.acu, -5.05, -4.3, 3.82, 4.38, .08, .4, .02); K.b(m.dark, -4.95, -4.4, 3.9, 4.3, .4, .41); K.cyl(m.acu, a1 - .1, .3, 5.7, .03, .04);
    K.b(m.vendR, -4.3, -4.22, 3.55, 5.25, .12, .62, .01); for (let i = 0; i < 4; i++) K.b(m.white, -4.31, -4.21, 3.72 + i * .4, 3.92 + i * .4, .27, .47, .02); K.b(m.rail, -4.26, -4.05, 5.1, 5.16, .1, .16); K.b(m.rail, -4.26, -4.05, 3.62, 3.68, .1, .16);
    for (const x of [-9.4, -9.0, -5.45]) pot(x, .28, .75, x < -9.2 ? 'flower' : 'bush'); }
  // vending machine: white body, red top band, lit window with rows of cans, buttons, coin panel, delivery flap
  { const x = -4.56, w = .92; K.b(m.vend, x - w / 2, x + w / 2, CURB + .02, CURB + 1.83, .04, .72, .025); K.b(m.vendR, x - w / 2 - .004, x + w / 2 + .004, CURB + 1.6, CURB + 1.8, .03, .728, .02); K.b(m.dark, x - w / 2 + .03, x + w / 2 - .03, CURB, CURB + .05, .08, .7);
    K.b(col('#f4f6f2', .5, { emissive: '#eef2ee', eI: .7 }), x - w / 2 + .07, x + w / 2 - .07, CURB + .86, CURB + 1.55, .716, .726); const cc = ['#e8432e', '#2f8f9a', '#f2c230', '#f6efdc', '#3c8f6e', '#e98a2a', '#28457f'].map(h => col(h, .35));
    for (let r = 0; r < 3; r++) { K.b(m.steel, x - w / 2 + .08, x + w / 2 - .08, CURB + .89 + r * .22, CURB + .9 + r * .22, .722, .74); for (let i = 0; i < 6; i++) { const cx = x - .3 + i * .12, y = CURB + .9 + r * .22; K.cyl(cc[(i * 3 + r * 2) % 7], cx, y, y + .15, .737, .04, .04, 10); K.b(m.vendR, cx - .025, cx + .025, y - .035, y - .012, .726, .734); } }
    K.b(m.dark, x - w / 2 + .1, x + w / 2 - .1, CURB + .2, CURB + .4, .716, .726, .01); K.b(m.steel, x + .22, x + .38, CURB + .56, CURB + .78, .716, .73, .008); K.b(m.vendR, x - w / 2 + .07, x + .12, CURB + .5, CURB + .8, .716, .724, .008); }

  // ── neighbour B (right, three floors, pale tiles) with a glazed ground floor and a red awning; more houses down the street on the left ──
  K.b(m.facB, -.45, 9, 0, 10.2, -9, -.02); K.b(m.conc, -.5, 9.1, 10.2, 10.5, -9.1, .05); K.b(m.glassD, .3, 3.4, CURB, 2.5, -.03, .0); K.b(m.vendR, .1, 3.6, 2.5, 2.62, -.02, .7); K.b(m.stone, -.45, 9, CURB, .3, -.03, .01); K.cyl(m.acu, -.36, .3, 10.2, .05, .045);
  K.b(m.fac6, -22, -11.7, 0, 8.4, -8, 0); K.b(m.conc, -22.1, -11.6, 8.4, 8.6, -8.1, .05); K.b(m.fac3, -40, -22.3, 0, 12, -9, -.3); K.b(m.shut, -20.5, -17, CURB, 2.4, -.01, .03); K.b(m.vendR, -16, -12.5, 2.5, 2.62, -.02, .8);

  // ── utility poles and wires: one at the curb on the right edge of the shot (yellow / black guard), one behind the houses with crossarms, insulators, a transformer and wires across the sky ──
  const pole = (x, z, h, guard) => { K.cyl(m.conc, x, 0, h, z, .16, .11, 12); if (guard) for (let i = 0; i < 6; i++) K.cyl(i % 2 ? m.black : m.yellow, x, .25 + i * .2, .45 + i * .2, z, .175, .172, 14);
    for (const [y, l] of [[h - .5, 1.1], [h - 1.25, .9]]) { K.b(m.rail, x - .05, x + .05, y - .05, y + .05, z - l, z + l); for (const s of [-1, -.5, .5, 1]) K.cyl(m.white, x, y + .05, y + .2, z + s * l * .9, .04, .03, 8); }
    K.cyl(m.acu, x + .32, h - 2.6, h - 1.75, z, .2, .2, 14); K.b(m.rail, x, x + .32, h - 2.2, h - 2.12, z - .03, z + .03); K.cyl(m.rail, x, h - 3.6, h - 3.3, z, .19, .19, 12); };
  pole(1.6, 1.42, 9.2, true); const BP = [[-33, -9.2, 11], [-9.5, -8.6, 12.2], [15, -9, 11]]; for (const [x, z, h] of BP) pole(x, z, h, false);
  for (let i = 0; i < BP.length - 1; i++) { const [xa, za, ha] = BP[i], [xb, zb, hb] = BP[i + 1]; for (const [dy, l, sag] of [[-.3, .99, .5], [-.3, .5, .55], [-.3, -.5, .5], [-.3, -.99, .6], [-1.05, .8, .65], [-1.05, -.8, .7], [-3.45, 0, .9], [-3.75, .12, 1.0]]) K.wire(m.black, [xa, ha + dy, za + l], [xb, hb + dy, zb + l], sag, dy < -3 ? .028 : .016); }
  K.wire(m.black, [-9.5, 7.6, -8.6], [-2.2, 3.3, -.1], .5, .014); K.wire(m.black, [1.6, 8.9, 1.42], [-9.5, 11.6, -8.6], .6, .016); K.wire(m.black, [1.6, 8.9, 1.42], [15, 10.4, -9], .6, .016);

  // ── towers behind (window grids baked into the facades), roof tanks and masts ──
  const tw = (mat, x, z, w, d, h, top) => { K.b(mat, x - w / 2, x + w / 2, 0, h, z - d / 2, z + d / 2); K.b(m.conc, x - w / 2 - .3, x + w / 2 + .3, h, h + .8, z - d / 2 - .3, z + d / 2 + .3);
    if (top === 'tank') { K.cyl(m.acu, x + w * .2, h + .8, h + 4.2, z, 2.2, 2.2, 12); K.b(m.rail, x - w * .3, x - w * .05, h + .8, h + 3.4, z - 2, z + 2); } else if (top === 'mast') { K.b(m.conc, x - 3, x + 3, h + .8, h + 5, z - 3, z + 3); K.cyl(m.twhite, x, h + 5, h + 19, z, .5, .2, 6); K.cyl(m.tred, x, h + 12, h + 15, z, .42, .36, 6); } };
  tw(m.fac1, -21, -62, 17, 15, 37, 'tank'); tw(m.fac2, -60, -66, 20, 18, 55, 'tank'); tw(m.fac3, -43, -34, 14, 12, 26, 'tank'); tw(m.fac4, -104, -128, 22, 20, 80, 'mast'); tw(m.fac5, -142, -136, 24, 22, 96, null);
  tw(m.fac6, -84, -60, 16, 14, 44, 'tank'); tw(m.fac1, -27, -110, 20, 18, 58, null); tw(m.fac4, -180, -90, 22, 20, 62, 'tank'); tw(m.fac2, -15, -170, 24, 22, 74, null); tw(m.fac3, -235, -210, 26, 24, 110, 'mast'); tw(m.fac6, 30, -120, 24, 20, 66, 'tank');
  for (let i = 0; i < 16; i++) { const x = -260 + i * 26 + R() * 10, z = -230 - R() * 120, h = 40 + R() * 70; tw([m.fac1, m.fac4, m.fac6, m.fac5][i % 4], x, z, 22, 20, h, null); }
  // ── red-and-white lattice tower: four splayed legs, rings and X braces per level, two decks, a banded mast ──
  { const [tx, , tz] = TOWER, H = TOWER_H, N = 14, hw = u => 1.6 + 27 * Math.pow(1 - u, 2.5), P = (i, c) => { const u = i / N, w = hw(u); return [tx + [1, 1, -1, -1][c] * w, u * H * .8, tz + [1, -1, -1, 1][c] * w]; };
    for (let i = 0; i < N; i++) { const mat = [4, 5, 8, 9, 12, 13].includes(i) ? m.twhite : m.tred, th = lerp(2.0, .8, i / N);
      for (let c = 0; c < 4; c++) { const a = P(i, c), b = P(i + 1, c), a2 = P(i, (c + 1) % 4), b2 = P(i + 1, (c + 1) % 4); K.beam(mat, a, b, th); K.beam(mat, b, b2, th * .55); K.beam(mat, a, b2, th * .4); K.beam(mat, a2, b, th * .4); } }
    for (const [u, hh, k] of [[.5, 5.5, 1.5], [.74, 4, 1.7]]) { const w = hw(u) * k + 1.5; K.b(m.tdeck, tx - w, tx + w, u * H * .8, u * H * .8 + hh, tz - w, tz + w); K.b(m.glassD, tx - w - .1, tx + w + .1, u * H * .8 + hh * .3, u * H * .8 + hh * .75, tz - w - .1, tz + w + .1); }
    for (let i = 0; i < 5; i++) K.cyl(i % 2 ? m.twhite : m.tred, tx, H * (.8 + i * .04), H * (.8 + (i + 1) * .04), tz, lerp(1.5, .5, i / 5), lerp(1.5, .5, (i + 1) / 5), 8); }
  K.done(g);

  // ── sky (the kit's painted dome) and its light, baked once for the state ──
  const SKY = await import('../world/sky_simple.js');
  SKY.SKIES.street_am = SKY.SKIES.street_am || { ...SKY.SKIES.spring, cover: .6, seed: 2.1 };
  const sky = o.sky || await SKY.build(ctx, { state: 'spring' }), domeRot = o.skyRot ?? .9;
  const placeSky = () => { sky.set('street_am'); sky.dome.position.copy(ORIGIN); sky.dome.rotation.set(0, domeRot, 0); sky.dome.visible = true; };
  ctx.setState('street_am', false, true); placeSky(); sky.bake('street_am', 1.0);

  const at = (x = 0, y = 0, z = 0) => V3(ORIGIN.x + x, ORIGIN.y + y, ORIGIN.z + z);
  const anchors = { walkA: [-2.8, CURB, 1.32], walkB: [-1.72, CURB, .7], door: [-1.95, CURB, 0], noren: [-1.62, 1.5, .13], lantern: [-2.95, 2.12, .52], sign: [-1.95, 3.2, .05], tower: [TOWER[0], TOWER_H, TOWER[2]], cam: CAM };
  const api = { group: g, at, anchors, sky,
    state() { ctx.setState('street_am', false, true); placeSky(); },
    show(on) { g.visible = on; if (!o.sky) sky.dome.visible = on; },
    set({ t = 0 } = {}) { noren.forEach((p, i) => { p.rotation.x = Math.sin(t * 1.3 + i * 1.1) * .05 + .03; }); lant.rotation.z = Math.sin(t * .9) * .04; lant.rotation.x = Math.sin(t * .7 + 1) * .03; } };
  api.set({ t: 0 }); api.buildMs = performance.now() - t00;
  return api;
}

// demo: ?m=sets/street  (the film shot; t moves the camera from key a to key b over 1.6 s)
export async function demo(ctx) {
  const S = await build(ctx), W = c => [...S.at(c[0], c[1], c[2]).toArray(), ...S.at(c[3], c[4], c[5]).toArray(), c[6]];
  return { dur: 1.6, update(t) { const u = Math.min(1, t / 1.6), c = W(CAM.a.map((v, i) => v + (CAM.b[i] - v) * u)); S.state(); S.set({ t }); ctx.setCam(c.slice(0, 3), c.slice(3, 6), c[6]); ctx.setFocus(6, { max: 1.2 }); } };
}
