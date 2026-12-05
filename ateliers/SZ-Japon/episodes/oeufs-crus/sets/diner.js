// sets/diner.js: a small traditional Tokyo counter diner (the film's hub). Straight light-wood counter along X, five stools on the customer side (-Z), the cook lane and a back
// work counter on +Z, a back wall (x = 3) with a wide open window onto a narrow street with shop houses, poles and cables and a red-and-white lattice tower, lattice windows with
// paper panes in the left wall (z = -2) where the sun comes in. Everything lives in one group at ORIGIN. Local units are metres, Y up, floor y = 0; room x -3..3, z -2..2,
// ceiling 2.8; the x = -3 wall is missing (the camera lives there), floor, side walls and ceiling continue to x = -6. The film camera looks toward +X: LEFT is -Z.
// Exports: ORIGIN, DIM, STOOL_X, CAM (local camera presets hook / wide / pm), TOWER (tower foot, local), build(ctx, o), demo(ctx).
// build(ctx, o) -> { group, at(x, y, z) -> world Vector3, light(k), anchors, set({ t }), state(k), shadowAt(), sky, buildMs }
//   light(k): k = 0 morning ('diner_am'), 1 late afternoon ('diner_pm'), any k between blends (a pure function of k: sun, post, sky, lanterns, paper panes, interior environment).
//   anchors (LOCAL metres, convert with at()): stools [[x, .68, -.78] x5], place(i) [x_i, 1.0, -.12], cookAt(i) [x_i + .1, 0, .72], cookDoor [2.75, 0, 1.0], tower (top), window (centre),
//   lantern [[x, y, z] x3] (centres), counterTop 1.0, seatY .68.
//   set({ t }): idle life only (lantern sway, steam of the pot on the back counter, wall fan turning). o.sky = an existing world/sky_simple.js api to reuse (else the set builds its own),
//   o.street = false skips the street outside, o.k = initial light (0).
// Light states registered here: diner_am, diner_pm (copies of 'kitchen', changed) and diner_mix (written by light(k) for 0 < k < 1).
// demo: ?m=sets/diner&v=0 hook camera (k 0) · v=1 high three-quarter of the room (k 0) · v=2 afternoon (k 1); time t >= 1 steps to the next view (v + floor(t)). A rig figure sits on stool 3.
import * as THREE from 'three';
import * as M from '../kit/mat.js';
import * as L from '../core/layout.js';
import { plume } from '../kit/steam.js';
const { G, rng, sst, rgb, mixc, mul, pn } = M;
const PI = Math.PI, C = h => new THREE.Color(h), V3 = (x, y, z) => new THREE.Vector3(x, y, z), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t;

export const ORIGIN = V3(0, 0, -6000);
export const DIM = { x0: -3, x1: 3, z0: -2, z1: 2, h: 2.8, back: -6, t: .16, winL: [[-2.55, -.75], [.05, 1.85]], winLY: [.95, 2.05], winB: { z0: -1.8, z1: -.3, y0: 1.15, y1: 2.35 }, door: { z0: .5, z1: 1.5, y1: 2.0 } };
export const STOOL_X = [-1.6, -.8, 0, .8, 1.6];
export const CAM = { hook: { pos: [-2.9, 1.25, -.15], look: [.2, 1.15, -.1], fov: 58 }, wide: { pos: [-4.9, 2.25, 1.05], look: [1.2, .75, -.35], fov: 60 }, pm: { pos: [-2.4, 1.7, -1.2], look: [1.5, 1.0, .3], fov: 58 } };
export const TOWER = [220, 0, -40];
const TOWER_H = 27.5, TOWER_ANT = 5.5;
const STREET = { o: [3.0, -1.05], a: .1485, hw: 3.2 };          // street axis: starts at the back window centre, turns 8.5 deg toward -Z (points at the tower), half width between facades
const LANTERNS = [[-1.5, 2.2, .5], [.5, 2.2, .5], [2.0, 2.2, .5]], FG_LANTERN = [-3.4, 1.9, 1.2];
const SKY_TILT = -.2;                                              // the dome is tilted about Z so the low back window sees blue sky and the middle row of heaps (only visible through the windows)
const SHC = [-1.3, 1.3, 0];                                        // centre of the room-sized shadow map (local)

// ── light states (copies of 'kitchen', changed) ─────────────────────────────────────────────────────────────────
const SD = (x, y, z) => V3(x, y, z).normalize();
const SH_DINER = { half: 5.8, cx: ORIGIN.x + SHC[0], cz: ORIGIN.z + SHC[2], near: 70, far: 150, bias: -.0003, normalBias: .006 };
export const POST_DINER_AM = { ...L.STATES.kitchen.post, aoRad: .55, aoStr: 1.1, bloom: .36, sat: 1.62, contrast: .98, expo: 1.6, vig: .16, split: .9, sharp: 1.3, shTint: [.79, .9, 1.25], hiTint: [1.11, 1.0, .87] };
export const POST_DINER_PM = { ...POST_DINER_AM, bloom: .42, sat: 1.2, expo: 1.3, shTint: [.84, .88, 1.2], hiTint: [1.1, .99, .9] };
Object.assign(L.STATES, {
  diner_am: { ...L.STATES.kitchen, sun: SD(.34, .36, -.87), col: [1.0, .82, .7], I: 15, env: .8, fog: ['#f1e4d8', 0], night: 0, lamps: .2, sky: ['#3a6fd6', '#cfe3ff', '#8a8070'], clouds: .5,
    post: POST_DINER_AM, shadow: SH_DINER, puppet: { key: [1.0, .94, .9], amb: [.98, .93, .9] }, label: 'diner morning: low warm-pink sun through the left lattice windows, cool shadows, lanterns faint' },
  diner_pm: { ...L.STATES.kitchen, sun: SD(-.70, .22, -.68), col: [1.0, .74, .5], I: 13, env: .72, fog: ['#f0d2b0', 0], night: 0, lamps: 1, sky: ['#5a5fb8', '#ffcf94', '#8a7060'], clouds: .5,
    post: POST_DINER_PM, shadow: SH_DINER, puppet: { key: [1.0, .88, .72], amb: [1.0, .92, .84] }, label: 'diner late afternoon: low golden sun raking along X through the left windows, lanterns lit' },
});
function mixState(k) {
  const A = L.STATES.diner_am, B = L.STATES.diner_pm, l = (a, b) => Array.isArray(a) ? a.map((x, i) => lerp(x, b[i], k)) : typeof a === 'number' ? lerp(a, b, k) : a, post = {};
  for (const key in A.post) post[key] = l(A.post[key], B.post[key] ?? A.post[key]);
  return { ...A, sun: A.sun.clone().lerp(B.sun, k).normalize(), col: l(A.col, B.col), I: l(A.I, B.I), env: l(A.env, B.env), lamps: l(A.lamps, B.lamps), post,
    puppet: { key: l(A.puppet.key, B.puppet.key), amb: l(A.puppet.amb, B.puppet.amb) }, fog: [k < .5 ? A.fog[0] : B.fog[0], 0], label: 'diner blend' };
}

// ── materials ───────────────────────────────────────────────────────────────────────────────────────────────────
const S = (k, hex, rough = .8, o = {}) => M.memo('diner_' + k, () => new THREE.MeshStandardMaterial({ color: C(hex), roughness: rough, metalness: 0, ...o }));
const Lq = (k, hex, o = {}) => M.memo('diner_' + k, () => new THREE.MeshPhysicalMaterial({ color: C(hex), roughness: .35, metalness: 0, clearcoat: .8, clearcoatRoughness: .12, ...o }));
const W = (k, o, rough = .7) => M.memo('diner_' + k, () => { const m = M.wood({ n: 512, ...o }).clone(); m.roughness = rough; return m; });
const noShadow = m => { m.userData.noShadow = true; return m; };
// clean planed wood (no nail heads: counter, stools, shelves, lattice): planks along U, grain, soft growth rings, greying; UV in metres / tile
const WC = (k, o, rough = .7) => M.memo('diner_' + k, () => { const { col = '#a98a63', boards = 4, seed = 1, worn = .1, n = 512, gap = .006, tile = 1, rot = 0 } = o, base = rgb(col), R = rng(seed * 977 + 13), tone = [], off = [];
  for (let i = 0; i < boards; i++) { tone.push(.86 + R() * .26); off.push(R() * 9); }
  const t = M.bake(n, (u, v) => { const bu = u * boards, bi = Math.floor(bu) % boards, f = bu - Math.floor(bu), edge = Math.min(f, 1 - f);
    const g1 = M.vnoise(bu * 9 + off[bi] * 7, v * 3 + off[bi]), g2 = M.vnoise(bu * 31 + off[bi] * 3, v * 5 + 2), grain = g1 * .6 + g2 * .4, big = pn(u, v, 3, seed + 4);
    const ring = .5 + .5 * Math.sin((f * 2.2 + off[bi] + g1 * 1.4) * 11 + Math.sin(v * PI * 2 + off[bi]) * 1.5);
    let c = mul(base, tone[bi] * (.8 + grain * .32 + ring * .1) * (.92 + big * .16)); const grey = (c[0] + c[1] + c[2]) / 3; c = mixc(c, [grey * .93, grey * .94, grey * .97], worn * (.5 + big * .7));
    const gp = sst(gap, gap * .25, edge); c = mul(c, 1 - gp * .7); return [c[0], c[1], c[2], .55 + grain * .2 + ring * .04 - gp * .5, .82 - grain * .16]; }, { strength: 2.4, rough: true });
  const mk = x => { const y = x.clone(); y.needsUpdate = true; y.repeat.set(1 / tile, 1 / tile); y.rotation = rot; return y; };
  return new THREE.MeshStandardMaterial({ map: mk(t.map), normalMap: mk(t.normalMap), roughnessMap: mk(t.roughnessMap), roughness: rough, metalness: 0, normalScale: new THREE.Vector2(.8, .8), envMapIntensity: .7 }); });
// aged plaster: blotches, stains, fine grain; darkened near the floor and the ceiling (grime) in the shader
const plasterTex = () => M.memo('dinerPlaster', () => { const a = rgb('#b9aa94'), st = rgb('#8a7860'), hi = rgb('#d0c6b4');
  const t = M.bake(512, (u, v) => { const n = pn(u, v, 22, 2), m = pn(u, v, 3, 8), s = pn(u, v, 5, 13), f = pn(u, v, 64, 4), p = pn(u, v, 9, 21);
    let c = mul(a, .9 + .09 * m + .05 * n); c = mixc(c, st, sst(.56, .8, s) * .45); c = mixc(c, hi, sst(.6, .85, p) * .35); c = mul(c, .96 + .07 * f);
    return [c[0], c[1], c[2], n * .45 + f * .35 + p * .2, .92]; }, { strength: 1.3, rough: true, rep: [1 / 2.4, 1 / 2.4] }); return t; });
const grime = m => { m.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vDP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvDP = transformed;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vDP;')
      .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= mix(.74, 1., smoothstep(.05, .6, vDP.y)) * mix(.82, 1., smoothstep(2.8, 2.3, vDP.y));'); };
  m.customProgramCacheKey = () => 'dinerGrime'; return m; };
// wall tiles: cream 10 cm tiles, grey grout (texture = 4 x 4 tiles = 0.4 m)
const tileTex = () => M.memo('dinerTile', () => { const tile = rgb('#ddd8cb'), grout = rgb('#9d968a');
  return M.bake(256, (u, v) => { const fx = (u * 4) % 1, fy = (v * 4) % 1, e = Math.min(fx, 1 - fx, fy, 1 - fy), k = sst(.025, .06, e), id = Math.floor(u * 4) * 7 + Math.floor(v * 4) * 13;
    const c = mixc(grout, mul(tile, .94 + .08 * ((Math.sin(id * 12.9898) * 43758.5) % 1 + 1) % 1), k); return [c[0], c[1], c[2], sst(.02, .1, e), .8 - .6 * k]; }, { strength: 1.4, rough: true, rep: [1 / .4, 1 / .4] }); });
// roof tiles (kawara): rows along U, wavy columns; texture = 1.2 m
const roofTex = () => M.memo('dinerRoof', () => { const b = rgb('#59606a');
  return M.bake(256, (u, v) => { const ry = (v * 5) % 1, cx = (u * 5 + (Math.floor(v * 5) % 2) * .5) % 1, w = .5 + .5 * Math.cos(cx * 2 * PI), row = sst(.0, .2, ry) * (1 - sst(.82, 1, ry));
    const n = pn(u, v, 12, 3), c = mul(b, .62 + .34 * row * (.75 + .25 * w) + .1 * n); return [c[0], c[1], c[2], row * .6 + w * .3, .6]; }, { strength: 2.6, rough: true, rep: [1 / 1.2, 1 / 1.2] }); });
const asphaltTex = () => M.memo('dinerAsph', () => { const b = rgb('#6a6a6e');
  return M.bake(256, (u, v) => { const n = pn(u, v, 40, 5), m = pn(u, v, 4, 9), c = mul(b, .82 + .2 * n + .1 * m); return [c[0], c[1], c[2], n, .92]; }, { strength: .8, rough: true, rep: [1 / 3, 1 / 3] }); });
const shutterTex = () => M.memo('dinerShut', () => { const b = rgb('#a9aba8');
  return M.bake(128, (u, v) => { const r = .5 + .5 * Math.cos(v * 16 * 2 * PI), n = pn(u, v, 8, 2), c = mul(b, .72 + .28 * r + .06 * n); return [c[0], c[1], c[2], r, .5]; }, { strength: 2, rough: true, rep: [1, 1 / 1.2] }); });
// distant facades: light render with window rows (3 m x 3 m)
const farTex = () => M.memo('dinerFar', () => { const b = rgb('#c9c3b8'), w = rgb('#4c5866');
  return M.bake(256, (u, v) => { const fx = (u * 3) % 1, fy = (v * 1) % 1, win = sst(.12, .16, fx) * (1 - sst(.84, .88, fx)) * sst(.28, .32, fy) * (1 - sst(.78, .82, fy)), n = pn(u, v, 6, 4);
    const c = mixc(mul(b, .9 + .1 * n), w, win * .85); return [c[0], c[1], c[2], 1 - win, .7]; }, { strength: 1.2, rough: true, rep: [1 / 3, 1 / 3] }); });

// vertex colour on a whole geometry (linear colour from sRGB hex)
const vcol = (ge, hex) => { const c = C(hex), n = ge.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; } ge.setAttribute('color', new THREE.BufferAttribute(a, 3)); return ge; };
// cylinder between two points
const rodGeo = (a, b, r = .01, seg = 8, rTop) => { const A = V3(...a), B = V3(...b), d = B.clone().sub(A), l = d.length() || 1e-4; const ge = new THREE.CylinderGeometry(rTop ?? r, r, l, seg);
  ge.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), d.normalize())); return ge.translate((A.x + B.x) / 2, (A.y + B.y) / 2, (A.z + B.z) / 2); };
const mat4 = (x, y, z, ry = 0, s = 1, rx = 0, rz = 0) => new THREE.Matrix4().compose(V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V3(s, s, s));

// ── geometry collector: parts are merged into one mesh per material ───────────────────────────────────────────────
function kit(shadow = true) {
  const by = new Map(), add = (mat, geo) => { if (!by.has(mat)) by.set(mat, []); by.get(mat).push(geo); return geo; };
  return { add,
    b(mat, x0, x1, y0, y1, z0, z1, r = .006, swap = false) { return add(mat, G.boxUV(G.rbox(x1 - x0, y1 - y0, z1 - z0, Math.max(r, .0015), 1).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), { swap })); },
    cyl(mat, r0, r1, h, x, y, z, ax = 'y', seg = 16) { const ge = new THREE.CylinderGeometry(r0, r1, h, seg); if (ax === 'x') ge.rotateZ(PI / 2); else if (ax === 'z') ge.rotateX(PI / 2); return add(mat, G.boxUV(ge.translate(x, y, z))); },
    lathe(mat, prof, x, y, z, seg = 28) { return add(mat, G.lathe(prof, seg).translate(x, y, z)); },
    rod(mat, a, b, r, seg = 8, rTop) { return add(mat, G.boxUV(rodGeo(a, b, r, seg, rTop))); },
    sph(mat, r, x, y, z, sx = 1, sy = 1, sz = 1, seg = 16) { return add(mat, new THREE.SphereGeometry(r, seg, Math.max(6, Math.round(seg * .6))).scale(sx, sy, sz).translate(x, y, z)); },
    put(mat, ge, m4) { return add(mat, ge.applyMatrix4(m4)); },
    into(group, name = '') { for (const [mat, list] of by) { const m = new THREE.Mesh(G.merge(list), mat); m.castShadow = shadow && !mat.userData.noShadow; m.receiveShadow = true; m.name = name; group.add(m); } by.clear(); return group; } };
}

// ── small props (all built into a collector K; m4 = placement) ───────────────────────────────────────────────────
// rice / soup bowl (closed lathe: outside, rim, inside), optional coloured band near the rim
const bowlProf = (r, h) => [[0, .006], [r * .33, .006], [r * .35, 0], [r * .42, 0], [r * .44, .012], [r * .62, h * .22], [r * .84, h * .55], [r * .97, h * .9], [r, h], [r * .955, h], [r * .82, h * .6], [r * .58, h * .3], [r * .3, h * .2], [0, h * .18]];
function bowl(K, mat, band, x, y, z, r = .07, h = .062) {
  K.lathe(mat, bowlProf(r, h), x, y, z, 28);
  if (band) K.lathe(band, [[r * .88 + .0012, h * .64], [r * .92 + .0012, h * .74], [r * .95 + .0012, h * .82]], x, y, z, 28);
}
function bowlStack(K, mat, band, x, y, z, n = 4, r = .07, h = .062) { for (let i = 0; i < n; i++) bowl(K, mat, band, x, y + i * h * .42, z, r, h); }
function plateStack(K, mat, x, y, z, n = 5, r = .1) { for (let i = 0; i < n; i++) K.lathe(mat, [[0, 0], [r * .55, 0], [r * .58, .004], [r, .016], [r * .97, .02], [r * .56, .009], [0, .009]], x, y + i * .012, z, 28); }
function teaCanister(K, mat, lid, x, y, z, r = .04, h = .11) { K.cyl(mat, r, r, h, x, y + h / 2, z, 'y', 20); K.cyl(lid, r + .002, r + .002, .026, x, y + h + .008, z, 'y', 20); }
function tetsubin(K, iron, x, y, z, ry = 0, s = 1) { const m4 = mat4(x, y, z, ry, s), P = (mat, ge) => K.put(mat, ge, m4);
  P(iron, G.lathe([[0, 0], [.06, 0], [.076, .025], [.08, .05], [.072, .08], [.046, .096], [0, .098]], 24)); P(iron, G.lathe([[0, .096], [.03, .096], [.028, .106], [.008, .11], [.01, .122], [0, .124]], 16));
  P(iron, G.tube([[.066, .04, 0], [.095, .06, 0], [.112, .086, 0]], .011, 8)); P(iron, G.tube([[-.06, .1, 0], [-.05, .16, 0], [0, .18, 0], [.05, .16, 0], [.06, .1, 0]], .006, 6)); }
function kyusu(K, clay, x, y, z, ry = 0, s = 1) { const m4 = mat4(x, y, z, ry, s), P = (mat, ge) => K.put(mat, ge, m4);
  P(clay, G.lathe([[0, 0], [.042, 0], [.056, .02], [.059, .044], [.05, .064], [.03, .072], [0, .074]], 24)); P(clay, G.lathe([[0, .07], [.032, .07], [.01, .085], [.012, .094], [0, .096]], 16));
  P(clay, G.tube([[.05, .03, 0], [.075, .05, 0], [.09, .072, 0]], .009, 8)); P(clay, rodGeo([0, .04, .05], [0, .052, .115], .012, 10)); }
function bottle(K, glass, cap, x, y, z, s = 1) { const P = (mat, prof) => K.add(mat, G.lathe(prof.map(([r, h]) => [r * s, h * s]), 20).translate(x, y, z));
  P(glass, [[0, 0], [.047, 0], [.05, .01], [.05, .25], [.042, .29], [.02, .325], [.016, .36], [.018, .37], [0, .37]]); P(cap, [[0, .366], [.019, .366], [.02, .392], [0, .394]]); }
function tokkuri(K, mat, x, y, z) { K.lathe(mat, [[0, 0], [.03, 0], [.04, .03], [.042, .06], [.03, .1], [.012, .12], [.012, .14], [.017, .148], [0, .148]], x, y, z, 20); }
function jar(K, body, lid, x, y, z, r = .05, h = .12) { K.lathe(body, [[0, 0], [r - .004, 0], [r, .01], [r, h - .015], [r - .01, h]], x, y, z, 24); K.lathe(body, [[r - .01, h], [0, h]], x, y, z, 24); K.cyl(lid, r - .006, r - .006, .02, x, y + h + .01, z, 'y', 20); }
// soy sauce dispenser (dark glass, red cap); returns height
function soy(K, m, x, y, z) { K.lathe(m.soy, [[0, 0], [.026, 0], [.029, .006], [.029, .06], [.024, .084], [.013, .1], [.012, .11], [0, .11]], x, y, z, 20);
  K.lathe(m.red, [[0, .106], [.016, .106], [.017, .118], [.014, .128], [.006, .134], [0, .134]], x, y, z, 18); K.rod(m.red, [x, y + .124, z], [x + .016, y + .132, z], .003, 6); }
function chilli(K, m, x, y, z) { K.lathe(m.chilli, [[0, 0], [.02, 0], [.022, .006], [.022, .055], [.018, .062], [0, .062]], x, y, z, 18); K.lathe(m.red, [[0, .06], [.019, .06], [.02, .074], [0, .076]], x, y, z, 18); }
function chopJar(K, m, x, y, z, seed) { const R = rng(seed);
  K.lathe(m.glass, [[0, 0], [.044, 0], [.046, .006], [.046, .14], [.043, .142], [.04, .14], [.04, .008], [0, .008]], x, y, z, 24);
  for (let i = 0; i < 14; i++) { const a = R() * PI * 2, rr = R() * .028, tl = .07 + R() * .05, ta = R() * PI * 2; const b = [x + Math.cos(a) * rr, y + .01, z + Math.sin(a) * rr], tp = [b[0] + Math.cos(ta) * tl * .45, y + .215 + R() * .03, b[2] + Math.sin(ta) * tl * .45];
    K.rod(m.chop, b, tp, .0032, 5, .0024); } }
function napkins(K, m, x, y, z, ry = 0) { K.put(m.black, G.boxUV(G.rbox(.12, .06, .075, .006, 1)), mat4(x, y + .03, z, ry)); K.put(m.tissue, G.rbox(.05, .025, .03, .01, 2), mat4(x, y + .068, z, ry + .3)); }
function toothpicks(K, m, x, y, z) { K.lathe(m.glazeC, [[0, 0], [.016, 0], [.017, .045], [.013, .047], [.013, .008], [0, .008]], x, y, z, 16); for (let i = 0; i < 6; i++) K.rod(m.chop, [x + (i % 3 - 1) * .005, y + .01, z + (i > 2 ? .004 : -.004)], [x + (i % 3 - 1) * .008, y + .07, z + (i > 2 ? .007 : -.007)], .0012, 4); }
// condiment set on a little tray: full = soy x2, chilli, chopstick jar, napkins; small = soy, chilli, toothpicks
function condiments(K, m, x, z, full, seed) {
  if (full) { K.b(m.tray, x - .16, x + .16, 1.0, 1.016, z - .08, z + .08, .006); soy(K, m, x - .11, 1.016, z - .03); soy(K, m, x - .06, 1.016, z + .035); chilli(K, m, x - .01, 1.016, z - .035); chilli(K, m, x + .02, 1.016, z + .03);
    chopJar(K, m, x + .1, 1.016, z, seed); napkins(K, m, x + .04, 1.0, z + .17, .2); }
  else { K.b(m.tray, x - .09, x + .09, 1.0, 1.014, z - .06, z + .06, .005); soy(K, m, x - .045, 1.014, z); chilli(K, m, x + .01, 1.014, z - .02); toothpicks(K, m, x + .05, 1.014, z + .025); }
}
function stool(K, mat, x, z) { const sy = .68, R = .175, yb = sy - .045;
  K.add(mat, G.boxUV(G.lathe([[0, yb], [R - .012, yb], [R, yb + .01], [R + .002, sy - .014], [R - .012, sy], [0, sy]], 32).translate(x, 0, z)));
  for (let i = 0; i < 4; i++) { const a = PI / 4 + i * PI / 2, a2 = a + PI / 2, rr = .17 - .07 * .26 / yb;
    K.rod(mat, [x + Math.cos(a) * .1, yb, z + Math.sin(a) * .1], [x + Math.cos(a) * .17, 0, z + Math.sin(a) * .17], .018, 8);
    K.rod(mat, [x + Math.cos(a) * rr, .26, z + Math.sin(a) * rr], [x + Math.cos(a2) * rr, .26, z + Math.sin(a2) * rr], .011, 6); }
  K.add(mat, G.boxUV(new THREE.TorusGeometry(.104, .014, 6, 24).rotateX(PI / 2).translate(x, yb - .03, z)));
}
function luckyCat(K, m, x, y, z, ry, s = 1) { const m4 = mat4(x, y, z, ry, s), P = (mat, ge) => K.put(mat, ge, m4);   // faces local +X
  P(m.glazeW, G.lathe([[0, 0], [.056, 0], [.061, .012], [.062, .05], [.055, .09], [.04, .11], [0, .116]], 24).scale(1, 1, .86));
  P(m.glazeW, new THREE.SphereGeometry(.052, 20, 14).scale(.92, .86, 1).translate(0, .155, 0));
  for (const sz of [-1, 1]) { P(m.glazeW, new THREE.ConeGeometry(.018, .032, 10).rotateX(sz * .35).translate(-.004, .198, sz * .03)); P(m.red, new THREE.ConeGeometry(.011, .02, 8).rotateX(sz * .35).translate(.003, .196, sz * .03));
    P(m.black, new THREE.SphereGeometry(.0065, 8, 6).translate(.046, .16, sz * .018)); }
  P(m.glazeW, rodGeo([.02, .1, .055], [.022, .2, .058], .016, 10)); P(m.glazeW, new THREE.SphereGeometry(.019, 12, 8).translate(.022, .205, .058));
  P(m.red, new THREE.TorusGeometry(.044, .0065, 6, 24).rotateX(PI / 2).translate(0, .116, 0)); P(m.brass, new THREE.SphereGeometry(.011, 10, 8).translate(.047, .104, 0));
  P(m.brass, new THREE.CylinderGeometry(.034, .034, .008, 20).rotateZ(PI / 2).scale(1, 1.25, 1).translate(.058, .066, -.01)); P(m.red, new THREE.SphereGeometry(.006, 8, 6).translate(.05, .147, 0));
}
function riceCooker(K, m, x, y, z, ry) { const m4 = mat4(x, y, z, ry), P = (mat, ge) => K.put(mat, ge, m4);    // front panel faces local +X
  P(m.cream, G.lathe([[0, 0], [.14, 0], [.155, .02], [.16, .14], [.156, .18], [0, .18]], 32)); P(m.greyP, G.lathe([[0, .178], [.152, .178], [.145, .205], [.1, .232], [0, .238]], 32));
  P(m.greyP, G.tube([[0, .2, -.11], [0, .265, -.07], [0, .275, 0], [0, .265, .07], [0, .2, .11]], .011, 8)); P(m.black, G.rbox(.012, .07, .09, .004, 1).translate(.158, .1, 0));
  P(m.red, new THREE.CylinderGeometry(.009, .009, .01, 12).rotateZ(PI / 2).translate(.165, .115, -.02)); P(m.greyP, new THREE.CylinderGeometry(.008, .008, .01, 12).rotateZ(PI / 2).translate(.165, .085, .022));
  P(m.black, G.rbox(.05, .012, .3, .004, 1).translate(0, .006, 0)); }
function eggBasket(K, m, x, y, z, seed) { const R = rng(seed);
  K.cyl(m.iron, .075, .075, .006, x, y + .003, z, 'y', 20); for (const [h, r] of [[.012, .08], [.06, .1], [.1, .108]]) K.add(m.iron, new THREE.TorusGeometry(r, .0032, 5, 32).rotateX(PI / 2).translate(x, y + h, z));
  for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; K.rod(m.iron, [x + Math.cos(a) * .078, y + .006, z + Math.sin(a) * .078], [x + Math.cos(a) * .108, y + .1, z + Math.sin(a) * .108], .0028, 4); }
  for (let i = 0; i < 8; i++) { const a = i * 2.4 + R(), rr = i ? .045 + R() * .02 : 0, ex = x + Math.cos(a) * rr, ez = z + Math.sin(a) * rr, ey = y + .035 + (i > 4 ? .03 : 0);
    K.put(m.egg, new THREE.SphereGeometry(.028, 16, 12).scale(1, 1.3, 1).translate(0, 0, 0), mat4(ex, ey, ez, R() * 6, 1, R() * 1.6 - .8, R() * .9)); } }
function plant(K, m, x, y, z, r = .13, h = .24, seed = 1, big = 1) { const R = rng(seed);
  K.lathe(m.terra, [[0, 0], [r * .78, 0], [r * .8, .01], [r, h - .03], [r + .012, h - .025], [r + .012, h], [r * .92, h], [0, h - .02]], x, y, z, 24); K.cyl(m.soil, r * .9, r * .9, .01, x, y + h - .018, z, 'y', 20);
  const n = Math.round(9 * big); for (let i = 0; i < n; i++) { const a = i * 2.39996 + R() * .4, el = .45 + R() * .7, L = (.16 + R() * .12) * big, tip = [x + Math.cos(a) * Math.cos(el) * L, y + h + Math.sin(el) * L + .04, z + Math.sin(a) * Math.cos(el) * L];
    K.rod(m.stem, [x + Math.cos(a) * .01, y + h - .01, z + Math.sin(a) * .01], tip, .005, 5);
    K.put(i % 3 ? m.leaf : m.leafD, new THREE.SphereGeometry(.05 * big, 12, 8).scale(1, .18, .5), new THREE.Matrix4().compose(V3(...tip), new THREE.Quaternion().setFromEuler(new THREE.Euler(R() * .6 - .3, -a, el * .5 + .2)), V3(1, 1, 1))); } }
function crate(K, mat, x0, z0, y0, w = .45, d = .32, h = .26) { const t = .014;
  K.b(mat, x0, x0 + w, y0, y0 + .012, z0, z0 + d, .003); for (const [a, b] of [[0, .1], [.15, .25]]) { K.b(mat, x0, x0 + w, y0 + a * h / .25, y0 + b * h / .25, z0, z0 + t, .003); K.b(mat, x0, x0 + w, y0 + a * h / .25, y0 + b * h / .25, z0 + d - t, z0 + d, .003);
    K.b(mat, x0, x0 + t, y0 + a * h / .25, y0 + b * h / .25, z0 + t, z0 + d - t, .003); K.b(mat, x0 + w - t, x0 + w, y0 + a * h / .25, y0 + b * h / .25, z0 + t, z0 + d - t, .003); }
  for (const xx of [x0 + .01, x0 + w - .035]) for (const zz of [z0 + .01, z0 + d - .035]) K.b(mat, xx, xx + .025, y0, y0 + h, zz, zz + .025, .003); }

// ── lantern: paper body with horizontal ribs, black caps, cable to the ceiling; returns a group pivoting at the ceiling point ─────────────
function lantern(mats, x, y, z, R = .17, H = .4, ceil = 2.8) {
  const grp = new THREE.Group(); grp.position.set(x, ceil, z); const cy = y - ceil, prof = [];
  for (let i = 0; i <= 64; i++) { const s = i / 64, r = (.07 + (R - .07) * Math.pow(Math.sin(PI * s), .62)) * (1 + .018 * Math.pow(Math.abs(Math.cos(PI * s * 13)), 10)); prof.push([r, cy - H / 2 + s * H]); }
  const body = new THREE.Mesh(G.lathe(prof, 36), mats.paper); body.castShadow = false; body.receiveShadow = true; grp.add(body);
  for (const [yy, hh] of [[cy - H / 2 - .008, .03], [cy + H / 2 + .008, .03]]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(.078, .078, hh, 24).translate(0, yy, 0), mats.cap); c.castShadow = true; grp.add(c); }
  const cab = new THREE.Mesh(new THREE.CylinderGeometry(.005, .005, -cy - H / 2 - .02, 6).translate(0, (cy + H / 2 + .02) / 2, 0), mats.cap); grp.add(cab);
  const pl = new THREE.PointLight(0xffb36b, 1, 0, 2); pl.position.set(0, cy, 0); grp.add(pl); grp.userData.light = pl; return grp;
}
// noren panel: cloth hanging from the rod, gentle folds (plane x ~ const)
function norenGeo(z0, z1, yT, yB, x, seed) { const nu = 18, nv = 6, R = rng(seed), ph = R() * 6.28, pos = [], uv = [], idx = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = i / nu, v = j / nv; pos.push(x + Math.sin(u * PI * 3 + ph) * .008 * (.4 + v), yT - v * (yT - yB), z0 + u * (z1 - z0)); uv.push(u * (z1 - z0), (1 - v) * (yT - yB)); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
  const ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); ge.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); ge.setIndex(idx); ge.computeVertexNormals(); return ge; }

// ── interior environment light for light k (box with sunlit window wall, sky window, lantern glows) ───────────────
function roomEnv(ctx, k) {
  const es = new THREE.Scene(), cl = (a, b) => new THREE.Color(lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)), bm = (a, b) => new THREE.MeshBasicMaterial({ color: cl(a, b), side: THREE.BackSide });
  const box = new THREE.Mesh(new THREE.BoxGeometry(9, 2.8, 4), [bm([.5, .55, .66], [.6, .52, .48]), bm([.28, .34, .48], [.3, .31, .42]), bm([.4, .42, .48], [.42, .38, .4]),
    bm([.36, .35, .36], [.44, .37, .33]), bm([.46, .5, .58], [.52, .47, .48]), bm([.66, .64, .7], [.76, .6, .52])]); box.position.set(-1.5, .2, 0); es.add(box);
  const pm = (w, h, a, b, x, y, z, ry) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: cl(a, b) })); p.position.set(x, y, z); p.rotation.y = ry; es.add(p); };
  for (const [a, b] of DIM.winL) pm(b - a, 1.1, [4.6, 4.2, 4.1], [5.6, 4.1, 2.8], (a + b) / 2, .3, -1.98, 0);
  pm(1.5, 1.2, [1.4, 2.0, 3.2], [2.6, 2.0, 1.5], 2.98, .55, -1.05, -PI / 2);
  for (const [x, , z] of LANTERNS) { const s = new THREE.Mesh(new THREE.SphereGeometry(.17, 12, 8), new THREE.MeshBasicMaterial({ color: cl([.8, .6, .4], [2.6, 1.8, 1.0]) })); s.position.set(x, 1.0, z); es.add(s); }
  const rt = ctx.pmrem.fromScene(es, 0, .05, 50); es.traverse(o => { if (o.isMesh) { o.geometry.dispose(); [].concat(o.material).forEach(x => x.dispose()); } }); return rt;
}

// ── the street outside the back window (seen from inside only), the tower and the far skyline ─────────────────────
function buildStreet(g, mats) {
  const KO = kit(false), a = STREET.a, U = V3(Math.cos(a), 0, -Math.sin(a)), Vv = V3(Math.sin(a), 0, Math.cos(a)), hw = STREET.hw, R = rng(91), pick = arr => arr[Math.floor(R() * arr.length)];
  const MS = new THREE.Matrix4().makeBasis(U, V3(0, 1, 0), Vv).setPosition(STREET.o[0], 0, STREET.o[1]), m = mats;
  // box in street coordinates (u along the street, v across: + = right side when looking down the street)
  const sb = (mat, u0, u1, y0, y1, v0, v1, r = .02, col) => { const ge = G.boxUV(G.rbox(u1 - u0, y1 - y0, Math.abs(v1 - v0), r, 1).translate((u0 + u1) / 2, (y0 + y1) / 2, (v0 + v1) / 2)); if (col) vcol(ge, col); return KO.add(mat, ge.applyMatrix4(MS)); };
  const sgeo = (mat, ge, col) => { if (col) vcol(ge, col); return KO.add(mat, ge.applyMatrix4(MS)); };
  const cable = (A, B, sag, r = .022) => { const P = []; for (let i = 0; i <= 6; i++) { const s = i / 6; P.push([lerp(A[0], B[0], s), lerp(A[1], B[1], s) - sag * 4 * s * (1 - s), lerp(A[2], B[2], s)]); } KO.add(m.cable, G.tube(P, r, 4).applyMatrix4(MS)); };
  // ground: asphalt, white edge lines, concrete gutters, drain grates, manholes
  { const ge = new THREE.PlaneGeometry(330, 170).rotateX(-PI / 2).translate(160, -.03, 0), p = ge.attributes.position, uv = ge.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i), p.getZ(i)); KO.add(m.asph, ge.applyMatrix4(MS)); }
  for (const s of [-1, 1]) { sb(m.line, .5, 158, -.03, -.022, s * 2.42, s * 2.54, .002); sb(m.conc, 0, 158, -.03, .0, s * 2.6, s * hw, .004); for (let u = 4; u < 150; u += 9) sb(m.iron, u, u + .45, -.02, .004, s * 2.62, s * 2.98, .004); }
  for (const u of [9, 37, 71]) sgeo(m.iron, new THREE.CylinderGeometry(.32, .32, .02, 20).translate(u, -.02, -.6));
  const dark = m.dark;
  // shop houses on both sides
  for (const s of [-1, 1]) {
    const F = (mat, ua, ub, y0, y1, p0, p1, col, r = .01) => sb(mat, ua, ub, y0, y1, s * (hw - p1), s * (hw - p0), r, col);
    const slab = (mat, u0, u1, pA, yA, pB, yB, th) => { const vA = s * (hw - pA), vB = s * (hw - pB), Lh = Math.hypot(vB - vA, yB - yA);
      const ge = G.rbox(u1 - u0, th, Lh, .01, 1).rotateX(Math.atan2(-(yB - yA), vB - vA)).translate((u0 + u1) / 2, (yA + yB) / 2, (vA + vB) / 2); KO.add(mat, G.boxUV(ge).applyMatrix4(MS)); };
    const gable = (u0, u1, H, d, rh) => { const sh = new THREE.Shape(), X = v => -v; sh.moveTo(X(s * hw), H); sh.lineTo(X(s * (hw + d)), H); sh.lineTo(X(s * (hw + d / 2)), H + rh); sh.closePath();
      KO.add(m.fwood, G.boxUV(new THREE.ExtrudeGeometry(sh, { depth: u1 - u0, bevelEnabled: false }).rotateY(PI / 2).translate(u0, 0, 0)).applyMatrix4(MS)); };
    const shop = (u0, u1, kind) => { F(m.wdark, u0, u0 + .14, 0, 2.6, 0, .08); F(m.wdark, u1 - .14, u1, 0, 2.6, 0, .08); F(m.wdark, u0, u1, 2.45, 2.62, 0, .1);
      if (kind < .38) { F(dark, u0 + .14, u1 - .14, 0, 2.45, -.01, .012); const n = 3, w = (u1 - u0 - 1.0) / n, col = pick(['#2f3c66', '#7a2a24', '#d9cfb8', '#36553a']);
        for (let i = 0; i < n; i++) F(m.cloth, u0 + .5 + i * w + .02, u0 + .5 + (i + 1) * w - .02, 1.72, 2.42, .1, .12, col, .004);
        if (R() < .7) { F(m.wdark, u0 + .4, u0 + 1.5, 0, .75, .25, .95); for (let i = 0; i < 3; i++) F(m.vcol, u0 + .45 + i * .34, u0 + .72 + i * .34, .75, .9, .35, .85, pick(['#c9a24a', '#a8452e', '#e3ddd0', '#6c8a4a'])); } }
      else if (kind < .68) { F(m.shut, u0 + .14, u1 - .14, 0, 2.28, 0, .03); F(m.metal, u0 + .14, u1 - .14, 2.28, 2.45, 0, .22); }
      else { F(m.glass, u0 + .14, u1 - .14, .05, 2.4, 0, .02); for (let x = u0 + .14; x <= u1 - .1; x += (u1 - u0 - .28) / Math.max(2, Math.round((u1 - u0) / .9))) F(m.lat, x - .025, x + .025, .05, 2.4, .02, .05);
        for (const y of [.9, 1.65]) F(m.lat, u0 + .14, u1 - .14, y - .02, y + .02, .02, .05); }
      if (R() < .35) { const ua = u0 + .3 + R() * (u1 - u0 - 1.4); F(m.vcol, ua, ua + 1.0, 0, 1.82, .2, .9, pick(['#a8302a', '#2e4f8a', '#dedad0', '#3d6e4a'])); F(m.glow, ua + .1, ua + .9, .95, 1.66, .9, .905); F(dark, ua + .3, ua + .7, .2, .36, .9, .91); }
      if (R() < .5) for (let i = 0, n = 1 + Math.floor(R() * 3); i < n; i++) { const ua = u0 + .4 + R() * (u1 - u0 - .8), p = .25 + R() * .2; sgeo(m.terra, new THREE.CylinderGeometry(.16, .12, .34, 12).translate(ua, .17, s * (hw - p)));
        sgeo(R() < .5 ? m.leaf : m.leafD, new THREE.SphereGeometry(.24 + R() * .12, 10, 8).scale(1, .9, 1).translate(ua, .55, s * (hw - p))); }
      if (R() < .3) { const ua = u0 + .3 + R() * (u1 - u0 - .8), p = .5; sb(m.lineW, ua - .015, ua + .015, 0, 2.7, s * (hw - p) - .015, s * (hw - p) + .015, .005); sb(m.lineW, ua, ua + .5, 2.6, 2.63, s * (hw - p) - .01, s * (hw - p) + .01, .004);
        sb(m.cloth, ua + .02, ua + .48, .8, 2.58, s * (hw - p) - .006, s * (hw - p) + .006, .003, pick(['#b02a24', '#2a3a70', '#d8c690', '#3a6a40', '#e8e2d4'])); }
      if (R() < .18) { const ua = u0 + .6 + R() * (u1 - u0 - 2.2), vv = s * (hw - .45); for (const du of [0, 1.05]) sgeo(m.iron, new THREE.TorusGeometry(.33, .025, 6, 24).translate(ua + du, .35, vv));
        for (const [A, B] of [[[ua, .35, vv], [ua + .5, .75, vv]], [[ua + .5, .75, vv], [ua + 1.05, .35, vv]], [[ua + .45, .35, vv], [ua + .5, .75, vv]], [[ua + .45, .35, vv], [ua, .35, vv]], [[ua + .45, .35, vv], [ua + 1.0, .75, vv]], [[ua + .5, .75, vv], [ua + 1.0, .75, vv]]]) sgeo(m.iron, rodGeo(A, B, .018, 6)); } };
    let u = s < 0 ? 1.4 : .8;
    while (u < 158) { const w = 3.8 + R() * 3.0, u0 = u, u1 = u + w; u = u1 + .06 + (R() < .12 ? 1.0 + R() * 1.2 : 0); const d = 9, kind = R();
      if (R() < .72) {   // two-storey wooden shop house with a tiled gable roof
        const H = 5.7 + R() * 1.0; F(m.fwood, u0, u1, 0, H, -d, 0, null, .02); shop(u0, u1, kind);
        slab(m.roof, u0 - .05, u1 + .05, -.05, 2.98, .8, 2.66, .07); F(m.wdark, u0 - .05, u1 + .05, 2.6, 2.7, .76, .83);
        if (R() < .65) F(m.vcol, u0 + .3, u1 - .3, 3.05, 3.5, .02, .09, pick(['#e3dccb', '#3c2e26', '#9a2c26', '#2e3d66', '#d8b04a']));
        const n = w > 5.2 ? 3 : 2, ww = (w - .8 - (n - 1) * .45) / n;
        for (let i = 0; i < n; i++) { const ua = u0 + .4 + i * (ww + .45); F(m.glass, ua, ua + ww, 3.7, 4.85, -.01, .012); F(m.lat, ua - .05, ua + ww + .05, 3.63, 3.7, 0, .08); F(m.lat, ua - .05, ua + ww + .05, 4.85, 4.92, 0, .06);
          for (let j = 1; j < 4; j++) F(m.lat, ua + j * ww / 4 - .02, ua + j * ww / 4 + .02, 3.7, 4.85, .012, .04); }
        if (R() < .4) { F(m.metal, u1 - 1.25, u1 - .45, 5.0, 5.52, 0, .3); sgeo(dark, new THREE.CylinderGeometry(.2, .2, .02, 16).rotateX(PI / 2).translate(u1 - .85, 5.26, s * (hw - .31))); }
        F(m.metal, u1 - .12, u1 - .05, 0, H, .05, .12);
        slab(m.roof, u0 - .14, u1 + .14, .62, H - .12, -d / 2, H + 1.55, .13); slab(m.roof, u0 - .14, u1 + .14, -d / 2, H + 1.55, -d - .62, H - .12, .13); gable(u0, u1, H, d, 1.5);
        F(m.roof, u0 - .14, u1 + .14, H + 1.48, H + 1.72, -d / 2 - .14, -d / 2 + .14, null, .03);
      } else {           // three/four-storey concrete house
        const nf = 3 + (R() < .35 ? 1 : 0), fh = 2.9, H = nf * fh + .2, col = pick(['#cbc4b6', '#bab6ac', '#cfc0a8', '#a9b0ae', '#d5cdbf', '#c2a990']);
        F(m.vcol, u0, u1, 0, H, -d, 0, col, .03); shop(u0, u1, kind);
        for (let f = 1; f < nf; f++) { const y = f * fh; F(m.glass, u0 + .45, u1 - .45, y + .8, y + 2.15, -.01, .012); F(m.metal, u0 + .4, u1 - .4, y + .74, y + .8, 0, .08); F(m.metal, u0 + .4, u1 - .4, y + 2.15, y + 2.2, 0, .05);
          for (let x = u0 + .45 + 1.1; x < u1 - .5; x += 1.1) F(m.metal, x - .025, x + .025, y + .8, y + 2.15, 0, .05);
          if (R() < .55) { F(m.vcol, u0 + .2, u1 - .2, y - .06, y + .1, 0, .95, '#a8a29a'); F(m.metal, u0 + .2, u1 - .2, y + .1, y + 1.0, .9, .94); } }
        F(m.vcol, u0, u1, H, H + .5, 0, .14, col); if (R() < .6) sgeo(m.metal, new THREE.CylinderGeometry(.7, .7, 1.3, 14).translate((u0 + u1) / 2, H + .65, s * (hw + 4)));
        if (R() < .6) F(m.vcol, u1 - .55, u1 - .4, 3.2, 3.2 + 2.6 + R() * 2, .1, 1.0, pick(['#e8e2d2', '#b52e26', '#2b4f8c', '#e0b64a']));
        F(m.metal, u1 - .12, u1 - .05, 0, H, .05, .12);
      }
    }
    // back filler behind the row (closes the alley gaps)
    F(m.fwood, 0, 160, 0, 5.2, -15, -9.2, null, .05);
  }
  // utility poles: crossarms, insulators, transformers, address plates, a few street lamps; cables along both sides, across the street and to the houses
  const poles = { [-1]: [], [1]: [] };
  for (const s of [-1, 1]) for (let u = s < 0 ? 5 : 11.5; u < 152; u += 13.5 + R() * 2.5) { const v = s * (hw - .32); poles[s].push([u, v]);
    sgeo(m.pole, new THREE.CylinderGeometry(.12, .16, 9.2, 12).translate(u, 4.6, v)); sb(m.metal, u - .05, u + .05, 8.3, 8.4, v - .62, v + .62, .01);
    for (const dv of [-.52, 0, .52]) sgeo(m.lineW, new THREE.CylinderGeometry(.035, .045, .14, 8).translate(u, 8.47, v + dv));
    if (R() < .4) { sgeo(m.metal, new THREE.CylinderGeometry(.26, .26, .85, 12).translate(u, 6.8, v + s * .36)); sb(m.metal, u - .04, u + .04, 6.5, 7.1, v, v + s * .14, .01); }
    if (R() < .3) { sgeo(m.metal, rodGeo([u, 5.6, v], [u, 5.95, v - s * 1.1], .035, 6)); sb(m.metal, u - .12, u + .12, 5.82, 5.96, v - s * 1.25 - .2, v - s * 1.25 + .2, .02); }
    sb(m.vcol, u - .025, u + .025, 2.0, 2.65, v - s * .16 - .11, v - s * .16 + .11, .004, pick(['#2e4f8a', '#d8b04a', '#e3ddd0']));
    sb(m.vcol, u - .1, u + .1, 3.0, 3.06, v - .1, v + .1, .004, '#e8e2d2'); }
  for (const s of [-1, 1]) { const P = poles[s]; for (let i = 0; i + 1 < P.length; i++) { const [u0, v0] = P[i], [u1, v1] = P[i + 1];
      for (const dv of [-.52, 0, .52]) cable([u0, 8.5, v0 + dv], [u1, 8.5, v1 + dv], .32, .02); cable([u0, 6.2, v0], [u1, 6.2, v1], .55, .03); cable([u0, 5.75, v0 + s * .12], [u1, 5.75, v1 + s * .12], .7, .035);
      cable([u0, 6.0, v0], [u0 + 2.2, 4.5, s * (hw - .02)], .25, .012); } }
  for (let i = 0; i < poles[-1].length; i += 2) { const A = poles[-1][i], B = poles[1].reduce((b, p) => Math.abs(p[0] - A[0]) < Math.abs(b[0] - A[0]) ? p : b, poles[1][0]); cable([A[0], 7.3, A[1]], [B[0], 7.6, B[1]], .45, .02); }
  // the cross row closing the street (facades face the camera, -u) and the far mid-rise skyline
  { const slabU = (mat, v0, v1, uA, yA, uB, yB, th) => { const Lh = Math.hypot(uB - uA, yB - yA); KO.add(mat, G.boxUV(G.rbox(Lh, th, v1 - v0, .02, 1).rotateZ(Math.atan2(yB - yA, uB - uA)).translate((uA + uB) / 2, (yA + yB) / 2, (v0 + v1) / 2)).applyMatrix4(MS)); };
    for (let v = -34; v < 34;) { const w = 4 + R() * 3.5, v0 = v, v1 = v + w, H = 5.4 + R() * 1.6, u0 = 160; v = v1 + .06;
      sb(m.fwood, u0, u0 + 9, 0, H, v0, v1, .03); slabU(m.roof, v0 - .12, v1 + .12, u0 - .6, H - .1, u0 + 4.5, H + 1.4, .12); slabU(m.roof, v0 - .12, v1 + .12, u0 + 4.5, H + 1.4, u0 + 9.6, H - .1, .12);
      sb(dark, u0 - .02, u0, .1, 2.4, v0 + .3, v1 - .3, .01); sb(m.glass, u0 - .02, u0, 3.4, 4.6, v0 + .5, v1 - .5, .01); if (R() < .6) sb(m.vcol, u0 - .08, u0, 2.7, 3.15, v0 + .3, v1 - .3, .01, pick(['#e3dccb', '#9a2c26', '#2e3d66']));
      if (R() < .5) sb(m.vcol, u0 - .02, u0, 3.9, 4.4, v0 + .6, v0 + 1.2, .01, '#a8a29a'); }
    for (let i = 0; i < 18; i++) { const v0 = -95 + i * 10 + R() * 3, w = 7 + R() * 7, u0 = 182 + R() * 30, nearT = Math.abs(v0 + w / 2 + 34) < 14, H = nearT ? 8 + R() * 3 : 10 + R() * 14;
      sb(m.far, u0, u0 + 12, 0, H, v0, v0 + w, .05); sb(m.metal, u0 + 2, u0 + 4, H, H + 1.6, v0 + 1, v0 + 3, .05); } }
  KO.into(g, 'street');
  // tower (set-local coordinates): four flared legs, horizontal rings, X bracing in red / white bands, two decks, antenna
  const KT = kit(false), [tx, , tz] = TOWER, Ht = TOWER_H, rad = h => 5.0 * Math.pow(1 - h / Ht, 1.45) + .45, nL = 18;
  const white = f => [[.13, .185], [.31, .36], [.5, .56], [.66, .7], [.8, .83], [.9, .925]].some(([a, b]) => f >= a && f < b);
  const tm = h => white(h / Ht) ? m.twhite : m.tred, lvl = i => Ht * (1 - Math.pow(1 - i / nL, 1.25)), corner = (h, i) => [tx + (i & 1 ? 1 : -1) * rad(h), h, tz + (i & 2 ? 1 : -1) * rad(h)], ORD = [0, 1, 3, 2];
  for (let i = 0; i < nL; i++) { const h0 = lvl(i), h1 = lvl(i + 1), mat = tm((h0 + h1) / 2);
    for (let c = 0; c < 4; c++) { KT.rod(mat, corner(h0, c), corner(h1, c), .34 - .2 * h0 / Ht, 6, .34 - .2 * h1 / Ht);
      const a0 = corner(h1, ORD[c]), a1 = corner(h1, ORD[(c + 1) % 4]), b0 = corner(h0, ORD[c]), b1 = corner(h0, ORD[(c + 1) % 4]);
      KT.rod(tm(h1), a0, a1, .16, 5); KT.rod(mat, a0, b1, .12, 4); KT.rod(mat, a1, b0, .12, 4); } }
  for (const [f, dr, hh] of [[.56, 1.3, 2.3], [.8, .75, 1.4]]) { const h = f * Ht, r = rad(h) + dr;
    KT.add(m.twhite, new THREE.CylinderGeometry(r, r * .92, hh, 8).rotateY(PI / 8).translate(tx, h, tz)); KT.add(m.tglass, new THREE.CylinderGeometry(r + .04, r + .04, hh * .42, 8).rotateY(PI / 8).translate(tx, h + hh * .05, tz));
    KT.add(m.tred, new THREE.CylinderGeometry(r * .9, r * 1.02, .3, 8).rotateY(PI / 8).translate(tx, h + hh / 2 + .15, tz)); }
  for (let i = 0; i < 5; i++) { const h0 = Ht + i * TOWER_ANT / 5, h1 = h0 + TOWER_ANT / 5; KT.add(i % 2 ? m.twhite : m.tred, new THREE.CylinderGeometry(.32 - .05 * (i + 1), .32 - .05 * i, h1 - h0, 8).translate(tx, (h0 + h1) / 2, tz)); }
  KT.add(m.tlamp, new THREE.SphereGeometry(.22, 10, 8).translate(tx, Ht + TOWER_ANT + .1, tz));
  KT.into(g, 'tower');
}

export async function build(ctx, o = {}) {
  const T0 = performance.now(), g = new THREE.Group(); g.name = 'diner'; g.position.copy(ORIGIN); ctx.scene.add(g);
  const D = DIM, K = kit(), t = D.t;
  // ── materials ──
  const pl = plasterTex(), wallM = M.memo('diner_wall', () => grime(new THREE.MeshStandardMaterial({ map: pl.map, normalMap: pl.normalMap, roughnessMap: pl.roughnessMap, roughness: 1, metalness: 0, normalScale: new THREE.Vector2(.6, .6) })));
  const floorM = W('floor', { col: '#7a6652', boards: 7, tile: 1.4, worn: .55, seed: 11, gap: .022 }, .9);
  const ceilM = M.memo('diner_ceil', () => new THREE.MeshStandardMaterial({ map: pl.map, normalMap: pl.normalMap, roughnessMap: pl.roughnessMap, color: C('#dac6a8'), roughness: 1, metalness: 0, normalScale: new THREE.Vector2(.5, .5) }));
  const beamM = W('beam', { col: '#4a3627', boards: 2, tile: 1.2, worn: .3, seed: 5, gap: .004 }, .8), postM = W('post', { col: '#5d4433', boards: 2, tile: 1.0, worn: .25, seed: 8, gap: .004 }, .75);
  const wainM = W('wain', { col: '#86705c', boards: 8, tile: 1.1, worn: .3, seed: 13, gap: .02 }, .8), ctopM = WC('ctop', { col: '#d4a66c', boards: 3, tile: 1.0, worn: .1, seed: 5, gap: .006 }, .45);
  const cfrontM = WC('cfront', { col: '#a98c6a', boards: 7, tile: .9, worn: .18, seed: 6, gap: .02 }, .75), stoolM = WC('stool', { col: '#a7875f', boards: 2, tile: .5, worn: .1, seed: 9, gap: .003 }, .6);
  const shelfM = WC('shelf', { col: '#9a7f60', boards: 4, tile: 1.0, worn: .22, seed: 15, gap: .01 }, .75), latM = WC('lattice', { col: '#9f8466', boards: 2, tile: .45, worn: .15, seed: 17, gap: .003 }, .7);
  const lwM = WC('lw', { col: '#c2a47c', boards: 2, tile: .4, worn: .08, seed: 19, gap: .004 }, .6);
  const tt = tileTex(), tileM = M.memo('diner_tile', () => new THREE.MeshStandardMaterial({ map: tt.map, normalMap: tt.normalMap, roughnessMap: tt.roughnessMap, roughness: 1, metalness: 0 }));
  const m = { soy: Lq('soy', '#2b170c', { roughness: .1, clearcoat: 1, clearcoatRoughness: .04 }), red: Lq('red', '#b3241e', { roughness: .3 }), chilli: Lq('chilli', '#a8402a', { roughness: .5, clearcoat: .6 }),
    glass: M.memo('diner_glassC', () => noShadow(ctx.keepAlpha(new THREE.MeshPhysicalMaterial({ color: C('#dfe8e4'), roughness: .05, metalness: 0, clearcoat: 1, clearcoatRoughness: .03, opacity: .3, envMapIntensity: 1.6, depthWrite: false })))),
    chop: lwM, black: Lq('black', '#1d1a18'), tissue: S('tissue', '#eeece6', .95), tray: W('tray', { col: '#3e2a1e', boards: 2, tile: .4, worn: .05, seed: 23, gap: .002 }, .45),
    glazeW: Lq('glazeW', '#e9e5da'), glazeB: Lq('glazeB', '#3c5a82'), glazeC: Lq('glazeC', '#97a896'), glazeBr: Lq('glazeBr', '#7a4a30'), glazeK: Lq('glazeK', '#2b2725'), glazeCr: Lq('glazeCr', '#d8ccb2'),
    cream: Lq('cream', '#ebe3d0'), greyP: Lq('greyP', '#b4b6b2'), brass: M.memo('diner_brass', () => M.brass(.3).clone()), iron: M.memo('diner_iron', () => M.iron(.55).clone()),
    steel: M.memo('diner_steel', () => M.steel(.3).clone()), steelB: M.memo('diner_steelB', () => M.steel(.5).clone()), copper: M.memo('diner_copper', () => M.copper(.35).clone()),
    egg: Lq('egg', '#e7d7bf', { roughness: .45, clearcoat: .2 }), terra: S('terra', '#9a5a3c', .85), soil: S('soil', '#3a2e26', 1), leaf: S('leaf', '#4a6a3a', .6), leafD: S('leafD', '#33502e', .6), stem: S('stem', '#5a5a30', .7),
    green: Lq('greenG', '#2d4632', { roughness: .1, clearcoat: 1 }), brown: Lq('brownG', '#4a2a12', { roughness: .1, clearcoat: 1 }), dark: S('dark', '#262120', .95), toe: S('toe', '#2e2722', .85),
    indigo: S('indigo', '#2e3b66', .93, { side: THREE.DoubleSide }), clothW: S('clothW', '#e4e0d6', .95), khaki: S('khaki', '#8a7d60', .95), straw: S('straw', '#c4a873', .85), rubber: S('rubber', '#3a403c', .9),
    plastic: Lq('plastic', '#b8c2b8', { roughness: .4 }), blade: Lq('blade', '#9fb4c4', { roughness: .35 }), broth: Lq('broth', '#5a3418', { roughness: .15, clearcoat: 1 }), leekW: S('leekW', '#e2e0cc', .6), leekG: S('leekG', '#5d8040', .6),
    yellow: Lq('yellowP', '#c9a23a', { roughness: .45 }), sudare: W('sudare', { col: '#b89a68', boards: 30, tile: .3, worn: .1, seed: 29, gap: .05, rot: PI / 2 }, .8), umbR: S('umbR', '#7a2a2a', .7), umbB: S('umbB', '#2b3550', .7) };
  m.paper = M.memo('diner_paper', () => noShadow(new THREE.MeshStandardMaterial({ color: C('#e6dcc8'), roughness: .9, emissive: C('#ffffff'), emissiveIntensity: 1 })));
  const lantM = { paper: M.memo('diner_lantern', () => new THREE.MeshStandardMaterial({ color: C('#eadcc0'), roughness: .85, emissive: C('#ffffff'), emissiveIntensity: 1 })), cap: m.black };

  // ── shell: left wall with two window openings, right wall, back wall with window and doorway, ceiling, floor; shadow blocker at the open end ──
  { const s = new THREE.Shape(); s.moveTo(D.back, 0); s.lineTo(D.x1 + t, 0); s.lineTo(D.x1 + t, D.h); s.lineTo(D.back, D.h); s.closePath();
    for (const [a, b] of D.winL) { const h = new THREE.Path(); h.moveTo(a, D.winLY[0]); h.lineTo(b, D.winLY[0]); h.lineTo(b, D.winLY[1]); h.lineTo(a, D.winLY[1]); h.closePath(); s.holes.push(h); }
    K.add(wallM, G.boxUV(new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false }).translate(0, 0, D.z0 - t))); }
  K.b(wallM, D.back, D.x1 + t, 0, D.h, D.z1, D.z1 + t, .003);
  { const B = D.winB, Dr = D.door, s = new THREE.Shape(); s.moveTo(D.z0 - t, 0); s.lineTo(Dr.z0, 0); s.lineTo(Dr.z0, Dr.y1); s.lineTo(Dr.z1, Dr.y1); s.lineTo(Dr.z1, 0); s.lineTo(D.z1 + t, 0); s.lineTo(D.z1 + t, D.h); s.lineTo(D.z0 - t, D.h); s.closePath();
    const h = new THREE.Path(); h.moveTo(B.z0, B.y0); h.lineTo(B.z1, B.y0); h.lineTo(B.z1, B.y1); h.lineTo(B.z0, B.y1); h.closePath(); s.holes.push(h);
    K.add(wallM, G.boxUV(new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false }).rotateY(-PI / 2).translate(D.x1 + t, 0, 0))); }
  K.b(ceilM, D.back, D.x1 + t, D.h, D.h + t, D.z0 - t, D.z1 + t, .003, true); K.b(floorM, D.back, D.x1 + t, -.12, 0, D.z0 - t, D.z1 + t, .003, true);
  { const blk = new THREE.Mesh(new THREE.BoxGeometry(.2, 3.6, 4.8), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false })); blk.position.set(D.back - .12, 1.4, 0); blk.castShadow = true; blk.name = 'shadowBlocker'; g.add(blk); }
  // dark kitchen recess behind the doorway (closed box) with a hint of shelves and pots
  { const x0 = D.x1 + t, x1 = D.x1 + 1.15, z0 = D.door.z0 - t, z1 = D.door.z1 + t, h = 2.3, dz0 = D.door.z0, dz1 = D.door.z1;
    K.b(m.dark, x0 - .02, x1, -.12, 0, z0, z1); K.b(m.dark, x1, x1 + t, -.12, h + t, z0, z1); K.b(m.dark, x0 - .02, x1 + t, -.12, h + t, z0, dz0); K.b(m.dark, x0 - .02, x1 + t, -.12, h + t, dz1, z1); K.b(m.dark, x0 - .02, x1 + t, h, h + t, z0, z1);
    for (const y of [1.05, 1.5]) K.b(shelfM, x1 - .32, x1, y, y + .025, dz0, dz1, .004);
    K.lathe(m.steelB, [[0, 0], [.12, 0], [.13, .2], [.125, .2], [.115, .01], [0, .01]], x1 - .17, 1.075, .78, 20); K.lathe(m.steelB, [[0, 0], [.1, 0], [.11, .14], [.105, .14], [.095, .01], [0, .01]], x1 - .16, 1.075, 1.12, 20);
    bowlStack(K, m.glazeW, null, x1 - .16, 1.525, .7, 5, .08, .07); bowlStack(K, m.glazeC, null, x1 - .16, 1.525, .95, 4, .07, .06); K.b(m.steelB, x1 - .5, x1 - .02, 0, .85, dz0 + .02, dz1 - .02, .01);
    K.rod(m.steelB, [x1 - .1, 1.95, 1.3], [x1 - .1, 1.62, 1.3], .006, 6); K.lathe(m.steelB, [[0, 0], [.04, .005], [.045, .03], [0, .03]], x1 - .1, 1.6, 1.3, 14); }

  // ── wall structure: wainscot, rails, posts, beams, wall plates ──
  K.b(wainM, D.back, D.x1, 0, .9, D.z0, D.z0 + .015, .003); K.b(postM, D.back, D.x1, .88, .935, D.z0, D.z0 + .035, .006);
  K.b(wainM, D.back, -2.85, 0, .9, D.z1 - .015, D.z1, .003); K.b(postM, D.back, -2.85, .88, .935, D.z1 - .035, D.z1, .006);
  K.b(wainM, D.x1 - .015, D.x1, 0, .9, D.z0, D.door.z0 - .06, .003); K.b(postM, D.x1 - .035, D.x1, .88, .935, D.z0, D.door.z0 - .06, .006);
  K.b(postM, D.back, D.x1, 2.12, 2.2, D.z0, D.z0 + .04, .008);
  for (const x of [-4.4, -2.7, -.35, 1.94, 2.93]) K.b(postM, x - .05, x + .05, 0, D.h, D.z0, D.z0 + .035, .008);
  for (const x of [-4.4, -2.87, 2.93]) K.b(postM, x - .05, x + .05, 0, D.h, D.z1 - .035, D.z1, .008);
  for (const z of [-1.93, D.door.z0 - .03, D.door.z1 + .03, 1.93]) K.b(postM, D.x1 - .035, D.x1, 0, D.h, z - .05, z + .05, .008);
  K.b(postM, D.x1 - .04, D.x1 + .01, D.door.y1, D.door.y1 + .09, D.door.z0 - .08, D.door.z1 + .08, .008);
  for (const x of [-5.4, -4.05, -2.7, -1.35, 0, 1.35, 2.7]) K.b(beamM, x - .07, x + .07, D.h - .2, D.h, D.z0, D.z1, .012);
  K.b(beamM, D.back, D.x1, D.h - .16, D.h, D.z0, D.z0 + .1, .01); K.b(beamM, D.back, D.x1, D.h - .16, D.h, D.z1 - .1, D.z1, .01); K.b(beamM, D.x1 - .1, D.x1, D.h - .16, D.h, D.z0, D.z1, .01);
  K.b(beamM, D.back, D.x1, D.h - .14, D.h - .02, -.06, .06, .01);

  // ── left wall: two sliding lattice windows with paper panes (paper does not cast shadows: the sun passes, the lattice draws stripes) ──
  { const y0 = D.winLY[0], y1 = D.winLY[1], zw = D.z0;
    for (const [a, b] of D.winL) {
      K.b(postM, a - .06, b + .06, y1, y1 + .08, zw - .01, zw + .03, .008); K.b(postM, a - .08, b + .08, y0 - .05, y0, zw - .01, zw + .07, .01);
      K.b(postM, a - .06, a, y0, y1, zw - .01, zw + .03, .006); K.b(postM, b, b + .06, y0, y1, zw - .01, zw + .03, .006);
      K.b(latM, a, b, y0, y0 + .015, zw - t, zw, .003); K.b(latM, a, b, y1 - .015, y1, zw - t, zw, .003);
      const w = (b - a) / 2 + .025;
      for (const [pa, zc] of [[a, zw - .118], [b - w, zw - .066]]) { const z0 = zc - .02, z1 = zc + .02, ya = y0 + .015, yb = y1 - .015;
        K.b(latM, pa, pa + .05, ya, yb, z0, z1, .004); K.b(latM, pa + w - .05, pa + w, ya, yb, z0, z1, .004); K.b(latM, pa, pa + w, ya, ya + .1, z0, z1, .004); K.b(latM, pa, pa + w, yb - .06, yb, z0, z1, .004);
        for (let i = 1; i < 3; i++) { const x = pa + .05 + i * (w - .1) / 3; K.b(latM, x - .016, x + .016, ya + .1, yb - .06, zc - .004, z1, .003); }
        for (let j = 1; j < 4; j++) { const y = ya + .1 + j * (yb - .06 - ya - .1) / 4; K.b(latM, pa + .05, pa + w - .05, y - .016, y + .016, zc - .004, z1, .003); }
        K.b(m.paper, pa + .04, pa + w - .04, ya + .09, yb - .05, z0 + .002, z0 + .008, .002); } } }
  // ── back window: open, wooden lining and casing, sill, rolled bamboo blind, a small plant ──
  { const B = D.winB, x = D.x1, zc = (B.z0 + B.z1) / 2;
    K.b(lwM, x, x + t, B.y0 - .02, B.y0, B.z0, B.z1, .003); K.b(lwM, x, x + t, B.y1, B.y1 + .02, B.z0, B.z1, .003); K.b(lwM, x, x + t, B.y0, B.y1, B.z0 - .02, B.z0, .003); K.b(lwM, x, x + t, B.y0, B.y1, B.z1, B.z1 + .02, .003);
    K.b(postM, x - .03, x + .005, B.y1, B.y1 + .09, B.z0 - .09, B.z1 + .09, .008); K.b(postM, x - .03, x + .005, B.y0 - .02, B.y1, B.z0 - .08, B.z0, .006); K.b(postM, x - .03, x + .005, B.y0 - .02, B.y1, B.z1, B.z1 + .08, .006);
    K.b(postM, x - .15, x + t + .03, B.y0 - .045, B.y0, B.z0 - .11, B.z1 + .11, .01);
    K.cyl(m.sudare, .042, .042, B.z1 - B.z0 + .06, x - .05, B.y1 - .06, zc, 'z', 16); for (const z of [B.z0 + .2, B.z1 - .2]) K.b(m.clothW, x - .1, x - .088, B.y1 - .11, B.y1 + .02, z - .006, z + .006, .002);
    plant(K, m, x - .07, B.y0, B.z0 + .14, .055, .1, 3, .45); }

  // ── the counter: thick light top board with overhang, plank front, toe, cook-side shelves, brass foot rail ──
  const CX0 = -2.4, CX1 = 2.2, CY = 1.0;
  K.b(ctopM, CX0, CX1, CY - .06, CY, -.35, .35, .015, true);
  K.b(cfrontM, CX0 + .03, CX1 - .03, .08, CY - .06, -.25, -.22, .004); K.b(m.toe, CX0 + .05, CX1 - .05, 0, .08, -.21, .05, .004); K.b(cfrontM, CX0 + .03, CX1 - .03, .08, CY - .06, .02, .05, .004);
  K.b(cfrontM, CX0, CX0 + .04, 0, CY - .06, -.27, .34, .004); K.b(cfrontM, CX1 - .04, CX1, 0, CY - .06, -.27, .34, .004);
  for (const y of [.1, .5]) K.b(shelfM, CX0 + .04, CX1 - .04, y, y + .025, .05, .33, .004);
  for (const x of [-1.25, -.1, 1.05]) K.b(shelfM, x - .015, x + .015, .1, CY - .06, .05, .33, .004);
  K.cyl(m.brass, .014, .014, CX1 - CX0 - .3, (CX0 + CX1) / 2, .2, -.33, 'x', 12); for (const x of [-2.1, -1.2, -.4, .4, 1.2, 1.95]) K.b(m.brass, x - .01, x + .01, .19, .21, -.33, -.22, .004);
  for (const [x, n, mat, band] of [[-1.9, 4, m.glazeW, m.glazeB], [-1.55, 3, m.glazeC, null], [-.7, 5, m.glazeW, m.glazeB], [.6, 4, m.glazeCr, m.glazeBr], [1.5, 3, m.glazeW, m.glazeB]]) bowlStack(K, mat, band, x, .525, .2, n, .075, .065);
  for (const x of [-.35, .2, 1.8]) K.b(m.tray, x - .2, x + .2, .125, .14, .07, .31, .008);
  for (const x of STOOL_X) stool(K, stoolM, x, -.78);
  // fixed dressing on the counter (clear 0.5 x 0.3 m place in front of each stool)
  condiments(K, m, -2.13, .08, true, 1); condiments(K, m, -1.2, .12, false, 2); chopJar(K, m, -.4, 1.0, .17, 3); napkins(K, m, -.4, 1.0, .02, -.2);
  condiments(K, m, .4, .12, false, 4); chopJar(K, m, 1.2, 1.0, .17, 5); napkins(K, m, 1.2, 1.0, .02, .15); condiments(K, m, 1.98, .08, true, 6);
  K.lathe(m.glazeB, [[0, 0], [.03, 0], [.034, .05], [.022, .1], [.012, .14], [.015, .15], [0, .15]], 2.05, 1.0, -.2, 18); K.rod(m.stem, [2.05, 1.12, -.2], [2.07, 1.3, -.19], .003, 5); K.sph(m.red, .02, 2.07, 1.31, -.19);

  // ── back work counter along the +Z wall (z 1.4..2, top .9): cabinet with sliding doors, wood / steel top, tiles, shelves, hood, pipes ──
  { const z0 = 1.4, z1 = D.z1, x0 = -2.8, x1 = 2.55;
    K.b(shelfM, x0, x1, .08, .87, z0 + .02, z1, .006); K.b(m.toe, x0 + .02, x1 - .02, 0, .08, z0 + .07, z1, .004);
    for (let x = x0 + .02, i = 0; x < x1 - .1; x += .6, i++) { const xe = Math.min(x + .62, x1 - .02); K.b(cfrontM, x, xe, .1, .84, i % 2 ? z0 + .005 : z0 - .01, (i % 2 ? z0 + .005 : z0 - .01) + .02, .004); K.b(m.dark, xe - .08, xe - .05, .45, .55, z0 - .015, z0 - .005, .002); }
    K.b(ctopM, x0 - .02, .0, .87, .9, z0 - .03, z1, .008, true); K.b(m.steel, .0, x1 + .02, .87, .905, z0 - .03, z1, .006); K.b(m.steel, .0, x1 + .02, .86, .91, z0 - .04, z0 - .025, .004);
    K.b(tileM, x0, x1 + .4, .9, 1.58, z1 - .012, z1, .002); K.b(tileM, D.x1 - .012, D.x1, .9, 1.58, D.door.z1 + .08, z1, .002);
    for (const [a, b] of [[-2.7, -.1], [1.2, 2.55]]) for (const y of [1.62, 2.0]) { K.b(shelfM, a, b, y, y + .028, z1 - .26, z1, .006); for (const x of [a + .12, b - .12]) K.b(m.iron, x - .01, x + .01, y - .12, y, z1 - .2, z1, .003); }
    K.b(m.steel, .1, 1.1, 1.68, 1.96, z1 - .5, z1, .015); K.b(m.steel, .12, 1.08, 1.66, 1.7, z1 - .52, z1 - .44, .006); K.b(m.steelB, .42, .78, 1.96, D.h, z1 - .26, z1, .01);
    K.cyl(m.copper, .016, .016, x1 + .45 - x0, (x0 + x1 + .45) / 2, 2.62, z1 - .05, 'x', 10); K.cyl(m.steelB, .022, .022, x1 + .45 - x0, (x0 + x1 + .45) / 2, 2.7, z1 - .06, 'x', 10);
    K.cyl(m.copper, .014, .014, 1.7, 2.62, 1.77, z1 - .05, 'y', 10); K.cyl(m.copper, .013, .013, 1.3, 1.7, 1.0, z1 - .04, 'x', 10); K.rod(m.rubber, [1.05, 1.0, z1 - .04], [.95, .96, z1 - .12], .01, 6);
    for (const x of [-2.2, -.9, 1.6]) K.b(m.iron, x - .015, x + .015, 2.6, 2.74, z1 - .07, z1, .003);
    // items on the back counter
    riceCooker(K, m, -2.35, .9, 1.7, PI / 2);
    for (const [x, z, n, mat, band] of [[-1.88, 1.6, 4, m.glazeW, m.glazeB], [-1.7, 1.83, 5, m.glazeW, m.glazeB], [-1.52, 1.6, 3, m.glazeCr, m.glazeBr]]) bowlStack(K, mat, band, x, .9, z, n, .072, .064);
    K.b(lwM, -1.28, -.8, .9, .925, 1.56, 1.84, .008); K.b(m.steel, -1.2, -1.0, .925, .929, 1.64, 1.68, .002); K.b(m.black, -1.0, -.9, .922, .94, 1.65, 1.67, .004);
    for (const [z, dx] of [[1.74, 0], [1.79, .03]]) { K.cyl(m.leekW, .012, .012, .16, -1.12 + dx, .94, z, 'x', 10); K.cyl(m.leekG, .011, .012, .24, -.92 + dx, .94, z, 'x', 10); }
    eggBasket(K, m, -.48, .9, 1.7, 7);
    K.b(m.steel, .22, 1.02, .905, .98, 1.5, 1.9, .012); for (const x of [.32, .62, .92]) K.cyl(m.black, .016, .016, .02, x, .94, 1.49, 'z', 12);
    for (const x of [.45, .82]) { K.add(m.iron, new THREE.TorusGeometry(.07, .008, 6, 24).rotateX(PI / 2).translate(x, .985, 1.7)); for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4; K.b(m.iron, x + Math.cos(a) * .06 - .012, x + Math.cos(a) * .06 + .012, .98, 1.0, 1.7 + Math.sin(a) * .06 - .012, 1.7 + Math.sin(a) * .06 + .012, .003); } }
    K.lathe(m.steel, [[0, 0], [.16, 0], [.168, .012], [.168, .235], [.174, .24], [.17, .246], [.16, .24], [.16, .012], [0, .012]], .45, 1.0, 1.7, 32); K.cyl(m.broth, .158, .158, .01, .45, 1.2, 1.7, 'y', 28);
    for (const s of [-1, 1]) K.add(m.steelB, new THREE.TorusGeometry(.03, .007, 6, 14, PI).rotateY(s > 0 ? 0 : PI).rotateZ(0).translate(.45 + s * .17, 1.2, 1.7).rotateY(0));
    K.put(m.steel, G.lathe([[0, .036], [.17, 0], [.176, .006], [0, .042]], 32), mat4(.47, 1.245, 1.76, 0, 1, .22, .05)); K.put(m.black, new THREE.SphereGeometry(.018, 12, 8), mat4(.47 - .005, 1.295, 1.76 - .01, 0, 1, .22));
    K.lathe(m.steel, [[0, 0], [.1, 0], [.112, .03], [.112, .1], [.09, .14], [.05, .155], [0, .157]], .82, 1.0, 1.7, 28); K.rod(m.steel, [.9, 1.05, 1.7], [.96, 1.12, 1.66], .012, 8, .008); K.add(m.black, G.tube([[.75, 1.13, 1.7], [.77, 1.22, 1.7], [.87, 1.22, 1.7], [.89, 1.13, 1.7]], .009, 6));
    for (const [x, z, glass, cap] of [[1.3, 1.82, m.brown, m.glazeCr], [1.42, 1.86, m.green, m.glazeCr], [1.55, 1.8, m.brown, m.red]]) bottle(K, glass, cap, x, .905, z);
    soy(K, m, 1.68, .905, 1.62); soy(K, m, 1.74, .905, 1.7);
    K.cyl(m.steel, .05, .05, .14, 1.98, .975, 1.7, 'y', 18); for (const [dx, dz, h] of [[-.02, 0, .32], [.02, .015, .28], [0, -.02, .3]]) K.rod(m.steelB, [1.98 + dx, .95, 1.7 + dz], [1.98 + dx * 2.5, .905 + h, 1.7 + dz * 2.5], .005, 6);
    K.b(lwM, 1.96, 2.0, 1.0, 1.24, 1.71, 1.73, .004);
    K.lathe(m.steel, [[0, 0], [.06, 0], [.065, .02], [.06, .16], [.064, .19], [.05, .2], [0, .2]], 2.3, .905, 1.66, 20); K.add(m.steel, G.tube([[2.36, 1.06, 1.66], [2.4, 1.05, 1.66], [2.41, .97, 1.66], [2.36, .95, 1.66]], .008, 6));
    K.b(m.tray, 2.16, 2.48, .905, .92, 1.78, 1.96, .006); for (let i = 0; i < 6; i++) K.lathe(m.glazeC, [[0, 0], [.03, 0], [.032, .06], [.026, .066], [0, .066]], 2.22 + (i % 3) * .085, .92, 1.83 + Math.floor(i / 3) * .08, 16);
    // shelves above: bowls, tea canisters, iron and clay teapots, plates, jars, lucky cat, sake bottles, a radio, a small plant
    const y1 = 1.648, y2 = 2.028, zs = z1 - .13;
    bowlStack(K, m.glazeW, m.glazeB, -2.55, y1, zs, 4, .072, .064); bowlStack(K, m.glazeC, null, -2.36, y1, zs, 3, .072, .064); teaCanister(K, m.green, m.black, -2.12, y1, zs); teaCanister(K, m.red, m.black, -2.0, y1, zs + .02, .036, .1);
    tetsubin(K, m.iron, -1.66, y1, zs, PI / 2); plateStack(K, m.glazeW, -1.3, y1, zs, 6, .1); jar(K, m.glazeCr, m.black, -1.02, y1, zs, .05, .13); jar(K, m.glazeB, m.black, -.86, y1, zs, .04, .1);
    bowlStack(K, m.glazeK, null, -.55, y1, zs, 3, .07, .06); bowlStack(K, m.glazeW, m.glazeB, -.3, y1, zs, 5, .068, .06);
    tokkuri(K, m.glazeW, -2.55, y2, zs); tokkuri(K, m.glazeB, -2.44, y2, zs + .02); kyusu(K, m.glazeBr, -2.15, y2, zs, -PI / 2); tetsubin(K, m.iron, -1.78, y2, zs, -.3, .9);
    bowlStack(K, m.glazeCr, m.glazeBr, -1.45, y2, zs, 3, .08, .07); teaCanister(K, m.glazeK, m.brass, -1.15, y2, zs, .045, .13); luckyCat(K, m, -.55, y2, zs + .01, -PI / 2, 1.05); jar(K, m.glazeC, m.black, -.25, y2, zs, .05, .12);
    for (const [x, c] of [[1.35, '#a83226'], [1.55, '#c9a23a'], [1.75, '#7a3a2a']]) { const jm = Lq('jar' + c, c, { roughness: .3 }); jar(K, jm, m.black, x, y1, zs, .055, .14); }
    tokkuri(K, m.glazeCr, 1.98, y1, zs); tokkuri(K, m.glazeCr, 2.08, y1, zs + .03); plateStack(K, m.glazeB, 2.32, y1, zs, 4, .09);
    bowlStack(K, m.glazeW, m.glazeB, 1.35, y2, zs, 4, .07, .062); K.b(m.cream, 1.6, 1.88, y2, y2 + .16, zs - .07, zs + .07, .02); K.b(m.black, 1.62, 1.86, y2 + .03, y2 + .13, zs - .075, zs - .07, .004);
    for (const x of [1.66, 1.82]) K.cyl(m.black, .014, .014, .015, x, y2 + .08, zs - .08, 'z', 12);
    plant(K, m, 2.2, y2, zs, .06, .1, 5, .5);
    // blank wooden menu plaques on the right wall (above the shelves) and above the back window
    K.b(postM, x0 + .1, -.1, 2.6, 2.64, z1 - .03, z1, .004);
    for (let i = 0; i < 9; i++) { const x = x0 + .22 + i * .29; K.b(i % 3 === 1 ? m.tray : lwM, x - .06, x + .06, 2.22, 2.56, z1 - .045, z1 - .028, .006); K.sph(m.brass, .006, x, 2.6, z1 - .045); }
    // small bucket and a crate of bottles by the back counter, rubber mat in the cook lane
    K.lathe(m.steelB, [[0, 0], [.12, 0], [.14, .26], [.135, .265], [.115, .008], [0, .008]], -2.62, 0, 1.05, 20); K.add(m.steelB, new THREE.TorusGeometry(.137, .005, 5, 20, PI).translate(-2.62, .27, 1.05));
    K.b(m.yellow, 2.6, 2.96, 0, .3, 1.62, 1.98, .015); for (let i = 0; i < 9; i++) K.cyl(m.brown, .028, .028, .26, 2.66 + (i % 3) * .12, .3 + .05, 1.68 + Math.floor(i / 3) * .12, 'y', 10);
    for (let i = 0; i < 9; i++) K.cyl(m.glazeCr, .012, .012, .02, 2.66 + (i % 3) * .12, .49, 1.68 + Math.floor(i / 3) * .12, 'y', 8);
    K.b(S('mat', '#6b726c', .92), -2.3, 2.15, 0, .012, .48, 1.3, .004); for (let x = -2.2; x < 2.1; x += .12) K.b(S('matG', '#565d58', .92), x, x + .05, .012, .016, .52, 1.26, .002); }

  // ── back wall (x = 3): shelf unit in the middle, doorway with indigo noren, wall clock, wall fan, plaques above the window ──
  { const x = D.x1, z0 = -.24, z1 = .44, dep = .3;
    K.b(shelfM, x - dep, x, 0, .8, z0, z1, .008); for (const zz of [z0 + .02, (z0 + z1) / 2 + .005]) { K.b(cfrontM, x - dep - .015, x - dep, .06, .76, zz, zz + (z1 - z0) / 2 - .025, .004); K.b(m.dark, x - dep - .02, x - dep - .014, .4, .5, zz + (z1 - z0) / 2 - .08, zz + (z1 - z0) / 2 - .06, .002); }
    K.b(shelfM, x - dep, x, .8, 2.185, z0, z0 + .025, .004); K.b(shelfM, x - dep, x, .8, 2.185, z1 - .025, z1, .004); K.b(shelfM, x - .02, x, .8, 2.185, z0, z1, .002);
    for (const y of [1.2, 1.55, 1.88, 2.16]) K.b(shelfM, x - dep, x, y, y + .025, z0, z1, .004);
    bowlStack(K, m.glazeW, m.glazeB, x - .15, .8, -.12, 5, .075, .066); bowlStack(K, m.glazeC, null, x - .15, .8, .08, 4, .075, .066); plateStack(K, m.glazeCr, x - .15, .8, .3, 6, .09);
    for (const [zz, g2] of [[-.15, m.brown], [-.05, m.green], [.05, m.brown]]) bottle(K, g2, m.glazeCr, x - .14, 1.225, zz, .9); for (let i = 0; i < 3; i++) K.lathe(m.glazeK, [[0, 0], [.03, 0], [.033, .065], [.028, .07], [0, .07]], x - .12, 1.225, .2 + i * .075, 16);
    K.b(m.tray, x - .27, x - .03, 1.575, 1.585, -.2, .1, .004); K.b(m.tray, x - .27, x - .03, 1.585, 1.595, -.19, .11, .004); K.b(m.tray, x - .27, x - .03, 1.595, 1.605, -.2, .1, .004); teaCanister(K, m.red, m.brass, x - .14, 1.575, .27, .045, .12);
    bowlStack(K, m.glazeCr, m.glazeBr, x - .15, 1.905, -.1, 3, .08, .07); kyusu(K, m.glazeK, x - .15, 1.905, .2, PI, .9);
    plant(K, m, x - .15, 2.185, .36, .06, .1, 9, .55); K.b(m.clothW, x - .26, x - .04, 2.185, 2.25, -.22, -.07, .02); K.b(m.indigo, x - .26, x - .04, 2.25, 2.285, -.22, -.07, .015);
    // doorway casing and noren (plain indigo, three slits), rod
    K.b(postM, x - .04, x + .01, 0, D.door.y1, D.door.z0 - .06, D.door.z0, .006); K.b(postM, x - .04, x + .01, 0, D.door.y1, D.door.z1, D.door.z1 + .06, .006);
    K.cyl(lwM, .012, .012, D.door.z1 - D.door.z0 + .16, x - .06, 1.97, (D.door.z0 + D.door.z1) / 2, 'z', 10); for (const z of [D.door.z0 - .06, D.door.z1 + .06]) K.b(m.iron, x - .07, x, 1.96, 1.985, z - .01, z + .01, .003);
    for (let i = 0; i < 4; i++) { const za = D.door.z0 + .01 + i * .25, zb = za + .24; const n = new THREE.Mesh(norenGeo(za, zb, 1.99, 1.38, x - .07, 11 + i), m.indigo); n.castShadow = n.receiveShadow = true; n.name = 'noren'; g.add(n);
      for (const zz of [za + .04, zb - .04]) K.add(m.indigo, new THREE.TorusGeometry(.016, .005, 5, 10).rotateY(PI / 2).translate(x - .065, 1.975, zz)); }
    // wall clock without numbers (tick marks, hands)
    { const cz = .1, cy = 2.42; K.cyl(postM, .15, .15, .045, x - .025, cy, cz, 'x', 32); K.cyl(m.cream, .127, .127, .01, x - .05, cy, cz, 'x', 32);
      for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2, r = .108; K.b(m.black, x - .058, x - .054, cy + Math.cos(a) * r - (i % 3 ? .004 : .008), cy + Math.cos(a) * r + (i % 3 ? .004 : .008), cz + Math.sin(a) * r - .003, cz + Math.sin(a) * r + .003, .001); }
      K.put(m.black, G.rbox(.006, .085, .008, .002, 1).translate(0, .04, 0), mat4(x - .062, cy, cz, 0, 1, 2.1)); K.put(m.black, G.rbox(.006, .11, .006, .002, 1).translate(0, .052, 0), mat4(x - .066, cy, cz, 0, 1, -.5)); K.cyl(m.brass, .01, .01, .01, x - .068, cy, cz, 'x', 12); }
    // plaques above the back window
    K.b(postM, x - .03, x, 2.74, 2.77, D.winB.z0 - .05, -.12, .004);
    for (let i = 0; i < 7; i++) { const z = D.winB.z0 + .08 + i * .235; K.b(i % 2 ? lwM : m.tray, x - .045, x - .028, 2.42, 2.72, z - .055, z + .055, .006); K.sph(m.brass, .006, x - .045, 2.75, z); } }

  // ── left wall dressing: bench with cushion and magazines, crates and a potted plant, coat hook with coat and straw hat, umbrella stand ──
  { const zw = D.z0;
    K.b(shelfM, -2.35, -.95, .4, .44, zw + .02, zw + .36, .01); for (const x of [-2.3, -1.0]) for (const z of [zw + .05, zw + .31]) K.b(shelfM, x - .02, x + .02, 0, .4, z - .02, z + .02, .004);
    K.b(m.indigo, -2.2, -1.62, .44, .5, zw + .05, zw + .33, .03); K.b(m.clothW, -1.45, -1.17, .44, .465, zw + .08, zw + .28, .004); K.b(Lq('mag', '#5a7a8c'), -1.44, -1.18, .465, .475, zw + .09, zw + .27, .003);
    crate(K, shelfM, -2.0, zw + .03, 0, .5, .32, .26); K.b(m.glazeCr, -1.9, -1.6, .012, .2, zw + .07, zw + .3, .02);
    crate(K, shelfM, .15, zw + .03, 0, .5, .34, .27); crate(K, shelfM, .18, zw + .04, .27, .45, .32, .25);
    for (let i = 0; i < 4; i++) K.sph(Lq('onion', '#b98a4a', { roughness: .5 }), .045, .27 + i * .08, .34, zw + .16 + (i % 2) * .08, 1, .85, 1, 12);
    plant(K, m, 1.25, 0, zw + .3, .17, .32, 12, 1.5);
    K.b(postM, 2.08, 2.86, 1.7, 1.8, zw, zw + .025, .006); for (const x of [2.2, 2.45, 2.72]) { K.rod(postM, [x, 1.75, zw + .02], [x, 1.78, zw + .12], .012, 8); K.sph(postM, .016, x, 1.785, zw + .125); }
    { const prof = []; for (let i = 0; i <= 12; i++) { const s = i / 12; prof.push([.07 + .16 * Math.pow(s, .7) + .02 * Math.sin(s * PI), 1.74 - s * .92]); } prof.push([0, .82]); prof.unshift([0, 1.76]);
      K.put(m.khaki, G.lathe(prof.reverse(), 20).scale(1, 1, .38), mat4(2.2, 0, zw + .11, 0));   /* profile bottom -> top: normals face out */ K.put(m.khaki, G.rbox(.12, .2, .05, .02, 2), mat4(2.2, 1.66, zw + .14, 0)); }
    K.lathe(m.straw, [[0, 0], [.17, 0], [.17, .008], [.08, .01], [.075, .1], [0, .105]], 2.72, 1.72, zw + .16, 24);
    K.lathe(m.glazeB, [[0, 0], [.1, 0], [.11, .44], [.1, .45], [.09, .02], [0, .02]], 2.55, 0, zw + .2, 24);
    for (const [dx, dz, mt] of [[-.03, .02, m.umbR], [.035, -.02, m.umbB]]) { K.rod(mt, [2.55 + dx, .05, zw + .2 + dz], [2.55 + dx * 3, .78, zw + .2 + dz * 3], .035, 10, .012); K.add(m.black, G.tube([[2.55 + dx * 3, .76, zw + .2 + dz * 3], [2.55 + dx * 3.1, .88, zw + .2 + dz * 3], [2.55 + dx * 3.1 + .04, .92, zw + .2 + dz * 3], [2.55 + dx * 3.1 + .07, .88, zw + .2 + dz * 3]], .008, 6)); } }

  // ── open end (x -6..-3): a drinks cooler on the right wall, a tall plant and a crate stack by the left wall ──
  { const zw = D.z1, x0 = -5.2, x1 = -4.45;
    K.b(m.cream, x0, x1, 0, 1.85, zw - .62, zw, .02); K.b(m.cream, x0, x1, 0, .22, zw - .76, zw - .6, .01); K.b(Lq('coolerTop', '#a8302a'), x0, x1, 1.72, 1.85, zw - .76, zw - .6, .01);
    K.b(m.cream, x0, x0 + .05, .22, 1.72, zw - .76, zw - .6, .006); K.b(m.cream, x1 - .05, x1, .22, 1.72, zw - .76, zw - .6, .006);
    for (const y of [.55, .95, 1.35]) { K.b(m.steelB, x0 + .05, x1 - .05, y, y + .015, zw - .74, zw - .62, .003); for (let i = 0; i < 5; i++) K.cyl([m.brown, m.green, m.red, m.glazeB, m.yellow][(i + Math.round(y * 10)) % 5], .028, .028, .22, x0 + .14 + i * .12, y + .125, zw - .69, 'y', 10); }
    K.b(m.glass, x0 + .05, x1 - .05, .22, 1.72, zw - .755, zw - .745, .004);
    plant(K, m, -4.6, 0, D.z0 + .32, .2, .4, 21, 2.2); crate(K, shelfM, -5.6, D.z0 + .04, 0, .5, .34, .27); crate(K, shelfM, -5.58, D.z0 + .05, .27, .45, .32, .25); }
  K.into(g, 'diner');
  const glowM = M.memo('diner_coolerGlow', () => new THREE.MeshBasicMaterial({ color: new THREE.Color(1.2, 1.3, 1.4) })); { const gm = new THREE.Mesh(G.rbox(.62, 1.4, .02, .005, 1), glowM); gm.position.set(-4.825, .97, D.z1 - .63); g.add(gm); }

  // ── lanterns (sway in set()), the foreground lantern near the camera end ──
  const lanterns = [...LANTERNS.map(([x, y, z]) => lantern(lantM, x, y, z)), lantern(lantM, FG_LANTERN[0], FG_LANTERN[1], FG_LANTERN[2], .19, .45)];
  for (const l of lanterns) g.add(l);
  // ── wall fan above the doorway (blades turn in set()) ──
  const fan = new THREE.Group(); fan.position.set(D.x1 - .02, 2.4, 1.24); g.add(fan);
  { const FK = kit(); FK.b(m.plastic, -.02, 0, -.08, .08, -.06, .06, .01); FK.rod(m.plastic, [-.01, 0, 0], [-.13, -.02, 0], .016, 8); FK.put(m.plastic, G.lathe([[0, 0], [.05, 0], [.055, .06], [.04, .1], [0, .105]], 16).rotateZ(PI / 2).translate(-.12, -.03, 0), new THREE.Matrix4());
    for (const r of [.16, .08]) FK.add(m.plastic, new THREE.TorusGeometry(r, .004, 4, 32).rotateY(PI / 2).translate(-.27, -.03, 0));
    for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; FK.rod(m.plastic, [-.27, -.03 + Math.cos(a) * .02, Math.sin(a) * .02], [-.27, -.03 + Math.cos(a) * .16, Math.sin(a) * .16], .0025, 4); FK.rod(m.plastic, [-.31, -.03 + Math.cos(a) * .05, Math.sin(a) * .05], [-.27, -.03 + Math.cos(a) * .16, Math.sin(a) * .16], .0025, 4); }
    FK.into(fan, 'fan'); }
  const blades = new THREE.Group(); blades.position.set(-.24, -.03, 0); fan.add(blades);
  { const BK = kit(); BK.sph(m.plastic, .025, 0, 0, 0, .8, 1, 1); for (let i = 0; i < 3; i++) BK.put(m.blade, new THREE.SphereGeometry(.07, 14, 8).scale(.12, 1, .55).translate(0, .075, 0), new THREE.Matrix4().makeRotationX(i / 3 * PI * 2)); BK.into(blades, 'blades'); }
  // ── steam of the stock pot (world position; mesh moved into the set group so the set hides it) ──
  const steam = plume(ctx, { pos: at(.45, 1.27, 1.7).toArray(), dir: [0, .32, -.03], n: 22, life: 3.2, r0: .05, r1: .32, spread: .06, wind: [-.02, .02, -.03], lit: [1.25, 1.18, 1.1], dark: [.55, .55, .62], dens: .3, back: 1.2, seed: 3 });
  g.add(steam.mesh);

  // ── outside: street, tower, sky ──
  const OUTK = .62, out = [], OM = (mm, envOn = true) => { mm.color.multiplyScalar(OUTK); if (envOn) out.push(mm); return mm; };
  const om = { asph: OM(new THREE.MeshStandardMaterial({ ...(t0 => ({ map: t0.map, normalMap: t0.normalMap, roughnessMap: t0.roughnessMap }))(asphaltTex()), roughness: 1, metalness: 0 })),
    line: OM(new THREE.MeshStandardMaterial({ color: C('#d8d6cc'), roughness: .7 })), lineW: OM(new THREE.MeshStandardMaterial({ color: C('#dedbd2'), roughness: .6 })), conc: OM(new THREE.MeshStandardMaterial({ color: C('#a39f97'), roughness: .9 })),
    iron: OM(new THREE.MeshStandardMaterial({ color: C('#3a3a3c'), roughness: .6, metalness: .4 })), dark: OM(new THREE.MeshStandardMaterial({ color: C('#1e1c1d'), roughness: .9 })),
    fwood: OM(M.wood({ n: 512, col: '#6b5341', boards: 12, tile: 2.4, worn: .45, seed: 21 }).clone()), wdark: OM(new THREE.MeshStandardMaterial({ color: C('#3e2f25'), roughness: .8 })),
    lat: OM(new THREE.MeshStandardMaterial({ color: C('#a8865e'), roughness: .7 })), vcol: OM(new THREE.MeshStandardMaterial({ color: C('#ffffff'), roughness: .85, vertexColors: true })),
    cloth: OM(new THREE.MeshStandardMaterial({ color: C('#ffffff'), roughness: .95, vertexColors: true })),
    roof: OM(new THREE.MeshStandardMaterial({ ...(t0 => ({ map: t0.map, normalMap: t0.normalMap, roughnessMap: t0.roughnessMap }))(roofTex()), roughness: 1, metalness: .1 })),
    glass: OM(new THREE.MeshPhysicalMaterial({ color: C('#2a3640'), roughness: .1, metalness: 0, clearcoat: 1, clearcoatRoughness: .05 })),
    shut: OM(new THREE.MeshStandardMaterial({ ...(t0 => ({ map: t0.map, normalMap: t0.normalMap, roughnessMap: t0.roughnessMap }))(shutterTex()), roughness: 1, metalness: .3 })),
    metal: OM(new THREE.MeshStandardMaterial({ color: C('#b4b7b6'), roughness: .5, metalness: .2 })), pole: OM(new THREE.MeshStandardMaterial({ color: C('#a6a39b'), roughness: .85 })),
    cable: OM(new THREE.MeshStandardMaterial({ color: C('#1c1c1e'), roughness: .6 })), terra: OM(new THREE.MeshStandardMaterial({ color: C('#8a5a42'), roughness: .85 })),
    leaf: OM(new THREE.MeshStandardMaterial({ color: C('#4a6a3a'), roughness: .7 })), leafD: OM(new THREE.MeshStandardMaterial({ color: C('#33502e'), roughness: .7 })),
    glow: new THREE.MeshBasicMaterial({ color: new THREE.Color(1.1, 1.12, 1.05) }),
    far: OM(new THREE.MeshStandardMaterial({ ...(t0 => ({ map: t0.map, normalMap: t0.normalMap, roughnessMap: t0.roughnessMap }))(farTex()), roughness: 1, metalness: 0 })),
    tred: OM(new THREE.MeshStandardMaterial({ color: C('#c0402c'), roughness: .5, metalness: .15 })), twhite: OM(new THREE.MeshStandardMaterial({ color: C('#e6e2da'), roughness: .5, metalness: .1 })),
    tglass: OM(new THREE.MeshPhysicalMaterial({ color: C('#38485a'), roughness: .1, clearcoat: 1 })), tlamp: new THREE.MeshBasicMaterial({ color: new THREE.Color(3, .4, .3) }) };
  if (o.street !== false) buildStreet(g, om);
  const SKY = await import('../world/sky_simple.js');
  SKY.SKIES.diner_am = SKY.SKIES.diner_am || { ...SKY.SKIES.spring, cover: .58, seed: 1.3 }; SKY.SKIES.diner_pm = SKY.SKIES.diner_pm || { ...SKY.SKIES.gold, cover: .56, seed: 1.3 };
  const sky = o.sky || await SKY.build(ctx, { state: 'spring' });
  // interior environment (am / pm cached, between: made on demand) and the outdoor sky light (baked once per end state)
  const envRT = { 0: roomEnv(ctx, 0), 1: roomEnv(ctx, 1) }; let mixRT = null, mixK = -1;
  ctx.envs.diner_am = envRT[0].texture; ctx.envs.diner_pm = envRT[1].texture;
  sky.dome.position.copy(ORIGIN); sky.dome.rotation.set(0, 0, SKY_TILT);
  ctx.setState('diner_am', false, true); sky.set('diner_am'); const outA = sky.bake('diner_out_am', 1.0);
  ctx.setState('diner_pm', false, true); sky.set('diner_pm'); const outB = sky.bake('diner_out_pm', 1.0);
  for (const mm of out) { mm.envMap = outA; mm.envMapIntensity = .8; mm.needsUpdate = true; }

  let curK = 0;
  const apply = k => { curK = k;
    lantM.paper.emissive.setRGB(1.0, lerp(.7, .64, k), lerp(.5, .36, k)).multiplyScalar(lerp(.3, 1.4, k)); for (const l of lanterns) l.userData.light.intensity = lerp(.45, 2.4, k);
    m.paper.emissive.setRGB(1.0, lerp(.88, .72, k), lerp(.82, .5, k)).multiplyScalar(lerp(1.15, 1.2, k));
    sky.blend('diner_am', 'diner_pm', k); sky.dome.position.copy(ORIGIN); sky.dome.rotation.set(0, 0, SKY_TILT); for (const mm of out) mm.envMap = k < .5 ? outA : outB; };
  ctx.onState.push(n => { if (n === 'diner_am') apply(0); else if (n === 'diner_pm') apply(1); else if (n === 'diner_mix') apply(curK); });
  const light = (k = 0) => { k = clamp(k); ctx.envs.diner_am = envRT[0].texture; ctx.envs.diner_pm = envRT[1].texture; let name = 'diner_am', old = null;
    if (k >= 1 - 1e-4) name = 'diner_pm';
    else if (k > 1e-4) { name = 'diner_mix'; L.STATES.diner_mix = mixState(k); if (Math.abs(mixK - k) > 1e-4) { old = mixRT; mixRT = roomEnv(ctx, k); mixK = k; } ctx.envs.diner_mix = mixRT.texture; }
    curK = k; ctx.setState(name, false, true); apply(k); if (old) old.dispose(); };

  function at(x = 0, y = 0, z = 0) { return V3(ORIGIN.x + x, ORIGIN.y + y, ORIGIN.z + z); }
  const anchors = { stools: STOOL_X.map(x => [x, .68, -.78]), place: i => [STOOL_X[i], 1.0, -.12], cookAt: i => [STOOL_X[i] + .1, 0, .72], cookDoor: [2.75, 0, 1.0],
    tower: [TOWER[0], TOWER_H + TOWER_ANT + .3, TOWER[2]], window: [D.x1, (D.winB.y0 + D.winB.y1) / 2, (D.winB.z0 + D.winB.z1) / 2], lantern: LANTERNS.map(p => [...p]), counterTop: CY, seatY: .68 };
  const api = { group: g, at, anchors, sky, light, lanterns, fan, steam,
    set({ t = 0 } = {}) { lanterns.forEach((l, i) => { l.rotation.z = Math.sin(t * .7 + i * 1.9) * .022; l.rotation.x = Math.sin(t * .53 + i * 2.7) * .018; });
      blades.rotation.x = t * 11; fan.rotation.set(0, Math.sin(t * .45) * .35, .22); steam.set({ dens: .3 }); },
    state(k = 0) { light(k); },
    shadowAt() { ctx.setState(ctx.state(), false, true); } };
  light(o.k ?? 0); api.set({ t: 0 });
  api.buildMs = Math.round(performance.now() - T0); return api;
}

// demo: ?m=sets/diner&v=0 hook camera (k 0) · v=1 whole room, high three-quarter from the open end (k 0) · v=2 afternoon (k 1); t >= 1 steps to the next view; &k= forces the light for every view. A rig figure stands at cookAt(3) facing the customers (scale).
export async function demo(ctx) {
  const d = await build(ctx), v = Math.max(0, Math.min(2, Math.floor(+(ctx.Q.get('v') || 0)))), kq = ctx.Q.get('k'), V = [[CAM.hook, 0], [CAM.wide, 0], [CAM.pm, 1]].map(([c, k]) => [c, kq != null ? clamp(+kq) : k]);
  const R6 = await import('../cast/figure.js'), { CAST } = await import('../cast/costumes.js'), fig = R6.make(ctx, CAST.engineer);
  window.DINER_INFO = { buildMs: d.buildMs, anchors: { ...d.anchors, place: [0, 1, 2, 3, 4].map(d.anchors.place) } };
  return { dur: 3 - v, update(t) { const [c, k] = V[Math.min(2, v + Math.floor(t + 1e-6))]; d.light(k); d.set({ t });
    ctx.setCam(d.at(...c.pos).toArray(), d.at(...c.look).toArray(), c.fov); ctx.setFocus(4, { max: 0 });
    const st = R6.stand(fig.G, d.at(...d.anchors.cookAt(3)), -PI / 2, t); fig.draw({ ...st, E: R6.expr('calm'), head: { ...st.head, yaw: -.35 } }, { t }); } };
}
