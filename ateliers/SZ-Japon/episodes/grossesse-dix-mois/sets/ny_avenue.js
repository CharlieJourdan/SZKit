// sets/ny_avenue.js: a New York avenue sidewalk by day, COMPOSED from the catalog: the street of the newspaper block (sets/news.js with street only: walk-ups with
// fire escapes, shops with awnings, street lamps, hydrants, trees), the skyline ring (sets/skyline.js) and the city sky (world/sky_city.js, preset 'morning').
// Added here for New York only: 4 yellow taxis (props/cars.js repainted: yellow body, roof light, checker band) driving as a pure function of t, a hot-dog cart with
// an umbrella, a steaming manhole (kit/steam.js), a row of small flags on a building front, a mailbox and a newspaper box near the hero, three shops PIZZA / BAGELS /
// DELI (sign board, blade sign, striped awning; kit/letter.js). Every other shop sign of the catalog street is covered by a blank painted board (no other lettering).
// Units: metres, Y up. The whole set stands far from the other sets: block origin ORIGIN = [0, −0.15, 12000], rotated by π (so the sun of 'sky_city_morning' lights the
// shop fronts behind the hero); the sidewalk top is world y = 0. "Block-local" coordinates below are those of sets/news_street.js (street along X, south sidewalk z 28…32,
// roadway 16…28); toWorld(x, y, z) = [−x, y − 0.15, 12000 − z].
// API
//   build(ctx, o) → { group, update(t), anchors, enter(), news, skyline, taxis, toWorld }      o.t0: time offset of the traffic (update(t) drives with t − t0), o.skyline: false = no ring
//     group: ONE THREE.Group (added to ctx.scene) that holds everything of this set (hide the place with group.visible = false)
//     anchors (WORLD): hero [x, 0, z] (south sidewalk, shop front behind, the avenue running into depth on the camera's left) · walk(s) → [x, 0, z] along the sidewalk toward
//       the camera (s 0…1, passes the hero spot at s ≈ .86, from 18 m behind it) · cam.medium / cam.wide / cam.curb = [x, y, z, tx, ty, tz, fov] · cart, mailbox, newsbox, manhole, lamp [x, y, z]
//       · heroYaw (rotation.y that faces the medium camera) · shadow { cx, cz, half, dist, near, far } (the shadow window of the three views)
//     update(t): taxis and the street's cars drive, wheels turn, flags sway (pure functions of t). The traffic is laid out for t − t0 in 0…3 s: one taxi leaves into depth,
//       one comes toward the camera, both inside the medium frame for the first 1.6 s; a taxi passes the curb camera at t − t0 = 2.
//     enter(): shows the group and re-applies this set's light state, sky and shadow window (call it each time the film comes back to this place)
//   assemble(ctx, o) → the same + sky: adds the sky dome (inside group), bakes its light and sets the state 'ny_avenue' (= 'sky_city_morning' of world/sky_city.js with only the sun moved, see SUN; post and exposure untouched)
//   demo(ctx): ?m=sets/ny_avenue, three 9:16 views: t 0 = medium (4 m in front of the hero spot, 1.1 m high, fov 44), t 1 = wide (7 m, 1.6 m), t 2 = low from the curb, a taxi passing.
// Seeded, no Math.random. No characters (the film adds them).
import * as THREE from 'three';
import * as M from '../kit/mat.js';
import * as LT from '../kit/letter.js';
import { plume } from '../kit/steam.js';
import { hash } from './news_kit.js';
import { build as buildNews } from './news.js';
import { build as buildSkyline } from './skyline.js';
import { car } from '../props/cars.js';

const PI = Math.PI, TAU = PI * 2, G = M.G;
export const ORIGIN = [0, -.15, 12000], ROT = PI, STATE = 'ny_avenue', BASE_STATE = 'sky_city_morning';
// sun of the state 'ny_avenue' (a copy of 'sky_city_morning' with only the sun moved: 48° high, along the avenue from behind the camera's left, so the roadway, the sidewalk and the hero are in the sun)
export const SUN = new THREE.Vector3(.62, .74, .26).normalize();
const SW = .15;                                                   // sidewalk top (block-local y)
export const toWorld = (x, y, z) => [ORIGIN[0] - x, y + ORIGIN[1], ORIGIN[2] - z];
const HERO = [61.5, 30.55], YAW = 9 * PI / 180;                      // hero spot (block-local x, z); the camera axis is turned 9° from the sidewalk axis toward the roadway
const camL = (d, h) => [HERO[0] - d * Math.cos(YAW), SW + h, HERO[1] + d * Math.sin(YAW)];
const cam7 = (p, l, fov) => [...toWorld(...p), ...toWorld(...l), fov];
export const CAMS = {
  medium: cam7(camL(4, 1.1), [HERO[0], SW + 1.5, HERO[1]], 44),
  wide: cam7(camL(7, 1.6), [HERO[0], SW + 1.5, HERO[1]], 44),
  curb: cam7([68.5, SW + .42, 27.72], [84, 1.05, 24.3], 50),
};
export const SHADOW = { cx: toWorld(80, 0, 27)[0], cz: toWorld(80, 0, 27)[2], half: 42, dist: 130, near: 5, far: 280 };
const cv = (w, h, f) => { const c = LT.canvas(w, h); f(c.getContext('2d'), w, h); return c; };
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// ── the lots of a house row of sets/news_street.js (same seeded draws as its row()), to know where the shop signs are ──
const SHOP_COL = ['#2f5d4a', '#23395b', '#9e2a22', '#5b3a29', '#1f6f6a', '#6b7f3a', '#b2402a', '#7a5530', '#33424f', '#2d2d33', '#3d6d9a', '#8a2f3f'];
function planRow(mk, xa, xb, zf, out, seed) {
  const R = mk(seed), dir = Math.sign(xb - xa), lots = []; let x = xa;
  while (dir * (xb - x) > 6) {
    const w = Math.min(dir * (xb - x), 13 + R() * 14), s = R(), style = s < .45 ? 'walkup' : s < .75 ? 'office' : s < .9 ? 'modern' : 'low';
    const a = Math.min(x, x + dir * w), b = Math.max(x, x + dir * w), sd = seed * 31 + lots.length;
    R(); R(); R();                                                 // palette, floors, depth
    if (style === 'walkup') { if (R() < .6) R(); }                 // fire escape
    if (style === 'walkup' || style === 'office') R();             // water tank
    R(); if (style === 'walkup') R();                              // lit windows, frame colour
    const gh = style === 'office' ? 5 : 4.2, n = Math.max(1, Math.round((b - a) / 9)), sw = (b - a) / n, shops = [];
    for (let i = 0; i < n; i++) shops.push({ a: a + i * sw, b: a + (i + 1) * sw, sw, gh, zf, out, ci: Math.floor(hash(sd, i) * 12), w: Math.min(sw - 1.2, 5.2) });
    lots.push({ x0: a, x1: b, gh, zf, out, style, shops }); x += dir * (w + (R() < .25 ? 1.5 : 0));
  }
  return lots;
}

// ── textures ──
const boardTex = (col, word, W = 1024, H = 112) => LT.tex(cv(W, H, g => { g.fillStyle = col; g.fillRect(0, 0, W, H); LT.mottle(g, 0, 0, W, H, { cell: 60, a: .22, seed: col.charCodeAt(2) + (word ? word.length : 0) });
  g.strokeStyle = 'rgba(244,234,208,.85)'; g.lineWidth = 4; g.strokeRect(12, 12, W - 24, H - 24);
  if (word) LT.type(g, word, W / 2, H / 2 + 2, { font: LT.F.slab, weight: 700, size: H * .6, maxW: W * .7, sp: 10, fill: '#f6ecd2', fill2: '#e6d3a4', line: '#24170e', lw: .03, block: { col: '#24170e', n: 4 }, sheen: .15 });
  else { LT.rule(g, W * .3, W * .7, H / 2, { col: 'rgba(244,234,208,.8)', lw: 3, d: 10 }); }
  LT.grime(g, 0, 0, W, H, { a: .16, seed: 3, streaks: 8, stains: 2 }); }));
const bladeTex = (col, word) => LT.tex(cv(512, 336, (g, W, H) => { g.fillStyle = col; g.fillRect(0, 0, W, H); LT.mottle(g, 0, 0, W, H, { cell: 50, a: .2, seed: word.length * 7 });
  g.strokeStyle = '#f4ead0'; g.lineWidth = 6; g.beginPath(); g.roundRect(18, 18, W - 36, H - 36, 22); g.stroke();
  LT.type(g, word, W / 2, H / 2, { font: LT.F.slab, weight: 700, size: 150, maxW: W - 90, fill: '#f8efd6', fill2: '#ecd9a8', line: '#24170e', lw: .035, block: { col: '#24170e', n: 5 } });
  LT.star(g, W / 2, 52, 14); g.fillStyle = '#f0c23a'; g.fill(); LT.star(g, W / 2, H - 52, 14); g.fill(); }));
const stripeTex = (c0, c1, n = 2) => { const t = LT.tex(cv(128 * n, 128, (g, W, H) => { for (let i = 0; i < n * 2; i++) { g.fillStyle = i % 2 ? c1 : c0; g.fillRect(i * 64, 0, 64, H); } LT.mottle(g, 0, 0, W, H, { cell: 28, a: .14, seed: 9 });
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, 'rgba(0,0,0,.12)'); gr.addColorStop(.5, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.16)'); g.fillStyle = gr; g.fillRect(0, 0, W, H); }), { repeat: true }); return t; };
const scallopTex = (c0, c1) => LT.tex(cv(256, 64, (g, W, H) => { for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? c1 : c0; g.fillRect(i * 64, 0, 64, 30); g.beginPath(); g.arc(i * 64 + 32, 28, 32, 0, PI); g.fill(); } }), { repeat: true });
const checkerTex = () => { const t = LT.tex(cv(256, 32, (g, W, H) => { g.fillStyle = '#f4f1e6'; g.fillRect(0, 0, W, H); g.fillStyle = '#141416'; for (let i = 0; i < 16; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2) g.fillRect(i * 16, j * 16, 16, 16); })); t.magFilter = THREE.NearestFilter; return t; };
const flagTex = () => LT.tex(cv(256, 160, (g, W, H) => { for (let i = 0; i < 13; i++) { g.fillStyle = i % 2 ? '#f2efe6' : '#b22234'; g.fillRect(0, i * H / 13, W, H / 13 + 1); }
  g.fillStyle = '#2c3a78'; g.fillRect(0, 0, W * .42, H * 7 / 13); g.fillStyle = '#f2efe6'; for (let j = 0; j < 5; j++) for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(10 + i * 17.5 + (j % 2) * 4, 9 + j * 17, 3, 0, 7); g.fill(); }
  LT.mottle(g, 0, 0, W, H, { cell: 30, a: .12, seed: 4 }); }));
const pageTex = () => LT.tex(cv(128, 160, (g, W, H) => { const Q = LT.rng(12); g.fillStyle = '#ece4cf'; g.fillRect(0, 0, W, H); g.fillStyle = '#1e1b18'; g.fillRect(10, 10, W - 20, 16); g.fillStyle = '#6f6a62'; g.fillRect(10, 36, 58, 44);
  g.fillStyle = 'rgba(40,36,32,.7)'; for (let y = 36; y < 150; y += 7) { if (y < 82) g.fillRect(76, y, 30 + Q() * 12, 3); else { g.fillRect(10, y, 44 + Q() * 8, 3); g.fillRect(64, y, 44 + Q() * 8, 3); } } }));
const manholeTex = () => LT.tex(cv(256, 256, (g, W, H) => { g.fillStyle = '#4b4743'; g.fillRect(0, 0, W, H); LT.mottle(g, 0, 0, W, H, { cell: 40, a: .3, seed: 2 }); g.strokeStyle = '#2a2826'; g.lineWidth = 6;
  for (const r of [118, 92, 30]) { g.beginPath(); g.arc(128, 128, r, 0, 7); g.stroke(); } g.fillStyle = '#2f2c2a'; for (let a = 0; a < 16; a++) for (const r of [48, 70]) { g.beginPath(); g.arc(128 + Math.cos(a / 16 * TAU) * r, 128 + Math.sin(a / 16 * TAU) * r, 6, 0, 7); g.fill(); }
  g.fillStyle = '#1a1817'; for (const [x, y] of [[128, 20], [128, 236]]) { g.beginPath(); g.roundRect(x - 14, y - 6, 28, 12, 6); g.fill(); } }));

// quad strip helper: non-indexed triangles with uv
function quads(list) { const P = [], U = []; for (const [a, b, c, d, u0 = 0, u1 = 1] of list) { P.push(...a, ...b, ...c, ...a, ...c, ...d); U.push(u0, 1, u1, 1, u1, 0, u0, 1, u1, 0, u0, 0); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.computeVertexNormals(); return g; }

// ── props (origin on the ground, built in metres) ──
function hotdogCart() {
  const g = new THREE.Group(), steel = M.steel(.4), red = M.paint('#c22a22', { rough: .4 }), yel = M.paint('#f0c020', { rough: .4 }), dark = M.matte('#1d1d20', .8), iron = M.iron(.5);
  const add = (geo, mat, ...p) => { const m = G.mesh(geo, mat, ...p); g.add(m); return m; };
  add(G.rbox(1.5, .34, .74, .03), steel, 0, .86, 0); add(G.rbox(1.52, .3, .76, .025), red, 0, .56, 0); add(G.rbox(1.535, .05, .775, .012), yel, 0, .7, 0);
  add(G.rbox(1.64, .04, .88, .015), steel, 0, 1.045, 0);
  for (const x of [-.44, .04]) { add(G.rbox(.42, .03, .36, .012), steel, x, 1.08, -.14); add(new THREE.SphereGeometry(.024, 12, 8), dark, x, 1.11, -.14); }
  add(G.rbox(1.36, .025, .24, .01), steel, 0, .97, .54); for (const x of [-.6, .6]) add(G.rbox(.03, .16, .22, .008), iron, x, .9, .5);
  add(G.rbox(.34, .05, .22, .012), steel, .5, 1.09, -.12); for (let i = 0; i < 4; i++) add(G.rbox(.065, .05, .17, .022), M.matte('#d9a760', .8), .39 + i * .075, 1.135, -.12);
  for (const [x, c] of [[-.5, '#c8281e'], [-.4, '#e9b81c'], [-.3, '#c8281e']]) { add(new THREE.CylinderGeometry(.032, .034, .15, 12), M.paint(c, { rough: .5 }), x, 1.06, .54); add(new THREE.ConeGeometry(.02, .06, 10), M.paint(c, { rough: .5 }), x, 1.165, .54); }
  add(G.rbox(.14, .1, .12, .01), dark, .2, 1.035, .54); add(G.rbox(.3, .26, .3, .03), M.paint('#2a62b0', { rough: .5 }), .52, .56, .54); add(G.rbox(.32, .04, .32, .015), M.matte('#f1eee6', .6), .52, .71, .54);
  for (const sz of [-1, 1]) { add(new THREE.TorusGeometry(.25, .045, 10, 28), dark, -.4, .295, sz * .44); add(new THREE.CylinderGeometry(.21, .21, .03, 20), steel, -.4, .295, sz * .44, PI / 2, 0, 0);
    add(new THREE.CylinderGeometry(.05, .05, .08, 12), iron, -.4, .295, sz * .44, PI / 2, 0, 0); }
  add(new THREE.CylinderGeometry(.018, .018, .9, 8), iron, -.4, .295, 0, PI / 2, 0, 0);
  add(new THREE.CylinderGeometry(.022, .022, .4, 8), iron, .62, .21, 0); add(new THREE.CylinderGeometry(.07, .07, .04, 14), dark, .62, .07, 0, PI / 2, 0, 0);
  add(G.tube([[.76, .92, -.3], [1.0, 1.0, -.3], [1.0, 1.0, .3], [.76, .92, .3]], .016, 8), steel);
  add(G.lathe([[0, 0], [.14, 0], [.15, .04], [.15, .34], [.1, .42], [.04, .45], [.04, .5], [0, .5]], 18), M.paint('#e9e6dc', { rough: .5 }), -.9, .3, -.12); add(G.rbox(.3, .02, .3, .008), iron, -.9, .29, -.12);
  // umbrella: pole, striped canopy with a valance, ribs
  const ux = -.15, uz = -.2, cloth = new THREE.MeshStandardMaterial({ map: stripeTex('#c8281e', '#f0c020', 8), roughness: .85, side: THREE.DoubleSide });
  add(new THREE.CylinderGeometry(.02, .02, 1.56, 8), steel, ux, 1.06 + .78, uz);
  const cone = add(new THREE.ConeGeometry(1.15, .42, 16, 1, true), cloth, ux, 2.42, uz); const val = add(new THREE.CylinderGeometry(1.15, 1.15, .16, 16, 1, true), cloth, ux, 2.13, uz);
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + TAU / 16; add(G.tube([[ux, 2.5, uz], [ux + Math.cos(a) * 1.13, 2.2, uz + Math.sin(a) * 1.13]], .008, 6), iron); }
  add(new THREE.SphereGeometry(.035, 12, 8), yel, ux, 2.65, uz);
  g.userData.soft = [cone, val];
  return g;
}
function mailbox() {
  const g = new THREE.Group(), blue = M.paint('#20509e', { rough: .42, coat: .6 }), dk = M.paint('#173c7a', { rough: .45, coat: .5 }), iron = M.iron(.55);
  const add = (geo, mat, ...p) => { const m = G.mesh(geo, mat, ...p); g.add(m); return m; };
  add(G.rbox(.54, .72, .5, .03), blue, 0, .22 + .36, 0);
  add(new THREE.CylinderGeometry(.25, .25, .54, 24, 1, false, 0, PI), blue, 0, .94, 0, 0, 0, PI / 2).rotation.set(PI / 2, PI / 2, 0, 'YXZ');
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(G.rbox(.05, .24, .05, .01), dk, sx * .22, .12, sz * .2);
  add(G.rbox(.44, .2, .03, .012), dk, 0, 1.0, .25); add(G.tube([[-.1, 1.08, .27], [-.1, 1.1, .31], [.1, 1.1, .31], [.1, 1.08, .27]], .01, 6), M.steel(.3));
  const plate = new THREE.MeshStandardMaterial({ map: LT.tex(cv(128, 96, (c, W, H) => { c.fillStyle = '#eee9dc'; c.fillRect(0, 0, W, H); c.fillStyle = '#20509e'; c.fillRect(10, 14, W - 20, 12); c.fillRect(10, 36, W - 50, 6); c.fillRect(10, 50, W - 36, 6); c.fillStyle = '#c22a22'; c.fillRect(10, 70, W - 20, 10); })), roughness: .6 });
  add(new THREE.PlaneGeometry(.26, .19), plate, 0, .62, .252); add(G.rbox(.56, .03, .52, .01), dk, 0, .235, 0); add(G.rbox(.3, .03, .3, .01), iron, 0, .015, 0);
  return g;
}
function newsbox() {
  const g = new THREE.Group(), yel = M.paint('#e7b416', { rough: .42, coat: .6 }), dk = M.paint('#b98a0c', { rough: .45, coat: .5 }), steel = M.steel(.35);
  const add = (geo, mat, ...p) => { const m = G.mesh(geo, mat, ...p); g.add(m); return m; };
  add(G.rbox(.4, .03, .36, .01), M.iron(.5), 0, .015, 0); add(G.rbox(.1, .46, .1, .015), dk, 0, .25, 0);
  add(G.rbox(.5, .68, .42, .03), yel, 0, .48 + .34, 0); add(G.rbox(.53, .06, .45, .02), dk, 0, 1.18, 0); add(G.rbox(.3, .1, .2, .02), yel, 0, 1.25, -.05);
  add(G.rbox(.4, .46, .02, .008), M.matte('#1a1c20', .35), 0, .8, .21); add(new THREE.PlaneGeometry(.32, .4), new THREE.MeshStandardMaterial({ map: pageTex(), roughness: .8 }), 0, .8, .2215);
  add(G.rbox(.1, .12, .04, .01), steel, .16, 1.09, .215); add(G.tube([[-.12, .54, .215], [-.12, .56, .25], [.12, .56, .25], [.12, .54, .215]], .009, 6), steel);
  return g;
}

export async function build(ctx, o = {}) {
  await LT.ready(); await import('../world/sky_city.js');          // registers 'sky_city_morning'
  const ST = ctx.L.STATES; if (!ST[STATE]) ST[STATE] = { ...ST[BASE_STATE], sun: SUN.clone(), label: 'New York avenue, morning: sky_city_morning with the sun 48° high along the avenue' };
  const group = new THREE.Group(); group.name = 'nyAvenue'; ctx.scene.add(group);
  // ── catalog: the newspaper block's street (interiors off) and the skyline ring around it ──
  const news = await buildNews(ctx, { origin: ORIGIN, rot: ROT, press: false, room: false });
  group.add(news.group);
  let skyline = null;
  if (o.skyline !== false) { skyline = await buildSkyline(ctx, { origin: ORIGIN, rot: ROT, seed: 54, clear: [[-178, 178, -82, 100]] }); group.add(skyline.group); }
  // own additions live in the block's frame (block-local coordinates)
  const P = new THREE.Group(); P.name = 'nyProps'; P.position.set(...ORIGIN); P.rotation.y = ROT; group.add(P); P.updateMatrixWorld(true);
  const put = (obj, x, y, z, ry = 0) => { obj.position.set(x, y, z); obj.rotation.y = ry; P.add(obj); return obj; };
  const anim = [], anchors = {};

  // ── shop signs: every catalog sign is covered by a painted board; the three shops behind the hero are PIZZA, BAGELS, DELI ──
  const mk = s => ctx.util.rng(s);
  const rows = [planRow(mk, 28, 160, 32, -1, 12), planRow(mk, -28, -160, 32, -1, 11), planRow(mk, -24.2, -160, 12, 1, 13), planRow(mk, 62, 160, 12, 1, 14)];
  const east = rows[0].flatMap(l => l.shops).sort((a, b) => a.a - b.a), named = east.filter(s => s.a + .22 >= HERO[0] + .8).slice(0, 3);
  const WORDS = [['PIZZA', '#a8321f', ['#c8281e', '#f1e7cf']], ['BAGELS', '#2f5d4a', ['#2f6a4c', '#f1e7cf']], ['DELI', '#23395b', ['#c8281e', '#f0c020']]];
  const blanks = SHOP_COL.map(() => []), boardAt = (s, w, h, d) => { const g = new THREE.BoxGeometry(w, h, d); g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3((s.a + s.b) / 2, s.gh - .28, s.zf + s.out * (.07 + d / 2)), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, s.out > 0 ? 0 : PI, 0)), new THREE.Vector3(1, 1, 1))); return g; };
  for (const s of rows.flat().flatMap(l => l.shops)) if (!named.includes(s)) blanks[s.ci].push(boardAt(s, s.w + .24, .6, .06));
  blanks.forEach((list, i) => { if (!list.length) return; const m = new THREE.Mesh(G.merge(list), new THREE.MeshStandardMaterial({ map: boardTex(SHOP_COL[i], null), roughness: .7 })); m.castShadow = m.receiveShadow = true; P.add(m); });
  named.forEach((s, i) => { const [word, col, st] = WORDS[i], out = s.out, zf = s.zf, Z = w => zf + out * w, ry = out > 0 ? 0 : PI;
    const m = new THREE.Mesh(boardAt(s, s.w + .3, .66, .07), new THREE.MeshStandardMaterial({ map: boardTex(col, word), roughness: .65 })); m.castShadow = m.receiveShadow = true; P.add(m);
    // blade sign on the pier (read along the sidewalk), iron bracket
    const bx = s.a + .22, by = s.gh + .78, blade = LT.board({ w: .98, h: .64, d: .05, r: .05, map: bladeTex(col, word), edge: M.iron(.5), both: true, frame: { mat: M.brass(.4), w: .03, d: .012 } });
    put(blade, bx, by, Z(.72), PI / 2); const br = G.mesh(G.tube([[bx, by + .46, Z(.02)], [bx, by + .46, Z(1.24)]], .016, 6), M.iron(.5)); P.add(br);
    P.add(G.mesh(G.tube([[bx, by + .05, Z(.02)], [bx, by + .44, Z(.5)]], .012, 6), M.iron(.5))); for (const w of [.4, 1.04]) P.add(G.mesh(G.tube([[bx, by + .46, Z(w)], [bx, by + .33, Z(w)]], .008, 5), M.iron(.5)));
    // striped awning with a scalloped valance over the shop window
    const a = s.a + .42, b = s.b - .42, y0 = s.gh - .52, y1 = s.gh - 1.3, d = 1.62, n = (b - a) / .9, cloth = new THREE.MeshStandardMaterial({ map: stripeTex(st[0], st[1], 1), roughness: .88, side: THREE.DoubleSide });
    const sc = new THREE.MeshStandardMaterial({ map: scallopTex(st[0], st[1]), roughness: .88, side: THREE.DoubleSide, alphaTest: .5 });
    const top = new THREE.Mesh(quads([[[a, y1, Z(d)], [b, y1, Z(d)], [b, y0, Z(.03)], [a, y0, Z(.03)], 0, n], [[a, y1, Z(.03)], [a, y1, Z(d)], [a, y0, Z(.03)], [a, y0, Z(.03)], 0, 1.8], [[b, y1, Z(d)], [b, y1, Z(.03)], [b, y0, Z(.03)], [b, y0, Z(.03)], 0, 1.8]]), cloth);
    const vl = new THREE.Mesh(quads([[[a, y1 - .3, Z(d)], [b, y1 - .3, Z(d)], [b, y1, Z(d)], [a, y1, Z(d)], 0, n / 2]]), sc);
    for (const q of [top, vl]) { q.castShadow = q.receiveShadow = true; P.add(q); }
    P.add(G.mesh(G.tube([[a, y1, Z(d)], [b, y1, Z(d)]], .014, 6), M.iron(.5))); for (const x of [a, b]) P.add(G.mesh(G.tube([[x, y1 - .5, Z(.03)], [x, y1, Z(d)]], .012, 6), M.iron(.5)));
  });
  anchors.shops = named.map((s, i) => ({ word: WORDS[i][0], pos: toWorld((s.a + s.b) / 2, SW, s.zf) }));

  // ── a row of small flags on the building front behind the hero (poles at 40°, cloth swaying) ──
  { const ft = new THREE.MeshStandardMaterial({ map: flagTex(), roughness: .85, side: THREE.DoubleSide }), lot = x => rows[0].find(l => x >= l.x0 && x <= l.x1) || rows[0][0], c40 = Math.cos(.7), s40 = Math.sin(.7);
    for (let i = 0; i < 6; i++) { const x = 78 + i * 2.2, l = lot(x), y = l.gh + .34, z0 = 31.96;
      P.add(G.mesh(G.tube([[x, y, z0], [x, y + 1.75 * s40, z0 - 1.75 * c40]], .017, 6), M.steel(.35))); P.add(G.mesh(new THREE.SphereGeometry(.035, 10, 8), M.brass(.3), x, y + 1.77 * s40, z0 - 1.77 * c40)); P.add(G.mesh(G.rbox(.09, .12, .06, .012), M.iron(.5), x, y, z0 + .01));
      const geo = new THREE.PlaneGeometry(.95, .6, 10, 6), flag = new THREE.Mesh(geo, ft), base = geo.attributes.position.array.slice(); flag.castShadow = true;
      // plane: u along the pole from the tip inward, v hanging down; laid out in block-local space
      const tip = [x, y + 1.72 * s40, z0 - 1.72 * c40];
      anim.push(t => { const p = geo.attributes.position; for (let k = 0; k < p.count; k++) { const u = base[k * 3] / .95 + .5, v = .5 - base[k * 3 + 1] / .6, w = Math.sin(t * 2.6 + i * 1.7 - v * 3.2 - u * 1.4) * .05 * (.25 + v);
        p.setXYZ(k, tip[0] + w, tip[1] - u * .95 * s40 - v * .6, tip[2] + u * .95 * c40 + w * .3); } p.needsUpdate = true; geo.computeVertexNormals(); });
      flag.frustumCulled = false; P.add(flag); } }

  // ── street furniture near the hero: hot-dog cart, mailbox, newspaper box ──
  const cart = put(hotdogCart(), 65.2, SW, 29.25, 0); anchors.cart = toWorld(65.2, SW, 29.25);
  put(mailbox(), 67.2, SW, 28.85, .3); anchors.mailbox = toWorld(67.2, SW, 28.85);
  put(newsbox(), 68.1, SW, 28.8, .2); anchors.newsbox = toWorld(68.1, SW, 28.8);
  anchors.lamp = toWorld(75, SW, 28.55); anchors.tree = toWorld(63, SW, 29.7);

  // ── steaming manhole on the roadway ──
  { const mx = 76, mz = 25.2, w = toWorld(mx, 0, mz);
    const cover = new THREE.Mesh(new THREE.CircleGeometry(.36, 32), new THREE.MeshStandardMaterial({ map: manholeTex(), roughness: .55, metalness: .5 })); cover.rotation.x = -PI / 2; cover.position.set(mx, .018, mz); cover.receiveShadow = true; P.add(cover);
    const ring = G.mesh(new THREE.TorusGeometry(.38, .025, 8, 32), M.iron(.6), mx, .012, mz, PI / 2, 0, 0); P.add(ring);
    for (const [seed, n, life, r1, dens] of [[3, 30, 5.5, 1.5, .5], [8, 16, 3.2, .7, .42]]) { const pl = plume(ctx, { pos: [w[0], w[1] + .05, w[2]], dir: [.05, .95, 0], n, life, r0: .16, r1, spread: .16, wind: [-.14, 0, .05], dens, back: 1.3, seed, lit: [1.3, 1.26, 1.2], dark: [.62, .64, .74] }); group.add(pl.mesh); }
    anchors.manhole = w; }

  // ── yellow taxis (props/cars.js repainted: roof light, checker band); lanes of the catalog street: z 23.75 toward +X (into depth), z 20.25 toward −X (toward the camera) ──
  const LOOP = 350, wrap = x => ((x + 175) % LOOP + LOOP) % LOOP - 175, chk = new THREE.MeshStandardMaterial({ map: checkerTex(), roughness: .5 });
  const roofM = new THREE.MeshStandardMaterial({ color: '#f6efd0', roughness: .4, emissive: '#ffe9a8', emissiveIntensity: .35 }), capM = M.matte('#1b1b1e', .6);
  const taxis = [['estate', 77, 1], ['compact5', 56, 1], ['compact5', 104, -1], ['estate', 136, -1]].map(([kind, x0, dir]) => {
    const c = car(ctx, kind, { color: '#f2bd13', parent: P }), { L, W, H } = c.dims;
    for (const s of [-1, 1]) { const b = new THREE.Mesh(new THREE.PlaneGeometry(L * .46, .1), chk); b.position.set(-.05, H * .43, s * (W / 2 + .004)); b.rotation.y = s > 0 ? 0 : PI; c.group.add(b); }
    c.group.add(G.mesh(G.rbox(.2, .13, .5, .03), roofM, -.12, H + .055, 0), G.mesh(G.rbox(.24, .03, .54, .01), capM, -.12, H + .0, 0));
    return { ...c, x0, dir, v: dir > 0 ? 10 : 9, z: dir > 0 ? 23.75 : 20.25 }; });
  // the catalog street's own moving cars: same speed per lane and free slots, so nothing ever drives through anything
  { const slots = { 1: [130, -40, 20], [-1]: [-60, 30] }, k = { 1: 0, [-1]: 0 }; for (const c of news.cars) if (c.v) { c.v = c.dir > 0 ? 10 : 9; c.x = slots[c.dir][k[c.dir]++ % slots[c.dir].length]; } }
  const T0 = o.t0 || 0;
  anim.push(t => { for (const c of taxis) { const d = c.v * t; c.group.position.set(wrap(c.x0 + c.dir * d), 0, c.z); c.group.rotation.y = c.dir > 0 ? 0 : PI; c.set({ wheel: d / c.dims.wheelR }); } });

  // ── anchors (world) ──
  anchors.hero = toWorld(HERO[0], SW, HERO[1]); anchors.heroYaw = Math.atan2(CAMS.medium[0] - anchors.hero[0], CAMS.medium[2] - anchors.hero[2]);
  anchors.walk = s => { const u = Math.min(1, Math.max(0, s)), w = toWorld(79.5 - 21 * u, SW, 31.05 - .5 * smooth(.3, .8, u)); return [w[0], 0, w[2]]; };
  anchors.cam = { medium: CAMS.medium.slice(), wide: CAMS.wide.slice(), curb: CAMS.curb.slice() }; anchors.shadow = { ...SHADOW };
  anchors.hero[1] = 0;
  const api = { group, anchors, news, skyline, taxis, cart, toWorld, state: STATE,
    update(t) { const tt = t - T0; news.update(tt); for (const f of anim) f(tt); },
    enter() { group.visible = true; ctx.defaultDome.visible = false; ctx.setState(STATE, false, true); ctx.setShadow(SHADOW); } };
  api.update(T0);
  return api;
}

export async function assemble(ctx, o = {}) {
  const set = await build(ctx, o);
  const sky = await (await import('../world/sky_city.js')).build(ctx, { preset: 'morning' });
  set.group.add(sky.dome);                                         // the dome follows the camera; inside the group it hides with the place
  const look = () => { sky.set('morning'); sky.U.sunDir.value.copy(SUN); };
  ctx.setState(STATE, false, true); look(); sky.bake(STATE, ctx.L.STATES[STATE].env); ctx.setState(STATE, false, true); ctx.setShadow(SHADOW);
  const enter = () => { set.group.visible = true; sky.dome.visible = true; ctx.defaultDome.visible = false; ctx.setState(STATE, false, true); look(); ctx.setShadow(SHADOW); };
  return { ...set, sky, enter };
}

export async function demo(ctx) {
  const set = await assemble(ctx, {}); window.SET = set;
  const V = [set.anchors.cam.medium, set.anchors.cam.wide, set.anchors.cam.curb];
  return { dur: 3, update(t) { const c = V[Math.max(0, Math.min(2, Math.floor(t + 1e-6)))]; set.update(t); ctx.setCam(c.slice(0, 3), c.slice(3, 6), c[6]); ctx.setFocus(8, { max: 0 }); } };
}
