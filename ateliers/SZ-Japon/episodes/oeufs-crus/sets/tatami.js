// sets/tatami.js: a Japanese tatami dining room (the SECOND restaurant of "oeufs-crus", afternoon), golden late light. Everything lives in one group at ORIGIN (0, 0, 6000).
// Local units: metres, Y up, floor y = 0. Room x -3.5..3.5 (the mats, side walls and ceiling continue to x = -7 behind the film camera), z -2.5..2.5, ceiling 2.5.
// The film camera looks toward +X: LEFT is -Z. LEFT wall (z = -2.5): shoji screens with glowing paper; the bay x -1.75..0 is fully open (veranda + garden, the low sun comes in
// there and through two half-open bays and lays golden bands across the mats toward +X +Z). BACK wall (x = 3.5): an open screen onto the garden (z -2.35..-.75: bamboo, stone
// lantern) and the alcove (tokonoma, z .3..2.1: hanging scroll with abstract brush strokes, flower vase). RIGHT wall (z = 2.5): low shelf with crockery (x -3.3..-1.9), an ink
// circle picture, fusuma doors (x 0..3.5; the panel x .06..0.86 is slid open onto a dim corridor: the waiter's door). Three low dark-wood tables (top y = TOP = .35) with flat
// cushions, a small serving stand with an iron teapot near the camera, hanging paper lanterns and floor lamps (lit), posts and beams in dark wood, tatami mats with dark borders.
// Exports: ORIGIN, DIM, TOP, TABLES, SEATS, DOOR, STAND, LANTERNS, build(ctx, o), demo(ctx). Importing it registers the light state 'tatami' (a copy of the diner's late
// afternoon, itself a copy of 'kitchen', with its own sun direction and shadow window).
// build(ctx, o) -> { group, at(x, y, z) local -> WORLD Vector3, state() (= light()): applies the 'tatami' light state, the room environment light and the shadow window,
//   set({ t }) idle life (lantern sway), anchors (LOCAL: tables, seats, door, stand, lanterns, top), buildMs }. The set's point lights are on only in the 'tatami' state.
// demo: ?m=sets/tatami&v=0 wide · v=1 toward the right wall · v=2 from the left wall.
import * as THREE from 'three';
import * as M from '../kit/mat.js';
import * as L from '../core/layout.js';
const { G, rng, rgb, mul, pn } = M;
const PI = Math.PI, C = h => new THREE.Color(h), V3 = (x, y, z) => new THREE.Vector3(x, y, z);

export const ORIGIN = V3(0, 0, 6000);
export const DIM = { x0: -3.5, x1: 3.5, z0: -2.5, z1: 2.5, h: 2.5, back: -7, bay: 1.75, garden: [-2.35, -.75], toko: [.3, 2.1] };
export const TOP = .35;
export const TABLES = [{ c: [-.2, -.9], w: .7, d: 1.2 }, { c: [1.2, 1.05], w: .7, d: 1.3 }, { c: [2.45, -.25], w: .7, d: 1.0 }];      // hero, lady + student, employee (w along X, d along Z)
export const SEATS = { voyageur: [.36, -.9], obasan: [1.78, .75], etudiant: [1.78, 1.36], salaryman: [3.02, -.25] };               // all face -X (toward the camera side)
export const DOOR = [.46, 2.5], STAND = [-1.75, 1.15];
export const LANTERNS = [[-1.5, 2.0, .1], [1.3, 2.0, -1.2], [1.9, 2.0, 1.3], [-3.3, 2.0, -1.0]];

// ── light state: a copy of the diner's late afternoon (kitchen-based), sun low from the left (-Z) and a little from behind the camera ──
const SUN = V3(-.5, .3, -.81).normalize();
export const POST_TATAMI = { ...L.STATES.kitchen.post, aoRad: .55, aoStr: 1.1, bloom: .42, sat: 1.22, contrast: .98, expo: 1.3, vig: .16, split: .9, sharp: 1.3, shTint: [.84, .88, 1.2], hiTint: [1.1, .99, .9] };
Object.assign(L.STATES, { tatami: { ...L.STATES.kitchen, sun: SUN, col: [1.0, .74, .5], I: 13, env: .78, fog: ['#f0d2b0', 0], night: 0, lamps: 1, sky: ['#5a5fb8', '#ffcf94', '#8a7060'], clouds: .5,
  post: POST_TATAMI, shadow: { half: 7, cx: ORIGIN.x - 1.5, cz: ORIGIN.z, near: 70, far: 150, bias: -.0003, normalBias: .006 }, puppet: { key: [1.0, .88, .72], amb: [1.0, .92, .84] },
  label: 'tatami room, late afternoon: low golden sun through the open shoji on the left, paper lanterns lit' } });

// ── helpers ──
const mat4 = (x, y, z, ry = 0, s = 1, rx = 0, rz = 0) => new THREE.Matrix4().compose(V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V3(s, s, s));
const rodGeo = (a, b, r = .01, seg = 8, rTop) => { const A = V3(...a), B = V3(...b), d = B.clone().sub(A), l = d.length() || 1e-4, ge = new THREE.CylinderGeometry(rTop ?? r, r, l, seg);
  ge.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), d.normalize())); return ge.translate((A.x + B.x) / 2, (A.y + B.y) / 2, (A.z + B.z) / 2); };
function kit(shadow = true) {                                            // geometry collector: one merged mesh per material
  const by = new Map(), add = (mat, geo) => { if (!by.has(mat)) by.set(mat, []); by.get(mat).push(geo); return geo; };
  return { add,
    b(mat, x0, x1, y0, y1, z0, z1, r = .004, swap = false) { return add(mat, G.boxUV(G.rbox(x1 - x0, y1 - y0, z1 - z0, Math.max(Math.min(r, (x1 - x0) / 3, (y1 - y0) / 3, (z1 - z0) / 3), .001), 1).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), { swap })); },
    cyl(mat, r0, r1, h, x, y, z, seg = 16) { return add(mat, G.boxUV(new THREE.CylinderGeometry(r0, r1, h, seg).translate(x, y, z))); },
    lathe(mat, prof, x, y, z, seg = 24, s = 1) { return add(mat, G.lathe(prof.map(([r, h]) => [r * s, h * s]), seg).translate(x, y, z)); },
    rod(mat, a, b, r, seg = 8, rTop) { return add(mat, G.boxUV(rodGeo(a, b, r, seg, rTop))); },
    sph(mat, r, x, y, z, sx = 1, sy = 1, sz = 1, seg = 14) { return add(mat, new THREE.SphereGeometry(r, seg, Math.max(6, Math.round(seg * .6))).scale(sx, sy, sz).translate(x, y, z)); },
    put(mat, ge, m4) { return add(mat, ge.applyMatrix4(m4)); },
    into(group, name = '') { for (const [mat, list] of by) { const m = new THREE.Mesh(G.merge(list), mat); m.castShadow = shadow && !mat.userData.noShadow; m.receiveShadow = true; m.name = name; group.add(m); } by.clear(); return group; } };
}
const S = (k, hex, rough = .85, o = {}) => M.memo('tat_' + k, () => new THREE.MeshStandardMaterial({ color: C(hex), roughness: rough, metalness: 0, ...o }));
const Lq = (k, hex, o = {}) => M.memo('tat_' + k, () => new THREE.MeshPhysicalMaterial({ color: C(hex), roughness: .35, metalness: 0, clearcoat: .8, clearcoatRoughness: .12, ...o }));
const Wd = (k, o, rough = .75) => M.memo('tat_' + k, () => { const m = M.wood({ n: 512, ...o }).clone(); m.roughness = rough; return m; });
const texMat = (k, t, o = {}) => M.memo('tat_' + k, () => new THREE.MeshStandardMaterial({ map: t.map, normalMap: t.normalMap, roughnessMap: t.roughnessMap, roughness: 1, metalness: 0, ...o }));
// woven rush: fine ridges along the mat (UV in metres, ridges vary across Z), blotches
const rushTex = (k, hex) => M.memo('tat_rush' + k, () => { const b = rgb(hex); return M.bake(256, (u, v) => { const r = .5 + .5 * Math.sin(v * 2 * PI * 64), n = pn(u, v, 5, 3), f = pn(u, v, 48, 7), c = mul(b, .86 + .04 * r + .12 * n + .06 * f);
  return [c[0], c[1], c[2], r * .7 + f * .3, .82 - .1 * r]; }, { strength: .6, rough: true }); });
const plasterTex = () => M.memo('tat_plasterTex', () => { const b = rgb('#c4a878'); return M.bake(256, (u, v) => { const n = pn(u, v, 20, 2), m = pn(u, v, 3, 8), f = pn(u, v, 64, 4), c = mul(b, .86 + .1 * m + .08 * n + .06 * f); return [c[0], c[1], c[2], n * .5 + f * .5, .95]; }, { strength: 1.4, rough: true, rep: [1 / 1.6, 1 / 1.6] }); });
const canvasTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
// hanging scroll: abstract brush strokes (no writing), a red seal
const scrollTex = () => canvasTex(256, 768, (g, w, h) => { const R = rng(41); g.fillStyle = '#e9dfc6'; g.fillRect(0, 0, w, h); g.lineCap = 'round'; g.lineJoin = 'round';
  for (let i = 0; i < 7; i++) { const y = 90 + i * 85 + R() * 30, x = 70 + R() * 110; g.strokeStyle = `rgba(24,20,22,${.75 + R() * .25})`; g.lineWidth = 9 + R() * 16; g.beginPath(); g.moveTo(x, y);
    g.bezierCurveTo(x + (R() - .5) * 150, y + 20 + R() * 40, x + (R() - .5) * 150, y + 30 + R() * 50, x + (R() - .5) * 90, y + 60 + R() * 30); g.stroke();
    g.lineWidth = 3 + R() * 4; g.beginPath(); g.moveTo(x + 30 * (R() - .5), y + 60); g.lineTo(x + 60 * (R() - .5), y + 78); g.stroke(); }
  g.fillStyle = '#b3261e'; g.fillRect(178, 668, 34, 34); g.fillStyle = '#e9dfc6'; g.fillRect(186, 676, 8, 18); g.fillRect(198, 676, 6, 8); });
// fusuma painting: gold mist bands, ink hills, pines (one picture across the panels)
const fusumaTex = () => canvasTex(1024, 512, (g, w, h) => { const R = rng(17); g.fillStyle = '#e4d6b6'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 9; i++) { g.fillStyle = `rgba(201,160,70,${.2 + R() * .22})`; const y = 60 + R() * 300, x = R() * w; g.beginPath(); g.ellipse(x, y, 140 + R() * 200, 16 + R() * 20, 0, 0, 7); g.fill(); }
  for (let k = 0; k < 3; k++) { g.fillStyle = ['rgba(92,104,96,.5)', 'rgba(60,72,70,.65)', 'rgba(38,44,46,.8)'][k]; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 16) g.lineTo(x, h - 70 - k * -26 - 90 * Math.pow(Math.abs(Math.sin(x * .004 * (k + 1) + k * 2.1 + R() * .05)), 1.6) * (1 - k * .25)); g.lineTo(w, h); g.fill(); }
  for (let i = 0; i < 7; i++) { const x = 60 + R() * (w - 120), y = h - 60 - R() * 50; g.strokeStyle = '#2a2420'; g.lineWidth = 5; g.beginPath(); g.moveTo(x, y + 50); g.quadraticCurveTo(x + 14, y, x - 6, y - 60); g.stroke();
    g.fillStyle = 'rgba(46,78,56,.9)'; for (let j = 0; j < 4; j++) { g.beginPath(); g.ellipse(x - 6 + (R() - .5) * 60, y - 50 + (R() - .5) * 46, 34 + R() * 16, 9 + R() * 5, 0, 0, 7); g.fill(); } } });
const ensoTex = () => canvasTex(256, 256, (g, w) => { g.fillStyle = '#e9dfc6'; g.fillRect(0, 0, w, w); g.strokeStyle = '#1c1819'; g.lineCap = 'round'; for (let i = 0; i < 40; i++) { const a0 = .5 + i * .14, lw = 20 - i * .32; g.lineWidth = lw; g.beginPath(); g.arc(128, 130, 78, a0, a0 + .16); g.stroke(); }
  g.fillStyle = '#b3261e'; g.fillRect(196, 204, 22, 22); });

const bowlProf = (r, h) => [[0, .006], [r * .35, 0], [r * .44, .012], [r * .84, h * .55], [r, h], [r * .955, h], [r * .82, h * .6], [r * .3, h * .2], [0, h * .18]];
// room environment light: warm box, the bright shoji wall on -Z, lantern glows
function roomEnv(ctx) {
  const es = new THREE.Scene(), bm = (r, g, b) => new THREE.MeshBasicMaterial({ color: new THREE.Color(r, g, b), side: THREE.BackSide });
  const box = new THREE.Mesh(new THREE.BoxGeometry(10.5, 2.5, 5), [bm(.62, .5, .4), bm(.34, .3, .34), bm(.5, .4, .32), bm(.62, .52, .34), bm(.5, .42, .38), bm(1.0, .78, .56)]); box.position.set(-1.75, .2, 0); es.add(box);
  const pm = (w, h, col, x, y, z, ry) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(...col) })); p.position.set(x, y, z); p.rotation.y = ry; es.add(p); };
  pm(8, 1.5, [4.4, 3.2, 2.0], -1.5, 0, -2.48, 0); pm(1.6, 1.6, [3.2, 2.6, 1.6], 3.48, 0, -1.55, -PI / 2);
  for (const [x, , z] of LANTERNS) { const s = new THREE.Mesh(new THREE.SphereGeometry(.2, 12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.8, 1.9, 1.0) })); s.position.set(x, .9, z); es.add(s); }
  const rt = ctx.pmrem.fromScene(es, 0, .05, 50); es.traverse(o => { if (o.isMesh) { o.geometry.dispose(); [].concat(o.material).forEach(x => x.dispose()); } }); return rt.texture;
}

export async function build(ctx, o = {}) {
  const T0 = performance.now(), g = new THREE.Group(); g.name = 'tatami'; g.position.copy(ORIGIN); ctx.scene.add(g);
  const D = DIM, K = kit(), K0 = kit(false), BAY = D.bay;                                    // K0: outside dressing, casts no shadow (it stands between the sun and the room)
  // ── materials ──
  const m = { matA: texMat('matA', rushTex('A', '#c2b56c')), matB: texMat('matB', rushTex('B', '#b3a55c')), heri: S('heri', '#1f2a26', .95), heri2: S('heri2', '#3a2a22', .95),
    post: Wd('post', { col: '#3f2c20', boards: 2, tile: 1.2, worn: .12, seed: 5, gap: .004 }, .7), beam: Wd('beam', { col: '#33241b', boards: 2, tile: 1.4, worn: .15, seed: 7, gap: .004 }, .75),
    ceil: Wd('ceil', { col: '#8f6c48', boards: 6, tile: 1.8, worn: .15, seed: 9, gap: .02 }, .8), lat: Wd('lat', { col: '#6a4a31', boards: 2, tile: .6, worn: .08, seed: 11, gap: .003 }, .65),
    table: M.memo('tat_table', () => { const x = M.wood({ n: 512, col: '#3a2418', boards: 3, tile: .9, worn: .04, seed: 13, gap: .004 }).clone(); x.roughness = .42; x.envMapIntensity = 1.1; return x; }),
    floorW: Wd('floorW', { col: '#8a6a4a', boards: 6, tile: 1.4, worn: .3, seed: 15, gap: .016 }, .7), fence: Wd('fence', { col: '#b99a5c', boards: 14, tile: 1.6, worn: .2, seed: 19, gap: .05 }, .8),
    plaster: texMat('plaster', plasterTex()), paper: M.memo('tat_paper', () => new THREE.MeshStandardMaterial({ color: C('#e8dcc0'), roughness: .9, emissive: new THREE.Color(1.25, .9, .6), emissiveIntensity: 1 })),
    paperIn: M.memo('tat_paperIn', () => new THREE.MeshStandardMaterial({ color: C('#e6dcc4'), roughness: .9, emissive: new THREE.Color(.42, .32, .22) })),
    lantern: M.memo('tat_lantern', () => { const x = new THREE.MeshStandardMaterial({ color: C('#eadcc0'), roughness: .85, emissive: new THREE.Color(1.5, .95, .5) }); x.userData.noShadow = true; return x; }),
    black: Lq('black', '#1d1a18'), red: Lq('red', '#a3241e', { roughness: .3 }), glazeW: Lq('glazeW', '#e9e5da'), glazeB: Lq('glazeB', '#3c5a82'), glazeC: Lq('glazeC', '#8fa48f'), glazeBr: Lq('glazeBr', '#7a4a30'),
    iron: M.memo('tat_iron', () => M.iron(.55).clone()), brass: M.memo('tat_brass', () => M.brass(.3).clone()),
    cush: [S('cushA', '#2e3b66', .95), S('cushB', '#7a2f45', .95), S('cushC', '#5d6b3a', .95), S('cushD', '#a3552c', .95)], tuft: S('tuft', '#d8c9a0', .9),
    moss: S('moss', '#5b7038', .95), gravel: S('gravel', '#bdb4a2', .95), stone: S('stone', '#8f8c84', .9), rock: S('rock', '#6f6d68', .9), bamboo: S('bamboo', '#86a04a', .5), bambooD: S('bambooD', '#5e7a38', .6),
    leaf: S('leaf', '#56803a', .7, { side: THREE.DoubleSide }), leafD: S('leafD', '#3c6030', .7), bloom: S('bloom', '#f1c4cf', .7), bloomW: S('bloomW', '#f6efe6', .7), branch: S('branch', '#3a2a22', .8),
    glow: M.memo('tat_glow', () => new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 2.0, .9) })), dark: S('dark', '#2a211c', .95), cork: S('cork', '#9a7a52', .8) };
  m.scroll = M.memo('tat_scroll', () => new THREE.MeshStandardMaterial({ map: scrollTex(), roughness: .9 })); m.fusuma = M.memo('tat_fusuma', () => new THREE.MeshStandardMaterial({ map: fusumaTex(), roughness: .9 }));
  m.enso = M.memo('tat_enso', () => new THREE.MeshStandardMaterial({ map: ensoTex(), roughness: .9 }));

  // ── floor: tatami mats 1.75 x .833 in six rows along X (odd rows shifted half a mat), dark cloth borders along the long edges ──
  { const W = 5 / 6, Lm = 1.75; for (let j = 0; j < 6; j++) { const z0 = D.z0 + j * W, z1 = z0 + W, off = j % 2 ? -Lm / 2 : 0;
      for (let i = 0; i < 7; i++) { const x0 = Math.max(D.back, D.back + off + i * Lm), x1 = Math.min(D.x1, D.back + off + (i + 1) * Lm); if (x1 - x0 < .05) continue;
        K.b((i + j) % 2 ? m.matA : m.matB, x0 + .004, x1 - .004, -.05, 0, z0 + .034, z1 - .034, .003); }
      K.b(j % 3 === 1 ? m.heri2 : m.heri, D.back, D.x1, -.05, .003, z0, z0 + .036, .002); K.b(m.heri, D.back, D.x1, -.05, .003, z1 - .036, z1, .002); }
    K.b(m.dark, D.back - .2, D.x1 + .7, -.3, -.05, D.z0 - .1, D.z1 + 1.2, .003); }
  // ── ceiling: planks, thin battens, two main beams; posts and rails ──
  K.b(m.ceil, D.back - .1, D.x1 + .7, D.h, D.h + .1, D.z0 - .1, D.z1 + 1.2, .003, true);
  for (let x = D.back + .25; x < D.x1; x += .5) K.b(m.beam, x - .016, x + .016, D.h - .035, D.h, D.z0, D.z1, .003);
  for (const z of [-.85, .85]) K.b(m.beam, D.back, D.x1, D.h - .16, D.h, z - .06, z + .06, .008);
  const PX = []; for (let x = D.back; x <= D.x1 + .01; x += BAY) PX.push(x);
  for (const x of PX) for (const z of [D.z0, D.z1]) K.b(m.post, x - .06, x + .06, 0, D.h, z - .06, z + .06, .008);
  for (const z of [D.z0, D.z1]) { K.b(m.post, D.back, D.x1, 1.88, 1.98, z - .05, z + .05, .006); K.b(m.post, D.back, D.x1, D.h - .1, D.h, z - .05, z + .05, .006); K.b(m.post, D.back, D.x1, 0, .03, z - .05, z + .05, .004); }
  K.b(m.plaster, D.back - .12, D.back, 0, D.h, D.z0, D.z1);                                                  // end wall behind the camera (never seen, blocks the sun)

  // ── shoji panel along local X (frame, lattice, low board, paper on the far side), placed by a matrix ──
  const shoji = (xa, xb, m4, paper = m.paper) => { const B = (mat, x0, x1, y0, y1, z0, z1) => K.put(mat, G.boxUV(G.rbox(x1 - x0, y1 - y0, z1 - z0, .002, 1).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)), m4);
    B(m.lat, xa, xa + .034, .03, 1.88, -.016, .016); B(m.lat, xb - .034, xb, .03, 1.88, -.016, .016); B(m.lat, xa, xb, .03, .075, -.016, .016); B(m.lat, xa, xb, 1.84, 1.88, -.016, .016); B(m.lat, xa, xb, .33, .36, -.014, .014);
    B(m.lat, xa + .03, xb - .03, .075, .33, -.006, .006); const nv = Math.round((xb - xa) / .215);
    for (let i = 1; i < nv; i++) { const x = xa + (xb - xa) * i / nv; B(m.lat, x - .006, x + .006, .36, 1.84, -.008, .008); }
    for (let y = .36 + .296; y < 1.8; y += .296) B(m.lat, xa + .03, xb - .03, y - .006, y + .006, -.008, .008);
    B(paper, xa + .03, xb - .03, .36, 1.84, -.012, -.009); };
  // LEFT wall: bays between posts; fully open bay x -1.75..0, half-open bays (the panels are stacked on one half)
  for (let i = 0; i < PX.length - 1; i++) { const x0 = PX[i] + .06, x1 = PX[i + 1] - .06, mid = (x0 + x1) / 2, open = Math.abs(PX[i] + 1.75) < .01, half = Math.abs(PX[i] + 5.25) < .01 || Math.abs(PX[i] - 1.75) < .01;
    if (!open) { shoji(x0, mid + .017, mat4(0, 0, D.z0 - .02)); shoji(half ? x0 + .03 : mid - .017, half ? mid + .047 : x1, mat4(0, 0, D.z0 + .02)); }
    K.b(m.paperIn, x0, x1, 2.0, 2.38, D.z0 - .012, D.z0 - .004, .002); for (let x = x0 + .11; x < x1 - .05; x += .11) K.b(m.lat, x - .006, x + .006, 1.98, 2.4, D.z0 - .01, D.z0 + .01, .002);
    K.b(m.lat, x0, x1, 2.18, 2.195, D.z0 - .01, D.z0 + .01, .002); }
  // outside the left wall: veranda, garden strip, bamboo fence, shrubs, golden sky (no shadows)
  K0.b(m.floorW, D.back, D.x1 + 1.2, -.06, 0, -3.75, D.z0 - .06, .004, true); K0.b(m.moss, -9, 9.5, -.32, -.26, -9, -3.75); K0.b(m.gravel, -9, 9.5, -.3, -.25, -4.6, -3.75);
  K0.b(m.fence, -9, 7, -.26, 1.45, -5.6, -5.55, .004); for (let x = -8.6; x < 7; x += 1.3) K0.cyl(m.bambooD, .04, .04, 1.85, x, .65, -5.5, 10); K0.rod(m.bambooD, [-9, 1.3, -5.5], [7, 1.3, -5.5], .03, 8);
  const R = rng(7);
  const bamboo = (x, z, n, seed) => { const Rb = rng(seed); for (let i = 0; i < n; i++) { const bx = x + (Rb() - .5) * 1.1, bz = z + (Rb() - .5) * .9, h = 2.8 + Rb() * 1.6, lean = (Rb() - .5) * .25, r = .026 + Rb() * .014, mt = Rb() > .4 ? m.bamboo : m.bambooD;
      K0.rod(mt, [bx, -.25, bz], [bx + lean, h, bz + lean * .4], r, 8, r * .7); for (let y = .2; y < h; y += .38) K0.cyl(m.bambooD, r * 1.18, r * 1.18, .014, bx + lean * (y + .25) / (h + .25), y, bz + lean * .4 * (y + .25) / (h + .25), 8);
      for (let k = 0; k < 16; k++) { const y = 1.1 + Rb() * (h - 1.0), a = Rb() * 6.28, l = .2 + Rb() * .16; K0.put(Rb() > .5 ? m.leaf : m.leafD, new THREE.SphereGeometry(1, 6, 4).scale(l, .012, .035), mat4(bx + lean * y / h + Math.cos(a) * l * .9, y, bz + Math.sin(a) * l * .9, -a, 1, 0, -.5 + Rb() * .3)); } } };
  bamboo(-1.3, -4.9, 6, 3); bamboo(1.6, -5.0, 5, 5); bamboo(-4.3, -4.9, 5, 9);
  for (const [x, z, r] of [[-.2, -4.3, .42], [-1.9, -4.5, .3], [.9, -4.4, .34], [-3.8, -4.4, .4], [2.9, -4.5, .45]]) K0.sph(R() > .5 ? m.leafD : m.moss, r, x, -.1, z, 1.4, .8, 1.1);
  K0.sph(m.rock, .3, -.9, -.2, -4.0, 1.3, .7, 1); K0.sph(m.rock, .2, .35, -.22, -3.95, 1.2, .7, 1);
  const skyGeo = (w, h) => { const ge = new THREE.PlaneGeometry(w, h, 1, 6), p = ge.attributes.position, col = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const k = (p.getY(i) + h / 2) / h, c = [2.6 - 1.5 * k, 1.75 - .95 * k, .95 - .1 * k]; col.set(c, i * 3); }
    ge.setAttribute('color', new THREE.BufferAttribute(col, 3)); return ge; }, skyM = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false });
  { const a = new THREE.Mesh(skyGeo(24, 9).translate(0, 3.4, -9), skyM), b = new THREE.Mesh(skyGeo(16, 9).rotateY(-PI / 2).translate(9.5, 3.4, -2), skyM); a.name = b.name = 'skyBackdrop'; g.add(a, b); }

  // ── BACK wall (x = 3.5): garden opening, wall, alcove ──
  const X1 = D.x1, [gz0, gz1] = D.garden, [tz0, tz1] = D.toko;
  K.b(m.plaster, X1, X1 + .1, 0, D.h, D.z0, gz0); K.b(m.plaster, X1, X1 + .1, 1.98, D.h, gz0, gz1); K.b(m.plaster, X1, X1 + .1, 0, D.h, gz1, tz0); K.b(m.plaster, X1, X1 + .1, 1.98, D.h, tz0, tz1); K.b(m.plaster, X1, X1 + .1, 0, D.h, tz1, D.z1);
  for (const z of [gz0, gz1]) K.b(m.post, X1 - .06, X1 + .06, 0, D.h, z - .06, z + .06, .008); K.b(m.post, X1 - .05, X1 + .05, 1.88, 1.98, D.z0, D.z1, .006); K.b(m.post, X1 - .05, X1 + .05, D.h - .1, D.h, D.z0, D.z1, .006); K.b(m.post, X1 - .05, X1 + .05, 0, .03, gz0, gz1, .004);
  shoji(gz0 + .06, gz0 + .72, new THREE.Matrix4().makeRotationY(-PI / 2).setPosition(X1 + .02, 0, 0));                 // local x -> world z; one screen slid aside, the rest of the bay is open
  // garden behind: veranda, moss, stepping stones, stone lantern, bamboo, fence
  K0.b(m.floorW, X1 + .06, X1 + 1.0, -.06, 0, D.z0 - 1.2, .1, .004); K0.b(m.moss, X1 + 1.0, 9.5, -.3, -.24, -9, 2); K0.b(m.fence, 7.2, 7.25, -.26, 1.5, -6, 2, .004);
  for (const [x, z, r] of [[4.9, -.95, .2], [5.4, -1.3, .17], [5.9, -.9, .19]]) K0.cyl(m.stone, r, r * 1.05, .06, x, -.22, z, 12);
  { const x = 5.0, z = -1.75, y = -.24; K0.cyl(m.stone, .2, .24, .1, x, y + .05, z, 6); K0.cyl(m.stone, .075, .09, .5, x, y + .35, z, 10); K0.cyl(m.stone, .19, .12, .07, x, y + .635, z, 6);
    for (const [dx, dz] of [[-.1, -.1], [.1, -.1], [-.1, .1], [.1, .1]]) K0.b(m.stone, x + dx - .022, x + dx + .022, y + .67, y + .86, z + dz - .022, z + dz + .022, .004);
    K0.b(m.glow, x - .07, x + .07, y + .69, y + .84, z - .07, z + .07, .01); K0.add(m.stone, new THREE.ConeGeometry(.3, .2, 6).translate(x, y + .96, z)); K0.sph(m.stone, .05, x, y + 1.1, z, 1, 1.3, 1); }
  bamboo(5.9, -2.0, 6, 21); bamboo(6.3, -.6, 4, 23); K0.sph(m.leafD, .45, 5.6, -.1, -2.7, 1.3, .8, 1); K0.sph(m.moss, .35, 6.2, -.12, -1.4, 1.3, .7, 1); K0.sph(m.rock, .26, 5.3, -.18, -.45, 1.3, .7, 1);
  // alcove (tokonoma): raised board, plaster niche, round corner post, hanging scroll, vase with a flowering branch, small incense burner
  { const xb = X1 + .6; K.b(m.plaster, xb, xb + .1, 0, D.h, tz0 - .1, tz1 + .1); K.b(m.plaster, X1, xb, 0, D.h, tz0 - .1, tz0); K.b(m.plaster, X1, xb, 0, D.h, tz1, tz1 + .1); K.b(m.table, X1 - .02, xb, 0, .12, tz0, tz1, .01);
    K.cyl(m.post, .065, .07, D.h, X1, D.h / 2, tz0, 14); K.b(m.post, X1 - .06, X1 + .06, 0, D.h, tz1 - .06, tz1 + .06, .008); K.b(m.post, X1 - .04, X1 + .04, 1.82, 1.98, tz0, tz1, .008);
    const zc = 1.2; g.add(G.mesh(new THREE.PlaneGeometry(.46, 1.3).rotateY(-PI / 2), m.scroll, xb - .012, 1.2, zc)); K.b(S('mount', '#6d7a5a', .9), xb - .008, xb - .004, .44, 1.96, zc - .29, zc + .29, .001);
    K.rod(m.post, [xb - .02, .44, zc - .33], [xb - .02, .44, zc + .33], .018, 10); K.rod(m.post, [xb - .02, 1.96, zc - .31], [xb - .02, 1.96, zc + .31], .012, 8);
    const vx = X1 + .3, vz = 1.82; K.lathe(m.glazeB, [[0, 0], [.05, 0], [.085, .06], [.095, .14], [.07, .24], [.035, .3], [.04, .34], [.03, .34], [.028, .3], [0, .3]], vx, .12, vz, 24);
    const Rv = rng(31); for (let i = 0; i < 4; i++) { const a = [vx, .44, vz], b = [vx - .12 + Rv() * .16, .85 + Rv() * .45, vz - .45 * Rv() + .1], c = [b[0] + (Rv() - .5) * .2, b[1] + .2 + Rv() * .2, b[2] - .15 * Rv()];
      K.rod(m.branch, a, b, .008, 6, .006); K.rod(m.branch, b, c, .006, 6, .003); for (let k = 0; k < 9; k++) { const u = Rv(), p = k < 5 ? [a[0] + (b[0] - a[0]) * (.4 + .6 * u), a[1] + (b[1] - a[1]) * (.4 + .6 * u), a[2] + (b[2] - a[2]) * (.4 + .6 * u)] : [b[0] + (c[0] - b[0]) * u, b[1] + (c[1] - b[1]) * u, b[2] + (c[2] - b[2]) * u];
        K.sph(Rv() > .35 ? m.bloom : m.bloomW, .022 + Rv() * .014, p[0] + (Rv() - .5) * .05, p[1] + (Rv() - .5) * .04, p[2] + (Rv() - .5) * .05, 1, .8, 1, 8); } }
    K.lathe(m.iron, [[0, 0], [.05, 0], [.06, .03], [.05, .06], [.03, .065], [0, .07]], X1 + .28, .12, .62, 16); K.b(m.black, X1 + .14, X1 + .42, .12, .135, .5, .74, .004); }

  // ── RIGHT wall (z = 2.5): plaster bays, shelf with crockery, ink-circle picture, fusuma doors (one slid open onto the corridor) ──
  const Z1 = D.z1;
  for (let i = 0; i < PX.length - 1; i++) { const x0 = PX[i], x1 = PX[i + 1]; K.b(m.plaster, x0, x1, 1.98, D.h, Z1, Z1 + .1); if (x0 < -.01) K.b(m.plaster, x0, x1, 0, 1.98, Z1, Z1 + .1); }
  { const fus = (xa, xb, z, u0, u1) => { K.b(m.black, xa, xb, .03, 1.88, z - .014, z + .014, .003); const ge = new THREE.PlaneGeometry(xb - xa - .05, 1.8).rotateY(PI), uv = ge.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, u0 + (u1 - u0) * (1 - uv.getX(i)));
      g.add(G.mesh(ge, m.fusuma, (xa + xb) / 2, .955, z - .016)); K.put(m.brass, new THREE.CylinderGeometry(.022, .022, .01, 16).rotateX(PI / 2), mat4(xa + .09, .95, z - .022)); };
    fus(.9, 1.75, Z1 - .02, 0, .33); fus(.88, 1.72, Z1 + .02, .9, 1); fus(1.81, 2.65, Z1 - .02, .33, .66); fus(2.6, 3.44, Z1 + .02, .66, 1);
    // corridor behind the open door: floor boards, far wall, a small lamp glow
    K.b(m.floorW, -.2, 1.2, -.05, 0, Z1 + .06, Z1 + 1.1, .004, true); K.b(m.plaster, -.3, 1.3, 0, D.h, Z1 + 1.1, Z1 + 1.2); K.b(m.plaster, -.3, -.2, 0, D.h, Z1 + .1, Z1 + 1.1); K.b(m.plaster, 1.2, 1.3, 0, D.h, Z1 + .1, Z1 + 1.1);
    K.b(m.lantern, .9, 1.1, 1.2, 1.6, Z1 + 1.02, Z1 + 1.09, .01); K.b(m.black, .88, 1.12, 1.17, 1.2, Z1 + 1.0, Z1 + 1.1, .004); }
  // low shelf (x -3.3..-1.9) with crockery
  { const x0 = -3.3, x1 = -1.9, z0 = Z1 - .42, z1 = Z1 - .03, H = .78; K.b(m.table, x0, x1, H - .035, H, z0 - .02, z1, .008); K.b(m.table, x0, x1, 0, .05, z0, z1); K.b(m.table, x0, x0 + .03, 0, H, z0, z1); K.b(m.table, x1 - .03, x1, 0, H, z0, z1);
    K.b(m.table, x0, x1, 0, H, z1 - .02, z1); K.b(m.table, -2.62, -2.59, 0, H, z0, z1); K.b(m.table, x0, -2.6, .39, .415, z0, z1); K.b(m.paperIn, -2.59, -2.26, .06, H - .04, z0 + .01, z0 + .02); K.b(m.paperIn, -2.24, x1 - .03, .06, H - .04, z0 + .025, z0 + .035);
    K.b(m.lat, -2.26, -2.24, .06, H - .04, z0 + .005, z0 + .04); const bw = (mat, x, y, z, r = .07, h = .06, n = 1) => { for (let i = 0; i < n; i++) K.lathe(mat, bowlProf(r, h), x, y + i * h * .42, z, 20); };
    bw(m.glazeW, -3.1, .05, z0 + .18, .07, .06, 4); bw(m.glazeB, -2.85, .05, z0 + .2, .075, .065, 3); bw(m.glazeBr, -3.12, .415, z0 + .17, .06, .055, 3); bw(m.red, -2.86, .415, z0 + .19, .065, .06, 2);
    bw(m.glazeC, -3.08, H, z0 + .2, .08, .07, 3); bw(m.black, -2.8, H, z0 + .16, .065, .06, 2); for (let i = 0; i < 6; i++) K.lathe(m.glazeW, [[0, 0], [.07, 0], [.11, .016], [.107, .02], [.065, .008], [0, .008]], -2.45, H + i * .012, z0 + .2, 22);
    K.lathe(m.glazeBr, [[0, 0], [.05, 0], [.075, .04], [.07, .09], [.04, .11], [0, .112]], -2.12, H, z0 + .2, 20); K.rod(m.glazeBr, [-2.06, H + .06, z0 + .2], [-1.98, H + .1, z0 + .2], .012, 8, .008); K.rod(m.glazeBr, [-2.12, H + .06, z0 + .13], [-2.12, H + .075, z0 + .03], .011, 8);
    K.sph(m.glazeBr, .012, -2.12, H + .118, z0 + .2); for (const dx of [-.14, .12]) K.lathe(m.glazeW, [[0, 0], [.025, 0], [.032, .05], [.028, .05], [.022, .008], [0, .008]], -2.12 + dx, H, z0 + .08, 14);
    K.lathe(m.glazeW, [[0, 0], [.03, 0], [.04, .03], [.042, .06], [.03, .1], [.012, .12], [.012, .14], [.017, .148], [0, .148]], -2.66, H, z0 + .1, 16); K.lathe(m.glazeB, [[0, 0], [.03, 0], [.04, .03], [.042, .06], [.03, .1], [.012, .12], [.012, .14], [.017, .148], [0, .148]], -2.58, H, z0 + .16, 16); }
  // ink-circle picture (bay x -1.75..0), spare cushions, floor lamps
  g.add(G.mesh(new THREE.PlaneGeometry(.5, .5).rotateY(PI), m.enso, -.95, 1.35, Z1 - .012)); K.b(m.black, -1.23, -.67, 1.07, 1.63, Z1 - .01, Z1, .004);
  const cushion = (x, z, i, ry = 0, y = 0) => { K.put(m.cush[i % 4], G.rbox(.56, .075, .56, .034, 3), mat4(x, y + .04, z, ry)); K.put(m.tuft, new THREE.SphereGeometry(.014, 8, 6).scale(1, .5, 1), mat4(x, y + .078, z)); };
  for (let i = 0; i < 4; i++) cushion(-1.35, Z1 - .42, i + 1, .1 * (i - 1.5), i * .078);
  const andon = (x, z, ry = 0) => { const m4 = mat4(x, 0, z, ry), B = (mat, x0, x1, y0, y1, z0, z1, r = .003) => K.put(mat, G.boxUV(G.rbox(x1 - x0, y1 - y0, z1 - z0, r, 1).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)), m4);
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) B(m.black, a * .13 - .012, a * .13 + .012, 0, .62, b * .13 - .012, b * .13 + .012); for (const y of [.12, .6]) { B(m.black, -.14, .14, y - .01, y + .01, -.14, -.12); B(m.black, -.14, .14, y - .01, y + .01, .12, .14); B(m.black, -.14, -.12, y - .01, y + .01, -.14, .14); B(m.black, .12, .14, y - .01, y + .01, -.14, .14); }
    B(m.lantern, -.118, .118, .13, .59, -.118, .118, .01); B(m.black, -.15, .15, .62, .64, -.15, .15); };
  andon(-.55, Z1 - .32, .2); andon(3.18, D.z0 + .34, .1); andon(-3.3, D.z0 + .4, -.2); andon(3.2, 2.28, 0);

  // ── low tables with cushions and small table ware (the pots, plates and egg bowls are the take's props) ──
  const table = ({ c: [cx, cz], w, d }) => { K.b(m.table, cx - w / 2, cx + w / 2, TOP - .04, TOP, cz - d / 2, cz + d / 2, .01); K.b(m.table, cx - w / 2 + .05, cx + w / 2 - .05, TOP - .1, TOP - .04, cz - d / 2 + .05, cz + d / 2 - .05, .004);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) K.b(m.table, cx + sx * (w / 2 - .07) - .03, cx + sx * (w / 2 - .07) + .03, 0, TOP - .04, cz + sz * (d / 2 - .07) - .03, cz + sz * (d / 2 - .07) + .03, .006); };
  TABLES.forEach(table);
  const cup = (x, z, mat = m.glazeC, y = TOP) => K.lathe(mat, [[0, 0], [.026, 0], [.036, .055], [.032, .055], [.024, .008], [0, .008]], x, y, z, 14), tok = (x, z, mat = m.glazeW) => K.lathe(mat, [[0, 0], [.03, 0], [.04, .03], [.042, .06], [.03, .1], [.012, .12], [.012, .14], [.017, .148], [0, .148]], x, TOP, z, 16);
  const dish = (x, z, mat = m.glazeB) => K.lathe(mat, [[0, 0], [.035, 0], [.055, .014], [.052, .017], [.03, .007], [0, .007]], x, TOP, z, 16);
  cup(-.45, -.45); tok(-.47, -.58); dish(-.44, -1.38, m.glazeBr); cup(.98, .52, m.glazeB); tok(.95, 1.55); dish(.98, 1.05, m.glazeW); cup(1.0, 1.42); cup(2.22, .1, m.glazeBr); tok(2.2, -.62, m.glazeC); dish(2.25, -.3);
  let ci = 0; for (const k in SEATS) cushion(SEATS[k][0] + .04, SEATS[k][1], ci++, .03 * ci);
  cushion(-.82, -.9, 3, -.06); cushion(-.2, -1.86, 1, .12); cushion(.58, 1.05, 2, .08); cushion(1.86, -.3, 0, -.1); cushion(2.45, .62, 3, .05);
  // serving stand near the camera: iron teapot, two cups, a folded cloth (the soft foreground of the wide shots)
  { const [sx, sz] = STAND, H = .24; K.b(m.red, sx - .2, sx + .2, H - .025, H, sz - .2, sz + .2, .008); for (const a of [-1, 1]) K.b(m.black, sx + a * .15 - .02, sx + a * .15 + .02, 0, H - .02, sz - .17, sz + .17, .006);
    K.lathe(m.iron, [[0, 0], [.07, 0], [.105, .03], [.11, .07], [.09, .105], [.05, .12], [0, .122]], sx - .04, H, sz + .03, 20); K.sph(m.iron, .014, sx - .04, H + .132, sz + .03); K.rod(m.iron, [sx + .05, H + .06, sz + .03], [sx + .14, H + .1, sz + .03], .014, 8, .009);
    K.add(m.iron, new THREE.TorusGeometry(.085, .007, 6, 20, PI).rotateY(PI / 2).translate(sx - .04, H + .1, sz + .03)); cup(sx + .1, sz - .11, m.glazeC, H); cup(sx - .02, sz - .13, m.glazeB, H); }
  K.into(g, 'tatami'); K0.into(g, 'tatamiOut');

  // ── hanging paper lanterns (sway in set()), three with a warm point light ──
  const lanterns = LANTERNS.map(([x, y, z], i) => { const grp = new THREE.Group(); grp.position.set(x, D.h, z); const cy = y - D.h, Rr = .17, H = .42, prof = [];
    for (let k = 0; k <= 48; k++) { const s = k / 48, r = (.07 + (Rr - .07) * Math.pow(Math.sin(PI * s), .62)) * (1 + .018 * Math.pow(Math.abs(Math.cos(PI * s * 12)), 10)); prof.push([r, cy - H / 2 + s * H]); }
    const body = new THREE.Mesh(G.lathe(prof, 32), m.lantern); body.receiveShadow = true; grp.add(body);
    for (const yy of [cy - H / 2 - .008, cy + H / 2 + .008]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(.078, .078, .03, 20).translate(0, yy, 0), m.black); c.castShadow = true; grp.add(c); }
    grp.add(new THREE.Mesh(new THREE.CylinderGeometry(.005, .005, -cy - H / 2 - .02, 6).translate(0, (cy + H / 2 + .02) / 2, 0), m.black));
    if (i < 3) { const pl = new THREE.PointLight(0xffb36b, 2.3, 0, 2); pl.position.set(0, cy, 0); grp.add(pl); grp.userData.light = pl; } g.add(grp); return grp; });
  const lights = lanterns.map(l => l.userData.light).filter(Boolean);
  ctx.onState.push(n => { const on = n === 'tatami'; for (const l of lights) l.visible = on; });

  const env = roomEnv(ctx); ctx.envs.tatami = env;
  const at = (x = 0, y = 0, z = 0) => V3(ORIGIN.x + x, ORIGIN.y + y, ORIGIN.z + z);
  const anchors = { tables: TABLES, seats: SEATS, door: DOOR, stand: STAND, lanterns: LANTERNS.map(p => [...p]), top: TOP };
  const api = { group: g, at, anchors, lanterns,
    state() { ctx.envs.tatami = env; ctx.setState('tatami', false, true); }, light() { api.state(); },
    set({ t = 0 } = {}) { lanterns.forEach((l, i) => { l.rotation.z = Math.sin(t * .7 + i * 1.9) * .02; l.rotation.x = Math.sin(t * .53 + i * 2.7) * .016; }); } };
  api.state(); api.set({ t: 0 }); api.buildMs = Math.round(performance.now() - T0); return api;
}

// demo: ?m=sets/tatami&v=0 wide · v=1 toward the right wall · v=2 from the left wall (t >= 1 steps to the next view)
export async function demo(ctx) {
  const d = await build(ctx), v = Math.max(0, Math.min(2, Math.floor(+(ctx.Q.get('v') || 0))));
  const V = [[[-4.0, 1.55, 1.7], [1.2, .62, -.75], 54], [[-3.2, 1.5, -1.9], [1.4, .7, 1.4], 56], [[-2.3, 1.45, 1.45], [2.3, .75, .5], 50]];
  return { dur: 3 - v, update(t) { const c = V[Math.min(2, v + Math.floor(t + 1e-6))]; d.state(); d.set({ t }); ctx.setCam(d.at(...c[0]).toArray(), d.at(...c[1]).toArray(), c[2]); ctx.setFocus(4, { max: 0 }); } };
}
