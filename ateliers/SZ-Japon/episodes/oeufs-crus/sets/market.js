// sets/market.js: the egg aisle of a Japanese supermarket (s7-s12 of oeufs-crus). An interior at its own ORIGIN, built like sets/kitchen.js (merged geometry per material,
// a shaped key, a low interior environment light, a room-sized shadow map, a planar floor reflection, exposure from the light state's post).
// Local units: metres, Y up, floor y = 0. The aisle runs along X from -8.4 (behind the film camera) to x = 9, where a bright cross aisle (produce stand, windows) ends it.
// The film camera looks toward +X. EGG WALL on +Z: shelf fronts at z = 1.1, five shelves y .25 .65 1.05 1.45 1.85 (tilted 8 degrees toward the aisle), top fascia to 2.4,
// filled with instanced 10-egg cartons (props/carton.js simple(): 34 x 15 x 10 cm, long side toward the aisle, turned PI about Y: carton +Z faces the aisle). Glass-door fridge wall on -Z (face z = -1.5). Ceiling at 3.4.
// Exports: ORIGIN, DIM, SHELF_Y, XB (shelf module bounds), TILT, CAM / CAM_UP / CAM_SHELF (local camera presets = demo views v0 v1 v2), build(ctx, o), demo(ctx).
// build(ctx, o) -> { group, at(x, y, z) -> WORLD Vector3, cam / camUp / camShelf (WORLD {pos, look, fov}), anchors (LOCAL, see below), state(name = 'market'), shadowAt(),
//   set({ t, lit }), hide(pick: boolean), buildMs }.
// anchors (LOCAL arrays): hero [.4, 0, .15] (tourist mark, .95 m from the shelf fronts), shelfFront 1.1, shelfY, pick (centre of the carton the tourist takes: shelf 1.05, x = .749, front row,
//   top of the 2-high stack), pickBase (centre of its bottom = origin of props/carton.js), pickRot [pickTilt, pickYaw, 0] (its rotation, radians, Euler order XYZ:
//   tilt -8 deg about X, then turned PI about Y so the label reads from the aisle and the hinge is at the back; also pickTilt / pickYaw alone), shoppers [[3.2, 0, -.2], [5, 0, .3]],
//   basket (red basket on the floor near the hero), end [9, 0, -.2].
// set({ t, lit }): lit 0..5 (default 5). Row i (0 = bottom shelf strip + ceiling strip x = -3; 4 = top shelf strip + ceiling strips x = 9 and 11.2) flickers on while lit goes from i + .85 to i + 1.
//   lit 0 = only the warm daylight from the far end + a dim room light; lit 5 = all neons on. set() also scales the state's sun (the cold overhead key) and the environment light with the lit
//   rows (only while a 'market' state is active): call it after state() and every frame. t drives a faint hum flicker of one tube (x = 9).
// state(): ctx.setState('market'), the room environment light, the shadow map over the aisle, the planar floor reflection, the set's own lights (shelf strips, fridge light, daylight rim).
//   Any non-market ctx.setState turns the set's lights and the reflection off.
// demo: ?m=sets/market&v=0 down the aisle · v=1 low wide up the wall · v=2 one shelf from 0.8 m · v=3 fridge wall (QC) (time t >= 1 steps to the next view) · &lit=0..5 · &fig=0 hides the scale figure.
import * as THREE from 'three';
import * as M from '../kit/mat.js';
import * as L from '../core/layout.js';
import * as LT from '../kit/letter.js';
import * as CT from '../props/carton.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
const { G, rng, sst, rgb, mixc } = M;
const PI = Math.PI, C = h => new THREE.Color(h), V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), D = (x, y, z) => V3(x, y, z).normalize();

export const ORIGIN = new THREE.Vector3(0, 0, -9000);
export const DIM = { x0: -8.4, x1: 12.6, h: 3.4, zF: -1.5, zE: 1.1, zWE: 1.8, zWF: -2.32, top: 2.4, end: 8.6 };
export const SHELF_Y = [.25, .65, 1.05, 1.45, 1.85];
export const XB = [-8.0, -5.5, -3.0, -.5, 2.0, 4.5, 7.0, 8.6];
export const TILT = 8 * PI / 180;
export const CAM = { pos: [-3.6, 1.5, -.3], look: [2.5, 1.3, .9], fov: 56 };          // down the aisle, the egg wall rising on the right
export const CAM_UP = { pos: [-2.2, .9, -.9], look: [1.2, 1.9, 1.1], fov: 62 };       // low wide, looking up the wall
export const CAM_SHELF = { pos: [.2, 1.38, .3], look: [.86, 1.13, 1.2], fov: 56 };    // one shelf (1.05) from 0.8 m
export const CAM_FRIDGE = { pos: [-1.4, 1.45, .75], look: [3.4, 1.1, -1.5], fov: 56 };  // QC view of the fridge wall (demo v = 3)
const CEIL_X = [-3, 0, 3, 6, 9], SHC = [2.2, 0, 0], SF = DIM.zE;
const HERO = [.4, 0, .15], BASKET = [.02, 0, -.32];

// ── light state 'market': cold white neon key from above (the sun, scaled by the lit rows), shelf strips (area lights), a warm daylight rim from the far end, low ambient ──
export const POST_MARKET = { ...L.POST_KITCHEN, aoRad: .55, aoStr: .9, bloom: .32, fogH: 0, fogMax: .22, sat: 1.55, contrast: .55, expo: .64, vig: .17, shTint: [.9, .96, 1.14], hiTint: [1.01, 1.0, .98] };
Object.assign(L.STATES, {
  market: { ...L.STATES.kitchen, sun: D(-.25, .93, -.27), col: [.86, .93, 1.0], I: 4.4, env: .5, fog: ['#dde5ec', .011, '#f3ead8'], night: 0, lamps: 0, sky: ['#bcd8ff', '#eef2f5', '#d9d6cc'], clouds: 0,
    post: POST_MARKET, shadow: { half: 11, cx: ORIGIN.x + SHC[0], cz: ORIGIN.z + SHC[2], near: 101, far: 118, bias: -.0004, normalBias: .01 },
    puppet: { key: [.95, .97, 1.0], amb: [.80, .84, .92] }, label: 'supermarket egg aisle: cold neon from above and from the shelf strips, warm daylight rim from the far end, low ambient' },
});

// ── materials ─────────────────────────────────────────────────────────────────────────────────────────────────
const std = (k, hex, rough = .85, o = {}) => M.memo('market_' + k, () => new THREE.MeshStandardMaterial({ color: C(hex), roughness: rough, metalness: 0, ...o }));
const lac = (k, hex, o = {}) => M.memo('market_' + k, () => new THREE.MeshPhysicalMaterial({ color: C(hex), roughness: .4, metalness: 0, clearcoat: .6, clearcoatRoughness: .2, ...o }));
const vcol = (ge, hex) => { const c = C(hex), n = ge.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; } ge.setAttribute('color', new THREE.BufferAttribute(a, 3)); return ge; };
const floorTex = () => M.memo('marketFloor', () => { const A = rgb('#c9b796'), B = rgb('#bfad8b'), grout = rgb('#8f8270'), dark = rgb('#5e574d');
  const SC = [[.22, .3, .09, 0, 2.1], [.7, .62, .14, 2.4, 3.9], [.4, .86, .06, 1, 3], [.86, .18, .11, 3.5, 5.6], [.12, .7, .05, 4, 6]];   // scuff arcs (u, v, radius, angle range)
  return M.bake(1024, (u, v) => { const tu = u * 4, tv = v * 4, iu = Math.floor(tu), iv = Math.floor(tv), fx = tu - iu, fy = tv - iv, e = Math.min(fx, 1 - fx, fy, 1 - fy) * .45, k = sst(.0011, .003, e);
    let c = (iu + iv) & 1 ? A : B; c = M.mul(c, .97 + M.hash2(iu * 7.1 + 3, iv * 3.3 + 1) * .06); c = M.mul(c, .955 + M.pn(u, v, 6, 3) * .08);
    const sp = M.hash2(u * 1931.3, v * 1771.9); if (sp > .986) c = M.mul(c, .86); else if (sp < .01) c = mixc(c, [1, 1, 1], .3);
    let s = 0; for (const [cx, cy, r, a0, a1] of SC) { const dx = u - cx, dy = v - cy, d = Math.hypot(dx, dy), a = (Math.atan2(dy, dx) + 2 * PI) % (2 * PI); if (a > a0 && a < a1) s = Math.max(s, sst(.0028, 0, Math.abs(d - r)) * sst(a0, a0 + .5, a) * sst(a1, a1 - .5, a)); }
    c = mixc(c, dark, s * .35); c = mixc(grout, c, k); return [c[0], c[1], c[2], sst(.0011, .005, e) * .6, .9 - .7 * k + s * .25]; }, { strength: 1.0, rough: true }); });
const ceilTex = () => M.memo('marketCeil', () => { const tile = rgb('#c9ccd0'), bar = rgb('#b2b6bb');
  return M.bake(512, (u, v) => { const fx = (u * 2) % 1, fy = (v * 2) % 1, e = Math.min(fx, 1 - fx, fy, 1 - fy) * .6, k = sst(.006, .009, e), n = M.pn(u, v, 24, 4), hole = M.hash2(Math.floor(u * 180), Math.floor(v * 180)) > .9 ? .86 : 1;
    const c = mixc(bar, M.mul(tile, (.95 + n * .08) * hole), k); return [c[0], c[1], c[2], .5 + (1 - k) * .3 + n * .05 * k, .9]; }, { strength: 1.4, rep: [1 / 1.2, 1 / 1.2] }); });
const pegTex = () => M.memo('marketPeg', () => { const base = rgb('#4a4e55');
  return M.bake(256, (u, v) => { const fx = (u * 8) % 1 - .5, fy = (v * 8) % 1 - .5, k = sst(.15, .2, Math.hypot(fx, fy)), n = M.pn(u, v, 4, 6); const c = M.mul(base, (.3 + .7 * k) * (.94 + n * .12)); return [c[0], c[1], c[2], k * .6, .6]; }, { strength: 1.5, rep: [5, 5] }); });
const cardTex = () => M.memo('marketCard', () => { const base = rgb('#b28b5e');
  return M.bake(512, (u, v) => { const n = M.pn(u, v, 5, 8), f = M.pn(u, v, 23, 2), cor = .5 + .5 * Math.sin(v * PI * 2 * 60); const c = M.mul(base, .84 + n * .2 + f * .07 - cor * .03); return [c[0], c[1], c[2], cor * .2 + n * .3, .92]; }, { strength: 1.1, rep: [1 / .6, 1 / .6] }); });
const texMat = (k, t, o = {}) => M.memo('market_' + k, () => new THREE.MeshStandardMaterial({ map: t.map, normalMap: t.normalMap, roughnessMap: t.roughnessMap || null, roughness: t.roughnessMap ? 1 : .9, metalness: 0, ...o }));

// ── canvases (no writing: colour blocks and pictures only) ──
function signCanvas(cols, seed) { const W = 1200, H = 330, cv = LT.canvas(W, H), g = cv.getContext('2d'); g.fillStyle = '#ecebe4'; g.fillRect(0, 0, W, H);
  LT.paint(g, W, H, (q, w, h) => { const tot = cols.reduce((a, c) => a + c[1], 0); let x = 22; for (const [col, f] of cols) { const ww = (w - 44 - 12 * (cols.length - 1)) * f / tot; q.fillStyle = col; LT.rrPath(q, x, 22, ww, h - 44, 14); q.fill(); x += ww + 12; } }, { seed, wear: .3 });
  LT.grime(g, 0, 0, W, H, { a: .12, seed: seed + 2, streaks: 4, stains: 2 }); return LT.tex(cv); }
function eggPic(g, cx, cy, r, brown = false) { g.save(); g.translate(cx, cy); const s = r; g.beginPath(); for (let i = 0; i <= 64; i++) { const a = i / 64 * 2 * PI, k = 1 - .12 * Math.sin(a); g.lineTo(Math.cos(a) * s * .78 * k, Math.sin(a) * s); } g.closePath();
  g.fillStyle = brown ? '#d29a68' : '#f8f4ea'; g.fill(); g.lineWidth = s * .09; g.strokeStyle = '#3a2a24'; g.stroke(); g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(-s * .28, -s * .4, s * .14, s * .24, -.4, 0, 7); g.fill(); g.restore(); }
function bannerCanvas(kind) { const W = 450, H = 1000, cv = LT.canvas(W, H), g = cv.getContext('2d'); g.fillStyle = '#f1ece0'; g.fillRect(0, 0, W, H);
  LT.paint(g, W, H, (q, w, h) => {
    if (kind === 0) { q.fillStyle = '#b9433a'; q.fillRect(0, 0, w, h * .26); q.fillRect(0, h * .9, w, h * .1); q.fillStyle = '#e7c35a'; q.fillRect(0, h * .26, w, h * .035);
      // fried egg on a blue plate
      q.fillStyle = '#4f78ad'; q.beginPath(); q.arc(w / 2, h * .58, w * .4, 0, 7); q.fill(); q.fillStyle = '#f6f2e8'; q.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * 2 * PI, r = w * (.27 + .04 * Math.sin(a * 5) + .02 * Math.sin(a * 3 + 1)); q.lineTo(w / 2 + Math.cos(a) * r, h * .58 + Math.sin(a) * r * .9); } q.fill();
      q.fillStyle = '#ef9a1e'; q.beginPath(); q.arc(w / 2 + 8, h * .57, w * .1, 0, 7); q.fill(); q.fillStyle = 'rgba(255,255,255,.6)'; q.beginPath(); q.arc(w / 2 - 6, h * .555, w * .03, 0, 7); q.fill(); }
    else { q.fillStyle = '#3f6aa3'; q.fillRect(0, 0, w, h); q.fillStyle = '#e8d27a'; q.beginPath(); q.arc(w / 2, h * .42, w * .34, 0, 7); q.fill(); eggPic(q, w / 2 - 40, h * .44, w * .17, false); eggPic(q, w / 2 + 52, h * .45, w * .15, true);
      q.fillStyle = '#d65a4a'; for (let i = 0; i < 5; i++) q.fillRect(w * (.12 + i * .16), h * .8, w * .1, h * .05); } }, { seed: 31 + kind, wear: .25 });
  return LT.tex(cv); }
function bandCanvas() { const W = 1024, H = 128, cv = LT.canvas(W, H), g = cv.getContext('2d'); g.fillStyle = '#d4b04d'; g.fillRect(0, 0, W, H); g.fillStyle = '#c0963a'; g.fillRect(0, H * .82, W, H * .18);
  for (let i = 0; i < 4; i++) eggPic(g, 128 + i * 256, H * .44, 40, i % 2 === 1); return LT.tex(cv, { repeat: true }); }
function stripeCanvas() { const W = 64, H = 512, cv = LT.canvas(W, H), g = cv.getContext('2d'); for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#efeadc' : '#4f8a56'; g.fillRect(0, i * H / 8, W, H / 8); } return LT.tex(cv); }
function outsideCanvas() { const W = 1024, H = 512, cv = LT.canvas(W, H), g = cv.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#f3f1ea'); gr.addColorStop(.55, '#fbf4e4'); gr.addColorStop(1, '#e9e2d2'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  const Q = LT.rng(5); g.filter = 'blur(6px)'; for (let i = 0; i < 9; i++) { const x = i * 120 - 20 + Q() * 40, w = 90 + Q() * 70, h = 140 + Q() * 160; g.fillStyle = ['#d9dde2', '#e2dccf', '#d4d9de'][i % 3]; g.fillRect(x, H * .62 - h, w, h + 40); }
  g.fillStyle = '#c9d3b8'; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(80 + i * 180 + Q() * 40, H * .6, 50 + Q() * 30, 0, 7); g.fill(); } g.fillStyle = '#d6d2c8'; g.fillRect(0, H * .66, W, H * .34); g.filter = 'none'; return LT.tex(cv); }

// ── geometry collector: parts merged into one mesh per material ─────────────────────────────────────────────
// box between two corners (any order of the bounds: sizes are taken absolute, a negative size would turn the rounded box inside out)
const bx = (x0, x1, y0, y1, z0, z1, r = .006) => G.boxUV(G.rbox(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0), Math.max(r, .0015), 1).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2));
const Y1 = V3(0, 1, 0);
const bar = (p0, p1, w, d = w, r = Math.min(w, d) * .3) => { const a = V3(...p0), b = V3(...p1), dir = b.clone().sub(a), l = dir.length(); return G.rbox(w, l, d, r, 1).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(Y1, dir.normalize())).translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); };
const rod = (p0, p1, r, seg = 8) => { const a = V3(...p0), b = V3(...p1), dir = b.clone().sub(a), l = dir.length(); return new THREE.CylinderGeometry(r, r, l, seg).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(Y1, dir.normalize())).translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); };
const lathe = (prof, seg = 24) => G.lathe(prof, seg);
function kit() {
  const by = new Map(), add = (mat, geo) => { if (!by.has(mat)) by.set(mat, []); by.get(mat).push(geo); return geo; };
  return { add,
    b(mat, x0, x1, y0, y1, z0, z1, r = .006) { return add(mat, bx(x0, x1, y0, y1, z0, z1, r)); },
    bc(mat, hex, x0, x1, y0, y1, z0, z1, r = .006) { return add(mat, vcol(bx(x0, x1, y0, y1, z0, z1, r), hex)); },
    cyl(mat, r0, r1, h, x, y, z, ax = 'y', seg = 16) { const ge = new THREE.CylinderGeometry(r0, r1, h, seg); if (ax === 'x') ge.rotateZ(PI / 2); else if (ax === 'z') ge.rotateX(PI / 2); return add(mat, ge.translate(x, y, z)); },
    into(group, cast = true) { for (const [mat, list] of by) { const m = new THREE.Mesh(G.merge(list), mat); m.castShadow = cast; m.receiveShadow = true; group.add(m); } by.clear(); return group; } };
}
const mat4 = (x, y, z, ry = 0, rx = 0, rz = 0, s = 1) => new THREE.Matrix4().compose(V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V3(s, s, s));

// red plastic hand basket: origin = centre of the bottom, long side along X. handles 'up' | 'down' (folded outward)
function basket(K, mat, m4, handles = 'down') {
  const put = ge => K.add(mat, ge.applyMatrix4(m4)), bw = .38, bd = .25, tw = .46, td = .32, h = .24;
  put(G.rbox(bw, .014, bd, .006, 1).translate(0, .007, 0));
  const rim = (y, w, d, t) => { put(G.rbox(w + t, t, t, t * .4, 1).translate(0, y, d / 2)); put(G.rbox(w + t, t, t, t * .4, 1).translate(0, y, -d / 2)); put(G.rbox(t, t, d, t * .4, 1).translate(w / 2, y, 0)); put(G.rbox(t, t, d, t * .4, 1).translate(-w / 2, y, 0)); };
  rim(h - .011, tw, td, .022); rim(h * .52, (bw + tw) / 2, (bd + td) / 2, .013); rim(.024, bw + .006, bd + .006, .013);
  for (let i = 0; i <= 10; i++) { const u = i / 10 - .5; for (const s of [-1, 1]) put(bar([u * bw, .012, s * bd / 2], [u * tw, h - .012, s * td / 2], .016, .008)); }
  for (let i = 1; i < 7; i++) { const u = i / 7 - .5; for (const s of [-1, 1]) put(bar([s * bw / 2, .012, u * bd], [s * tw / 2, h - .012, u * td], .008, .016)); }
  for (const s of [-1, 1]) { const pts = []; for (let k = 0; k <= 10; k++) { const a = k / 10 * PI, x = Math.cos(a) * .15, hy = Math.sin(a) * .13; pts.push(handles === 'up' ? [x, h + hy, s * (td / 2 - hy * .55)] : [x, h - .004 - hy * .3, s * (td / 2 + .012 + hy * .85)]); } put(G.tube(pts, .009, 8)); }
}
// blue plastic delivery crate (open lattice): origin = centre of the bottom
function crate(K, mat, m4, w = .56, h = .25, d = .38) {
  const put = ge => K.add(mat, ge.applyMatrix4(m4)); put(G.rbox(w, .016, d, .005, 1).translate(0, .008, 0));
  for (const y of [.026, .13, h - .014]) { const t = y > .2 ? .028 : .02; put(G.rbox(w, t, .016, .005, 1).translate(0, y, d / 2 - .008)); put(G.rbox(w, t, .016, .005, 1).translate(0, y, -d / 2 + .008)); put(G.rbox(.016, t, d, .005, 1).translate(w / 2 - .008, y, 0)); put(G.rbox(.016, t, d, .005, 1).translate(-w / 2 + .008, y, 0)); }
  for (let i = 0; i <= 4; i++) { const x = (i / 4 - .5) * (w - .02); for (const s of [-1, 1]) put(G.rbox(.022, h, .016, .006, 1).translate(x, h / 2, s * (d / 2 - .008))); }
  for (const x of [-1, 1]) for (let i = 1; i < 3; i++) put(G.rbox(.016, h, .022, .006, 1).translate(x * (w / 2 - .008), h / 2, (i / 3 - .5) * d));
}
// moulded pulp egg tray (30 cups), optionally with eggs: origin = centre of the bottom
function pulpTray(K, mat, eggM, m4, eggs) {
  const put = (mm, ge) => K.add(mm, ge.applyMatrix4(m4)); put(mat, G.rbox(.3, .012, .3, .004, 1).translate(0, .006, 0));
  const eg = eggs ? CT.eggGeo(10, 8, .022, .056) : null;
  for (let i = 0; i < 6; i++) for (let j = 0; j < 5; j++) { const x = (i - 2.5) * .049, z = (j - 2) * .056; put(mat, new THREE.CylinderGeometry(.019, .024, .022, 10).translate(x, .019, z));
    if (eg && (i * 5 + j) % 13 !== 7) put(eggM, eg.clone().rotateX(.1 * Math.sin(i * 3 + j)).translate(x, .052, z)); }
}
// cardboard box: closed (tape on top) or open (flaps folded out); origin = centre of the bottom
function cardBox(K, card, tape, m4, w, h, d, open = false) {
  const put = (mm, ge) => K.add(mm, ge.applyMatrix4(m4));
  if (!open) { put(card, G.boxUV(G.rbox(w, h, d, .008, 1).translate(0, h / 2, 0))); put(tape, G.rbox(.06, .003, d + .004, .001, 1).translate(0, h + .0005, 0)); put(tape, G.rbox(.06, .12, .003, .001, 1).translate(0, h - .06, d / 2 + .001)); return; }
  const t = .006; put(card, G.boxUV(G.rbox(w, t, d, .002, 1).translate(0, t / 2, 0)));
  for (const s of [-1, 1]) { put(card, G.boxUV(G.rbox(w, h, t, .002, 1).translate(0, h / 2, s * (d / 2 - t / 2)))); put(card, G.boxUV(G.rbox(t, h, d, .002, 1).translate(s * (w / 2 - t / 2), h / 2, 0)));
    put(card, G.boxUV(G.rbox(w, d * .48, t, .002, 1).translate(0, d * .24, 0).rotateX(s * -.45).translate(0, h, s * d / 2)));
    put(card, G.boxUV(G.rbox(t, w * .45, d, .002, 1).translate(0, w * .225, 0).rotateZ(s * .5).translate(s * w / 2, h, 0))); }
}

// room environment light: neon ceiling, pale floor, egg wall, colourful fridge glow, bright warm daylight at the far end (+X)
function roomEnv(ctx) {
  const es = new THREE.Scene(), bm = (r, g, b) => new THREE.MeshBasicMaterial({ color: new THREE.Color(r, g, b), side: THREE.BackSide });
  const box = new THREE.Mesh(new THREE.BoxGeometry(17, 3.4, 4.2), [bm(2.3, 2.05, 1.7), bm(.3, .32, .36), bm(1.0, 1.06, 1.14), bm(.6, .57, .52), bm(.74, .74, .71), bm(.52, .64, .78)]); es.add(box);
  const strip = new THREE.MeshBasicMaterial({ color: new THREE.Color(9, 9.5, 10) }), sg = new THREE.PlaneGeometry(.28, 2.4);
  for (const x of [-6, -3, 0, 3, 6]) { const s = new THREE.Mesh(sg, strip); s.rotation.x = PI / 2; s.position.set(x, 1.68, -.2); es.add(s); }
  const t = ctx.pmrem.fromScene(es, 0, .05, 50).texture; box.geometry.dispose(); sg.dispose(); return t;
}
// row flicker: row i switches on while lit goes from i + .85 to i + 1 (steps, not a fade)
const FLK = [[0, 0], [.1, .85], [.2, .08], [.33, 0], [.4, 1], [.5, .2], [.58, .9], [.66, .35], [.74, 1]];
const rowOn = (lit, i) => { const u = (lit - i - .85) / .15; if (u <= 0) return 0; if (u >= 1) return 1; let v = 0; for (const [a, b] of FLK) if (u >= a) v = b; return v; };

export async function build(ctx, o = {}) {
  const T0 = performance.now(), g = new THREE.Group(); g.name = 'market'; g.position.copy(ORIGIN); ctx.scene.add(g); g.updateMatrixWorld(true);
  const at = (x = 0, y = 0, z = 0) => new THREE.Vector3(ORIGIN.x + x, ORIGIN.y + y, ORIGIN.z + z), W3 = c => ({ pos: at(...c.pos).toArray(), look: at(...c.look).toArray(), fov: c.fov });
  const K = kit(), KN = kit(), R = rng(9001);
  // materials
  const enamel = lac('enamel', '#d3d5d1', { roughness: .32, clearcoat: .7, clearcoatRoughness: .12 }), shelfM = std('shelf', '#8c9096', .45, { metalness: .4 }), darkM = std('dark', '#26282c', .7),
    vcP = M.memo('market_vcP', () => new THREE.MeshPhysicalMaterial({ color: '#ffffff', vertexColors: true, roughness: .42, clearcoat: .5, clearcoatRoughness: .2 })),
    alu = std('alu', '#b9bdc3', .36, { metalness: .85 }), chrome = M.steel(.16), frameM = lac('frame', '#33363b', { roughness: .45 }), wireM = std('wire', '#a3a8ae', .4, { metalness: .6 }),
    wall = std('wall', '#c9cbc3', .92), red = lac('red', '#b0302c', { roughness: .34, clearcoat: .8, clearcoatRoughness: .1 }), yellow = lac('yellow', '#d6a321', { roughness: .35, clearcoat: .8 }),
    blue = lac('blue', '#2f5d9a', { roughness: .5, clearcoat: .3 }), rubber = std('rubber', '#1f2022', .8), white = std('white', '#e9e8e2', .6), pulp = std('pulp', '#bbb3a3', .95), tape = std('tape', '#c8a56e', .4),
    rodM = M.iron(.45), black = lac('black', '#121316', { roughness: .1, clearcoat: 1, clearcoatRoughness: .04 }),
    wood = M.memo('market_wood', () => M.wood({ col: '#a97b4d', boards: 6, tile: 1.2, worn: .2, seed: 4, n: 512, gap: .012 }).clone()),
    peg = texMat('peg', pegTex()), card = texMat('card', cardTex()), ceilM = texMat('ceil', ceilTex()),
    finM = std('fin', '#dde2e6', .6, { emissive: C('#d4e2ee'), emissiveIntensity: .32 }), fridgeLed = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 2.55, 2.7) });
  const eggM = CT.eggMat();
  const ledM = [0, 1, 2, 3, 4].map(() => new THREE.MeshBasicMaterial({ color: new THREE.Color(.3, .3, .32) })), tubeM = [0, 1, 2, 3, 4].map(() => new THREE.MeshBasicMaterial({ color: new THREE.Color(.4, .41, .43) }));
  const tubeHum = new THREE.MeshBasicMaterial({ color: new THREE.Color(.4, .41, .43) });   // the x = 9 strip (row 4) hums

  // ── shell: floor (planar reflection), ceiling, walls, cross aisle walls ──
  KN.b(wall, DIM.x0 - .2, DIM.x0, 0, DIM.h, DIM.zWF, DIM.zWE, .003);
  KN.b(wall, DIM.x0, DIM.end + .1, 0, DIM.h, DIM.zWE, DIM.zWE + .1, .003); KN.b(wall, DIM.x0, DIM.end + .1, 0, DIM.h, DIM.zWF - .1, DIM.zWF, .003);
  KN.b(wall, DIM.end, DIM.end + .1, 0, DIM.h, DIM.zWE, 6, .003); KN.b(wall, DIM.end, DIM.end + .1, 0, DIM.h, -6, DIM.zWF, .003);
  KN.b(wall, DIM.end, DIM.x1, 0, DIM.h, 6, 6.1, .003); KN.b(wall, DIM.end, DIM.x1, 0, DIM.h, -6.1, -6, .003);
  { const ce = new THREE.PlaneGeometry(DIM.x1 - DIM.x0 + .4, 12.2).rotateX(PI / 2).translate((DIM.x0 + DIM.x1) / 2, DIM.h, 0); G.boxUV(ce); KN.add(ceilM, ce); }
  // window wall at the far end: sill, header, mullions, transom; glass and the bright outside beyond
  { const x = DIM.x1, xa = x, xb = x + .16; KN.b(wall, xa, xb, 0, .55, -6, 6, .01); KN.b(wall, xa, xb, 2.95, DIM.h, -6, 6, .01); KN.b(white, xa - .04, xb, .52, .58, -6, 6, .01);
    for (let i = 0; i <= 10; i++) { const z = -6 + i * 1.2; K.b(alu, xa + .02, xa + .1, .55, 2.95, z - .04, z + .04, .008); } K.b(alu, xa + .02, xa + .1, 2.26, 2.32, -6, 6, .008); K.b(alu, xa + .02, xa + .1, .55, .6, -6, 6, .008);
    const out = new THREE.Mesh(new THREE.PlaneGeometry(16, 5), new THREE.MeshBasicMaterial({ map: outsideCanvas(), color: new THREE.Color(1.3, 1.26, 1.2) })); out.rotation.y = -PI / 2; out.position.set(x + 2.2, 1.8, 0); out.name = 'outside'; g.add(out);
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(12, 2.4), CT.petMat(ctx, { col: '#e9f0f2', op: .05, key: 'marketWin' })); gl.rotation.y = -PI / 2; gl.position.set(x + .06, 1.75, 0); g.add(gl);
    // roller blinds half down on some panes
    for (let i = 0; i < 10; i++) if (i % 3 !== 1) { const z = -6 + i * 1.2 + .6, y1 = 2.9, y0 = 2.0 + (i % 2) * .25; KN.bc(vcP, '#e8e2d2', xa - .03, xa - .01, y0, y1, z - .55, z + .55, .004); KN.cyl(alu, .02, .02, 1.14, xa - .03, y1 + .02, z, 'z', 10); } }

  // ── EGG WALL (+Z) ─────────────────────────────────────────────────────────────────────────────────────────
  const RAILC = ['#c98590', '#7faa78', '#78a1c4', '#9b89bf', '#c9aa5c'], CARDC = ['#e3c44c', '#efeee8', '#c94a3f', '#df8b3b', '#e3c44c'];
  const Ms = SHELF_Y.map(y => new THREE.Matrix4().makeTranslation(0, y, SF).multiply(new THREE.Matrix4().makeRotationX(-TILT)));
  const tilted = (s, ge) => ge.applyMatrix4(Ms[s]);
  K.b(peg, XB[0], XB[7], .2, 2.22, 1.72, 1.76, .003);
  for (const x of XB.slice(1, -1)) K.b(enamel, x - .02, x + .02, .03, 2.22, 1.03, 1.74, .014);
  K.b(enamel, XB[0] - .06, XB[0], 0, 2.42, .97, 1.8, .022); K.b(enamel, XB[7], XB[7] + .06, 0, 2.42, .97, 1.8, .022);
  K.b(enamel, XB[0], XB[7], .045, .232, 1.06, 1.1, .008); K.b(peg, XB[0] + .05, XB[7] - .05, .075, .2, 1.052, 1.062, .003); K.b(darkM, XB[0], XB[7], 0, .045, 1.08, 1.13, .003);
  K.b(enamel, XB[0], XB[7], 2.22, 2.4, .98, 1.78, .025); K.bc(vcP, '#4b968a', XB[0], XB[7], 2.3, 2.33, .972, .99, .004);
  for (let s = 0; s < 5; s++) {
    const y = SHELF_Y[s];
    for (let m = 0; m < 7; m++) { const a = XB[m] + .02, b = XB[m + 1] - .02;
      K.add(shelfM, tilted(s, bx(a, b, -.018, 0, -.01, .6, .004)));
      K.add(vcP, vcol(bx(a, b, y - .042, y + .03, 1.062, 1.108, .007), RAILC[s]));
      // blank price cards on the rail (every other slot) and a few POP cards sticking out into the aisle
      const n = Math.floor((b - a) / .345), p = (b - a) / n;
      for (let i = 0; i < n; i += 2) { const x = a + p * (i + .5) + (R() - .5) * .04; K.add(vcP, vcol(bx(x - .036, x + .036, y - .026, y + .016, 1.054, 1.063, .003), CARDC[(i + s + m) % 5])); }
      if ((m * 5 + s * 3) % 4 === 1) { const x = a + .3 + R() * (b - a - .6), col = ['#d8443a', '#e6c03a', '#e48aa0', '#5a9c55'][(m + s) % 4];
        K.add(vcP, vcol(bx(x - .004, x + .004, y + .015, y + .025, .97, 1.065, .002), '#d9dde0')); K.add(vcP, vcol(bx(x - .004, x + .004, y + .03, y + .14, .88, 1.0, .01), col)); K.add(vcP, vcol(new THREE.CylinderGeometry(.03, .03, .012, 20).rotateZ(PI / 2).translate(x, y + .085, .94), '#f4f1e8')); } }
    // LED strip lighting shelf s: under the front of shelf s + 1 (or under the canopy)
    const ys = s < 4 ? SHELF_Y[s + 1] : 2.22, z0 = s < 4 ? 1.11 : 1.0;
    K.b(alu, XB[0], XB[7], ys - .046, ys - .028, z0, z0 + .03, .004); K.b(ledM[s], XB[0] + .02, XB[7] - .02, ys - .053, ys - .045, z0 + .004, z0 + .026, .002);
  }
  // stock boxes on top of the canopy, a department band on the wall above
  for (let m = 0; m < 7; m++) { const a = XB[m] + .12, b = XB[m + 1] - .12; let x = a + R() * .2;
    while (x < b - .3) { const w = .4 + R() * .22, d = .32 + R() * .14, h = .22 + R() * .2, z = 1.42 + (R() - .5) * .2, ry = (R() - .5) * .12, open = R() < .22;
      cardBox(K, card, tape, mat4(x + w / 2, 2.4, z, ry), w, h, d, open);
      if (open) pulpTray(K, pulp, eggM, mat4(x + w / 2, 2.41, z, ry), false);
      if (!open && R() < .4) { const w2 = w * .8, h2 = .18 + R() * .12; cardBox(K, card, tape, mat4(x + w / 2 + (R() - .5) * .06, 2.4 + h, z, ry + (R() - .5) * .2), w2, h2, d * .85); }
      else if (!open && R() < .5) K.add(vcP, vcol(bx(x + w * .25, x + w * .75, 2.4 + h * .35, 2.4 + h * .75, z - d / 2 - .002, z - d / 2 + .001, .002), ['#c8493c', '#4f86b8', '#5c9a58'][Math.floor(R() * 3)]));
      x += w + .06 + R() * .25; } }
  { const bt = bandCanvas(), mt = new THREE.MeshStandardMaterial({ map: bt, roughness: .6 }); bt.repeat.set(1, 1); const L0 = XB[0], L1 = XB[7], fg = new THREE.PlaneGeometry(L1 - L0, .3).rotateY(PI).translate((L0 + L1) / 2, 3.07, 1.775);
    const uv = fg.attributes.uv, P = fg.attributes.position; for (let i = 0; i < uv.count; i++) uv.setX(i, (L1 - P.getX(i)) / 1.6); const f = new THREE.Mesh(fg, mt); f.receiveShadow = true; g.add(f); K.b(white, L0, L1, 2.9, 3.24, 1.778, 1.8, .01); }

  // ── cartons: instanced simple packs, three rows deep, two high, white and brown blocks, seeded gaps and crooked packs ──
  const CS = (await CT.build(ctx)).simple(), list = []; let pickIdx = -1;
  const EGGW = ['#f3efe7', '#ede7dc', '#f6f2ec'], EGGB = ['#c9844c', '#b97240', '#d0915a'], LABC = ['#ffffff', '#ffffff', '#f7efd8', '#f4e2e6', '#e3edf5'];
  const pickL = { pos: V3(), base: V3() };
  for (let s = 0; s < 5; s++) { let left = 0, brown = s % 2 === 0;
    for (let m = 0; m < 7; m++) { const a = XB[m] + .02, b = XB[m + 1] - .02, n = Math.floor((b - a) / .345), p = (b - a) / n;
      for (let i = 0; i < n; i++) { if (left <= 0) { brown = !brown; left = 3 + Math.floor(R() * 4); } left--;
        const xc = a + p * (i + .5), slotPick = s === 2 && m === 3 && i === 3, ec = (brown ? EGGB : EGGW)[Math.floor(R() * 3)];
        for (let r = 0; r < 3; r++) for (let k = 0; k < 2; k++) {
          const pick = slotPick && r === 0 && k === 1, gp = R(), cr = R(), jx = (R() - .5) * .022, jy = (R() - .5) * .03;
          if (!slotPick && r === 0 && gp < (k ? .07 : .012)) continue;
          const crook = pick ? 0 : cr < .04 ? (cr < .02 ? -1 : 1) * (.08 + cr * 3) : jy, lift = !pick && k === 1 && Math.abs(crook) > .06 ? .006 : 0;
          const lm = mat4(xc + (pick ? 0 : jx), .0015 + k * .1015 + lift, .012 + .0775 + r * .157, PI + crook), wm = Ms[s].clone().multiply(lm);
          if (pick) { pickIdx = list.length; pickL.base.setFromMatrixPosition(wm); pickL.pos.set(xc, .0015 + k * .1015 + .05, .0895).applyMatrix4(Ms[s]); }
          list.push([wm, ec, LABC[Math.floor(R() * LABC.length)]]); } } } }
  // a few packs in the open restock box on the dolly (see below)
  for (const [x, z, y, ry] of [[-1.35, .64, .432, .05], [-1.35, .8, .432, -.03], [-1.37, .72, .534, .12]]) list.push([mat4(x, y, z, ry), EGGW[1], '#ffffff']);
  const IM = (geo, mm, cast) => { const im = new THREE.InstancedMesh(geo, mm, list.length); im.frustumCulled = false; im.castShadow = cast; im.receiveShadow = true; g.add(im); return im; };
  const imShell = IM(CS.shell, CS.pet, false), imEgg = IM(CS.eggs, CS.egg, true), imLab = IM(CS.label, CS.labelMat, false); imShell.renderOrder = 2;
  list.forEach(([m, ec, lc], i) => { imShell.setMatrixAt(i, m); imEgg.setMatrixAt(i, m); imLab.setMatrixAt(i, m); imEgg.setColorAt(i, C(ec)); imLab.setColorAt(i, C(lc)); });
  const Z0 = new THREE.Matrix4().makeScale(0, 0, 0);
  const hide = on => { const m = on ? Z0 : list[pickIdx][0]; for (const im of [imShell, imEgg, imLab]) { im.setMatrixAt(pickIdx, m); im.instanceMatrix.needsUpdate = true; } };

  // ── FRIDGE WALL (-Z): glass doors, frames, handles, lit interior, milk and juice in colour blocks ──
  const nD = 22, dw = (XB[7] - XB[0]) / nD, FY = [.22, .6, .98, 1.36, 1.74];
  KN.b(darkM, XB[0], XB[7], 0, .12, -1.56, DIM.zWF, .004); KN.b(frameM, XB[0], XB[7], .12, .2, -1.47, -1.58, .006); KN.b(frameM, XB[0], XB[7], 2.1, 2.18, -1.47, -1.58, .006);
  KN.b(enamel, XB[0], XB[7], 2.18, 2.46, -1.5, DIM.zWF, .02); KN.b(enamel, XB[7], XB[7] + .06, 0, 2.46, -1.47, DIM.zWF, .02); KN.b(enamel, XB[0] - .06, XB[0], 0, 2.46, -1.47, DIM.zWF, .02);
  KN.b(finM, XB[0], XB[7], .2, 2.1, DIM.zWF + .02, DIM.zWF + .05, .003); KN.b(finM, XB[0], XB[7], 2.08, 2.1, -1.6, DIM.zWF + .02, .003);
  const HEADC = ['#4f74a8', '#5d9a5a', '#d98a35', '#c8607a', '#7a68a8', '#4f74a8', '#d0b04a', '#5d9a5a'];
  for (let j = 0; j < nD; j += 3) { const x0 = XB[0] + j * dw + .03, x1 = Math.min(XB[7], XB[0] + (j + 3) * dw) - .03; KN.bc(vcP, HEADC[(j / 3) % 8], x0, x1, 2.22, 2.42, -1.506, -1.496, .006); }
  for (let j = 0; j <= nD; j++) { const x = XB[0] + j * dw; KN.b(frameM, x - .026, x + .026, .2, 2.1, -1.47, -1.6, .008); KN.b(fridgeLed, x - .011, x + .011, .26, 2.04, -1.612, -1.6, .002); }
  for (let j = 0; j < nD; j++) { const x0 = XB[0] + j * dw, hx = j % 2 ? x0 + .075 : x0 + dw - .075; KN.cyl(chrome, .011, .011, .86, hx, 1.2, -1.425, 'y', 12);
    for (const y of [.8, 1.6]) KN.cyl(chrome, .007, .007, .06, hx, y, -1.45, 'z', 8); KN.b(frameM, x0 + .03, x0 + dw - .03, .2, .23, -1.49, -1.5, .003); }
  { const gl = new THREE.Mesh(new THREE.PlaneGeometry(XB[7] - XB[0], 1.9), CT.petMat(ctx, { col: '#e3edf2', op: .05, key: 'marketGlass', fr: .22, sp: .16, env: .8 })); gl.position.set((XB[0] + XB[7]) / 2, 1.15, -1.52); gl.renderOrder = 1; gl.name = 'fridgeGlass'; g.add(gl); }
  // products: instanced bodies (box), gables, bottles, caps
  const TYPES = [{ k: 'milk', col: '#6f93c6' }, { k: 'milk', col: '#d77f97' }, { k: 'milk', col: '#e08a2b' }, { k: 'bottle', col: '#6c9a46' }, { k: 'milk', col: '#d6bd3a' }, { k: 'small', col: '#9a6a45' }, { k: 'bottle', col: '#c8433a' }, { k: 'milk', col: '#7a5ca6' }, { k: 'small', col: '#5f9fb0' }];
  const PB = [], PG = [], PBt = [], PC = [];
  for (let j = 0; j < nD; j++) for (let l = 0; l < 5; l++) { const blk = Math.floor(j / 3) * 2 + (l >= 3 ? 1 : 0), ty = TYPES[(blk * 5 + Math.floor(blk / 2)) % TYPES.length], x0 = XB[0] + j * dw + .045, x1 = x0 + dw - .09, y = FY[l];
    const n = ty.k === 'small' ? 8 : ty.k === 'bottle' ? 7 : 6, p = (x1 - x0) / n, tone = C(ty.col).multiplyScalar(.94 + R() * .1);
    for (let r = 0; r < 2; r++) for (let i = 0; i < n; i++) { if (r === 0 && R() < .05) continue; const x = x0 + p * (i + .5) + (R() - .5) * .01, z = -1.68 - r * .13, ry = (R() - .5) * .12;
      if (ty.k === 'bottle') { PBt.push([mat4(x, y, z, ry, 0, 0, 1), tone]); PC.push([mat4(x, y + .225, z, 0), C('#e9e6dc')]); }
      else { const sc = ty.k === 'small' ? [.068, .13, .068] : [.084, .2, .084]; PB.push([new THREE.Matrix4().compose(V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), V3(...sc)), tone]);
        PG.push([new THREE.Matrix4().compose(V3(x, y + sc[1], z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), V3(sc[0], sc[0] * .45, sc[0])), C('#efede6').multiplyScalar(.95 + R() * .05)]); } } }
  for (let l = 0; l < 5; l++) { const y = FY[l]; KN.b(wireM, XB[0], XB[7], y - .012, y, -1.6, DIM.zWF + .03, .003); for (let j = 0; j < nD; j++) { const x0 = XB[0] + j * dw + .03; KN.bc(vcP, ['#e6c64c', '#eceae2', '#d65a4a'][(j + l) % 3], x0, x0 + dw - .06, y - .036, y + .008, -1.6, -1.612, .003); } }
  { const gable = new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-.5, 0), new THREE.Vector2(.5, 0), new THREE.Vector2(.08, 1), new THREE.Vector2(-.08, 1)]), { depth: 1, bevelEnabled: false }).translate(0, 0, -.5).rotateY(PI / 2);
    const bodyG = new THREE.BoxGeometry(1, 1, 1).translate(0, .5, 0), botG = lathe([[0, 0], [.034, 0], [.036, .01], [.036, .15], [.03, .18], [.014, .205], [.013, .22], [0, .22]], 16), capG = new THREE.CylinderGeometry(.0145, .0145, .018, 12).translate(0, .009, 0);
    const prodM = std('prod', '#ffffff', .55), gabM = std('gable', '#ffffff', .6), botM = lac('bottle', '#ffffff', { roughness: .16, clearcoat: 1, clearcoatRoughness: .05 }), capM = std('cap', '#ffffff', .5);
    for (const mm of [prodM, gabM, botM, capM]) { mm.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
#ifdef USE_INSTANCING_COLOR
totalEmissiveRadiance += vColor * .22;
#endif`); }; mm.customProgramCacheKey = () => 'marketFridgeGlow'; }
    for (const [geo, mm, arr] of [[bodyG, prodM, PB], [gable, gabM, PG], [botG, botM, PBt], [capG, capM, PC]]) { const im = new THREE.InstancedMesh(geo, mm, arr.length); arr.forEach(([m, c], i) => { im.setMatrixAt(i, m); im.setColorAt(i, c); }); im.frustumCulled = false; im.receiveShadow = true; g.add(im); } }
  // boxes on top of the fridges, a plain band on the wall above
  for (let x = XB[0] + .3; x < XB[7] - .6; x += 1.4 + R() * 1.6) { const w = .45 + R() * .2, d = .35 + R() * .15, h = .25 + R() * .15; cardBox(KN, card, tape, mat4(x, 2.46, -2.0 + (R() - .5) * .2, (R() - .5) * .2), w, h, d); }
  KN.bc(vcP, '#5b7fab', XB[0], XB[7], 2.78, 3.0, DIM.zWF, DIM.zWF + .02, .006); KN.bc(vcP, '#e9e6dc', XB[0], XB[7], 2.86, 2.9, DIM.zWF + .02, DIM.zWF + .026, .003);

  // ── CEILING: strip lights across the aisle, signs, banners, camera dome, cable tray, pipe, sprinklers, vents ──
  // the strip fixtures cast no shadow (the overhead key stands for their own light)
  const fixture = (x, mat, z0 = -1.3, z1 = .9) => { KN.b(enamel, x - .1, x + .1, 3.17, 3.22, z0, z1, .015); for (const s of [-1, 1]) KN.b(enamel, x + s * .1 - .006, x + s * .1 + .006, 3.12, 3.19, z0, z1, .003);
    KN.b(enamel, x - .1, x + .1, 3.12, 3.2, z0 - .01, z0 + .01, .004); KN.b(enamel, x - .1, x + .1, 3.12, 3.2, z1 - .01, z1 + .01, .004);
    for (const s of [-1, 1]) KN.cyl(mat, .017, .017, z1 - z0 - .08, x + s * .045, 3.135, (z0 + z1) / 2, 'z', 12);
    for (const z of [z0 + .3, z1 - .3]) { KN.cyl(rodM, .004, .004, .18, x, 3.31, z, 'y', 6); KN.cyl(white, .03, .03, .012, x, 3.394, z, 'y', 14); } };
  CEIL_X.forEach((x, i) => fixture(x, i === 4 ? tubeHum : tubeM[i])); fixture(11.2, tubeM[4], -2.2, 1.6);
  const signs = [[1.55, [['#d6b03c', 2], ['#4a7fbf', 2], ['#5b9a52', 2], ['#c8473c', 1]]], [4.55, [['#c8473c', 1], ['#e2c35a', 3], ['#4a7fbf', 2]]], [7.55, [['#5b9a52', 3], ['#d6b03c', 2], ['#7a68a8', 1]]]];
  signs.forEach(([x, cols], i) => { const b = LT.board({ w: 1.2, h: .33, d: .03, map: signCanvas(cols, 11 + i), edge: enamel, both: true, r: .03 }); b.rotation.y = -PI / 2; b.position.set(x, 2.78, -.15); g.add(b);
    for (const z of [-.6, .3]) K.cyl(rodM, .0025, .0025, .45, x, 3.17, z - .15 + .15, 'y', 5); });
  [[3.9, 0], [6.9, 1]].forEach(([x, kind]) => { const b = LT.board({ w: .44, h: .98, d: .006, map: bannerCanvas(kind), edge: white, both: true, r: .006 }); b.rotation.y = -PI / 2; b.position.set(x, 2.8, -.86); g.add(b);
    K.cyl(alu, .009, .009, .5, x, 3.3, -.86, 'z', 10); K.cyl(rodM, .0025, .0025, .1, x, 3.35, -.86, 'y', 5); });
  K.cyl(white, .095, .095, .025, 4.2, 3.387, -.95, 'y', 24); K.add(black, new THREE.SphereGeometry(.075, 24, 12, 0, PI * 2, PI / 2, PI / 2).translate(4.2, 3.375, -.95)); K.cyl(black, .075, .075, .002, 4.2, 3.374, -.95, 'y', 24);
  K.cyl(white, .055, .06, .03, -1.6, 3.385, -.35, 'y', 20);
  { const y0 = 3.1, za = -2.08, zb = -1.76; for (const z of [za, zb]) K.add(wireM, rod([XB[0], y0 + .07, z], [XB[7], y0 + .07, z], .004, 6)); K.add(wireM, rod([XB[0], y0, za], [XB[7], y0, za], .004, 6)); K.add(wireM, rod([XB[0], y0, zb], [XB[7], y0, zb], .004, 6));
    for (let x = XB[0]; x <= XB[7]; x += .12) { K.add(wireM, rod([x, y0 + .07, za], [x, y0, za], .0025, 5)); K.add(wireM, rod([x, y0, za], [x, y0, zb], .0025, 5)); K.add(wireM, rod([x, y0, zb], [x, y0 + .07, zb], .0025, 5)); }
    for (let x = XB[0] + .5; x < XB[7]; x += 1.6) { K.add(rodM, rod([x, y0 - .01, za - .03], [x, y0 - .01, zb + .03], .006, 6)); for (const z of [za - .03, zb + .03]) K.add(rodM, rod([x, y0 - .01, z], [x, DIM.h, z], .004, 5)); }
    [['#2a2b2e', .011, -2.03], ['#4f6e8f', .009, -2.0], ['#7a7d80', .013, -1.95], ['#2a2b2e', .008, -1.9], ['#c3c5c8', .01, -1.84]].forEach(([col, r, z]) => K.add(std('cable' + col, col, .6), rod([XB[0], y0 + .004 + r, z], [XB[7], y0 + .004 + r, z], r, 8))); }
  K.add(alu, rod([DIM.x0, 3.27, 1.52], [DIM.end, 3.27, 1.52], .045, 16)); for (let x = -7.5; x < 8.6; x += 2) { K.cyl(alu, .052, .052, .04, x, 3.27, 1.52, 'x', 16); K.add(rodM, rod([x, 3.31, 1.52], [x, DIM.h, 1.52], .005, 5)); }
  for (let x = -6.5; x < 11; x += 3) for (const z of [-1.1, .6]) { K.cyl(chrome, .012, .016, .03, x, 3.385, z, 'y', 10); K.cyl(M.brass(), .028, .028, .004, x, 3.36, z, 'y', 14); }
  for (const x of [1.5, 7.5]) { K.b(white, x - .3, x + .3, 3.37, 3.4, -.45, .15, .01); for (let k = 0; k < 3; k++) { const e = .07 + k * .07; K.b(white, x - .3 + e, x + .3 - e, 3.35 - k * .012, 3.37 - k * .012, -.45 + e, .15 - e, .006); } }

  // ── FLOOR LIFE ──
  // red basket near the hero (handles folded), with a milk carton, greens and a can
  { const bm = mat4(BASKET[0], 0, BASKET[2], .35); basket(K, red, bm);
    const put = (mm, ge) => K.add(mm, ge.applyMatrix4(bm)); put(vcP, vcol(G.rbox(.085, .2, .085, .006, 1).translate(-.08, .11, .03), '#6f93c6')); put(vcP, vcol(new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-.0425, 0), new THREE.Vector2(.0425, 0), new THREE.Vector2(0, .04)]), { depth: .085, bevelEnabled: false }).translate(-.08, .21, -.0125), '#ecebe5'));
    put(vcP, vcol(new THREE.CylinderGeometry(.034, .034, .12, 16).translate(.06, .07, -.05), '#c8423a')); put(std('leaf', '#5f9a48', .7), G.tube([[.13, .05, .07], [.04, .16, .05], [-.06, .26, .0], [-.14, .31, -.04]], .028, 10)); put(std('leaf2', '#e8ead8', .7), G.tube([[.17, .02, .08], [.13, .05, .07]], .03, 10)); }
  // basket cart (Japanese two-level cart) parked at x = 5.5 by the fridges, a red basket on top, a rice bag below
  { const cm = mat4(5.5, 0, -.82, -.35), put = (mm, ge) => K.add(mm, ge.applyMatrix4(cm)), r_ = (p0, p1, r = .011) => put(chrome, rod(p0, p1, r, 8));
    for (const [x, z] of [[.24, .19], [.24, -.19], [-.27, .2], [-.27, -.2]]) { put(rubber, new THREE.CylinderGeometry(.038, .038, .028, 18).rotateX(PI / 2).translate(x, .04, z)); put(chrome, G.rbox(.05, .05, .04, .008, 1).translate(x, .095, z)); }
    const yb = .125; r_([-.3, yb, -.21], [.28, yb, -.21]); r_([-.3, yb, .21], [.28, yb, .21]); r_([.28, yb, -.21], [.28, yb, .21]); r_([-.3, yb, -.21], [-.3, yb, .21]);
    for (let i = 0; i <= 6; i++) r_([-.28, .2, -.18 + i * .06], [.26, .2, -.18 + i * .06], .005); r_([-.28, .2, -.2], [-.28, .2, .2], .008); r_([.26, .2, -.2], [.26, .2, .2], .008);
    for (const z of [-.21, .21]) { r_([.28, yb, z], [.26, .2, z], .008); r_([-.3, yb, z], [-.385, 1.0, z], .013); r_([.28, yb, z], [.24, .72, z * .72], .011); r_([-.355, .72, z], [-.24, .72, z * .72], .009); }
    r_([-.24, .72, -.15], [.24, .72, -.15], .009); r_([-.24, .72, .15], [.24, .72, .15], .009); r_([.24, .72, -.15], [.24, .72, .15], .009); r_([-.24, .72, -.15], [-.24, .72, .15], .009);
    put(red, new THREE.CylinderGeometry(.02, .02, .5, 14).rotateX(PI / 2).translate(-.39, 1.0, 0)); basket(K, red, cm.clone().multiply(mat4(0, .495, 0, 0)), 'down');
    put(vcP, vcol(G.rbox(.36, .11, .24, .04, 2).translate(0, .265, 0), '#ece7da')); put(vcP, vcol(G.rbox(.361, .05, .241, .02, 2).translate(0, .265, 0), '#c8473c')); }
  // yellow wet-floor cone (no text: two white bands)
  { const cm = mat4(7.3, 0, -.95, .3), put = (mm, ge) => K.add(mm, ge.applyMatrix4(cm)); put(rubber, G.rbox(.34, .03, .34, .01, 1).translate(0, .015, 0)); put(yellow, lathe([[0, .03], [.15, .03], [.136, .06], [.034, .6], [.02, .622], [0, .626]], 28));
    put(white, lathe([[.112, .2], [.1012, .26]], 28)); put(white, lathe([[.0817, .36], [.0705, .42]], 28)); }
  // stack of blue delivery crates with egg trays against the egg wall (x = -4.2): soft foreground when the camera pulls back
  { const cm = mat4(-4.2, 0, .8, .04), put = (mm, ge) => K.add(mm, ge.applyMatrix4(cm)); put(darkM, G.rbox(.62, .035, .44, .01, 1).translate(0, .07, 0)); for (const [x, z] of [[.26, .17], [.26, -.17], [-.26, .17], [-.26, -.17]]) put(rubber, new THREE.CylinderGeometry(.03, .03, .024, 14).rotateX(PI / 2).translate(x, .032, z));
    for (let i = 0; i < 3; i++) crate(K, blue, cm.clone().multiply(mat4(0, .088 + i * .252, 0, (i - 1) * .025)));
    for (let i = 0; i < 3; i++) pulpTray(K, pulp, eggM, cm.clone().multiply(mat4(-.12, .858 + i * .042, 0, i * .08)), i === 2);
    pulpTray(K, pulp, eggM, cm.clone().multiply(mat4(.14, .858, .02, -.06)), false); pulpTray(K, pulp, eggM, cm.clone().multiply(mat4(.14, .9, .02, .03)), true); }
  // restock dolly with egg boxes (one open, packs inside): low foreground at the bottom right of the aisle view
  { const cm = mat4(-1.35, 0, .72, 0), put = (mm, ge) => K.add(mm, ge.applyMatrix4(cm)); put(blue, G.rbox(.72, .04, .5, .012, 1).translate(0, .085, 0)); for (const [x, z] of [[.3, .2], [.3, -.2], [-.3, .2], [-.3, -.2]]) { put(rubber, new THREE.CylinderGeometry(.03, .03, .024, 14).rotateX(PI / 2).translate(x, .033, z)); put(chrome, G.rbox(.04, .04, .03, .006, 1).translate(x, .06, z)); }
    cardBox(K, card, tape, cm.clone().multiply(mat4(.02, .105, 0, .03)), .64, .32, .46); cardBox(K, card, tape, cm.clone().multiply(mat4(0, .425, 0, -.02)), .5, .26, .4, true);
    K.add(vcP, vcol(bx(-1.5, -1.2, .2, .32, .486, .489, .002), '#c8493c')); }

  // ── FAR END: cross aisle, produce stand under a striped awning, a tower of baskets, a pillar with a blank poster and an extinguisher ──
  { const z0 = -1.5, z1 = 1.1, T = [[10.0, 10.45, .7], [10.45, 10.9, .92], [10.9, 11.35, 1.14]];
    for (const [xa, xb, y] of T) K.b(wood, xa, xb, 0, y, z0, z1, .012); K.add(vcP, vcol(bx(9.985, 10.0, .08, .62, z0 + .03, z1 - .03, .004), '#5e8f4e'));
    const PR = { orange: [], apple: [], lemon: [], green: [], tomato: [] }, KINDS = [['orange', 'apple', 'green', 'lemon', 'orange'], ['green', 'tomato', 'orange', 'apple', 'green'], ['apple', 'orange', 'lemon', 'green', 'tomato']];
    T.forEach(([xa, xb, y], ti) => { for (let c = 0; c < 5; c++) { const za = z0 + .03 + c * .508, zb = za + .48, xm = (xa + xb) / 2, w = xb - xa - .04;
      for (const s of [-1, 1]) { K.b(wood, xm - w / 2, xm + w / 2, y, y + .11, s > 0 ? zb - .015 : za, s > 0 ? zb : za + .015, .004); K.b(wood, s > 0 ? xm + w / 2 - .015 : xm - w / 2, s > 0 ? xm + w / 2 : xm - w / 2 + .015, y, y + .11, za, zb, .004); }
      const kind = KINDS[ti][c], rr = { orange: .042, apple: .045, lemon: .037, green: .066, tomato: .036 }[kind], P = PR[kind];
      for (let layer = 0; layer < 2; layer++) for (let ix = 0; ix * rr * 2 < w - rr; ix++) for (let iz = 0; iz * rr * 1.75 < zb - za - .03 - rr; iz++) { const px = xm - w / 2 + .012 + rr + ix * rr * 2 + (iz % 2) * rr * (layer ? -.0 : .5) + layer * rr, pz = za + .015 + rr + iz * rr * 1.75 + layer * rr * .8;
        if (px > xm + w / 2 - rr || pz > zb - .015 - rr) continue; const cx = (px - xm) / (w / 2), cz = (pz - (za + zb) / 2) / .24; if (layer && cx * cx + cz * cz > .55) continue;
        P.push([px + (R() - .5) * .008, y + .012 + rr * .9 + layer * rr * 1.45, pz + (R() - .5) * .008, R() * 6.28]); }
      if ((c + ti) % 2 === 0) { const sx = xb - .06, sz = za + .1 + R() * .28; K.add(rodM, rod([sx, y + .05, sz], [sx, y + .3, sz], .003, 5)); K.add(vcP, vcol(bx(sx - .004, sx + .004, y + .27, y + .33, sz - .045, sz + .045, .004), ['#e6c34a', '#ef8c3a', '#efeee6'][(c + ti) % 3])); } } });
    const PM = { orange: [lac('orange', '#d77821', { roughness: .55, clearcoat: .3 }), '#d77821'], apple: [lac('apple', '#ad2a2b', { roughness: .3, clearcoat: .9 }), '#ad2a2b'], lemon: [lac('lemon', '#d7c33c', { roughness: .45, clearcoat: .4 }), '#d7c33c'],
      green: [std('greens', '#86a95a', .7), '#86a95a'], tomato: [lac('tomato', '#c23b2a', { roughness: .25, clearcoat: 1 }), '#c23b2a'] };
    for (const kind in PR) { const rr = { orange: .042, apple: .045, lemon: .037, green: .066, tomato: .036 }[kind], P = PR[kind]; if (!P.length) continue;
      let geo = new THREE.SphereGeometry(rr, kind === 'green' ? 20 : 16, kind === 'green' ? 14 : 12); if (kind === 'lemon') geo.scale(1.25, .85, .85); if (kind === 'apple') geo.scale(1, .9, 1);
      if (kind === 'green') { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const v = V3(p.getX(i), p.getY(i), p.getZ(i)), k = 1 + .12 * Math.sin(v.x * 140) * Math.sin(v.y * 120 + 1) * Math.sin(v.z * 130 + 2); p.setXYZ(i, v.x * k, v.y * k * .85, v.z * k); } geo.computeVertexNormals(); }
      const mm = PM[kind][0].clone(); mm.color.set('#ffffff'); const im = new THREE.InstancedMesh(geo, mm, P.length); im.castShadow = im.receiveShadow = true; im.frustumCulled = false;
      P.forEach(([x, y, z, a], i) => { im.setMatrixAt(i, mat4(x, y, z, a, (R() - .5) * .5, (R() - .5) * .5)); im.setColorAt(i, C(PM[kind][1]).multiplyScalar(.88 + R() * .2)); }); g.add(im); }
    // awning: striped canvas slab on two posts, scalloped valance
    const xa = 9.85, xb = 11.45, ya = 1.86, yb = 2.18, len = Math.hypot(xb - xa, yb - ya), ang = Math.atan2(yb - ya, xb - xa), st = stripeCanvas(); st.wrapS = st.wrapT = THREE.RepeatWrapping; st.repeat.set(1, 2.2);
    const aw = new THREE.Mesh(new THREE.BoxGeometry(len, .018, z1 - z0 + .3), new THREE.MeshStandardMaterial({ map: st, roughness: .8 })); aw.rotation.z = ang; aw.position.set((xa + xb) / 2, (ya + yb) / 2, (z0 + z1) / 2); aw.castShadow = aw.receiveShadow = true; g.add(aw);
    for (const z of [z0 - .1, z1 + .1]) { K.b(wood, 11.36, 11.42, 1.14, 2.2, z - .03, z + .03, .008); K.b(wood, 9.9, 9.96, .7, 1.88, z - .03, z + .03, .008); }
    for (let i = 0; i < 13; i++) { const z = z0 - .13 + (i + .5) * (z1 - z0 + .26) / 13; K.add(vcP, vcol(new THREE.CylinderGeometry(.1, .1, .012, 20, 1, false, 0, PI).rotateZ(-PI / 2).translate(xa - .004, ya - .004, z), i % 2 ? '#efeadc' : '#4f8a56')); }
    // tower of red baskets by the fridge end
    K.b(darkM, 9.45, 9.95, 0, .05, -2.15, -1.75, .01); for (let i = 0; i < 7; i++) basket(K, red, mat4(9.7, .05 + i * .045, -1.95, PI / 2 + (i % 2) * .03), 'down');
    // pillar with corner guards, a blank poster and a red extinguisher
    const px = 11.95, pz = 1.75; K.b(enamel, px - .25, px + .25, 0, DIM.h, pz - .25, pz + .25, .02);
    for (const [sx, sz] of [[-1, -1], [-1, 1]]) K.b(alu, px + sx * .25 - .012, px + sx * .25 + .012, .05, 1.3, pz + sz * .25 - .012, pz + sz * .25 + .012, .004);
    K.add(vcP, vcol(bx(px - .262, px - .25, 1.1, 1.75, pz - .2, pz + .2, .006), '#d77f97')); K.add(vcP, vcol(bx(px - .266, px - .26, 1.2, 1.5, pz - .14, pz + .14, .004), '#f1ece0')); K.add(vcP, vcol(bx(px - .266, px - .26, 1.56, 1.66, pz - .14, pz + .14, .004), '#e6c34a'));
    K.add(red, lathe([[0, 0], [.07, 0], [.075, .02], [.075, .42], [.06, .47], [.025, .5], [0, .5]], 20).translate(px - .38, 0, pz - .12)); K.add(darkM, G.tube([[px - .36, .5, pz - .12], [px - .3, .52, pz - .14], [px - .32, .3, pz - .2]], .012, 8)); K.cyl(darkM, .03, .03, .05, px - .38, .52, pz - .12); }

  // floor sticker (an egg picture on a yellow disc, no text) and a dropped receipt in the aisle
  { const cv = LT.canvas(512, 512), q = cv.getContext('2d'); q.fillStyle = '#d9b445'; q.beginPath(); q.arc(256, 256, 250, 0, 7); q.fill(); q.fillStyle = '#f2ead6'; q.beginPath(); q.arc(256, 256, 196, 0, 7); q.fill();
    eggPic(q, 220, 262, 110, false); eggPic(q, 318, 280, 92, true); LT.grime(q, 0, 0, 512, 512, { a: .25, seed: 4, streaks: 0, stains: 5 });
    const dm = new THREE.MeshStandardMaterial({ map: LT.tex(cv), roughness: .35, transparent: false, alphaTest: 0 }), d = new THREE.Mesh(new THREE.CylinderGeometry(.27, .27, .002, 48), [std('decalEdge', '#d9b445', .4), dm, dm]);
    d.position.set(-.55, .001, .3); d.rotation.y = .4; d.receiveShadow = true; g.add(d);
    K.add(white, G.rbox(.075, .002, .16, .0008, 1).rotateY(.7).rotateX(.03).translate(1.6, .0012, -.55)); }
  K.into(g, true); KN.into(g, false);
  // floor: pale vinyl tiles with planar reflection (glossy, smeared), scuffs
  const ft = floorTex(), floorM = new THREE.MeshStandardMaterial({ map: ft.map, normalMap: ft.normalMap, roughnessMap: ft.roughnessMap, roughness: 1, metalness: 0 });
  const fg = new THREE.PlaneGeometry(DIM.x1 - DIM.x0 + .2, 12.2).rotateX(-PI / 2).translate((DIM.x0 + DIM.x1) / 2, 0, 0);
  { const p = fg.attributes.position, uv = fg.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 1.8, p.getZ(i) / 1.8); }
  const FU = { tRefl: { value: ctx.reflector.texture }, uReflM: { value: new THREE.Matrix4() }, uReflOn: { value: 0 } };
  floorM.onBeforeCompile = sh => { Object.assign(sh.uniforms, FU);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vKL; varying vec4 vKR; uniform mat4 uReflM;').replace('#include <project_vertex>', '#include <project_vertex>\nvKL = transformed; vKR = uReflM * vec4(transformed, 1.);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vKL; varying vec4 vKR; uniform sampler2D tRefl; uniform float uReflOn;\nfloat kh(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }')
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nreflectedLight.indirectSpecular *= 1. - uReflOn * .8;')
      .replace('#include <opaque_fragment>', `{ float kNV = clamp(dot(normal, normalize(vViewPosition)), 0., 1.); vec2 kId = floor(vKL.xz / .45);
        vec2 kuv = vKR.xy / vKR.w + (vec2(kh(kId), kh(kId + 31.7)) - .5) * .005 + (normal.xy - normalize(vNormal).xy) * .2;
        vec3 kr = vec3(0.); float kw = 0.; float kj = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) - .5;
        for (int i = -6; i <= 6; i++) { float fi = (float(i) + kj) / 6., w = exp(-fi * fi * 2.2); kr += min(texture2D(tRefl, kuv + vec2(0., fi * .028)).rgb, vec3(10.)) * w; kw += w; }
        float kF = (.05 + .62 * pow(1. - kNV, 4.)) * (1. - smoothstep(.24, .6, roughnessFactor)) * uReflOn * .75;
        outgoingLight = outgoingLight * (1. - .55 * kF) + kr / kw * kF; }
      #include <opaque_fragment>`); };
  floorM.customProgramCacheKey = () => 'marketFloor';
  const floor = new THREE.Mesh(fg, floorM); floor.receiveShadow = true; floor.name = 'floor'; g.add(floor);
  floor.onBeforeRender = () => { FU.uReflM.value.multiplyMatrices(ctx.reflector.textureMatrix, floor.matrixWorld); };
  const plane = { y: () => ORIGIN.y, hide: [floor] };
  const refl = on => { const P = ctx.reflector.planes, i = P.indexOf(plane); if (on && i < 0) P.unshift(plane); if (!on && i >= 0) P.splice(i, 1); FU.uReflOn.value = on ? 1 : 0; };

  // ── the set's own lights (visible only in a market state): shelf LED strips and the fridge light (area lights), warm daylight rim from the far end ──
  RectAreaLightUniformsLib.init();
  const rects = [0, 1, 2, 3, 4].map(s => { const ys = (s < 4 ? SHELF_Y[s + 1] : 2.22) - .055, z = s < 4 ? 1.12 : 1.015, l = new THREE.RectAreaLight(0xeaf3ff, 0, XB[7] - XB[0], .03);
    l.position.set((XB[0] + XB[7]) / 2, ys, z); g.add(l); l.updateMatrixWorld(); l.lookAt(at((XB[0] + XB[7]) / 2, ys - 1, z + .62)); return l; });
  const fl = new THREE.RectAreaLight(0xf2f7ff, 9, XB[7] - XB[0], .05); fl.position.set((XB[0] + XB[7]) / 2, 2.05, -1.545); g.add(fl); fl.updateMatrixWorld(); fl.lookAt(at((XB[0] + XB[7]) / 2, .9, -2.1));
  // bounce from the lit egg wall onto the fridge fronts (faces -Z, lights only what lies beyond z = -1.25, the fridge fronts)
  const bnc = new THREE.RectAreaLight(0xeef4ff, 2, XB[7] - XB[0], 1.4); bnc.position.set((XB[0] + XB[7]) / 2, 1.2, -1.25); g.add(bnc); bnc.updateMatrixWorld(); bnc.lookAt(at((XB[0] + XB[7]) / 2, 1.1, -2.0));
  const rim = new THREE.DirectionalLight(new THREE.Color(1.0, .8, .58), 1.4); rim.position.set(14, 11, -1.0); rim.target.position.set(1, .8, .4); g.add(rim, rim.target);
  const lights = [...rects, fl, bnc, rim]; lights.forEach(l => { l.visible = false; });
  ctx.onState.push(n => { const on = String(n).startsWith('market'); lights.forEach(l => { l.visible = on; }); refl(on); });

  const env = roomEnv(ctx); ctx.envs.market = env;
  const LED_OFF = new THREE.Color(.28, .29, .31), LED_ON = new THREE.Color(3.4, 3.6, 3.85), TUBE_OFF = new THREE.Color(.42, .43, .45), TUBE_ON = new THREE.Color(5.2, 5.5, 5.9);
  let LIT = o.lit ?? 5, TT = 0;
  const apply = () => { let sum = 0;
    for (let i = 0; i < 5; i++) { const k = rowOn(LIT, i); sum += k; ledM[i].color.copy(LED_OFF).lerp(LED_ON, k); tubeM[i].color.copy(TUBE_OFF).lerp(TUBE_ON, k); rects[i].intensity = 24 * k; }
    const hum = 1 - .35 * (M.hash2(Math.floor(TT * 24), 3.7) > .93 ? 1 : 0) - .06 * Math.sin(TT * 31); tubeHum.color.copy(TUBE_OFF).lerp(TUBE_ON, rowOn(LIT, 4) * hum);
    const st = ctx.state(), S = L.STATES[st.replace(/_in$/, '')]; const avg = sum / 5; fl.intensity = 9 * (.2 + .8 * avg); bnc.intensity = 2 * avg; if (st.startsWith('market') && S) { ctx.sun.intensity = S.I * avg; ctx.scene.environmentIntensity = S.env * (.38 + .62 * avg); } };
  const api = { group: g, floor, floorY: ORIGIN.y, at, cam: W3(CAM), camUp: W3(CAM_UP), camShelf: W3(CAM_SHELF),
    anchors: { hero: HERO.slice(), shelfFront: SF, shelfY: SHELF_Y.slice(), pick: pickL.pos.toArray(), pickBase: pickL.base.toArray(), pickTilt: -TILT, pickYaw: PI, pickRot: [-TILT, PI, 0], shoppers: [[3.2, 0, -.2], [5.0, 0, .3]], basket: BASKET.slice(), end: [9, 0, -.2] },
    set(p = {}) { if (p.lit !== undefined) LIT = p.lit; if (p.t !== undefined) TT = p.t; apply(); },
    hide(on = true) { hide(!!on); },
    state(name = 'market') { ctx.envs.market = env; ctx.setState(name, false, true); if (name.startsWith('market')) api.shadowAt(); apply(); },
    // shadow map over the aisle and the produce stand (2.7 mm per texel at 8192): call AFTER ctx.setState if a film calls it itself
    shadowAt() { const s = ctx.sun, c = s.shadow.camera, h = 11; ctx.setShadowCenter(ORIGIN.x + SHC[0], ORIGIN.z + SHC[2]); s.target.position.copy(at(...SHC)); s.position.copy(ctx.sunDir).multiplyScalar(110).add(s.target.position);
      s.target.updateMatrixWorld(); s.updateMatrixWorld(); Object.assign(c, { left: -h, right: h, top: h, bottom: -h, near: 101, far: 118 }); c.updateProjectionMatrix(); s.shadow.bias = -.0004; s.shadow.normalBias = .01; } };
  api.buildMs = Math.round(performance.now() - T0); return api;
}

// demo: ?m=sets/market&v=0 aisle · v=1 up the wall · v=2 one shelf · v=3 fridge wall (QC) (t >= 1 steps to the next view) · &lit=0..5 · &fig=0 without the scale figure
export async function demo(ctx) {
  const k = await build(ctx), Q = ctx.Q, v = Math.max(0, Math.min(3, Math.floor(+(Q.get('v') || 0)))), V = [k.cam, k.camUp, k.camShelf, { pos: k.at(...CAM_FRIDGE.pos).toArray(), look: k.at(...CAM_FRIDGE.look).toArray(), fov: CAM_FRIDGE.fov }], lit = Q.has('lit') ? +Q.get('lit') : 5; k.state();
  let F = null; if (Q.get('fig') !== '0') { const R6 = await import('../cast/figure.js'), { CAST } = await import('../cast/costumes.js'); F = { R6, p: R6.make(ctx, CAST.engineer) }; }
  window.MARKET_INFO = { buildMs: k.buildMs, anchors: k.anchors };
  return { dur: 4 - v, update(t) { const w = V[Math.min(3, v + Math.floor(t + 1e-6))]; ctx.setCam(w.pos, w.look, w.fov); ctx.setFocus(4, { max: 0 }); k.set({ t, lit });
    if (F) F.p.draw({ ...F.R6.stand(F.p.G, k.at(...k.anchors.hero).toArray(), PI / 2, t), E: F.R6.expr('calm') }, { t }); } };
}
