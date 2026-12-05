// sets/clinic_kit.js: parts kit of sets/clinic.js (the doctor's consulting room). It reuses the collector, the base materials and a few props of sets/two_rooms_kit.js.
// textures   linoTex (0.5 m linoleum tiles, mint / cream, UV in metres), fanTex (ultrasound screen: a soft grey fan on black), chartTex (height chart: lines only),
//            flagTex('jp' | 'us'), tagTex (the paper tag with the number 40), numTex(n) (a row number, marker ink, transparent), viewTex (the garden behind the window), blobTex (soft contact shadow)
// props      (K = collector in the prop's own frame, origin on the floor at its centre unless noted; MT = materials)
//            step, sideboard, binders, penPot, medCabinet, jars, bin, stool, scale, slippers, mat, desk, deskLamp, ultrasound (returns the screen rectangle), couch, coatStand,
//            ceilingLamp, tray (the board's marker tray), flagPole
// The only lettering is the number 40 and the row numbers 1…10 (digits, the caption font). All randomness is seeded.
import * as THREE from 'three';
import * as M from '../kit/mat.js';
import * as LT from '../kit/letter.js';
import * as P from './two_rooms_kit.js';
const { G, rng, sst, rgb, vnoise } = M, { PI, TAU, C, tn } = P;

let fontP = null;
export const font = () => fontP ??= (async () => { try { const f = new FontFace('SZClinic', `url(${new URL('../core/Montserrat.ttf', import.meta.url).href})`, { weight: '100 900' }); await f.load(); document.fonts.add(f); await document.fonts.load('900 64px SZClinic'); } catch (e) { console.warn('clinic: font', e); } })();

// ── textures ────────────────────────────────────────────────────────────────────────────────────────────────────────────
// linoleum: 2 × 2 tiles of 0.5 m per texture (UV in metres), marbled speckle, a fine welded joint, glossier on the tile than in the joint
export const linoTex = () => M.memo('cl_lino', () => { const a = rgb('#a9cbbd'), b = rgb('#ece6d4'), R = rng(77), tk = [R(), R(), R(), R()];
  return M.bake(512, (u, v) => { const i = Math.floor(u * 2) % 2, j = Math.floor(v * 2) % 2, fu = u * 2 - Math.floor(u * 2), fv = v * 2 - Math.floor(v * 2), e = Math.min(fu, 1 - fu, fv, 1 - fv), jn = sst(.004, .018, e);
    const base = (i + j) % 2 ? a : b, sp = vnoise(u * 110 + i * 7, v * 110 + j * 3), big = vnoise(u * 9 + 3 + i * 5, v * 9 + j * 11), k = (.93 + tk[i * 2 + j] * .06) * (.95 + sp * .07 + big * .05) * (.7 + .3 * jn);
    return [base[0] * k, base[1] * k, base[2] * k, jn * .6 + sp * .08, .26 + .4 * (1 - jn) + sp * .06]; }, { strength: .9, rough: true, rep: [1, 1] }); });

// ultrasound screen: black glass, a soft grey fan with speckle and two darker ovals, tick marks on the side (lines only)
export function fanTex() { const W = 320, H = 240, c = LT.canvas(W, H), g = c.getContext('2d'), R = rng(19); g.fillStyle = '#080c11'; g.fillRect(0, 0, W, H);
  const ax = W * .5, ay = 26, r = 186, a0 = PI * .5 - .62, a1 = PI * .5 + .62; g.save(); g.beginPath(); g.moveTo(ax, ay); g.arc(ax, ay, r, a0, a1); g.closePath(); g.clip();
  const gr = g.createRadialGradient(ax, ay, 8, ax, ay, r); gr.addColorStop(0, 'rgba(210,216,220,.9)'); gr.addColorStop(.5, 'rgba(150,158,164,.75)'); gr.addColorStop(1, 'rgba(70,78,86,.5)'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 900; i++) { const a = a0 + R() * (a1 - a0), d = 14 + R() * (r - 14), x = ax + Math.cos(a) * d, y = ay + Math.sin(a) * d; g.fillStyle = R() < .5 ? `rgba(235,240,242,${.05 + R() * .16})` : `rgba(10,14,18,${.08 + R() * .2})`; g.beginPath(); g.ellipse(x, y, 2 + R() * 7, 1 + R() * 3, a + PI / 2, 0, 7); g.fill(); }
  g.filter = 'blur(5px)'; g.fillStyle = 'rgba(14,18,24,.8)'; g.beginPath(); g.ellipse(ax - 12, ay + 108, 44, 30, .2, 0, 7); g.fill(); g.fillStyle = 'rgba(200,206,210,.55)'; g.beginPath(); g.ellipse(ax - 4, ay + 110, 20, 13, .5, 0, 7); g.fill(); g.filter = 'none'; g.restore();
  g.strokeStyle = 'rgba(190,200,206,.7)'; g.lineWidth = 1.5; for (let i = 0; i < 12; i++) { const y = 30 + i * 15; g.beginPath(); g.moveTo(W - 22, y); g.lineTo(W - (i % 4 ? 14 : 8), y); g.stroke(); }
  g.fillStyle = 'rgba(110,190,150,.8)'; g.fillRect(14, H - 22, 46, 4); g.fillStyle = 'rgba(190,200,206,.5)'; g.fillRect(14, H - 14, 28, 3);
  return LT.tex(c); }

// height chart: white enamel strip with a line per centimetre (longer every 5 and 10, red every 50); no numbers. 1024 px = 1.8 m
export function chartTex() { const W = 128, H = 1024, c = LT.canvas(W, H), g = c.getContext('2d'); LT.paper(g, 0, 0, W, H, { col: '#f4f1e6', seed: 4, mott: .08, dirt: .1 });
  for (let cm = 2; cm < 180; cm += 2) { const y = H - cm / 180 * H, l = cm % 50 === 0 ? W * .86 : cm % 10 === 0 ? W * .6 : W * .3; g.fillStyle = cm % 50 === 0 ? '#c8323a' : '#2c3440'; g.fillRect(8, y - (cm % 10 === 0 ? 1.6 : .9), l, cm % 10 === 0 ? 3.2 : 1.8); }
  g.fillStyle = '#3f8f7c'; g.fillRect(W - 14, 0, 6, H); return LT.tex(c); }

export function flagTex(kind) { const W = 384, H = 256, c = LT.canvas(W, H), g = c.getContext('2d'); g.fillStyle = '#f7f5ef'; g.fillRect(0, 0, W, H);
  if (kind === 'jp') { g.fillStyle = '#c8202f'; g.beginPath(); g.arc(W / 2, H / 2, H * .3, 0, 7); g.fill(); }
  else { const sh = H / 13; for (let i = 0; i < 13; i += 2) { g.fillStyle = '#c0283a'; g.fillRect(0, i * sh, W, sh + .5); } g.fillStyle = '#27407e'; g.fillRect(0, 0, W * .42, sh * 7);
    g.fillStyle = '#f7f5ef'; for (let j = 0; j < 5; j++) for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(W * .42 * (i + .5 + (j % 2 ? .0 : 0)) / 6, sh * 7 * (j + .5) / 5, 5.2, 0, 7); g.fill(); } }
  const gr = g.createLinearGradient(0, 0, W, 0); gr.addColorStop(0, 'rgba(0,0,0,.10)'); gr.addColorStop(.3, 'rgba(255,255,255,.06)'); gr.addColorStop(.62, 'rgba(0,0,0,.10)'); gr.addColorStop(1, 'rgba(255,255,255,.04)'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.strokeStyle = 'rgba(60,60,70,.35)'; g.lineWidth = 3; g.strokeRect(1.5, 1.5, W - 3, H - 3); return LT.tex(c); }

// the tag at the top centre of the board: a paper card with the number 40
export function tagTex() { const W = 512, H = 320, c = LT.canvas(W, H), g = c.getContext('2d'); LT.paper(g, 0, 0, W, H, { col: '#fff3c9', seed: 6, mott: .1, dirt: .12 });
  g.strokeStyle = '#d8323a'; g.lineWidth = 12; g.strokeRect(16, 16, W - 32, H - 32);
  LT.type(g, '40', W / 2, H * .54, { font: 'SZClinic', weight: 900, size: 236, fill: '#27304a', line: '#27304a', lw: .0, drop: 0, sheen: 0 }); return LT.tex(c); }

// a row number in marker ink on a transparent ground (512 × 320; the digits are 190 px tall capitals)
export function numTex(n, ink = '#232a3e') { const W = 512, H = 320, c = LT.canvas(W, H), g = c.getContext('2d'); g.clearRect(0, 0, W, H);
  g.font = '900 250px SZClinic, Montserrat, Arial Black, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round'; g.strokeStyle = ink; g.lineWidth = 10; g.fillStyle = ink;
  g.strokeText(String(n), W / 2, H * .5 + 88); g.fillText(String(n), W / 2, H * .5 + 88); const t = LT.tex(c); t.anisotropy = 16; return t; }
export const NUM = { w: 512, h: 320, cap: 176 };

// the garden behind the window: sky, soft clouds, a hedge, a tiled roof, a tree
export function viewTex() { const W = 768, H = 512, c = LT.canvas(W, H), g = c.getContext('2d'), R = rng(31); const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#7fb6ee'); gr.addColorStop(.6, '#cfe6f8'); gr.addColorStop(1, '#eef4e6'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  const blob = (x, y, r, col) => { g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  for (const [x, y, s] of [[180, 120, 1.2], [560, 90, 1], [420, 210, .7]]) for (let i = 0; i < 9; i++) blob(x + (R() - .5) * 170 * s, y + (R() - .5) * 40 * s, (22 + R() * 26) * s, 'rgba(255,255,255,.9)');
  g.fillStyle = '#7a8496'; g.beginPath(); g.moveTo(380, 330); g.lineTo(560, 250); g.lineTo(768, 330); g.closePath(); g.fill(); g.fillStyle = '#e6dccb'; g.fillRect(420, 330, 348, 120);
  for (let i = 0; i < 60; i++) blob(120 + (R() - .5) * 220, 250 + (R() - .5) * 150, 20 + R() * 26, ['#5f9a54', '#4c8446', '#79b064'][i % 3]); g.fillStyle = '#6a4a34'; g.fillRect(112, 320, 16, 140);
  for (let i = 0; i < 90; i++) blob(R() * W, 440 + R() * 60, 16 + R() * 22, ['#4c8446', '#3f7340', '#62994f'][i % 3]); return LT.tex(c); }

export function blobTex() { const n = 64, c = LT.canvas(n, n), g = c.getContext('2d'), gr = g.createRadialGradient(n / 2, n / 2, n * .18, n / 2, n / 2, n / 2); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(.6, 'rgba(0,0,0,.45)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, n, n); const t = new THREE.CanvasTexture(c); return t; }

// ── props ───────────────────────────────────────────────────────────────────────────────────────────────────────────────
const WD = { oak: '#c79a66', dark: '#9a6c44', pale: '#e0bf92', teal: '#3f7f86' };
// the doctor's step: 0.9 × 0.6 m, 0.25 m high; a plank top with anti-slip strips, side cheeks, a front apron, a stretcher, rubber feet. Origin = floor, centre
export function step(K, MT, w = .9, d = .6, h = .25) { const a = w / 2, b = d / 2, c = WD.oak;
  for (let i = 0; i < 3; i++) { const z0 = -b + i * d / 3; K.b(MT.wood, -a, a, h - .035, h, z0 + .003, z0 + d / 3 - .003, tn(c, .96 + (i % 2) * .1), .008, true); }
  for (const s of [-1, 1]) { K.b(MT.wood, s * (a - .05) - .02, s * (a - .05) + .02, .012, h - .035, -b + .03, b - .03, tn(c, .82), .008); K.b(MT.flat, s * (a - .05) - .026, s * (a - .05) + .026, 0, .014, -b + .05, -b + .13, '#2c2c30', .004); K.b(MT.flat, s * (a - .05) - .026, s * (a - .05) + .026, 0, .014, b - .13, b - .05, '#2c2c30', .004); }
  K.b(MT.wood, -a + .07, a - .07, h - .11, h - .035, b - .06, b - .035, tn(c, .88), .006); K.b(MT.wood, -a + .07, a - .07, .07, .12, -.02, .02, tn(c, .78), .006);
  for (const z of [-.16, 0, .16]) K.b(MT.flat, -a + .06, a - .06, h, h + .004, z - .025, z + .025, '#4a5258', .002); }
// low sideboard: plinth, carcass, three doors with knobs, an overhanging top. Origin = floor, back centre, front toward +Z
export function sideboard(K, MT, w = 1.08, h = .62, d = .4) { const a = w / 2, c = WD.oak; K.b(MT.wood, -a + .03, a - .03, 0, .06, .03, d - .03, tn(c, .55), .004); K.b(MT.wood, -a, a, .06, h - .025, 0, d, tn(c, .9), .008);
  K.b(MT.wood, -a - .015, a + .015, h - .025, h, -.0, d + .018, tn(c, 1.1), .008, true);
  for (let i = 0; i < 3; i++) { const x0 = -a + i * w / 3, x1 = x0 + w / 3; K.b(MT.wood, x0 + .012, x1 - .012, .085, h - .045, d, d + .016, tn(c, i % 2 ? 1.06 : .97), .006); K.sph(MT.metal, .014, i === 1 ? x0 + .05 : x1 - .05, h * .62, d + .03, '#b9a070', 1, 1, 1, 12); } }
// a row of ring binders standing on a shelf (origin = shelf surface, left end; they run toward +X), coloured spines with a white label and a finger hole
export function binders(K, MT, n = 5, seed = 3) { const R = rng(seed * 37 + 5), COL = ['#d0503f', '#3f6fb4', '#e0b040', '#4f9a6c', '#7a5aa0', '#d97a3c']; let x = 0;
  for (let i = 0; i < n; i++) { const w = .05 + R() * .014, h = .255 + R() * .02, col = COL[(i + seed) % COL.length], lean = i === n - 1 ? .09 : 0;
    const add = (ge, mat, cc) => K.add(mat, lean ? ge.rotateZ(-lean).translate(x + .018, 0, 0) : ge.translate(x, 0, 0), cc);
    add(G.rbox(w, h, .22, .006, 1).translate(w / 2, h / 2, 0), MT.gloss, tn(col, .9 + R() * .2)); add(G.rbox(w * .62, h * .3, .004, .001, 1).translate(w / 2, h * .66, .111), MT.flat, '#f3efe4'); add(new THREE.CylinderGeometry(.011, .011, .006, 12).rotateX(PI / 2).translate(w / 2, h * .2, .111), MT.metal, '#2c2c30');
    x += w + .004 + (lean ? .03 : 0); } return x; }
export function penPot(K, MT, col = '#3f7f86') { K.lathe(MT.gloss, [[0, 0], [.036, 0], [.038, .09], [.033, .09], [.032, .01], [0, .01]], 0, 0, 0, col, 16);
  [['#d0503f', -.012, .3], ['#2c3440', .012, -.25], ['#e0b040', 0, .1], ['#3f6fb4', .006, -.4]].forEach(([c, x, t], i) => K.add(MT.gloss, new THREE.CylinderGeometry(.0045, .0045, .15, 6).translate(0, .075, 0).rotateZ(t * .5).rotateY(i * 1.7).translate(x, .012, (i - 1.5) * .008), c)); }
// white medical cabinet on castors: three drawers with steel bar handles, a raised steel rim on top. Origin = floor, back centre
export function medCabinet(K, MT, w = .7, h = .6, d = .42) { const a = w / 2, c = '#eef0ee'; K.b(MT.gloss, -a, a, .07, h, 0, d, c, .012);
  for (let i = 0; i < 3; i++) { const y0 = .09 + i * (h - .11) / 3, y1 = y0 + (h - .11) / 3 - .012; K.b(MT.gloss, -a + .015, a - .015, y0, y1, d, d + .014, tn(c, i % 2 ? .95 : 1.02), .006); K.cyl(MT.metal, .008, .008, w * .5, 0, y1 - .04, d + .035, '#c4c8cc', 'x', 8); for (const s of [-1, 1]) K.cyl(MT.metal, .005, .005, .03, s * w * .23, y1 - .04, d + .022, '#a4a8ac', 'z', 6); }
  for (const s of [-1, 1]) for (const z of [.06, d - .06]) { K.cyl(MT.flat, .03, .03, .024, s * (a - .06), .03, z, '#2c2c30', 'x', 14); K.b(MT.metal, s * (a - .06) - .018, s * (a - .06) + .018, .045, .07, z - .02, z + .02, '#a4a8ac', .004); }
  for (const [x0, x1, z0, z1] of [[-a, a, 0, .012], [-a, a, d - .012, d], [-a, -a + .012, 0, d], [a - .012, a, 0, d]]) K.b(MT.metal, x0, x1, h, h + .03, z0, z1, '#c4c8cc', .004); }
// glass jars with steel lids (cotton, swabs), a kidney dish, a small bottle. Origin = the cabinet top
export function jars(K, MT) { [[-.2, .1, '#f6f4ee', .12], [-.07, .08, '#e9dcc0', .1], [.05, .09, '#f6f4ee', .085]].forEach(([x, z, c, hh]) => { K.cyl(MT.gloss, .042, .042, hh, x, hh / 2, z, tn('#d8ecea', 1), 'y', 18); K.cyl(MT.flat, .036, .036, hh * .7, x, hh * .4, z, c, 'y', 14); K.cyl(MT.metal, .045, .045, .016, x, hh + .008, z, '#c4c8cc', 'y', 18); K.sph(MT.metal, .01, x, hh + .022, z, '#a4a8ac', 1, 1, 1, 8); });
  K.add(MT.metal, new THREE.SphereGeometry(1, 16, 10, 0, TAU, PI / 2, PI / 2).scale(.1, .03, .055).translate(.2, .03, .2), '#c4c8cc'); K.lathe(MT.gloss, [[0, 0], [.022, 0], [.024, .07], [.01, .085], [.01, .1], [0, .1]], .22, 0, .07, '#8a5a3c', 14); K.cyl(MT.flat, .012, .012, .016, .22, .108, .07, '#f3efe4', 'y', 10); }
// pedal bin: steel body, a domed lid, a rubber ring, the pedal
export function bin(K, MT) { K.lathe(MT.metal, [[0, 0], [.118, 0], [.125, .012], [.125, .34], [.12, .345], [0, .345]], 0, .012, 0, '#b9c0c6', 24); K.cyl(MT.flat, .127, .127, .02, 0, .012, 0, '#2c2c30', 'y', 24);
  K.lathe(MT.metal, [[0, -.012], [.13, -.012], [.128, 0], [.1, .022], [.05, .04], [0, .045]], 0, .372, 0, '#d2d8dc', 24); K.b(MT.flat, -.04, .04, .008, .024, .12, .18, '#2c2c30', .006); }
// the doctor's stool: a padded round seat, a chrome column with a height ring, a five-star base on castors
export function stool(K, MT, col = '#3f7f86') { K.cyl(MT.cloth, .175, .17, .06, 0, .47, 0, col, 'y', 28); K.add(MT.cloth, new THREE.TorusGeometry(.172, .014, 8, 28).rotateX(PI / 2).translate(0, .485, 0), tn(col, 1.15)); K.cyl(MT.flat, .15, .15, .02, 0, .43, 0, '#2c2c30', 'y', 24);
  K.cyl(MT.metal, .022, .022, .34, 0, .25, 0, '#c8ccd0', 'y', 12); K.cyl(MT.flat, .034, .034, .12, 0, .16, 0, '#3a3c40', 'y', 12); K.add(MT.metal, new THREE.TorusGeometry(.13, .008, 6, 24).rotateX(PI / 2).translate(0, .2, 0), '#c8ccd0');
  for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + .3, cx = Math.cos(a), sz = Math.sin(a); K.add(MT.metal, G.rbox(.26, .026, .04, .008, 1).translate(.13, .085, 0).rotateY(-a), '#c8ccd0');
    K.sph(MT.flat, .028, cx * .25, .03, sz * .25, '#2c2c30', 1, 1, 1, 10); K.cyl(MT.metal, .008, .008, .05, cx * .25, .062, sz * .25, '#a4a8ac', 'y', 6); } }
// a flat personal scale: white body, a ribbed rubber top, a round dial with a red needle
export function scale(K, MT) { K.b(MT.gloss, -.15, .15, .008, .05, -.17, .17, '#eef0ee', .016); for (let i = 0; i < 7; i++) K.b(MT.flat, -.125, .125, .05, .055, -.12 + i * .034, -.097 + i * .034, i % 2 ? '#3a3f44' : '#474d52', .002);
  K.cyl(MT.gloss, .05, .05, .012, 0, .056, .125, '#f6f4ee', 'y', 20); K.add(MT.metal, new THREE.TorusGeometry(.05, .005, 6, 20).rotateX(PI / 2).translate(0, .062, .125), '#c4c8cc'); K.b(MT.flat, -.003, .003, .062, .065, .09, .13, '#d0323a', .001);
  for (const s of [-1, 1]) for (const z of [-.13, .13]) K.cyl(MT.flat, .02, .02, .01, s * .11, .005, z, '#2c2c30', 'y', 10); }
// a pair of guest slippers
export function slippers(K, MT, col = '#7fa8c8') { for (const s of [-1, 1]) { const k = K.sub(s * .065, 0, s * .012, s * .1); k.b(MT.cloth, -.048, .048, 0, .016, -.125, .125, tn(col, .7), .012); k.b(MT.cloth, -.044, .044, .016, .022, -.12, .12, '#efe8d8', .004);
    k.add(MT.cloth, new THREE.SphereGeometry(1, 14, 8, 0, TAU, 0, PI / 2).scale(.05, .045, .075).translate(0, .016, -.055), tn(col, s > 0 ? 1 : 1.08)); } }
// a rubber floor mat with a lighter border
export function mat(K, MT, w = 1.3, d = .7, col = '#5d9482') { K.b(MT.cloth, -w / 2, w / 2, 0, .008, -d / 2, d / 2, tn(col, 1.2), .004); K.b(MT.cloth, -w / 2 + .04, w / 2 - .04, .004, .011, -d / 2 + .04, d / 2 - .04, col, .003);
  for (let i = 0; i < 9; i++) { const x = -w / 2 + .12 + i * (w - .24) / 8; K.b(MT.cloth, x - .012, x + .012, .008, .013, -d / 2 + .08, d / 2 - .08, tn(col, .86), .002); } }
// the doctor's desk: top, side cheek, a drawer pedestal with three drawers, a modesty panel. Origin = floor, back centre (the back stands against a wall), the user sits at +Z
export function desk(K, MT, w = 1.4, d = .72, h = .74) { const a = w / 2, c = WD.oak; K.b(MT.wood, -a, a, h - .04, h, 0, d, tn(c, 1.08), .01, true); K.b(MT.wood, -a + .02, -a + .06, 0, h - .04, .03, d - .03, tn(c, .86), .008);
  K.b(MT.wood, a - .44, a - .02, .05, h - .04, .03, d - .03, tn(c, .9), .008); K.b(MT.wood, a - .42, a - .04, 0, .05, .06, d - .06, tn(c, .55), .004); K.b(MT.wood, -a + .06, a - .44, .2, h - .04, .04, .06, tn(c, .8), .004);
  for (let i = 0; i < 3; i++) { const y0 = .07 + i * .21, y1 = y0 + .2; K.b(MT.wood, a - .425, a - .035, y0, y1, d - .03, d - .014, tn(c, i % 2 ? 1.04 : .96), .006); K.cyl(MT.metal, .007, .007, .16, a - .23, y1 - .05, d + .004, '#b9a070', 'x', 8); } }
// desk lamp: a round base, a two-part arm with a joint, a cone shade, a glowing bulb disc. Origin = desk surface. Returns the bulb position [x, y, z]
export function deskLamp(K, MT, glow, col = '#3f7f86') { K.lathe(MT.gloss, [[0, 0], [.075, 0], [.08, .01], [.07, .022], [.02, .03], [0, .03]], 0, 0, 0, col, 24); K.tube(MT.metal, [[0, .03, 0], [-.05, .2, 0], [-.08, .34, 0]], .008, '#c4c8cc', 8); K.sph(MT.metal, .016, -.08, .34, 0, '#a4a8ac', 1, 1, 1, 10);
  K.tube(MT.metal, [[-.08, .34, 0], [.02, .43, 0], [.12, .46, 0]], .008, '#c4c8cc', 8); K.add(MT.gloss, G.lathe([[.025, .1], [.03, .1], [.085, 0], [.08, 0]], 24).rotateZ(-.5).translate(.15, .4, 0), col); K.add(glow, new THREE.CylinderGeometry(.07, .07, .006, 20).rotateZ(-.5).translate(.155, .392, 0), '#fff2d8'); return [.17, .36, 0]; }
// ultrasound machine on a trolley: a base with four castors, a body with a drawer and vents, a sloped console (keys, knobs, a trackball), two probes in holders with coiled cables,
// a monitor on a neck. Origin = floor, centre; the operator stands at +Z. Returns the screen rectangle { c: [x, y, z], w, h, tilt } (the caller adds the screen plane)
export function ultrasound(K, MT) { const c = '#e6e4da', d = '#c9c6ba', dk = '#3a3f46';
  K.b(MT.gloss, -.27, .27, .09, .15, -.3, .3, tn(d, .9), .02); for (const sx of [-1, 1]) for (const sz of [-1, 1]) { K.cyl(MT.flat, .045, .045, .03, sx * .23, .045, sz * .25, '#2c2c30', 'x', 16); K.cyl(MT.metal, .016, .016, .034, sx * .23, .045, sz * .25, '#a4a8ac', 'x', 10); K.b(MT.metal, sx * .23 - .02, sx * .23 + .02, .07, .1, sz * .25 - .03, sz * .25 + .03, '#a4a8ac', .005); }
  K.b(MT.gloss, -.23, .23, .15, .8, -.24, .2, c, .03); K.b(MT.gloss, -.2, .2, .2, .42, .2, .215, tn(c, .93), .008); K.cyl(MT.metal, .008, .008, .2, 0, .38, .228, '#a4a8ac', 'x', 8); for (let i = 0; i < 5; i++) K.b(MT.flat, -.17, .17, .5 + i * .035, .515 + i * .035, .2, .204, dk, .002);
  // console: a sloped slab with a keyboard field, a row of knobs, sliders and a trackball; a front handle bar
  const con = ge => ge.rotateX(.3).translate(0, .88, .16); K.add(MT.gloss, con(G.rbox(.56, .07, .44, .02, 2)), tn(c, 1.04)); K.add(MT.flat, con(G.rbox(.3, .012, .12, .003, 1).translate(-.08, .04, .1)), dk);
  for (let j = 0; j < 3; j++) for (let i = 0; i < 9; i++) K.add(MT.gloss, con(G.rbox(.024, .01, .024, .003, 1).translate(-.2 + i * .03, .048, .065 + j * .034)), (i + j) % 4 ? '#eeeae0' : '#b9c4c8');
  for (let i = 0; i < 6; i++) K.add(MT.gloss, con(new THREE.CylinderGeometry(.016, .019, .022, 12).translate(-.2 + i * .06, .046, -.1)), ['#3f7f86', '#3a3f46', '#3a3f46', '#d97a3c', '#3a3f46', '#3f7f86'][i]);
  K.add(MT.gloss, con(new THREE.SphereGeometry(.034, 16, 12).translate(.17, .04, .08)), '#5a626c'); K.add(MT.metal, con(new THREE.TorusGeometry(.04, .006, 6, 18).rotateX(PI / 2).translate(.17, .037, .08)), '#a4a8ac');
  for (let i = 0; i < 4; i++) K.add(MT.flat, con(G.rbox(.012, .012, .09, .003, 1).translate(.1 + i * .04, .04, -.1)), i % 2 ? '#8a9298' : dk);
  K.tube(MT.metal, [[-.3, .82, .36], [-.3, .84, .46], [0, .84, .5], [.3, .84, .46], [.3, .82, .36]], .012, '#c4c8cc', 8);
  // probe holders and probes on the right side, cables hanging in loops down to the body
  for (let i = 0; i < 2; i++) { const z = .0 + i * .13, x = .31; K.add(MT.gloss, new THREE.CylinderGeometry(.034, .028, .08, 12, 1, true).translate(x, .86, z), d); K.lathe(MT.gloss, [[0, 0], [.014, 0], [.018, .1], [.03, .16], [.034, .2], [.02, .215], [0, .215]], x, .83, z, i ? '#eeeae0' : '#d9dcd6', 14);
    K.tube(MT.flat, [[x, .83, z], [x + .05, .62, z + .02], [x + .03, .4, z - .03], [x + .07, .3, z - .12], [x - .02, .5, z - .2], [.2, .62, -.2]], .007, i ? '#8a9298' : '#6a727a', 6); }
  // monitor: neck with a joint, a deep housing with a bezel, a hood rim; the screen is tilted back a little
  K.cyl(MT.metal, .03, .036, .2, 0, 1.0, -.1, '#a4a8ac', 'y', 14); K.sph(MT.gloss, .045, 0, 1.1, -.1, d, 1, 1, 1, 14); const mon = ge => ge.rotateX(-.12).translate(0, 1.33, -.08);
  K.add(MT.gloss, mon(G.rbox(.5, .42, .2, .035, 3)), c); K.add(MT.gloss, mon(G.rbox(.52, .44, .05, .02, 2).translate(0, 0, .09)), tn(c, .92)); K.add(MT.flat, mon(G.rbox(.42, .33, .012, .004, 1).translate(0, .015, .113)), '#15181c');
  K.add(MT.gloss, mon(G.rbox(.16, .2, .1, .02, 1).translate(0, 0, -.12)), d); for (let i = 0; i < 3; i++) K.add(MT.gloss, mon(new THREE.CylinderGeometry(.009, .009, .008, 10).rotateX(PI / 2).translate(-.17 + i * .03, -.185, .118)), i ? '#8a9298' : '#62c08a');
  return { c: [0, 1.3594, .0383], w: .4, h: .31, tilt: -.12 }; }
// examination couch: a wooden frame with a low shelf, two flat teal pads and a raised head pad, a pillow, a paper-roll holder at the head with the paper drawn along the couch.
// Origin = floor, centre; the long side runs along Z, the head is at −Z
export function couch(K, MT, L = 1.9, w = .64, h = .58) { const a = w / 2, b = L / 2, c = WD.dark, t = WD.teal;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) K.b(MT.wood, sx * (a - .05) - .035, sx * (a - .05) + .035, 0, h - .1, sz * (b - .08) - .035, sz * (b - .08) + .035, tn(c, .92), .01);
  for (const sx of [-1, 1]) { K.b(MT.wood, sx * (a - .05) - .02, sx * (a - .05) + .02, h - .17, h - .09, -b + .08, b - .08, c, .008); K.b(MT.wood, sx * (a - .05) - .015, sx * (a - .05) + .015, .14, .19, -b + .08, b - .08, tn(c, .85), .006); }
  for (const sz of [-1, 1]) K.b(MT.wood, -a + .05, a - .05, h - .17, h - .09, sz * (b - .08) - .02, sz * (b - .08) + .02, c, .008); K.b(MT.wood, -a + .06, a - .06, .15, .175, -b + .1, b - .1, tn(WD.pale, .95), .006, true);
  K.b(MT.wood, -a, a, h - .09, h - .06, -b, b, tn(c, 1.1), .008, true);
  K.b(MT.cloth, -a + .01, a - .01, h - .06, h + .04, -b + .62, -.02, t, .035); K.b(MT.cloth, -a + .01, a - .01, h - .06, h + .04, .0, b - .01, tn(t, 1.1), .035);
  K.add(MT.cloth, G.rbox(w - .02, .1, .62, .035, 2).translate(0, .05, .31).rotateX(.36).translate(0, h - .06, -b + .01 + .0).translate(0, .215, -.0), tn(t, .92)); K.add(MT.wood, G.rbox(w - .1, .02, .6, .006, 1).translate(0, -.01, .3).rotateX(.36).translate(0, h - .06 + .215, -b + .01), tn(c, .9));
  K.add(MT.cloth, G.rbox(.4, .07, .24, .034, 2).rotateX(.36).translate(0, h + .29, -b + .22), '#f3f1ea');
  // paper roll on two brackets behind the head, the sheet running over the pads
  for (const sx of [-1, 1]) K.b(MT.metal, sx * (a - .04) - .008, sx * (a - .04) + .008, h - .06, h + .5, -b - .05, -b - .02, '#c4c8cc', .004); K.cyl(MT.metal, .008, .008, w - .04, 0, h + .46, -b - .035, '#a4a8ac', 'x', 8); K.cyl(MT.flat, .07, .07, w - .16, 0, h + .46, -b - .035, '#f6f4ee', 'x', 20); K.cyl(MT.flat, .018, .018, w - .14, 0, h + .46, -b - .035, '#b9a888', 'x', 10);
  K.add(MT.flat, G.rbox(w - .18, .004, .7, .0015, 1).translate(0, .105, .33).rotateX(.36).translate(0, h - .06 + .215, -b + .01), '#f6f4ee'); K.b(MT.flat, -a + .09, a - .09, h + .04, h + .044, -b + .6, b - .3, '#f1efe8', .0015); }
// coat stand with a white coat and a scarf: a turned pole on three curved feet, six pegs. Origin = floor
export function coatStand(K, MT) { const c = '#8a5c3a'; K.cyl(MT.wood, .022, .028, 1.72, 0, .9, 0, c, 'y', 12); K.sph(MT.wood, .04, 0, 1.78, 0, tn(c, 1.1), 1, 1.2, 1, 12);
  for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + .5; K.tube(MT.wood, [[0, .3, 0], [Math.cos(a) * .12, .12, Math.sin(a) * .12], [Math.cos(a) * .27, .025, Math.sin(a) * .27]], .018, tn(c, .9), 8); }
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, y = i % 2 ? 1.6 : 1.68; K.tube(MT.wood, [[0, y - .06, 0], [Math.cos(a) * .09, y - .02, Math.sin(a) * .09], [Math.cos(a) * .15, y + .05, Math.sin(a) * .15]], .011, tn(c, 1.05), 6); K.sph(MT.wood, .018, Math.cos(a) * .15, y + .05, Math.sin(a) * .15, c, 1, 1, 1, 8); }
  // the white coat on the +Z peg: body, two sleeves, a collar, buttons, a pocket
  const w = '#f4f3ee'; K.add(MT.cloth, new THREE.CylinderGeometry(.15, .21, .92, 14).scale(1, 1, .42).translate(0, 1.13, .13), w); K.add(MT.cloth, new THREE.SphereGeometry(.15, 14, 8, 0, TAU, 0, PI / 2).scale(1, .5, .42).translate(0, 1.59, .13), tn(w, .97));
  for (const s of [-1, 1]) { K.add(MT.cloth, new THREE.CylinderGeometry(.05, .058, .66, 10).rotateZ(s * .1).translate(s * .2, 1.23, .13), tn(w, .95)); K.b(MT.cloth, s * .05 - .035, s * .05 + .035, 1.4, 1.6, .185, .2, tn(w, .9), .01); }
  for (let i = 0; i < 3; i++) K.sph(MT.gloss, .01, .012, 1.3 - i * .16, .2, '#c9ccd0', 1, 1, .5, 8); K.b(MT.cloth, -.13, -.04, .9, 1.02, .2, .212, tn(w, .93), .004);
  K.add(MT.cloth, G.rbox(.09, .62, .03, .014, 1).rotateZ(.06).translate(-.1, 1.36, -.14), '#c0553a'); K.add(MT.cloth, G.rbox(.09, .42, .03, .014, 1).rotateZ(-.08).translate(.02, 1.45, -.15), '#a8463a'); }
// ceiling lamp: a white housing with end caps and a glowing diffuser (2 tubes). Origin = ceiling, centre; long side along X
export function ceilingLamp(K, MT, glow, L = 1.5) { const a = L / 2; K.b(MT.gloss, -a, a, -.055, 0, -.14, .14, '#eef0ee', .012); for (const s of [-1, 1]) K.b(MT.gloss, s * a - .02, s * a + .02, -.075, 0, -.15, .15, '#d9dcd8', .008);
  K.b(glow, -a + .03, a - .03, -.07, -.05, -.115, .115, '#ffffff', .008); K.b(MT.metal, -.008, .008, -.076, -.05, -.12, .12, '#c4c8cc', .003); }
// the board's tray: a wooden ledge with three markers, an eraser and two spare magnets. Origin = the ledge's back top edge centre (y = top of the ledge, z = wall side)
export function tray(K, MT, w = 2.0) { const c = WD.oak; K.b(MT.wood, -w / 2, w / 2, -.028, 0, 0, .085, tn(c, 1.05), .006, true); K.b(MT.wood, -w / 2, w / 2, 0, .014, .072, .085, tn(c, .88), .004);
  [['#d0323a', -.62], ['#2f5fc4', -.47], ['#232a3e', -.32]].forEach(([col, x], i) => { K.cyl(MT.gloss, .011, .011, .11, x, .011, .04, '#f1efe8', 'x', 10); K.cyl(MT.gloss, .012, .012, .035, x + .068, .011, .04, col, 'x', 10); K.cyl(MT.gloss, .0115, .0115, .012, x - .05, .011, .04, col, 'x', 10); });
  K.b(MT.wood, .3, .44, 0, .028, .012, .066, tn(c, .8), .006); K.b(MT.cloth, .3, .44, -.0, .008, .01, .068, '#4a5258', .003);
  for (const [x, col] of [[.62, '#ee5f8e'], [.72, '#3f6fd8']]) K.cyl(MT.gloss, .02, .02, .012, x, .006, .04, col, 'y', 16); }
// a small flag pole on a magnet foot: foot, pole, a gold ball. Origin = the foot on the board face (pole along +Y, 0.33 m), z = out of the board
export function flagPole(K, MT, h = .33) { K.cyl(MT.gloss, .024, .024, .02, 0, 0, .01, '#3a3f46', 'z', 16); K.cyl(MT.metal, .0065, .0065, h, 0, h / 2, .026, '#d8b464', 'y', 8); K.sph(MT.metal, .013, 0, h + .008, .026, '#e6c470', 1, 1, 1, 10); K.cyl(MT.metal, .006, .006, .02, 0, .0, .018, '#d8b464', 'z', 6); }
