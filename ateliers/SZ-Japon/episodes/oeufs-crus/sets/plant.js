// sets/plant.js: a clean Japanese egg grading and packing plant ("GP centre"): a stainless roller line with washing, drying, UV, candling, crack detection, packing, date printing and an end table.
// Everything lives in one group at ORIGIN (0, 0, -12000), far from the other sets. Local units are metres, Y up, floor y = 0. Room x -11..12, z -3.2..6, ceiling 4.4. The film camera stands on the +Z side
// (open, the floor continues to z = 6) and looks toward -Z and +X. The line runs along X (eggs travel toward +X), belt top y = .95, z -.45..+.45. Back wall z = -3.2 (white tiles, pale-blue dado).
// Exports: ORIGIN, DIM, BELT_Y, EGG_* constants, VIEWS (local demo cameras), POST_PLANT, SH_PLANT, build(ctx, o), demo(ctx). Importing it registers the light state 'plant' in L.STATES.
// build(ctx, { hit, stamp }) -> { group, at(x, y, z) (local -> WORLD Vector3), state(name = 'plant'), shadowAt(cx, half), anchors (LOCAL [x, y, z]), set({ t, hit, stamp }), eggPos(row, k, t) (LOCAL Vector3),
//   heroSlot(t) (LOCAL Vector3: where the film's hero carton sits on the pack belt; empty belt there), heroEgg(t) (LOCAL Vector3 of the cracked egg), views, buildMs }.
// set({ t, hit, stamp }): t = film time (s), everything is a pure function of it. hit = time the cracked hero egg (row 5, nearest the camera) is at the crack detector centre x = 3.3 (null = no hero egg);
//   its crack glows red from hit - .15 until it lands in the bin; the signal lamp turns red at hit; at hit + .65 the red reject flap opens and the egg slides down the chute into the bin (.5 s + a small bounce).
//   stamp = time the date printer head touches a pack lid (anchors.printer); the pack belt is indexed (2 s cycle: .8 s move, 1.2 s dwell) and has NO pack under the printer from stamp - .9 to stamp + 4
//   (a gap of 4 packs around the hero slot; heroSlot(t) follows the belt). The printer stamps every pack that passes, plus the film's carton at `stamp`.
// demo: ?m=sets/plant_demo&v=0..4 (views: 0 three-quarter, 1 washing, 2 candling, 3 crack detector, 4 end table), &hit= &stamp= (defaults 1.8 / 2.5), &p=0 hides the scale figure.
import * as THREE from 'three';
import * as M from '../kit/mat.js';
import * as L from '../core/layout.js';
import { plume } from '../kit/steam.js';
import { additive } from '../kit/light.js';
const { G, sst, rgb, mixc, mul, pn, memo } = M;
const PI = Math.PI, C = h => new THREE.Color(h), V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), fr = x => x - Math.floor(x), mod = (a, n) => ((a % n) + n) % n, ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const hh = (a, b = 0) => fr(Math.sin(a * 127.1 + b * 311.7) * 43758.5453);

export const ORIGIN = new THREE.Vector3(0, 0, -12000);
export const DIM = { x0: -11, x1: 12, z0: -3.2, z1: 6, h: 4.4 };
export const BELT_Y = .95, EGG_L = .085, EGG_R = .0305, EGG_Y = BELT_Y + EGG_R, EGG_SP = .16, EGG_V = .45;
const XS = -8.8, NE = 88, LEN = NE * EGG_SP, ROWZ = r => -.375 + r * .15, CRACK_X = 3.3, T_EJ = .65, D_EJ = .5;
const PER = 2, SPP = .42, X_PR = 6.9, XP0 = X_PR - 3 * SPP, X_FILL = XP0 + SPP, LID_Y = 1.05, NEST_Z = -.33, HAM_F = 7;
const PACK_EGG = []; for (let i = 0; i < 5; i++) for (const s of [-1, 1]) PACK_EGG.push([-.14 + i * .07, s * .036]);
export const VIEWS = [{ pos: [-1.5, 2.0, 3.2], look: [2.5, .95, -.3], fov: 55 }, { pos: [-6.8, 1.25, 1.3], look: [-5.2, 1.0, 0], fov: 55 }, { pos: [.2, 1.3, 1.2], look: [.9, .98, 0], fov: 55 },
  { pos: [3.0, 1.25, 1.1], look: [3.3, 1.02, .1], fov: 55 }, { pos: [7.4, 1.5, 1.9], look: [8.2, 1.0, -.2], fov: 55 }];

// ── light state 'plant': cool neon key from above-front-left (from -X and from the camera side), low interior ambient, violet tunnel + orange candling as the colour areas ──
export const POST_PLANT = { ...L.POST_KITCHEN, aoRad: .7, aoStr: .95, bloom: .5, sat: 1.48, contrast: .72, expo: .96, vig: .2, shTint: [.84, .94, 1.2], hiTint: [1.03, 1.0, .95] };
export const SH_PLANT = { half: 12.5, cx: ORIGIN.x + .5, cz: ORIGIN.z + 1, near: 95, far: 125, bias: -.0004, normalBias: .012 };
Object.assign(L.STATES, { plant: { ...L.STATES.kitchen, sun: new THREE.Vector3(-.42, .84, .34).normalize(), col: [.86, .94, 1.0], I: 6.4, env: .5, fog: ['#e2eaee', 0.0], sky: ['#dfe7ec', '#eef2f4', '#a9bcc6'],
  post: POST_PLANT, shadow: SH_PLANT, puppet: { key: [.96, .98, 1.0], amb: [.78, .84, .94] }, label: 'egg plant interior: cool neon key from above-front-left, low ambient, violet UV tunnel and orange candling glow' } });

// ── textures and materials ──────────────────────────────────────────────────────────────────────────────────
const texRep = (t, r, ox = 0) => { const y = t.clone(); y.needsUpdate = true; y.repeat.set(r, r); y.offset.set(ox, 0); return y; };
const brushTex = () => memo('plant_brush', () => M.bake(256, (u, v) => { const s = hh(Math.floor(v * 256), 3) * .7 + hh(Math.floor(v * 64), 9) * .3, b = pn(u, v, 3, 7), c = .84 + s * .1 + b * .07;
  return [c, c, c * 1.01, s * .6, .18 + s * .12 + b * .08]; }, { strength: .5, rough: true }));
const steelMat = (k, col, o = {}) => memo('plant_' + k, () => { const t = brushTex(); return new THREE.MeshStandardMaterial({ color: C(col), map: texRep(t.map, 2), normalMap: texRep(t.normalMap, 2), roughnessMap: texRep(t.roughnessMap, 2),
  roughness: 1, metalness: .85, envMapIntensity: 1, normalScale: new THREE.Vector2(.35, .35), ...o }); });
const tileTex = (k, base, grout, n = 4) => memo('plant_tile_' + k, () => { const b = rgb(base), gr = rgb(grout);
  return M.bake(512, (u, v) => { const tu = u * n, tv = v * n, iu = Math.floor(tu), iv = Math.floor(tv), fx = tu - iu, fy = tv - iv, e = Math.min(fx, 1 - fx, fy, 1 - fy), k2 = sst(.012, .035, e), h = hh(iu + 1, iv + 1), sm = pn(u, v, 4, 3);
    const c = mixc(gr, mul(b, .94 + h * .07 + sm * .03), k2); return [c[0], c[1], c[2], sst(0, .06, e) * .8 + h * .05, .75 - .58 * k2]; }, { strength: 1.4, rough: true }); });
const tileMat = (k, base, grout) => memo('plant_tileM_' + k, () => { const t = tileTex(k, base, grout), r = 1 / .6;
  return new THREE.MeshStandardMaterial({ map: texRep(t.map, r), normalMap: texRep(t.normalMap, r), roughnessMap: texRep(t.roughnessMap, r), roughness: 1, metalness: 0, envMapIntensity: .8 }); });
const floorMat = () => memo('plant_floor', () => { const b = rgb('#7598ad'), t = M.bake(512, (u, v) => { const a = pn(u, v, 4, 2), s = pn(u, v, 23, 5), w = sst(.6, .72, pn(u, v, 2, 9)), j = sst(.0035, .0015, Math.min(u, 1 - u, v, 1 - v)), sc = sst(.75, .9, pn(u * 3 % 1, v, 9, 4)) * .05;
  const c = mul(b, (.9 + a * .1 + s * .05 - w * .1 - sc) * (1 - j * .45)); return [c[0], c[1], c[2], s * .4 - j * .5, .5 - w * .38 - a * .05 + j * .3]; }, { strength: .6, rough: true }), r = 1 / 3.2;
  return new THREE.MeshStandardMaterial({ map: texRep(t.map, r), normalMap: texRep(t.normalMap, r), roughnessMap: texRep(t.roughnessMap, r), roughness: 1, metalness: 0, envMapIntensity: 1 }); });

function mats(ctx) {
  const std = (k, hex, rough = .8, o = {}) => memo('plant_' + k, () => new THREE.MeshStandardMaterial({ color: C(hex), roughness: rough, metalness: 0, ...o }));
  const lac = (k, hex, o = {}) => memo('plant_' + k, () => new THREE.MeshPhysicalMaterial({ color: C(hex), roughness: .4, metalness: 0, clearcoat: .6, clearcoatRoughness: .2, ...o }));
  const bas = (k, r, g, b) => memo('plant_' + k, () => new THREE.MeshBasicMaterial({ color: new THREE.Color(r, g, b) }));
  return { st: steelMat('st', '#bcc5cf'), stD: steelMat('stD', '#8f969f', { roughness: 1.2 }), chrome: memo('plant_chrome', () => new THREE.MeshStandardMaterial({ color: C('#d4d8de'), metalness: 1, roughness: .2 })),
    plas: std('plas', '#dde1e2', .45), roll: std('roll', '#7f9ab2', .4), black: lac('black', '#1d1f23', { roughness: .45 }), rubber: std('rubber', '#26282c', .85), crate: std('crate', '#3d68a8', .5), crateD: std('crateD', '#25406a', .7),
    red: lac('red', '#b3262b'), yellow: lac('yellow', '#d6b03e'), hose: std('hose', '#4f8a50', .5), orange: lac('orange', '#c8642e'), pipeB: lac('pipeB', '#6d8ca4'), pipeG: lac('pipeG', '#6e9a74'),
    cab: lac('cab', '#cfd6db'), cabB: lac('cabB', '#5f7f9c'), ceil: std('ceil', '#d9dee1', .92), beam: std('beam', '#8e979f', .6, { metalness: .3 }), white: lac('white', '#eef0ee'),
    glow: bas('glow', 4.4, 4.7, 5.2), uvGlow: bas('uvGlow', 1.7, .6, 3.4), candle: bas('candle', 3.4, 2.1, .95), lampG: bas('lampG', .4, 3.0, .6), lampY: bas('lampY', 3.0, 1.9, .3), lampRd: bas('lampRd', .45, .06, .05), lampB: bas('lampB', .4, 1.2, 3.2),
    screen: lac('screen', '#14202a', { roughness: .15, emissive: C('#0a1824'), emissiveIntensity: 1 }), mirror: lac('mirror', '#46525c', { roughness: .05, metalness: .6 }), pulp: std('pulp', '#b9ab92', .95), card: std('card', '#a8835a', .9),
    palW: memo('plant_pal', () => M.wood({ col: '#a98a63', boards: 4, tile: .8, worn: .4, seed: 7, n: 256 }).clone()), dado: tileMat('dado', '#7fa3c0', '#5e7b90'), tile: tileMat('wall', '#e3e9eb', '#a7b4ba'), floor: floorMat(),
    eggS: std('eggS', '#f1ebe1', .5, { vertexColors: true }), paint: std('paintW', '#c9cfd2', .85), brushV: std('brushM', '#ffffff', .9, { vertexColors: true }),
    curtain: memo('plant_curtain', () => ctx.keepAlpha(new THREE.MeshStandardMaterial({ color: C('#cfe3ea'), roughness: .2, transparent: true, opacity: .32, depthWrite: false }))),
    pack: memo('plant_pack', () => ctx.keepAlpha(new THREE.MeshPhysicalMaterial({ color: C('#c6dbe8'), roughness: .12, metalness: 0, clearcoat: 1, clearcoatRoughness: .05, transparent: true, opacity: .34, depthWrite: false }))),
    drop: memo('plant_drop', () => new THREE.MeshStandardMaterial({ color: C('#dceefa'), roughness: .05, metalness: 0, emissive: C('#5d7d96'), emissiveIntensity: .6 })) };
}

// ── geometry collector: parts are merged into one mesh per material; at() opens a transformed sub-collector ───────────
function kit(parent = null, m4 = null) {
  const by = new Map();
  const K = {
    add(mat, geo) { if (m4) geo.applyMatrix4(m4); if (parent) return parent.add(mat, geo); if (!by.has(mat)) by.set(mat, []); by.get(mat).push(geo); return geo; },
    b(mat, x0, x1, y0, y1, z0, z1, r = .008) { if (x0 > x1) [x0, x1] = [x1, x0]; if (y0 > y1) [y0, y1] = [y1, y0]; if (z0 > z1) [z0, z1] = [z1, z0]; return K.add(mat, G.boxUV(G.rbox(x1 - x0, y1 - y0, z1 - z0, Math.max(r, .0008), 1).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2))); },
    cyl(mat, r0, r1, h, x, y, z, ax = 'y', seg = 16) { const g = new THREE.CylinderGeometry(r0, r1, h, seg); if (ax === 'x') g.rotateZ(PI / 2); else if (ax === 'z') g.rotateX(PI / 2); return K.add(mat, g.translate(x, y, z)); },
    lathe(mat, prof, x, y, z, seg = 24) { return K.add(mat, G.lathe(prof, seg).translate(x, y, z)); },
    sph(mat, r, x, y, z, sx = 1, sy = 1, sz = 1, seg = 12) { return K.add(mat, new THREE.SphereGeometry(r, seg, Math.max(6, Math.round(seg * .66))).scale(sx, sy, sz).translate(x, y, z)); },
    tor(mat, R, r, x, y, z, ax = 'z', seg = 24) { const g = new THREE.TorusGeometry(R, r, 8, seg); if (ax === 'x') g.rotateY(PI / 2); else if (ax === 'y') g.rotateX(PI / 2); return K.add(mat, g.translate(x, y, z)); },
    pipe(mat, pts, r, seg = 12) { for (let i = 0; i < pts.length - 1; i++) { const a = V3(...pts[i]), b = V3(...pts[i + 1]), d = b.clone().sub(a), l = d.length(), g = new THREE.CylinderGeometry(r, r, l, seg);
        g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), d.normalize()))); K.add(mat, g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2)); }
      for (let i = 1; i < pts.length - 1; i++) K.sph(mat, r, ...pts[i], 1, 1, 1, seg); },
    at(x, y, z, ry = 0, s = 1, rx = 0, rz = 0) { return kit(K, new THREE.Matrix4().compose(V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V3(s, s, s))); },
    into(group, cast = true) { for (const [mat, list] of by) { const m = new THREE.Mesh(G.merge(list), mat); m.castShadow = cast; m.receiveShadow = true; group.add(m); } by.clear(); return group; } };
  return K;
}
const mesh = (geo, mat, cast = true) => { const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = true; return m; };
const mergeK = (fn) => { const by = new Map(), K = kit(); K.add = (mat, geo) => { if (!by.has(mat)) by.set(mat, []); by.get(mat).push(geo); return geo; }; fn(K); const grp = new THREE.Group();
  for (const [mat, list] of by) grp.add(mesh(G.merge(list), mat)); return grp; };   // small animated part: its own group of merged meshes

// ── shapes ──────────────────────────────────────────────────────────────────────────────────────────────────
const eggR = y => { const yc = -.008, a = EGG_L / 2 + yc, b = EGG_L / 2 - yc, q = (y - yc) / (y < yc ? a : b); return EGG_R * Math.sqrt(Math.max(0, 1 - q * q)) * (y > yc ? 1 - .06 * q : 1); };
// egg: long axis Z (lying, blunt end toward -Z) or Y (upright, blunt end up); vertex colours carry faint speckles so the roll reads
function eggGeo(seg = 18, up = false) { const P = [], n = 16; for (let i = 0; i <= n; i++) { const y = -EGG_L / 2 + EGG_L * (1 - Math.cos(PI * i / n)) / 2; P.push([i === 0 || i === n ? 0 : eggR(y), y]); }
  const g = G.lathe(P, seg); if (up) g.rotateX(PI); else g.rotateX(PI / 2);
  const p = g.attributes.position, col = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { const x = Math.round(p.getX(i) * 400), y = Math.round(p.getY(i) * 400), z = Math.round(p.getZ(i) * 400), s = hh(x * 1.3 + y * .7, z), k = .95 + .05 * hh(x + 3, y + z) - (s > .9 ? .07 : 0); col.set([k, k * .985, k * .965], i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); return g; }
// roller: a spool along Z with a pocket under each of the six egg rows
function rollerGeo() { const P = [[0, -.45]]; for (let i = 0; i <= 60; i++) { const y = -.45 + .9 * i / 60; let d = 1; for (let r = 0; r < 6; r++) d = Math.min(d, Math.abs(y - ROWZ(r)) / .055); P.push([.024 - .008 * Math.max(0, 1 - d * d), y]); }
  P.push([0, .45]); return G.lathe(P, 12).rotateX(PI / 2); }
// clear 10-egg pack (1.4x cartoon scale): tray .36 x .155, lid domes up to local y .10 (lid top = LID_Y on the belt)
function packGeo() { const Lg = [], rb = (w, h, d, x, y, z, r) => Lg.push(G.boxUV(G.rbox(w, h, d, r, 1).translate(x, y, z)));
  rb(.36, .05, .155, 0, .025, 0, .012); rb(.366, .008, .161, 0, .052, 0, .003); rb(.35, .02, .148, 0, .064, 0, .008);
  for (const [x, z] of PACK_EGG) Lg.push(new THREE.SphereGeometry(.033, 14, 9).scale(1, .9, 1).translate(x, .07, z)); return G.merge(Lg); }
function crate(K, m, x, y, z, ry = 0, eggs = false, egg = null) { const S = K.at(x, y, z, ry), W = .6, D = .4, H = .28, t = .014;
  S.b(m.crate, -W / 2, W / 2, 0, .02, -D / 2, D / 2, .006); S.b(m.crate, -W / 2, W / 2, 0, H, -D / 2, -D / 2 + t, .005); S.b(m.crate, -W / 2, W / 2, 0, H, D / 2 - t, D / 2, .005);
  S.b(m.crate, -W / 2, -W / 2 + t, 0, H, -D / 2, D / 2, .005); S.b(m.crate, W / 2 - t, W / 2, 0, H, -D / 2, D / 2, .005); S.b(m.crate, -W / 2 - .006, W / 2 + .006, H - .024, H, -D / 2 - .006, D / 2 + .006, .008);
  for (const s of [-1, 1]) { for (let i = 0; i < 6; i++) { const xx = -.22 + i * .088; S.b(m.crateD, xx - .02, xx + .02, .05, H - .06, s * (D / 2 + .002) - .004, s * (D / 2 + .002) + .004, .004); }
    S.b(m.crateD, s * (W / 2 + .002) - .004, s * (W / 2 + .002) + .004, H - .09, H - .05, -.07, .07, .006); for (const zz of [-.1, .1]) S.b(m.crateD, s * (W / 2 + .002) - .004, s * (W / 2 + .002) + .004, .05, .17, zz - .03, zz + .03, .004); }
  if (eggs) { S.b(m.pulp, -W / 2 + t, W / 2 - t, .02, .05, -D / 2 + t, D / 2 - t, .004); for (let i = 0; i < 7; i++) for (let j = 0; j < 4; j++) S.add(m.eggS, egg.clone().translate(-.24 + i * .08, .05 + EGG_L / 2 - .012, -.12 + j * .08)); } }
function pallet(K, m, x, z, ry = 0) { const S = K.at(x, 0, z, ry); for (const zz of [-.35, 0, .35]) S.b(m.palW, -.6, .6, 0, .1, zz - .05, zz + .05, .006); for (let i = 0; i < 7; i++) { const xx = -.55 + i * (1.1 / 6); S.b(m.palW, xx - .05, xx + .05, .1, .125, -.4, .4, .004); } }
// small control box with three lamps and two buttons (faces +Z before ry), on a post from the floor when post = true
function ctrlBox(K, m, x, y, z, ry = 0, post = true) { const S = K.at(x, y, z, ry);
  S.b(m.cab, -.12, .12, -.15, .15, -.07, .07, .015); S.b(m.cabB, -.1, .1, .03, .12, .07, .075, .004);
  for (const [k, xx] of [['lampG', -.06], ['lampY', 0], ['lampRd', .06]]) { S.cyl(m.stD, .017, .017, .012, xx, -.03, .076, 'z', 12); S.sph(m[k], .012, xx, -.03, .085, 1, 1, .6, 10); }
  S.cyl(m.black, .014, .014, .02, -.05, -.1, .08, 'z', 12); S.cyl(m.red, .018, .016, .022, .05, -.1, .08, 'z', 12);
  if (post) { S.cyl(m.stD, .02, .02, y - .15, 0, -(y + .15) / 2, 0, 'y', 10); S.cyl(m.stD, .08, .08, .012, 0, -y + .006, 0, 'y', 16); } }
const bolts = (K, mat, pts) => { for (const p of pts) K.sph(mat, .006, ...p, 1, .6, 1, 8); };
// canvas pictograms (no words): hand-wash and hairnet signs, fire, first aid, UV warning, the candling monitor tick, the big blank screen, a gauge face
const cnv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const TX = {
  picto: () => cnv(512, 300, (g, w, h) => { g.fillStyle = '#eef0ec'; g.fillRect(0, 0, w, h); g.strokeStyle = '#9aa6ad'; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10);
    for (const cx of [136, 376]) { g.fillStyle = '#2d5f9e'; g.beginPath(); g.arc(cx, 150, 108, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 6; g.beginPath(); g.arc(cx, 150, 96, 0, 7); g.stroke(); }
    g.fillStyle = '#fff'; g.fillRect(86, 78, 70, 18); g.fillRect(140, 78, 18, 36); for (const y of [128, 148]) { g.beginPath(); g.arc(149, y, 6, 0, 7); g.fill(); }
    for (const [x, r] of [[112, -.6], [168, .6]]) { g.beginPath(); g.ellipse(x, 196, 20, 44, r, 0, 7); g.fill(); }
    g.beginPath(); g.arc(376, 182, 42, 0, 7); g.fill(); g.fillStyle = '#2d5f9e'; g.fillRect(330, 150, 92, 14); g.fillStyle = '#fff'; for (let i = 0; i < 7; i++) { const a = PI + i / 6 * PI; g.beginPath(); g.arc(376 + Math.cos(a) * 46, 150 + Math.sin(a) * 34, 17, 0, 7); g.fill(); } }),
  fire: () => cnv(128, 160, (g, w, h) => { g.fillStyle = '#b8262a'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.fillRect(44, 50, 40, 90); g.fillRect(54, 34, 20, 18); g.fillRect(70, 30, 30, 8);
    g.beginPath(); g.moveTo(40, 30); g.quadraticCurveTo(10, 14, 30, 4); g.quadraticCurveTo(26, 22, 40, 30); g.fill(); }),
  aid: () => cnv(128, 128, (g, w, h) => { g.fillStyle = '#2f8a4f'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.fillRect(52, 22, 24, 84); g.fillRect(22, 52, 84, 24); }),
  uv: () => cnv(128, 112, (g) => { g.fillStyle = '#e8c43a'; g.strokeStyle = '#1b1b1b'; g.lineWidth = 9; g.beginPath(); g.moveTo(64, 8); g.lineTo(122, 106); g.lineTo(6, 106); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#1b1b1b'; g.beginPath(); g.arc(64, 72, 13, 0, 7); g.fill(); g.lineWidth = 5; for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; g.beginPath(); g.moveTo(64 + Math.cos(a) * 18, 72 + Math.sin(a) * 18); g.lineTo(64 + Math.cos(a) * 26, 72 + Math.sin(a) * 26); g.stroke(); } }),
  tick: () => cnv(256, 176, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1c3a36'); gr.addColorStop(1, '#10221f'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = '#3fbf56'; g.beginPath(); g.arc(128, 88, 58, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 17; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(98, 90); g.lineTo(120, 112); g.lineTo(162, 66); g.stroke(); }),
  screen: () => cnv(256, 160, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#173c58'); gr.addColorStop(1, '#0d2234'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(120,190,230,.10)'; g.fillRect(0, 0, w, 26); g.fillStyle = 'rgba(120,200,150,.16)'; for (let i = 0; i < 6; i++) g.fillRect(24 + i * 36, 120 - (20 + 60 * hh(i, 4)), 22, 20 + 60 * hh(i, 4)); }),
  slip: () => cnv(128, 128, (g) => { g.fillStyle = '#e8c43a'; g.fillRect(0, 0, 128, 128); g.strokeStyle = '#1b1b1b'; g.lineWidth = 7; g.beginPath(); g.moveTo(64, 10); g.lineTo(118, 104); g.lineTo(10, 104); g.closePath(); g.stroke();
    g.fillStyle = '#1b1b1b'; g.beginPath(); g.arc(70, 46, 8, 0, 7); g.fill(); g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(66, 56); g.lineTo(56, 78); g.lineTo(76, 90); g.moveTo(56, 78); g.lineTo(40, 92); g.moveTo(64, 62); g.lineTo(82, 64); g.stroke(); g.fillRect(28, 96, 72, 4); }),
  gauge: () => cnv(128, 128, (g) => { g.fillStyle = '#f2f2ee'; g.beginPath(); g.arc(64, 64, 62, 0, 7); g.fill(); g.strokeStyle = '#222'; g.lineWidth = 4; for (let i = 0; i <= 10; i++) { const a = PI * .75 + i / 10 * PI * 1.5; g.beginPath(); g.moveTo(64 + Math.cos(a) * 44, 64 + Math.sin(a) * 44); g.lineTo(64 + Math.cos(a) * 54, 64 + Math.sin(a) * 54); g.stroke(); }
    g.strokeStyle = '#3fae55'; g.lineWidth = 8; g.beginPath(); g.arc(64, 64, 50, PI * 1.6, PI * 1.95); g.stroke(); g.strokeStyle = '#c0282a'; g.lineWidth = 5; g.beginPath(); g.moveTo(64, 64); g.lineTo(64 + Math.cos(PI * 1.75) * 46, 64 + Math.sin(PI * 1.75) * 46); g.stroke(); }) };
const plate = (g, tex, w, h, x, y, z, ry = 0, emis = 0) => { const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: .5, ...(emis ? { emissive: C('#ffffff'), emissiveMap: tex, emissiveIntensity: emis } : {}) });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.y = ry; m.receiveShadow = true; g.add(m); return m; };

// room environment light: tiled walls, pale-blue floor, bright ceiling with strip lights (stainless reflects them), the open camera side is darker
function roomEnv(ctx) {
  const es = new THREE.Scene(), bm = (r, g, b) => new THREE.MeshBasicMaterial({ color: new THREE.Color(r, g, b), side: THREE.BackSide });
  const box = new THREE.Mesh(new THREE.BoxGeometry(23, 4.4, 9.2), [bm(.6, .68, .74), bm(.6, .68, .74), bm(.8, .86, .94), bm(.26, .38, .48), bm(.22, .25, .3), bm(.78, .84, .9)]); box.position.set(.5, 2.2, 1.4); es.add(box);
  const sm = new THREE.MeshBasicMaterial({ color: new THREE.Color(6, 6.3, 6.8) }), sg = new THREE.PlaneGeometry(1.4, .12).rotateX(PI / 2);
  for (const z of [-2.0, .2, 2.4]) for (let x = -9; x < 12; x += 2.2) { const s = new THREE.Mesh(sg, sm); s.position.set(x, 3.6, z); es.add(s); }
  const t = ctx.pmrem.fromScene(es, 0, .05, 50).texture; box.geometry.dispose(); sg.dispose(); return t;
}

export async function build(ctx, o = {}) {
  const T0 = performance.now(), g = new THREE.Group(); g.name = 'plant'; g.position.copy(ORIGIN); ctx.scene.add(g);
  const m = mats(ctx), K = kit(), KN = kit(), D = DIM;   // K casts shadows, KN (shell, ceiling) only receives them
  const egg = eggGeo(18), eggUp = eggGeo(14, true), eggLo = eggGeo(10, true);
  const at = (x = 0, y = 0, z = 0) => new THREE.Vector3(ORIGIN.x + x, ORIGIN.y + y, ORIGIN.z + z);

  // ── shell: floor, back wall (white tile over a pale-blue dado), end walls, ceiling with beams ──
  { const fg = new THREE.PlaneGeometry(D.x1 - D.x0, D.z1 - D.z0).rotateX(-PI / 2).translate((D.x0 + D.x1) / 2, 0, (D.z0 + D.z1) / 2), p = fg.attributes.position, uv = fg.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i), p.getZ(i)); const fl = mesh(fg, m.floor, false); fl.name = 'floor'; g.add(fl); }
  KN.b(m.dado, D.x0, D.x1, 0, 1.2, D.z0 - .2, D.z0, .003); KN.b(m.tile, D.x0, D.x1, 1.2, D.h, D.z0 - .2, D.z0, .003);
  KN.b(m.dado, D.x0 - .2, D.x0, 0, 1.2, D.z0, D.z1, .003); KN.b(m.tile, D.x0 - .2, D.x0, 1.2, D.h, D.z0, D.z1, .003);
  KN.b(m.dado, D.x1, D.x1 + .2, 0, 1.2, D.z0, .5, .003); KN.b(m.tile, D.x1, D.x1 + .2, 1.2, D.h, D.z0, .5, .003); KN.b(m.tile, D.x1, D.x1 + .2, 2.6, D.h, .5, 2.5, .003); KN.b(m.dado, D.x1, D.x1 + .2, 0, 1.2, 2.5, D.z1, .003); KN.b(m.tile, D.x1, D.x1 + .2, 1.2, D.h, 2.5, D.z1, .003);
  KN.b(m.ceil, D.x0 - .2, D.x1 + .2, D.h, D.h + .2, D.z0 - .2, D.z1, .003);
  KN.b(m.st, D.x0, D.x1, 1.19, 1.23, D.z0, D.z0 + .025, .01); KN.b(m.cabB, D.x0, D.x1, 0, .1, D.z0, D.z0 + .03, .012);   // dado cap rail and cove skirting
  for (let x = -10; x < 12; x += 3) KN.b(m.beam, x - .08, x + .08, 4.12, D.h, D.z0, D.z1, .01);
  // doorway in the +X end wall with a strip curtain and a bright corridor behind (life in the back)
  { const x = D.x1; KN.b(m.st, x - .06, x + .02, 0, 2.66, .44, .52, .01); KN.b(m.st, x - .06, x + .02, 0, 2.66, 2.48, 2.56, .01); KN.b(m.st, x - .06, x + .02, 2.58, 2.66, .44, 2.56, .01);
    for (let i = 0; i < 12; i++) { const z = .52 + i * .165; KN.b(m.curtain, x - .03, x - .022, .05, 2.58, z, z + .15, .002); }
    const out = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.7), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.7, 1.8) })); out.rotation.y = -PI / 2; out.position.set(x + 1.6, 1.3, 1.5); g.add(out);
    KN.b(m.tile, x + .2, x + 1.7, 0, D.h, .3, .44, .003); KN.b(m.tile, x + .2, x + 1.7, 0, D.h, 2.56, 2.7, .003); KN.b(m.ceil, x + .2, x + 1.7, 2.66, 2.8, .3, 2.7, .003); KN.b(m.floor, x, x + 1.7, -.01, 0, .3, 2.7, .003); }
  // yellow safety line along z = 1.1, and a stainless trench drain along the washing end
  K.b(m.yellow, D.x0, D.x1, 0, .003, 1.07, 1.13, .001);
  { K.b(m.black, -7.6, -1.0, -.01, .002, .72, .88, .002); for (let x = -7.58; x < -1.0; x += .045) K.b(m.st, x, x + .014, 0, .005, .725, .875, .001); K.b(m.st, -7.62, -.98, 0, .006, .7, .72, .002); K.b(m.st, -7.62, -.98, 0, .006, .88, .9, .002); }

  // ── ceiling: strip lights (glow), cable tray with cables, round air duct with diffusers, back-wall pipes ──
  for (const z of [-2.0, .2, 2.4]) for (let x = -9.4; x < 11.5; x += 2.2) { KN.b(m.white, x - .72, x + .72, 3.46, 3.52, z - .08, z + .08, .015); KN.b(m.glow, x - .68, x + .68, 3.44, 3.465, z - .045, z + .045, .008);
    for (const s of [-1, 1]) KN.cyl(m.stD, .003, .003, .9, x + s * .55, 3.97, z, 'y', 6); }
  { const z = -1.4, y = 3.75; KN.b(m.st, D.x0, D.x1, y, y + .012, z - .2, z + .2, .003); for (const s of [-1, 1]) KN.b(m.st, D.x0, D.x1, y, y + .08, z + s * .2 - .006, z + s * .2 + .006, .003);
    [['pipeB', -.12, .02], ['black', -.06, .018], ['red', 0, .014], ['pipeG', .06, .02], ['black', .12, .016]].forEach(([k, dz, r]) => KN.cyl(m[k], r, r, D.x1 - D.x0, (D.x0 + D.x1) / 2, y + .012 + r, z + dz, 'x', 8));
    for (let x = -10; x < 12; x += 3) KN.cyl(m.stD, .006, .006, D.h - y, x, (D.h + y) / 2, z, 'y', 6); }
  { const z = -2.55, y = 3.78; KN.cyl(m.st, .3, .3, D.x1 - D.x0, (D.x0 + D.x1) / 2, y, z, 'x', 28); for (let x = -10.5; x < 12; x += 1.5) KN.cyl(m.stD, .318, .318, .04, x, y, z, 'x', 28);
    for (let x = -8; x < 12; x += 4) { KN.cyl(m.st, .1, .1, .14, x, y - .33, z, 'y', 18); KN.lathe(m.white, [[0, 0], [.22, 0], [.24, .012], [.12, .06], [.1, .07], [0, .07]], x, y - .47, z, 24); } }
  { const pl = [['pipeB', 3.0, .06, -3.08], ['pipeG', 3.22, .045, -3.08], ['st', 3.4, .035, -3.1]]; for (const [k, y, r, z] of pl) { K.cyl(m[k], r, r, D.x1 - D.x0, (D.x0 + D.x1) / 2, y, z, 'x', 14); for (let x = -10.5; x < 12; x += 1.5) { K.b(m.stD, x - .02, x + .02, y - .01, y + .01, D.z0, z, .004); K.cyl(m[k], r + .008, r + .008, .03, x, y, z, 'x', 14); } } }

  // ── THE LINE: frame, legs, guards, drip tray, rollers (instanced), infeed hood, motor ──
  { for (const s of [-1, 1]) { const z0 = s * .45, z1 = s * .49, a = Math.min(z0, z1), b = Math.max(z0, z1);
      if (s > 0) { K.b(m.st, -9, 3.51, .76, .99, a, b, .01); K.b(m.st, 3.67, 7.6, .76, .99, a, b, .01); K.b(m.st, 3.5, 3.68, .76, .86, a, b, .006); } else K.b(m.st, -9, 7.6, .76, .99, a, b, .01);
      K.b(m.stD, -9, 7.6, .18, .22, s * .41, s * .45, .01); }
    for (let x = -8.9; x < 7.7; x += 1.3) for (const s of [-1, 1]) { const xx = Math.min(x, 7.5); K.b(m.stD, xx - .025, xx + .025, .09, .86, s * .43 - .025, s * .43 + .025, .008); K.cyl(m.chrome, .009, .009, .07, xx, .065, s * .43, 'y', 8); K.cyl(m.rubber, .035, .04, .025, xx, .0125, s * .43, 'y', 16);
      K.cyl(m.stD, .016, .016, .03, xx, .1, s * .43, 'y', 6); }
    K.b(m.stD, -9, 5, .78, .8, -.46, .46, .006);
    K.b(m.st, -9.05, -8.3, 1.2, 1.26, -.52, .52, .02); K.b(m.st, -9.05, -8.3, .86, 1.26, -.53, -.49, .01); K.b(m.st, -9.05, -8.3, .86, 1.26, .49, .53, .01); K.b(m.st, -9.05, -9.0, .86, 1.26, -.52, .52, .01); K.b(m.st, -8.34, -8.3, 1.06, 1.26, -.52, .52, .01);
    for (let i = 0; i < 8; i++) { const z = -.45 + i * .113; KN.b(m.curtain, -8.31, -8.302, 1.0, 1.06, z, z + .105, .002); }
    K.cyl(m.cabB, .09, .09, .26, -8.6, .55, .62, 'z', 20); K.b(m.cabB, -8.72, -8.48, .45, .66, .38, .5, .02); K.cyl(m.stD, .095, .095, .02, -8.6, .55, .76, 'z', 20); bolts(K, m.chrome, [[-8.68, .62, .505], [-8.52, .62, .505], [-8.68, .49, .505], [-8.52, .49, .505]]);
    ctrlBox(K, m, -8.7, 1.25, -.68); }
  const rG = rollerGeo(), NR = Math.round((4.95 + 8.95) / .08) + 1, rollers = new THREE.InstancedMesh(rG, m.roll, NR); rollers.castShadow = rollers.receiveShadow = true; g.add(rollers);
  // pack belt (z = 0, x 5..7.6), deck plates beside it
  const beltT = M.bake(64, (u) => { const k = sst(0, .14, Math.abs(fr(u * 4) - .5)), c = .78 + .1 * k; return [c, c * 1.01, c * 1.03, k * .5, .5]; }, { strength: 1.2 });
  const beltMap = texRep(beltT.map, 1 / .2), beltNrm = texRep(beltT.normalMap, 1 / .2), beltM = new THREE.MeshStandardMaterial({ map: beltMap, normalMap: beltNrm, roughness: .5, metalness: 0 });
  K.b(beltM, 5.0, 7.6, .915, BELT_Y, -.12, .12, .006); for (const s of [-1, 1]) K.b(m.st, 5.0, 7.6, .91, .935, s * .13, s * .45, .004); K.b(m.stD, 5.0, 7.6, .86, .91, -.13, .13, .006);

  // ── 1. washing tunnel x -6.6..-4.6: hood open toward the camera, brushes, nozzle bars, jets, mist, droplets, gutter and drain ──
  const brushes = [], jetU = { uT: { value: 0 } };
  { const x0 = -6.6, x1 = -4.6;
    K.b(m.st, x0, x1, .86, 1.62, -.58, -.52, .012); K.b(m.st, x0 - .02, x1 + .02, 1.58, 1.65, -.6, .6, .02); K.b(m.st, x0, x1, 1.42, 1.6, .52, .58, .012);
    for (const x of [x0, x1 - .12]) K.b(m.st, x, x + .12, .86, 1.6, .5, .58, .012); for (const x of [x0 - .02, x1 - .02]) K.b(m.st, x, x + .04, 1.12, 1.6, -.56, .56, .01);
    K.b(m.stD, x0 + .1, x1 - .1, 1.4, 1.44, .5, .6, .01); K.b(m.stD, x0 + .1, x1 - .1, .97, 1.0, .5, .6, .006);   // window frame rims
    bolts(K, m.chrome, Array.from({ length: 12 }, (_, i) => [x0 + .1 + i * .164, 1.51, .585]));
    for (const x of [-6.0, -5.25]) { K.cyl(m.cabB, .08, .08, .2, x, 1.62 + .1, -.3, 'z', 18); K.b(m.cabB, x - .1, x + .1, 1.65, 1.7, -.45, -.15, .015); K.cyl(m.stD, .015, .015, .1, x, 1.07, -.55, 'z', 10); }
    for (let i = 0; i < 6; i++) { const z = -.45 + i * .18; K.b(m.rubber, x0 - .015, x0 - .005, 1.0, 1.12, z, z + .17, .003); K.b(m.rubber, x1 + .005, x1 + .015, 1.0, 1.12, z, z + .17, .003); }
    const jl = []; for (const x of [-6.35, -5.62, -4.85]) { K.cyl(m.st, .018, .018, 1.04, x, 1.42, 0, 'z', 12); for (let i = 0; i < 6; i++) { const z = ROWZ(i); K.cyl(m.chrome, .007, .012, .03, x, 1.395, z, 'y', 10);
      jl.push(new THREE.ConeGeometry(.045, .37, 12, 1, true).translate(x, 1.195, z)); } }
    const jetM = additive(new THREE.ShaderMaterial({ uniforms: jetU, side: THREE.DoubleSide, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `uniform float uT; varying vec2 vUv; float h(float x){ return fract(sin(x * 127.1) * 43758.5453); }
        void main(){ float s = 0.; for (int i = 0; i < 3; i++){ float fi = float(i), c = floor(vUv.x * 28.) + fi * 7.; s += step(.5, h(c)) * smoothstep(.6, 1., fract(vUv.y * 2.5 + uT * (2.4 + fi * .8) + h(c + 3.))); }
          float fade = smoothstep(1., .82, vUv.y) * smoothstep(0., .3, vUv.y); gl_FragColor = vec4(vec3(.55, .75, 1.) * (.18 + s * .5) * fade * .5, 1.); }` }));
    const jets = new THREE.Mesh(G.merge(jl), jetM); jets.renderOrder = 6; jets.frustumCulled = false; g.add(jets);
    for (const x of [-6.0, -5.25]) { const bg = new THREE.CylinderGeometry(.066, .066, .86, 48, 1), p = bg.attributes.position, col = new Float32Array(p.count * 3), cb = C('#4f86c6'), cw = C('#f4f7f9');
      for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), st = Math.floor(mod(a, 2 * PI) / (2 * PI) * 16) % 2, rr = Math.hypot(p.getX(i), p.getZ(i));
        if (rr > .03) { const k = 1 + .09 * Math.cos(a * 48); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } const c = st ? cb : cw; col.set([c.r, c.g, c.b], i * 3); }
      bg.setAttribute('color', new THREE.BufferAttribute(col, 3)); bg.computeVertexNormals(); bg.rotateX(PI / 2); const b = mesh(bg, m.brushV); b.position.set(x, 1.075, 0); g.add(b); brushes.push(b); K.cyl(m.st, .012, .012, 1.1, x, 1.075, 0, 'z', 10); }
    K.b(m.st, x0 - .1, x1 + .1, .55, .58, -.42, .42, .006); for (const s of [-1, 1]) K.b(m.st, x0 - .1, x1 + .1, .55, .72, s * .4, s * .42, .006); for (const x of [x0 - .1, x1 + .08]) K.b(m.st, x, x + .02, .55, .72, -.42, .42, .006);
    K.pipe(m.stD, [[-5.0, .55, .1], [-5.0, .3, .1], [-5.0, .3, .8], [-5.0, .02, .8]], .03); K.cyl(m.stD, .045, .045, .04, -5.0, .5, .1, 'y', 14);
    K.pipe(m.pipeB, [[-6.0, 3.0, -3.08], [-6.0, 2.1, -3.08], [-6.0, 2.1, -.2], [-6.0, 1.65, -.2]], .03); K.tor(m.red, .07, .012, -6.0, 2.5, -2.98, 'z', 20); K.cyl(m.red, .012, .012, .06, -6.0, 2.5, -3.01, 'z', 8);
    K.cyl(m.st, .05, .05, .06, -6.0, 2.1, -1.5, 'z', 16); K.pipe(m.pipeG, [[-5.3, 3.22, -3.08], [-5.3, 1.95, -3.08], [-5.3, 1.95, -.4], [-5.3, 1.65, -.4]], .022); K.tor(m.red, .05, .01, -5.3, 2.4, -2.99, 'z', 18);
    ctrlBox(K, m, -6.85, 1.3, -.7); const wL = new THREE.PointLight(new THREE.Color(.75, .88, 1.0), .35, 2.4, 2); wL.position.set(-5.6, 1.32, .25); g.add(wL); }
  const drops = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), m.drop, 80); drops.frustumCulled = false; g.add(drops);

  // ── 2. drying fan x -4.0..-3.4 (round housing blowing down) ──
  let fan; { const x = -3.7, y = 1.42; K.lathe(m.st, [[.27, -.08], [.31, -.08], [.31, .08], [.27, .08], [.27, -.08]], x, y, 0, 36); K.cyl(m.cabB, .1, .1, .16, x, y + .16, 0, 'y', 24); K.cyl(m.st, .11, .11, .02, x, y + .08, 0, 'y', 24);
    for (const r of [.24, .17, .1]) K.tor(m.chrome, r, .005, x, y - .085, 0, 'y', 32); for (let i = 0; i < 4; i++) { const a = i * PI / 4; K.add(m.chrome, new THREE.BoxGeometry(.54, .008, .008).rotateY(a).translate(x, y - .085, 0)); }
    K.b(m.st, x - .03, x + .03, .2, 1.9, -.75, -.69, .01); K.b(m.st, x - .03, x + .03, 1.84, 1.9, -.72, 0, .01); K.cyl(m.st, .03, .03, .1, x, 1.8, 0, 'y', 12); K.b(m.stD, x - .12, x + .12, .18, .2, -.84, -.6, .01);
    fan = mergeK(F => { F.cyl(m.black, .05, .05, .05, 0, 0, 0, 'y', 16); for (let i = 0; i < 5; i++) F.add(m.stD, G.boxUV(G.rbox(.2, .006, .07, .003, 1)).rotateX(.45).translate(.12, 0, 0).rotateY(i * 2 * PI / 5)); });
    fan.position.set(x, y, 0); g.add(fan); }

  // ── 3. UV disinfection tunnel x -2.9..-1.5: violet tubes, violet light, strip curtains at both ends, faint mist ──
  { const x0 = -2.9, x1 = -1.5; K.b(m.st, x0, x1, .86, 1.5, -.58, -.52, .012); K.b(m.st, x0 - .02, x1 + .02, 1.46, 1.52, -.6, .6, .02); K.b(m.st, x0, x1, 1.34, 1.46, .52, .58, .012);
    for (const x of [x0, x1 - .1]) K.b(m.st, x, x + .1, .86, 1.46, .5, .58, .012); for (const x of [x0 - .02, x1 - .02]) K.b(m.st, x, x + .04, 1.3, 1.48, -.56, .56, .01);
    for (const x of [x0, x1]) for (let i = 0; i < 9; i++) { const z = -.48 + i * .107; KN.b(m.curtain, x - .004, x + .004, 1.02, 1.3, z, z + .1, .002); }
    for (const z of [-.3, 0, .3]) { K.cyl(m.uvGlow, .016, .016, 1.24, -2.2, 1.405, z, 'x', 12); for (const x of [x0 + .06, x1 - .06]) K.cyl(m.white, .022, .022, .04, x, 1.405, z, 'x', 12); }
    K.b(m.black, x0 + .08, x1 - .08, 1.43, 1.46, -.45, .45, .004); K.b(m.cabB, x0 + .2, x1 - .2, 1.52, 1.6, -.4, .2, .02); bolts(K, m.chrome, Array.from({ length: 8 }, (_, i) => [x0 + .12 + i * .165, 1.4, .585]));
    plate(g, TX.uv(), .12, .105, -1.85, 1.2, .585); K.b(m.st, -1.92, -1.78, 1.14, 1.26, .575, .582, .004); ctrlBox(K, m, -2.95, 1.2, -.7);
    const uvL = new THREE.PointLight(new THREE.Color(.62, .3, 1.0), .5, 2.4, 2); uvL.position.set(-2.2, 1.28, .1); g.add(uvL); }

  // ── 4. candling table x 0..1.4: light box under the rollers, black hood rim, monitor with a green tick ──
  { const x0 = 0, x1 = 1.4; K.b(m.black, x0, x1, .6, .88, -.44, .44, .01); K.b(m.candle, x0 + .03, x1 - .03, .88, .893, -.42, .42, .003);
    K.b(m.black, x0 - .04, x1 + .04, .95, 1.06, -.54, -.49, .012); K.b(m.black, x0 - .04, x1 + .04, .95, 1.03, .49, .54, .012); for (const x of [x0 - .04, x1 - .0]) K.b(m.black, x, x + .04, .99, 1.06, -.5, .5, .01);
    K.b(m.black, x0 - .04, x1 + .04, 1.06, 1.18, -.56, -.5, .012); K.b(m.st, x0 - .05, x1 + .05, 1.18, 1.21, -.58, -.48, .01);
    K.pipe(m.stD, [[.25, 1.2, -.53], [.25, 1.47, -.53], [.25, 1.47, -.36]], .014); K.b(m.black, .09, .41, 1.4, 1.62, -.37, -.33, .015); plate(g, TX.tick(), .28, .19, .25, 1.51, -.328, 0, 1.1);
    const caL = new THREE.PointLight(new THREE.Color(1.0, .55, .22), .35, 2.4, 2); caL.position.set(.7, 1.15, .15); g.add(caL); ctrlBox(K, m, 1.62, 1.2, -.68); }

  // ── 5. crack detector x 2.9..3.7: portal frame, two stations of six hammers on spring arms, microphones, signal tower, red reject flap, chute, bin ──
  const hammers = [];
  { const xa = 2.92, xb = 3.68; for (const x of [xa, xb]) for (const s of [-1, 1]) { K.b(m.st, x - .03, x + .03, 0, 1.52, s * .56 - .03, s * .56 + .03, .01); K.cyl(m.rubber, .04, .045, .02, x, .01, s * .56, 'y', 16); }
    for (const s of [-1, 1]) { K.b(m.st, xa - .03, xb + .03, 1.46, 1.52, s * .56 - .03, s * .56 + .03, .012); if (s < 0) K.b(m.st, xa, xb, 1.2, 1.32, s * .56 - .012, s * .56 + .012, .01); }
    for (const x of [xa, xb]) K.b(m.st, x - .03, x + .03, 1.46, 1.52, -.56, .56, .012); bolts(K, m.chrome, [[xa, 1.26, .575], [xb, 1.26, .575], [xa + .2, 1.26, .575], [xb - .2, 1.26, .575]]);
    const hS = [], hT = []; { const F = kit(); F.add = (mt, ge) => { (mt === m.rubber ? hT : hS).push(ge); return ge; };
      F.pipe(m.chrome, [[0, 0, 0], [.04, -.12, 0], [.12, -.225, 0]], .0045, 8); for (let i = 0; i < 6; i++) F.tor(m.chrome, .011, .0025, .008 + i * .0055, -.02 - i * .016, 0, 'y', 12); F.sph(m.rubber, .0095, .12, -.24, 0, 1, 1, 1, 12); F.cyl(m.chrome, .005, .005, .02, .12, -.226, 0, 'y', 8); }
    const hSG = G.merge(hS), hTG = G.merge(hT);
    for (const [st, xp] of [[0, 2.98], [1, 3.18]]) { K.b(m.st, xp - .02, xp + .02, 1.25, 1.29, -.56, .56, .006); for (let r = 0; r < 6; r++) { const z = ROWZ(r), pv = new THREE.Group(); pv.add(mesh(hSG, m.chrome), mesh(hTG, m.rubber)); pv.position.set(xp, 1.27, z); g.add(pv); hammers.push({ pv, st, r });
      K.cyl(m.stD, .003, .003, .2, xp + .2, 1.16, z + .045, 'y', 6); K.cyl(m.black, .008, .006, .026, xp + .2, 1.05, z + .045, 'y', 10); } }
    K.b(m.st, xb + .02, xb + .12, 1.27, 1.31, -.58, -.54, .006); K.cyl(m.stD, .03, .03, .03, xb + .1, 1.315, -.56, 'y', 16); K.cyl(m.black, .03, .03, .02, xb + .1, 1.475, -.56, 'y', 16); K.cyl(m.white, .028, .028, .01, xb + .1, 1.395, -.56, 'y', 16);
    ctrlBox(K, m, 2.75, 1.22, -.72); }
  const lampMat = (r, gg, b) => new THREE.MeshBasicMaterial({ color: new THREE.Color(r, gg, b) }), lampG = lampMat(.4, 3.2, .6), lampR = lampMat(.25, .05, .05);
  { const g1 = mesh(new THREE.CylinderGeometry(.027, .027, .06, 18), lampG, false); g1.position.set(3.78, 1.36, -.56); const r1 = mesh(new THREE.CylinderGeometry(.027, .027, .06, 18), lampR, false); r1.position.set(3.78, 1.432, -.56); g.add(g1, r1); }
  // reject flap (hinge along X at the +Z guard gap, x 3.51..3.67), chute and bin
  const XEJ = CRACK_X + EGG_V * T_EJ, flap = new THREE.Group(); flap.position.set(XEJ, .95, .47); g.add(flap);
  flap.add(mergeK(F => { F.b(m.red, -.08, .08, 0, .055, -.007, .007, .005); F.cyl(m.chrome, .008, .008, .18, 0, 0, 0, 'x', 10); }));
  K.cyl(m.cabB, .016, .016, .12, XEJ + .12, .9, .52, 'z', 12); K.b(m.st, XEJ - .1, XEJ - .08, .86, .95, .47, .52, .004); K.b(m.st, XEJ + .08, XEJ + .1, .86, .95, .47, .52, .004);
  { const S = K.at(XEJ + .02, .925, .485, 0, 1, .744); S.b(m.st, -.09, .09, -.012, 0, 0, .52, .005); for (const s of [-1, 1]) S.b(m.st, s * .09 - .006, s * .09 + .006, -.012, .07, 0, .52, .004); }
  { const bx = XEJ + .04, bz = .95; K.b(m.st, bx - .16, bx + .16, .22, .25, bz - .15, bz + .15, .008); for (const s of [-1, 1]) { K.b(m.st, bx - .16, bx + .16, .22, .5, bz + s * .15 - .008, bz + s * .15 + .008, .006); K.b(m.st, bx + s * .16 - .008, bx + s * .16 + .008, .22, .5, bz - .15, bz + .15, .006); }
    K.b(m.st, bx - .17, bx + .17, .49, .51, bz - .16, bz + .16, .008); for (const sx of [-1, 1]) for (const sz of [-1, 1]) K.cyl(m.stD, .012, .012, .22, bx + sx * .13, .11, bz + sz * .12, 'y', 8); }

  // ── 6. packing: accumulator hood (x 4.9..5.32), pack magazine, egg nest, gantry with gripper; blue crates beside ──
  { K.b(m.st, 4.9, 5.32, 1.12, 1.18, -.52, .52, .02); for (const s of [-1, 1]) K.b(m.st, 4.9, 5.32, .86, 1.18, s * .5 - .02, s * .5 + .02, .01); K.b(m.st, 5.28, 5.32, .9, 1.18, -.5, .5, .01); K.b(m.st, 4.9, 4.94, 1.04, 1.18, -.5, .5, .01);
    for (let i = 0; i < 8; i++) { const z = -.45 + i * .113; KN.b(m.curtain, 4.9, 4.908, .99, 1.04, z, z + .105, .002); } bolts(K, m.chrome, [[5.0, 1.15, .525], [5.2, 1.15, .525]]);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) K.cyl(m.chrome, .007, .007, .42, XP0 + sx * .19, 1.27, sz * .09, 'y', 8);
    K.b(m.st, XP0 - .2, XP0 + .2, .93, .955, NEST_Z - .1, NEST_Z + .1, .006); for (const [x, z] of PACK_EGG) K.cyl(m.stD, .026, .026, .004, XP0 + x, .955, NEST_Z + z, 'y', 14);
    const gx0 = 5.34, gx1 = 6.34; for (const x of [gx0, gx1]) for (const s of [-1, 1]) { K.b(m.st, x - .035, x + .035, 0, 1.78, s * .62 - .035, s * .62 + .035, .012); K.cyl(m.rubber, .045, .05, .02, x, .01, s * .62, 'y', 16); }
    for (const s of [-1, 1]) K.b(m.st, gx0 - .05, gx1 + .05, 1.76, 1.84, s * .62 - .04, s * .62 + .04, .014); for (const x of [gx0, gx1]) K.b(m.st, x - .035, x + .035, 1.76, 1.84, -.62, .62, .012);
    K.b(m.cabB, gx0 + .1, gx0 + .4, 1.84, 1.96, .5, .7, .02); K.pipe(m.black, [[gx0 + .25, 1.9, .55], [gx0 + .6, 1.95, .58], [gx1 - .1, 1.86, .6]], .012, 8); ctrlBox(K, m, 6.55, 1.25, -.75); }
  const MAG = new THREE.Group(); { const pg = packGeo(); for (let i = 0; i < 4; i++) { const p = mesh(pg, m.pack, false); p.position.set(XP0, 1.06 + i * .03, 0); MAG.add(p); } g.add(MAG); }
  const bridge = mergeK(F => { F.b(m.st, -.05, .05, 0, .06, -.66, .66, .012); for (const s of [-1, 1]) F.b(m.cabB, -.07, .07, -.02, .08, s * .62 - .06, s * .62 + .06, .015); }); g.add(bridge);
  const trolley = mergeK(F => { F.b(m.cabB, -.07, .07, -.06, .12, -.07, .07, .015); F.cyl(m.st, .022, .022, .26, 0, -.15, 0, 'y', 12); }); g.add(trolley);
  const head = mergeK(F => { F.cyl(m.chrome, .012, .012, .72, 0, .43, 0, 'y', 10); F.b(m.st, -.2, .2, .025, .07, -.085, .085, .012); F.b(m.cabB, -.08, .08, .07, .11, -.05, .05, .012);
    for (const [x, z] of PACK_EGG) { F.cyl(m.stD, .005, .005, .02, x, .018, z, 'y', 8); F.cyl(m.rubber, .016, .012, .012, x, .004, z, 'y', 12); } }); g.add(head);

  // ── 7. date printer at x = 6.9 (column on the -Z side, head stamps down on the pack lid), end housing x 7.12..7.6 ──
  { K.b(m.st, 6.86, 6.94, 0, 1.56, -.68, -.6, .012); K.cyl(m.rubber, .05, .055, .02, 6.9, .01, -.64, 'y', 16); K.b(m.st, 6.84, 6.96, 1.48, 1.56, -.68, .08, .015); K.b(m.cabB, 6.8, 7.0, 1.56, 1.7, -.7, -.5, .02);
    K.b(m.st, 6.88, 6.92, 1.2, 1.48, .0, .04, .006); K.pipe(m.black, [[6.95, 1.6, -.5], [7.0, 1.6, -.2], [6.98, 1.4, .05]], .008, 8); }
  const printer = mergeK(F => { F.b(m.st, -.07, .07, .012, .1, -.06, .06, .012); F.b(m.black, -.05, .05, 0, .014, -.045, .045, .004); F.b(m.lampB, -.035, .035, .1, .15, -.03, .03, .01); F.cyl(m.chrome, .01, .01, .25, 0, .22, 0, 'y', 8); }); g.add(printer);
  { K.b(m.st, 7.12, 7.6, 1.07, 1.32, -.3, .3, .02); for (const s of [-1, 1]) K.b(m.st, 7.12, 7.6, .93, 1.07, s * .25 - .05, s * .25 + .05, .006); K.b(m.st, 7.56, 7.6, .93, 1.07, -.2, .2, .006);
    for (let i = 0; i < 4; i++) { const z = -.2 + i * .1; KN.b(m.curtain, 7.115, 7.123, .96, 1.07, z, z + .095, .002); } K.sph(m.lampG, .014, 7.4, 1.2, .305, 1, 1, .5, 10); K.sph(m.lampY, .014, 7.46, 1.2, .305, 1, 1, .5, 10); }

  // ── 8. end table x 7.9..9.3 with finished packs stacked at the back edge ──
  const pg = packGeo(), PS = kit();
  { K.b(m.st, 7.9, 9.3, .91, BELT_Y, -.5, .5, .012); K.b(m.st, 7.9, 9.3, .87, .91, -.5, -.47, .006); K.b(m.st, 7.9, 9.3, .87, .91, .47, .5, .006); K.b(m.st, 7.95, 9.25, .24, .27, -.45, .45, .008);
    for (const x of [7.95, 9.25]) for (const z of [-.45, .45]) { K.b(m.stD, x - .025, x + .025, .03, .91, z - .025, z + .025, .008); K.cyl(m.rubber, .03, .035, .03, x, .015, z, 'y', 14); }
    crate(K, m, 8.92, .27, 0, 0, true, eggLo); crate(K, m, 8.25, .27, 0, 0);
    K.cyl(m.white, .06, .06, .1, 9.15, BELT_Y + .05, .3, 'y', 24); K.cyl(m.cab, .025, .025, .102, 9.15, BELT_Y + .05, .3, 'y', 16); K.b(m.black, 7.98, 8.24, BELT_Y, BELT_Y + .012, .22, .42, .006); K.b(m.white, 8.0, 8.22, BELT_Y + .012, BELT_Y + .014, .24, .4, .002); }
  { const by = new Map(); PS.add = (mt, ge) => { if (!by.has(mt)) by.set(mt, []); by.get(mt).push(ge); return ge; }; for (const [x, n] of [[8.05, 3], [8.45, 2], [9.05, 3]]) for (let i = 0; i < n; i++) { const y = BELT_Y + i * .1, z = -.36;
      PS.add(m.pack, pg.clone().translate(x, y, z)); for (const [ex, ez] of PACK_EGG) PS.add(m.eggS, eggLo.clone().translate(x + ex, y + .005 + EGG_L / 2, z + ez)); }
    for (const [mt, list] of by) g.add(mesh(G.merge(list), mt, mt !== m.pack)); }

  // ── back wall dressing (z -3.2), floor and foreground clusters ──
  // crates on pallets (x -10.6..-8.8)
  pallet(K, m, -10.1, -2.65); pallet(K, m, -8.85, -2.65); for (let l = 0; l < 5; l++) for (const [dx, dz] of [[-.3, -.2], [.3, -.2], [-.3, .2], [.3, .2]]) { if (l === 4 && dx > 0) continue; crate(K, m, -10.1 + dx, .125 + l * .28, -2.65 + dz, 0, l === 4 || (l === 3 && dx > 0), eggLo); }
  for (let l = 0; l < 3; l++) for (const [dx, dz] of [[-.3, -.2], [.3, -.2], [-.3, .2], [.3, .2]]) crate(K, m, -8.85 + dx, .125 + l * .28, -2.65 + dz, 0, l === 2, eggLo);
  // hose reel and mop bucket (x -8.2..-7.0)
  { const x = -7.7, y = 1.15, z = -3.2; K.b(m.st, x - .22, x + .22, y - .25, y + .25, z, z + .02, .006); K.cyl(m.red, .2, .2, .03, x, y, z + .05, 'z', 28); K.cyl(m.red, .2, .2, .03, x, y, z + .24, 'z', 28); K.cyl(m.stD, .08, .08, .2, x, y, z + .145, 'z', 20);
    for (let i = 0; i < 5; i++) K.tor(m.hose, .13 + (i % 2) * .02, .017, x, y, z + .08 + i * .034, 'z', 28); K.pipe(m.hose, [[x, y - .14, z + .2], [x + .05, .6, z + .3], [x + .05, .05, z + .45], [x + .35, .03, z + .65]], .017, 8);
    for (let i = 0; i < 3; i++) K.tor(m.hose, .2 - i * .03, .017, x + .5, .02 + i * .03, z + .75, 'y', 28); K.cyl(m.yellow, .022, .018, .12, x + .65, .03, z + .6, 'x', 10);
    const bx = -7.15, bz = -2.65; K.lathe(m.yellow, [[0, 0], [.17, 0], [.19, .02], [.21, .3], [.225, .32], [.2, .32], [.185, .05], [0, .05]], bx, .05, bz, 28); for (const s of [-1, 1]) for (const t of [-1, 1]) K.sph(m.black, .03, bx + s * .14, .03, bz + t * .14);
    K.b(m.yellow, bx - .12, bx + .12, .3, .46, bz - .2, bz - .1, .02); K.cyl(m.white, .012, .012, 1.3, bx + .05, .95, bz - .02, 'y', 10); K.cyl(m.cabB, .07, .09, .12, bx + .05, .33, bz - .02, 'y', 14); }
  // water softener tanks with gauge (x -5.3..-4.4)
  { for (const [x, r, h] of [[-4.9, .24, 1.6], [-4.42, .17, 1.2]]) { K.lathe(m.pipeB, [[0, 0], [r, 0], [r, h - r * .5], [r * .6, h - r * .1], [0, h]], x, 0, -2.85, 32); K.tor(m.stD, r + .005, .012, x, .3, -2.85, 'y', 32); K.tor(m.stD, r + .005, .012, x, h - .4, -2.85, 'y', 32); }
    K.pipe(m.st, [[-4.9, 1.58, -2.85], [-4.9, 1.75, -2.85], [-4.42, 1.75, -2.85], [-4.42, 1.2, -2.85]], .025); K.pipe(m.st, [[-4.9, 1.75, -2.85], [-4.9, 3.0, -3.08]], .025);
    K.cyl(m.st, .07, .07, .04, -4.66, 1.42, -2.82, 'z', 24); plate(g, TX.gauge(), .12, .12, -4.66, 1.42, -2.799); K.cyl(m.red, .06, .06, .02, -4.66, 1.75, -2.78, 'z', 18); }
  // fire extinguisher with a red plaque (x -3.6)
  { const x = -3.55, z = -3.0; K.lathe(m.red, [[0, 0], [.08, 0], [.085, .02], [.085, .5], [.06, .56], [.025, .58], [0, .58]], x, .12, z, 24); K.b(m.black, x - .06, x + .06, .7, .73, z - .02, z + .02, .006); K.pipe(m.black, [[x + .02, .7, z], [x + .11, .66, z + .02], [x + .1, .3, z + .05]], .01, 8);
    K.b(m.st, x - .14, x + .14, 0, .12, z - .12, z + .12, .01); K.b(m.st, x - .03, x + .03, .4, .45, D.z0, z - .06, .006); K.b(m.st, x - .1, x + .1, 1.28, 1.52, D.z0, D.z0 + .012, .004); plate(g, TX.fire(), .18, .22, x, 1.4, D.z0 + .013); }
  // hand-wash station: sink, tap, soap and towel dispensers, mirror, hand-wash sign, pedal bin (x -2.0..-0.8)
  { const x0 = -2.0, x1 = -1.0, z = D.z0; K.b(m.st, x0, x1, .72, .95, z, z + .5, .02); K.b(m.stD, x0 + .05, x1 - .05, .9, .951, z + .07, z + .44, .01); K.b(m.st, x0 + .15, x1 - .15, 0, .72, z + .05, z + .35, .01);
    K.pipe(m.chrome, [[-1.5, .95, z + .05], [-1.5, 1.18, z + .05], [-1.5, 1.22, z + .12], [-1.5, 1.17, z + .2]], .012, 10); K.b(m.black, -1.62, -1.38, .12, .16, z + .36, z + .44, .01);
    K.b(m.white, -1.88, -1.74, 1.08, 1.32, z, z + .1, .02); K.b(m.lampB, -1.84, -1.78, 1.12, 1.15, z + .1, z + .11, .006); K.b(m.white, -1.3, -1.02, 1.1, 1.42, z, z + .13, .025); K.b(m.cab, -1.28, -1.04, 1.1, 1.115, z + .03, z + .12, .004);
    K.b(m.st, -1.75, -1.36, 1.45, 1.95, z, z + .015, .006); K.b(m.mirror, -1.73, -1.38, 1.47, 1.93, z + .015, z + .02, .003); K.b(m.st, -2.0, -1.2, 2.06, 2.5, z, z + .012, .004); plate(g, TX.picto(), .78, .42, -1.6, 2.28, z + .013);
    K.lathe(m.white, [[0, 0], [.13, 0], [.14, .4], [.0, .4]], -.75, 0, z + .2, 24); K.lathe(m.white, [[0, .4], [.145, .4], [.14, .44], [0, .45]], -.75, 0, z + .2, 24); K.b(m.black, -.8, -.7, .02, .05, z + .32, z + .4, .006); }
  // behind the worker and visitor: tall shelf beside them (x -.5..0.2), pictogram sign above head height, clock, conduits
  { const x0 = -.55, x1 = .2, z = D.z0; for (const x of [x0, x1 - .03]) for (const zz of [z + .02, z + .42]) K.b(m.st, x, x + .03, 0, 1.9, zz, zz + .03, .006);
    for (const y of [.15, .6, 1.05, 1.5, 1.88]) K.b(m.st, x0, x1, y, y + .025, z + .02, z + .45, .006);
    for (let i = 0; i < 3; i++) K.b(m.card, x0 + .05 + i * .22, x0 + .23 + i * .22, .175, .4, z + .08, z + .4, .01); for (let i = 0; i < 4; i++) K.cyl(m.white, .06, .06, .12, x0 + .1 + i * .17, .685, z + .25, 'y', 18);
    for (let i = 0; i < 5; i++) K.b(i % 2 ? m.cabB : m.white, x0 + .05 + i * .13, x0 + .16 + i * .13, 1.075, 1.21, z + .1, z + .35, .012); K.b(m.crate, x0 + .05, x0 + .65, 1.525, 1.75, z + .05, z + .43, .01);
    K.b(m.st, .85, 2.05, 2.1, 2.76, z, z + .015, .006); plate(g, TX.picto(), 1.12, .6, 1.45, 2.43, z + .016);
    K.cyl(m.black, .2, .2, .05, 2.7, 3.0, z + .025, 'z', 40); K.cyl(m.white, .18, .18, .052, 2.7, 3.0, z + .03, 'z', 40); for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; K.add(m.black, new THREE.BoxGeometry(.012, i % 3 ? .025 : .045, .006).translate(0, .145, 0).rotateZ(a).translate(2.7, 3.0, z + .058)); }
    K.add(m.black, new THREE.BoxGeometry(.016, .1, .006).translate(0, .045, 0).rotateZ(-2.2).translate(2.7, 3.0, z + .062)); K.add(m.black, new THREE.BoxGeometry(.012, .14, .006).translate(0, .06, 0).rotateZ(.7).translate(2.7, 3.0, z + .064));
    for (const x of [.5, 3.35]) K.b(m.st, x - .03, x + .03, 1.2, 3.75, z, z + .05, .008); }
  const secHand = mesh(new THREE.BoxGeometry(.005, .16, .004).translate(0, .06, 0), m.red, false); secHand.position.set(2.7, 3.0, D.z0 + .068); g.add(secHand);
  // control cabinet with lamps, buttons and a big blank screen (x 3.6..5.0)
  { const x0 = 3.6, x1 = 5.0, z = D.z0; K.b(m.cab, x0, x1, .1, 2.0, z, z + .5, .02); K.b(m.black, x0 + .02, x1 - .02, 0, .1, z + .02, z + .46, .006); K.b(m.cab, x0 - .01, x1 + .01, 1.98, 2.06, z, z + .52, .02);
    K.b(m.cabB, x0 + .03, (x0 + x1) / 2 - .01, .14, 1.0, z + .5, z + .515, .008); K.b(m.cabB, (x0 + x1) / 2 + .01, x1 - .03, .14, 1.0, z + .5, z + .515, .008); for (const x of [(x0 + x1) / 2 - .06, (x0 + x1) / 2 + .06]) K.b(m.chrome, x - .01, x + .01, .5, .7, z + .515, z + .535, .006);
    K.b(m.black, x0 + .15, x1 - .15, 1.2, 1.82, z + .5, z + .53, .02); plate(g, TX.screen(), x1 - x0 - .38, .54, (x0 + x1) / 2, 1.51, z + .532, 0, .9);
    const lc = ['lampG', 'lampG', 'lampY', 'lampG', 'lampRd', 'lampB', 'lampG', 'lampY']; lc.forEach((k, i) => { const x = x0 + .2 + i * .14; K.cyl(m.stD, .026, .026, .015, x, 1.08, z + .51, 'z', 16); K.sph(m[k], .02, x, 1.08, z + .52, 1, 1, .6, 12); K.cyl(i % 3 ? m.black : m.cabB, .02, .02, .02, x, 1.12 - .17, z + .52, 'z', 14); });
    K.cyl(m.yellow, .05, .05, .02, x1 - .14, .82, z + .52, 'z', 20); K.cyl(m.red, .035, .03, .04, x1 - .14, .82, z + .54, 'z', 18);
    K.cyl(m.stD, .02, .02, .1, x0 + .2, 2.11, z + .25, 'y', 10); K.cyl(m.lampG, .03, .03, .06, x0 + .2, 2.19, z + .25, 'y', 16); K.cyl(m.lampY, .03, .03, .06, x0 + .2, 2.25, z + .25, 'y', 16); K.cyl(m.lampRd, .03, .03, .06, x0 + .2, 2.31, z + .25, 'y', 16); K.cyl(m.black, .032, .032, .02, x0 + .2, 2.35, z + .25, 'y', 16);
    K.b(m.st, x0 + .5, x0 + .7, 2.06, 3.75, z, z + .1, .01); }
  // packing supplies: pallet of carton boxes, crate stacks (x 5.4..7.3); crates beside the packer (z -1.0)
  { pallet(K, m, 6.55, -2.65); for (let l = 0; l < 3; l++) for (let i = 0; i < 3; i++) for (const dz of [-.2, .2]) K.b(m.card, 6.55 - .55 + i * .37, 6.55 - .2 + i * .37, .125 + l * .3, .12 + (l + 1) * .3, -2.65 + dz - .18, -2.65 + dz + .18, .012);
    for (let l = 0; l < 3; l++) for (let i = 0; i < 3; i++) for (const dz of [-.2, .2]) K.b(m.white, 6.55 - .55 + i * .37 + .08, 6.55 - .2 + i * .37 - .08, .125 + l * .3 + .12, .125 + l * .3 + .16, -2.65 + dz + .181, -2.65 + dz + .184, .001);
    for (let l = 0; l < 6; l++) crate(K, m, 5.5, l * .28, -2.9, 0, false); for (let l = 0; l < 5; l++) crate(K, m, 5.55, l * .28, -2.45, .06, l === 4, eggLo);
    for (let l = 0; l < 3; l++) crate(K, m, 5.75, l * .28, -1.0, PI / 2 + (l % 2) * .05, l === 2, eggLo); }
  // above head height behind the end table: first-aid box and glove dispenser; roller rack and pallet jack (x 9.8..11.6)
  { const z = D.z0; K.b(m.white, 7.95, 8.45, 2.05, 2.45, z, z + .14, .02); plate(g, TX.aid(), .16, .16, 8.2, 2.25, z + .141); K.b(m.white, 9.4, 9.7, 1.95, 2.1, z, z + .1, .015); K.b(m.cabB, 9.42, 9.68, 2.1, 2.2, z, z + .1, .015); K.b(m.st, 9.38, 9.72, 2.22, 2.25, z, z + .12, .006);
    const x0 = 9.9, x1 = 11.6; for (const x of [x0, x1 - .04]) for (const zz of [z + .02, z + .5]) K.b(m.st, x, x + .04, 0, 1.9, zz, zz + .04, .006); for (const y of [.12, .62, 1.12, 1.62]) K.b(m.st, x0, x1, y, y + .03, z + .02, z + .54, .008);
    const rr = rollerGeo(); for (const y of [.62, 1.12]) for (let i = 0; i < 4; i++) K.add(m.plas, rr.clone().rotateY(PI / 2).translate(x0 + .85, y + .055 + (i > 2 ? .045 : 0), z + .1 + i * .11 - (i > 2 ? .27 : 0)));
    for (let i = 0; i < 3; i++) K.b(m.card, x0 + .1 + i * .5, x0 + .5 + i * .5, 1.65, 1.88, z + .06, z + .46, .012); for (let i = 0; i < 4; i++) K.cyl(m.black, .07, .07, .06, x0 + .2 + i * .4, .18, z + .3, 'y', 20);
    const J = K.at(10.6, 0, 1.4, .5); for (const s of [-1, 1]) { J.b(m.orange, -.6, .55, .05, .1, s * .2 - .08, s * .2 + .08, .015); J.cyl(m.black, .04, .04, .06, .5, .04, s * .2, 'z', 14); }
    J.b(m.orange, -.72, -.55, .05, .35, -.28, .28, .03); J.cyl(m.red, .05, .05, .3, -.7, .45, 0, 'y', 16); J.cyl(m.black, .07, .07, .08, -.75, .07, 0, 'z', 18); J.pipe(m.black, [[-.7, .6, 0], [-.85, 1.0, 0], [-.88, 1.12, -.12], [-.88, 1.12, .12], [-.85, 1.0, 0]], .015, 8); }
  // foreground on the camera side (kept below y = 1.0): stainless bollards with a low rail and blue crate stacks near (0.5, 2.6) and (7.2, 2.6); an egg cart near x -2
  for (const [bx, cx] of [[.15, .75], [6.85, 7.45]]) { for (const x of [bx, bx - .9]) { K.cyl(m.st, .045, .045, .9, x, .45, 2.6, 'y', 20); K.cyl(m.yellow, .047, .047, .1, x, .7, 2.6, 'y', 20); K.sph(m.st, .045, x, .9, 2.6); K.cyl(m.stD, .09, .09, .015, x, .008, 2.6, 'y', 20); }
    K.cyl(m.st, .02, .02, .9, bx - .45, .82, 2.6, 'x', 12); for (let l = 0; l < 3; l++) crate(K, m, cx, l * .28, 2.65, .08 * (l - 1), l === 2, eggLo); crate(K, m, cx + .05, 0, 3.15, -.1, true, eggLo); }
  { const x = -2.0, z = 2.5; for (const y of [.15, .5, .85]) K.b(m.st, x - .4, x + .4, y, y + .025, z - .3, z + .3, .008); for (const sx of [-1, 1]) for (const sz of [-1, 1]) { K.b(m.st, x + sx * .38 - .015, x + sx * .38 + .015, .08, .95, z + sz * .28 - .015, z + sz * .28 + .015, .006); K.cyl(m.black, .04, .04, .03, x + sx * .36, .04, z + sz * .27, 'z', 14); }
    for (const y of [.175, .525, .875]) for (let i = 0; i < 2; i++) { K.b(m.pulp, x - .36 + i * .37, x - .02 + i * .37, y, y + .025, z - .2, z + .2, .006); if (y > .2) for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) K.add(m.eggS, eggLo.clone().translate(x - .32 + i * .37 + a * .08, y + .02 + EGG_L / 2 - .01, z - .14 + b * .09)); } }
  // floor in front of the line (main view): operator step, drain grate, puddles, wet-floor sign, coiled hose, a crate stack
  { K.b(m.st, 1.6, 2.6, 0, .15, .55, .95, .012); K.b(m.yellow, 1.6, 2.6, .12, .155, .93, .955, .006); for (let x = 1.66; x < 2.58; x += .07) for (let z = .6; z < .9; z += .07) K.b(m.stD, x, x + .035, .15, .156, z, z + .012, .002);
    for (const [gx, gz] of [[2.2, 1.7], [-.1, 1.45]]) { K.b(m.stD, gx, gx + .42, -.002, .004, gz, gz + .42, .004); for (let i = 0; i < 9; i++) K.b(m.black, gx + .03 + i * .044, gx + .05 + i * .044, -.002, .005, gz + .03, gz + .39, .001); }
    const pud = M.memo('plant_puddle', () => new THREE.MeshStandardMaterial({ color: C('#4d6c80'), roughness: .03, metalness: .1, envMapIntensity: 1.4 }));
    for (const [x, z, rx, rz] of [[1.9, 1.55, .38, .22], [3.1, 2.55, .52, .3], [-.3, 1.8, .3, .2], [4.6, 1.6, .4, .24], [-4.4, 1.5, .5, .3], [-6.2, 1.9, .45, .28]]) KN.add(pud, new THREE.CylinderGeometry(1, 1, .002, 28).scale(rx, 1, rz).translate(x, .001, z));
    const W = K.at(.7, 0, 1.75, .4); for (const s of [-1, 1]) W.add(m.yellow, G.boxUV(G.rbox(.3, .62, .012, .006, 1)).translate(0, .31, 0).rotateX(-s * .22).translate(0, 0, s * .14)); W.b(m.black, -.15, .15, .59, .63, -.025, .025, .008);
    const sp = plate(g, TX.slip(), .2, .2, .7, .38, 1.75); sp.position.copy(V3(0, .36, .0075).applyAxisAngle(V3(1, 0, 0), -.22).add(V3(0, 0, .14)).applyAxisAngle(V3(0, 1, 0), .4).add(V3(.7, 0, 1.75))); sp.rotation.set(-.22, .4, 0, 'YXZ');
    for (let i = 0; i < 4; i++) K.tor(m.hose, .26 - i * .035, .018, 3.7, .018 + (i % 2) * .02, 2.0, 'y', 32); K.pipe(m.hose, [[3.45, .02, 1.95], [3.5, .02, 1.3], [3.62, .1, .7], [3.68, .55, .5]], .018, 8); K.cyl(m.yellow, .025, .02, .14, 3.98, .025, 2.0, 'x', 10);
    crate(K, m, 4.4, 0, 2.3, .15, false); crate(K, m, 4.4, .28, 2.3, .1, true, eggLo); crate(K, m, 4.95, 0, 2.6, -.2, true, eggLo); }
  K.into(g); KN.into(g, false);

  // ── instanced eggs on the rollers, eggs standing in packs / nest / gripper, packs ──
  const CANDLE = { value: new THREE.Color(1.0, .42, .12).multiplyScalar(2.6) }, HEROX = { value: 0 };
  const eggM = new THREE.MeshStandardMaterial({ color: C('#f2ece2'), roughness: .5, metalness: 0, vertexColors: true });
  eggM.onBeforeCompile = sh => { sh.uniforms.uCandle = CANDLE; sh.uniforms.uHeroX = HEROX;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vEX; uniform float uHeroX;').replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef USE_INSTANCING\nvEX = instanceMatrix[3].x;\n#else\nvEX = uHeroX;\n#endif');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vEX; uniform vec3 uCandle;')
      .replace('#include <color_fragment>', '#include <color_fragment>\nfloat eWet = smoothstep(-6.4, -6.1, vEX) * (1. - smoothstep(-3.9, -3.4, vEX)); diffuseColor.rgb *= 1. - .07 * eWet;')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, .1, eWet);')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n{ float cg = smoothstep(.02, .16, vEX) * (1. - smoothstep(1.24, 1.38, vEX)); float nv = max(dot(normal, normalize(vViewPosition)), 0.); totalEmissiveRadiance += uCandle * cg * (.45 + .55 * nv * nv); }'); };
  eggM.customProgramCacheKey = () => 'plantEgg';
  const NEGG = 6 * NE, eggs = new THREE.InstancedMesh(egg, eggM, NEGG); eggs.castShadow = eggs.receiveShadow = true; eggs.frustumCulled = false; g.add(eggs);
  for (let i = 0; i < NEGG; i++) { const k = 1 - .06 * hh(i, 5); eggs.setColorAt(i, new THREE.Color(k, k * .995, k * .985)); }
  const NUP = 140, eggsUp = new THREE.InstancedMesh(eggUp, eggM, NUP); eggsUp.castShadow = eggsUp.receiveShadow = true; eggsUp.frustumCulled = false; g.add(eggsUp);
  const packs = new THREE.InstancedMesh(packGeo(), m.pack, 10); packs.frustumCulled = false; packs.renderOrder = 3; g.add(packs);
  // hero egg (row 5) with its hairline crack
  const heroM = mesh(egg, eggM), crackM = new THREE.MeshBasicMaterial({ color: new THREE.Color(.12, .1, .09) }); g.add(heroM); heroM.visible = false;
  { const pts = [], a0 = PI / 2 + (CRACK_X - XS) / .3; for (let i = 0; i <= 14; i++) { const z = -.026 + i * .0042, th = a0 + (i % 2 ? .1 : -.1) * (1 - Math.abs(i - 7) / 9), r = eggR(z) + .0009; pts.push([r * Math.cos(th), r * Math.sin(th), z]); }
    heroM.add(new THREE.Mesh(G.tube(pts, .0017, 5, false, .1), crackM)); }

  // ── mist (kit/steam.js, world coordinates): washer and UV tunnel ──
  const W = (x, y, z) => at(x, y, z).toArray();
  plume(ctx, { pos: W(-5.6, 1.0, .05), dir: [0, .12, .02], n: 22, life: 3.2, r0: .06, r1: .3, spread: .4, wind: [.04, 0, .03], lit: [1.15, 1.2, 1.25], dark: [.55, .6, .66], dens: .2, back: .3, seed: 3 });
  plume(ctx, { pos: W(-5.6, 1.38, .5), dir: [0, .1, .12], n: 14, life: 4, r0: .1, r1: .5, spread: .5, wind: [.03, .02, .04], lit: [1.1, 1.15, 1.2], dark: [.6, .64, .7], dens: .1, back: .3, seed: 5 });
  plume(ctx, { pos: W(-2.2, 1.06, .05), dir: [0, .06, .03], n: 14, life: 4, r0: .06, r1: .3, spread: .35, wind: [.02, 0, .03], lit: [1.1, .65, 1.6], dark: [.35, .22, .55], dens: .12, back: .2, seed: 7 });

  const env = roomEnv(ctx); ctx.envs.plant = env;

  // ── time ──
  const S = { t: 0, hit: o.hit ?? null, stamp: o.stamp ?? null, phi: 0, hs0: 1, hs1: 0 };
  const setHit = h => { S.hit = h ?? null; S.phi = CRACK_X - XS - EGG_V * (S.hit ?? 0); };
  const Uc = t => (t - (S.stamp ?? 0)) / PER + .6, nOf = t => { const u = Uc(t), f = Math.floor(u); return f + ease((u - f) / .4); };
  const setStamp = s => { S.stamp = s ?? null; if (S.stamp == null) { S.hs0 = 1; S.hs1 = 0; return; } let a = 1e9, b = -1e9; for (let t = S.stamp - .9; t <= S.stamp + 4.001; t += .02) { const n = nOf(t); a = Math.min(a, n); b = Math.max(b, n); }
    S.hs0 = Math.ceil(a - 3.7); S.hs1 = Math.floor(b - 2.3); };
  setHit(S.hit); setStamp(S.stamp);
  const hidden = s => s >= S.hs0 && s <= S.hs1;
  const eggS = (k, t) => S.phi + EGG_V * t - k * EGG_SP;
  const eggPos = (row, k, t = S.t) => V3(XS + mod(eggS(k, t), LEN), EGG_Y, ROWZ(row));
  const heroSlot = (t = S.t) => { if (S.stamp == null) return null; const sH = Math.round(nOf(S.stamp)) - 3; return V3(XP0 + (nOf(t) - sH) * SPP, BELT_Y, 0); };
  const tE = () => S.hit + T_EJ;
  const EJ = [V3(XEJ, EGG_Y, ROWZ(5)), V3(XEJ + .02, .96, .5), V3(XEJ + .04, .6, .86), V3(XEJ + .05, .25 + EGG_R, .95)];
  const EJL = [0]; for (let i = 1; i < 4; i++) EJL.push(EJL[i - 1] + EJ[i].distanceTo(EJ[i - 1]));
  const heroEgg = (t = S.t) => { if (S.hit == null) return null; if (t < tE()) return eggPos(5, 0, t); const p = clamp((t - tE()) / D_EJ), d = p * p * EJL[3]; let i = 1; while (i < 3 && EJL[i] < d) i++;
    const v = EJ[i - 1].clone().lerp(EJ[i], (d - EJL[i - 1]) / (EJL[i] - EJL[i - 1])); if (p >= 1) { const q = clamp((t - tE() - D_EJ) / .35); v.y += .028 * Math.abs(Math.sin(PI * q * 2)) * (1 - q); } return v; };
  const dm = new THREE.Object3D(), ZERO = new THREE.Matrix4().makeScale(0, 0, 0);
  for (let i = 0; i < NR; i++) { dm.position.set(-8.95 + i * .08, BELT_Y - .024, 0); dm.rotation.set(0, 0, 0); dm.updateMatrix(); rollers.setMatrixAt(i, dm.matrix); }
  const up = (im, i, x, y, z, ry = 0) => { dm.position.set(x, y, z); dm.rotation.set(0, ry, 0); dm.scale.setScalar(1); dm.updateMatrix(); im.setMatrixAt(i, dm.matrix); };

  function set(p = {}) {
    if (p.hit !== undefined && p.hit !== S.hit) setHit(p.hit); if (p.stamp !== undefined && p.stamp !== S.stamp) setStamp(p.stamp);
    const t = p.t ?? S.t; S.t = t; const heroOn = S.hit != null;
    // rollers spin (spool angle), eggs roll toward +X
    for (let i = 0; i < NR; i++) { dm.position.set(-8.95 + i * .08, BELT_Y - .024, 0); dm.rotation.set(0, 0, -t * 9); dm.scale.setScalar(1); dm.updateMatrix(); rollers.setMatrixAt(i, dm.matrix); } rollers.instanceMatrix.needsUpdate = true;
    for (let r = 0; r < 6; r++) for (let k = 0; k < NE; k++) { const s = eggS(k, t), x = XS + mod(s, LEN), i = r * NE + k;
      if (heroOn && r === 5 && k === 0 && Math.floor(s / LEN) === 0) { eggs.setMatrixAt(i, ZERO); continue; }
      dm.position.set(x, EGG_Y, ROWZ(r)); dm.rotation.set(0, 0, -(x - XS) / .3 + hh(i, 7) * 6); dm.scale.setScalar(1); dm.updateMatrix(); eggs.setMatrixAt(i, dm.matrix); } eggs.instanceMatrix.needsUpdate = true;
    // hero egg: on the belt until hit + .65, then flap, chute and bin
    const hs = heroOn ? Math.floor(eggS(0, t) / LEN) : -1; heroM.visible = heroOn && (hs >= 0 || t >= tE());
    if (heroM.visible) { const v = heroEgg(t), q = t < tE() ? 0 : clamp((t - tE()) / D_EJ); heroM.position.copy(v); heroM.rotation.set(q * 2.4, 0, -(Math.min(v.x, XEJ) - XS) / .3 - q * 3); HEROX.value = v.x;
      const lit = t >= S.hit - .15 && t < tE() + D_EJ; crackM.color.setRGB(...(lit ? [6, .45, .3] : [.12, .1, .09])); }
    const red = heroOn && t >= S.hit && t < tE() + .9; lampR.color.setRGB(...(red ? [3.4, .35, .3] : [.25, .05, .05])); lampG.color.setRGB(...(red ? [.04, .2, .06] : [.4, 3.2, .6]));
    flap.rotation.x = !heroOn ? 0 : t < tE() ? 0 : t < tE() + .12 ? 2.0 * ease((t - tE()) / .12) : t < tE() + .9 ? 2.0 : 2.0 * (1 - ease((t - tE() - .9) / .2));
    // hammers: each taps in its own phase; the hero's hammer (station 2, row 5) touches at `hit`
    const hp = .1 - fr((S.hit ?? 0) * HAM_F); hammers.forEach(({ pv, st, r }, i) => { const ph = st === 1 && r === 5 ? hp : hp + fr(i * .379 + .13), q = fr(t * HAM_F + ph); pv.rotation.z = -.085 * (q < .2 ? Math.sin(PI * q / .2) : 0); });
    brushes.forEach((b, i) => { b.rotation.z = (i ? -1 : 1) * t * 6; }); fan.rotation.y = t * 22; jetU.uT.value = t; secHand.rotation.z = -t * 2 * PI / 60;
    for (let i = 0; i < 80; i++) { const q = fr(t * 1.7 + hh(i, 3)); dm.position.set(-6.45 + hh(i, 1) * 1.75, 1.38 - q * q * .36, -.42 + hh(i, 2) * .84); dm.rotation.set(0, 0, 0); dm.scale.set(.004, .006 + q * .004, .004); dm.updateMatrix(); drops.setMatrixAt(i, dm.matrix); } drops.instanceMatrix.needsUpdate = true;
    // pack belt (indexed), packs, gripper, nest, printer
    const n = nOf(t), u = fr(Uc(t)); beltMap.offset.x = beltNrm.offset.x = -n * SPP / .2; let j = 0, e = 0;
    for (let s = Math.ceil(n - 4.2); s <= Math.floor(n + .3); s++) { if (hidden(s) || j >= 10) continue; const f = n - s; if (f > 4.2 || f < -.3) continue; const x = XP0 + f * SPP, y = BELT_Y + (f < 0 ? -f / .3 * .1 : 0); up(packs, j++, x, y, 0);
      if (f > 1.02 || (f > .98 && u >= .58)) for (const [ex, ez] of PACK_EGG) up(eggsUp, e++, x + ex, y + .005 + EGG_L / 2, ez); }
    for (; j < 10; j++) packs.setMatrixAt(j, ZERO); packs.instanceMatrix.needsUpdate = true;
    const skip = hidden(Math.floor(Uc(t))), HI = 1.25, LO = BELT_Y + .005 + EGG_L; let gx = XP0, gz = NEST_Z, gy = HI;
    if (u < .1) gy = HI + (LO - HI) * ease(u / .1); else if (u < .15) gy = LO; else if (u < .25) gy = LO + (HI - LO) * ease((u - .15) / .1);
    else if (u < .45) { const k = ease((u - .25) / .2); gx = XP0 + (X_FILL - XP0) * k; gz = NEST_Z * (1 - k); } else if (u < .58) { gx = X_FILL; gz = 0; gy = u < .55 ? HI + (LO - HI) * ease((u - .45) / .1) : LO; }
    else if (u < .68) { gx = X_FILL; gz = 0; gy = LO + (HI - LO) * ease((u - .58) / .1); } else if (u < .88) { const k = ease((u - .68) / .2); gx = X_FILL + (XP0 - X_FILL) * k; gz = NEST_Z * k; }
    bridge.position.set(gx, 1.84, 0); trolley.position.set(gx, 1.84, gz); head.position.set(gx, gy, gz);
    if (!skip && u >= .15 && u < .58) for (const [ex, ez] of PACK_EGG) up(eggsUp, e++, gx + ex, gy - EGG_L / 2, gz + ez);
    if (skip || u < .15 || u >= .75) { const dy = !skip && u >= .75 && u < .9 ? -.09 * (1 - ease((u - .75) / .15)) : 0; for (const [ex, ez] of PACK_EGG) up(eggsUp, e++, XP0 + ex, .955 + EGG_L / 2 + dy, NEST_Z + ez); }
    for (; e < NUP; e++) eggsUp.setMatrixAt(e, ZERO); eggsUp.instanceMatrix.needsUpdate = true;
    const s0 = S.stamp ?? 0, kk = Math.round((t - s0) / PER), d = t - (s0 + kk * PER), active = (S.stamp != null && kk === 0) || !hidden(kk - 2); let dy = .06;
    if (active) { if (d >= -.12 && d < 0) { const q = (d + .12) / .12; dy = .06 * (1 - q * q); } else if (d >= 0 && d < .067) dy = 0; else if (d >= .067 && d < .267) dy = .06 * ease((d - .067) / .2); }
    printer.position.set(X_PR, LID_Y + dy, 0);
  }

  const anchors = { beltY: BELT_Y, wash: [-5.6, 1.05, 0], uv: [-2.2, 1.05, 0], candle: [.7, 1.0, 0], crack: [CRACK_X, 1.0, ROWZ(5)], chute: [XEJ + .03, .78, .68], bin: [XEJ + .04, .25, .95],
    printer: [X_PR, LID_Y, 0], endSpot: [8.6, BELT_Y, .05], worker: [1.2, 0, -1.15], visitor: [2.3, 0, -1.2], worker2: [8.0, 0, -1.05], visitor2: [9.0, 0, -.95], flap: [XEJ, .95, .47] };
  const api = { group: g, ORIGIN, at, anchors, views: VIEWS, eggPos, heroSlot, heroEgg, set,
    cam: v => { const c = VIEWS[v] || VIEWS[0]; return { pos: at(...c.pos).toArray(), look: at(...c.look).toArray(), fov: c.fov }; },
    state(name = 'plant') { ctx.envs.plant = env; ctx.setState(name, false, true); if (name === 'plant') api.shadowAt(); },
    // shadow map over the room (default: whole room, half 12.5 m). A shot can tighten it: shadowAt(cx, half) with cx = local x of the centre. Call AFTER ctx.setState.
    shadowAt(cx = .5, half = 12.5) { const s = ctx.sun, c = s.shadow.camera, ctr = [cx, 1.2, .5]; ctx.setShadowCenter(ORIGIN.x + ctr[0], ORIGIN.z + ctr[2]); s.target.position.copy(at(...ctr)); s.position.copy(ctx.sunDir).multiplyScalar(110).add(s.target.position);
      s.target.updateMatrixWorld(); s.updateMatrixWorld(); Object.assign(c, { left: -half, right: half, top: half, bottom: -half, near: 95, far: 125 }); c.updateProjectionMatrix(); s.shadow.bias = -.0004; s.shadow.normalBias = .012; } };
  set({ t: 0 }); api.buildMs = Math.round(performance.now() - T0); return api;
}

// demo: ?m=sets/plant_demo (or sets/plant) &v=0..4 view, &hit=1.8 &stamp=2.5, &p=0 hides the scale figure (the plant worker at anchors.worker)
export async function demo(ctx) {
  const Q = ctx.Q, hit = Q.has('hit') ? +Q.get('hit') : 1.8, stamp = Q.has('stamp') ? +Q.get('stamp') : 2.5, v = Math.max(0, Math.min(4, Math.floor(+(Q.get('v') || 0))));
  const P = await build(ctx, { hit, stamp }); P.state();
  let fig = null, R6 = null; if (Q.get('p') !== '0') { R6 = await import('../cast/figure.js'); const C6 = await import('../cast/costumes_oeufs.js'); fig = R6.make(ctx, C6.CAST_OEUFS.ouvriere); }
  window.PLANT_INFO = { buildMs: P.buildMs, anchors: P.anchors };
  return { dur: 3, update(t) { P.set({ t, hit, stamp }); const c = P.cam(v); ctx.setCam(c.pos, c.look, c.fov); ctx.setFocus(4, { max: 0 });
    if (fig) fig.draw({ ...R6.stand(fig.G, P.at(...P.anchors.worker).toArray(), PI / 2, t), E: R6.expr('calm') }, { t }); } };
}
