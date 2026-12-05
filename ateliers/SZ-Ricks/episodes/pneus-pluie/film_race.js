// film_race.js (episode pneus-pluie): race day, from the grid to the hay bales (sentences 10–30). Built by film.js, which owns the camera frame, the light and the cuts.
// build(ctx, { W, cast, tJ1, tJ2 }) -> { camAt(t) (world camera, array of 7), update(t), off(), subjects(t), focusKeys, wetAt(t), rainAt(t), shadowAt(t) }
// Everything is a pure function of time. Cars: one red car of the giant (slick tyres), the yellow car no. 7 (hand-grooved tyres), both with the white seal.
// Car frame used for the travelling shots: [f (m ahead of the car's middle), y, r (m to the car's right)].
import * as THREE from 'three';
import * as L from './core/layout.js';
import { spline, seg, ss } from './core/cam.js';
import * as R6 from './cast/figure.js';
import * as A from './cast/acting.js';
import * as CR from './cast/crowd.js';
import { exOf } from './cast/costumes.js';
import { CAST_CIVIL as CV } from './cast/costumes_civil.js';
import * as RC from './props/racecar.js';
import * as TY from './props/tyre.js';
import * as RN from './kit/rain.js';
import * as DU from './kit/dust.js';
import * as M from './kit/mat.js';
import { canvasTex } from './core/util.js';
import { ARC, BALE_Z, path } from './sets/circuit.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), T = L.T, T1 = L.T1, PI = Math.PI, TAU = PI * 2, H = RN.H;
const lerp = (a, b, u) => a + (b - a) * u, arr = p => Array.isArray(p) ? p : [p.x, p.y, p.z];
const fwdOf = yaw => V(Math.cos(yaw), 0, Math.sin(yaw)), rightOf = yaw => V(-Math.sin(yaw), 0, Math.cos(yaw));
const onPath = (s, off = 0) => { const q = path(s); return { pos: q.p.clone().addScaledVector(rightOf(q.yaw), off), yaw: q.yaw }; };
const inFrame = (st, f, y, r) => { const F = fwdOf(st.yaw), R = rightOf(st.yaw); return V(st.pos.x + F.x * f + R.x * r, y, st.pos.z + F.z * f + R.z * r); };

export async function build(ctx, o) {
  const { W, cast, tJ1, tJ2 } = o, g = W.group, { mec, boss, eqA, eqB, stew, rival } = cast;
  const mesh = (geo, mat, par = g, sh = true) => { const m = new THREE.Mesh(geo, mat); m.castShadow = sh; m.receiveShadow = true; par.add(m); return m; };
  // ── the two cars and their drivers ──
  const RED = RC.build(ctx, { col: '#b3222f', stripe: '#f1ede2', num: 1, tyres: 'slick', seal: true, parent: g });
  const YEL = RC.build(ctx, { num: 7, tyres: 'grooved', seal: true, parent: g });
  const drvY = R6.make(ctx, CV.pilote_j);
  const vR = 15, tHit = T(293), tEntry = tHit - 25.05 / vR, sRain = t => -vR * (tEntry - t), gap = t => 9 + 50 * (1 - ss(seg(t, 44, 55))) + 17.5 * ss(seg(t, 59.3, 60.6));
  const tLaunch = T(114) + .1, tSteer = T(275);
  function red(t) {
    if (t < 25.0) { const d = 3.5 * Math.max(0, t - tLaunch) ** 2; return { pos: V(11 + d, 0, -1.6), yaw: 0, dist: d, v: 7 * Math.max(0, t - tLaunch), pitch: -.02 * ss(seg(t, tLaunch, tLaunch + .2)) }; }
    if (t < 27.6) { const s = 20 * (t - 25.45), q = onPath(s, -2.2); return { ...q, dist: s, v: 20, roll: s > 0 && s < ARC ? -.035 : 0, steer: s > 0 && s < ARC ? -.12 : 0 }; }
    if (t < 33.5) { const s = 31 + 24 * (t - 30.15), q = onPath(s, -1.6); return { ...q, dist: s, v: 24, steer: s > 0 && s < ARC ? -.1 : 0 }; }
    if (t < tJ2) { const s = 33 + 26 * (t - 39.8), q = onPath(s, -1.0); return { ...q, dist: s, v: 26, steer: s > 0 && s < ARC ? -.1 : 0 }; }
    const s = sRain(t), aq = ss(seg(t, T(217), T(219) + .25)), lock = ss(seg(t, tSteer, tSteer + .22)), spin = Math.max(0, t - T(242));
    if (t < tHit) return { pos: V(-42 + .05 * aq * Math.sin(t * 5.1), 0, -24 + s), yaw: PI / 2 + .012 * aq * Math.sin(t * 3.3), dist: s, v: vR, rain: true, lift: .055 * aq, roll: .012 * aq * Math.sin(t * 7.3),
      steer: -.52 * lock + (1 - lock) * .2 * ss(seg(t, T(233), T(236))) * Math.sin((t - T(233)) * 11), slip: 9 * Math.min(spin, 1.2) ** 2 + (spin > 1.2 ? 21.6 * (spin - 1.2) + 12.96 - 12.96 : 0), aq };
    const tau = t - tHit, k = 1 - Math.exp(-tau / .11);
    return { pos: V(-42 + .15 * k, .05 * k, 1.05 + 2.5 * k), yaw: PI / 2 - .1 * k, dist: 25.05 + 2.5 * k, v: vR * (1 - k), rain: true, pitch: .07 * k, roll: .06 * k, steer: -.52, slip: 40, aq: 1 - k };
  }
  function yel(t) {
    if (t < 25.0) { const d = 2.75 * Math.max(0, t - tLaunch - .05) ** 2; return { pos: V(5 + d, 0, 1.6), yaw: 0, dist: d, v: 5.5 * Math.max(0, t - tLaunch - .05) }; }
    if (t < 33.5) { const s = t < 27.9 ? 16 + 16 * (t - 27.3) : 25.6 + 3.5 * (t - 27.9), wide = ss(seg(s, 3, 15)) * (1 - ss(seg(s, 23, 31))), sl = ss(seg(s, 5, 13)) * (1 - ss(seg(s, 20, 27)));
      const q = onPath(s, .2 + 3.5 * wide + .8 * ss(seg(s, 23, 31))); return { ...q, yaw: q.yaw - .34 * sl, dist: s, v: t < 27.9 ? 16 : 3.5, steer: .4 * sl - .1 * (1 - sl), roll: .05 * sl, slide: sl }; }
    if (t < tJ2) return { pos: V(60, 0, 0), yaw: 0, dist: 0, v: 0, hide: true };
    const s = sRain(t) - gap(t), q = onPath(s, -1.7 * ss(seg(s, -14, 3)));
    return { ...q, dist: s, v: vR, rain: true, steer: s > 0 ? -.2 : 0, roll: s > 0 ? -.03 : 0 };
  }
  const drive = (p, car, st, E, t, look) => { const seat = car.seatW(), F = fwdOf(st.yaw), Lv = rightOf(st.yaw).multiplyScalar(-1), S = R6.sit(p.G, seat, st.yaw, car.seat.y);
    S.feet = { L: { p: seat.clone().addScaledVector(F, .7).addScaledVector(Lv, .1).setY(seat.y + .3) }, R: { p: seat.clone().addScaledVector(F, .7).addScaledVector(Lv, -.1).setY(seat.y + .3) } };
    S.hands = { L: { p: car.grip('L'), kind: 'grip' }, R: { p: car.grip('R'), kind: 'grip' } }; S.lean = .02;
    p.draw({ ...S, E: E.E, sq: E.sq, lookAt: look || arr(inFrame(st, 30, 1, 0)) }, { t }); };
  const setCar = (car, st) => { car.group.visible = !st.hide; if (st.hide) return; car.set({ pos: arr(st.pos), yaw: st.yaw, steer: st.steer || 0, dist: st.dist || 0, slip: st.slip || 0, roll: st.roll || 0, pitch: st.pitch || 0, lift: st.lift || 0 }); car.group.updateMatrixWorld(true); };
  const ex = (def, ks, seed) => R6.exprTrack(ks.map(([t, n, d]) => [t, exOf(def, n, R6.EX), d ?? .2]), seed);
  const exRed = ex(CV.pilote, [[0, 'smug'], [T(233), 'surprise'], [T(239), 'scared'], [T(249), 'worry'], [T(268), 'smug'], [tSteer + .25, 'surprise', .1], [T(279), 'scared'], [T(286), 'yell', .1]], 9);
  const exYel = ex(CV.pilote_j, [[0, 'calm'], [27.0, 'effort'], [28.4, 'worry'], [tJ2, 'think'], [T(261), 'smile'], [61, 'effort']], 11);
  // ── the starter (the steward of the eve) and his flag ──
  const flag = new THREE.Group(); g.add(flag);
  { mesh(new THREE.CylinderGeometry(.012, .012, .95, 8).translate(0, .4, 0), M.timber('#7a4a26'), flag);
    const tx = canvasTex(192, 128, c => { c.fillStyle = '#2a4d9c'; c.fillRect(0, 0, 64, 128); c.fillStyle = '#f2ede0'; c.fillRect(64, 0, 64, 128); c.fillStyle = '#c1272d'; c.fillRect(128, 0, 64, 128); });
    const ge = new THREE.PlaneGeometry(.6, .42, 10, 4), p = ge.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, .03 * Math.sin(p.getX(i) * 9)); ge.computeVertexNormals(); ge.translate(.31, .64, 0);
    mesh(ge, new THREE.MeshStandardMaterial({ map: tx, roughness: .85, side: THREE.DoubleSide }), flag); }
  const ST = V(15.6, 0, 0), tDrop = T(114);
  // ── the pit spot by the lap tower: a radio on a crate, the hat that ends on the ground ──
  const BP = V(-22.6, 0, 6.3), MP = V(-23.9, 0, 7.1), EP = V(-20.7, 0, 7.0), QP = V(-19.7, 0, 6.6), RADIO = V(-21.9, 0, 6.15);
  { const wood = M.wood({ col: '#8f6d47', boards: 4, tile: 1.2, seed: 4 }), dark = M.timber('#4a3626');
    mesh(M.G.boxUV(M.G.rbox(.52, .45, .42, .012)).translate(RADIO.x, .225, RADIO.z), wood);
    mesh(M.G.rbox(.44, .3, .2, .03).translate(RADIO.x, .6, RADIO.z), dark);
    const face = canvasTex(256, 176, c => { c.fillStyle = '#5a4230'; c.fillRect(0, 0, 256, 176); c.fillStyle = '#c9b88a'; c.beginPath(); c.arc(84, 88, 58, 0, TAU); c.fill(); c.strokeStyle = '#3a2a1e'; c.lineWidth = 5; for (let i = -5; i <= 5; i++) { c.beginPath(); c.moveTo(84 + i * 11, 88 - Math.sqrt(Math.max(0, 3364 - (i * 11) ** 2))); c.lineTo(84 + i * 11, 88 + Math.sqrt(Math.max(0, 3364 - (i * 11) ** 2))); c.stroke(); }
      c.fillStyle = '#e9dfc4'; c.fillRect(160, 40, 76, 30); c.fillStyle = '#a8231f'; c.fillRect(190, 40, 4, 30); c.fillStyle = '#d6a21e'; for (const x of [176, 220]) { c.beginPath(); c.arc(x, 122, 16, 0, TAU); c.fill(); } });
    const fp = mesh(new THREE.PlaneGeometry(.4, .26), new THREE.MeshStandardMaterial({ map: face, roughness: .7 }), g, false); fp.position.set(RADIO.x, .6, RADIO.z - .102); fp.rotation.y = PI;
    mesh(new THREE.CylinderGeometry(.006, .006, .7, 6).translate(RADIO.x + .17, 1.1, RADIO.z + .05), M.steel());
    const pen = new THREE.Shape(); pen.moveTo(0, 0); pen.lineTo(.26, -.07); pen.lineTo(0, -.14); const pm = mesh(new THREE.ShapeGeometry(pen), new THREE.MeshStandardMaterial({ color: '#e2ad1f', roughness: .8, side: THREE.DoubleSide }), g, false); pm.position.set(RADIO.x + .17, 1.45, RADIO.z + .05);
    for (let i = 0; i < 2; i++) { const t = TY.build(ctx, { kind: 'slick', wheel: false }); t.group.rotation.x = PI / 2; t.group.position.set(QP.x, t.w / 2 + i * (t.w + .004), QP.z); g.add(t.group); }
    const pb = mesh(M.G.rbox(.6, .45, .03, .01), M.matte('#1c1d20', .8)); pb.position.set(EP.x + .5, .6, EP.z + .1); pb.rotation.set(-.2, .3, 0); }
  const hat = new THREE.Group(); g.add(hat); { const straw = M.matte('#e6d8ae', .85); mesh(new THREE.CylinderGeometry(.13, .15, .13, 18).translate(0, .075, 0), straw, hat); mesh(new THREE.CylinderGeometry(.26, .26, .014, 22).translate(0, .007, 0), straw, hat); mesh(new THREE.CylinderGeometry(.153, .153, .04, 18).translate(0, .035, 0), M.matte('#7a1f1f', .8), hat); }
  const tThrow = T(186) + .12, tLand = T(188), HG = V(-22.2, .0, 5.2);
  // ── the grandstand crowd (three rows), umbrellas for the rain ──
  const DEFS = ['gent_flatcap', 'lady_flowers', 'farmer_sweater', 'granny', 'reporter', 'shopper', 'kid', 'photographer', 'cyclist', 'cashier', 'worker_big', 'driver_quiet', 'worker_small'].map(k => CV[k]).filter(Boolean);
  const crowds = [0, 1, 2].map(k => CR.make(ctx, { n: 7, defs: i => DEFS[(i * 3 + k * 5) % DEFS.length], layout: 'line', origin: [-42 + (k % 2) * .5, W.rows[k].y, W.rows[k].z], yaw: -PI / 2, gap: [1.22, 1], plan: [[0, 'ease']], seed: 3 + k }));
  for (const c of crowds) c.react({ at: tHit, kind: ['flinch', 'gasp', 'duck', 'jump'], near: [-42, 2, 5], radius: 16 });
  const UC = ['#b3222f', '#2f5560', '#e2ad1f', '#3b3f4a', '#6d8a3f', '#8a5a9a'], umb = [];
  crowds.forEach((c, k) => c.figs.forEach(f => { if ((f.i + k) % 2) return; const u = new THREE.Group(); mesh(new THREE.ConeGeometry(.62, .24, 10, 1, true).translate(0, .12, 0), new THREE.MeshStandardMaterial({ color: UC[(f.i + k * 2) % UC.length], roughness: .7, side: THREE.DoubleSide }), u); mesh(new THREE.CylinderGeometry(.008, .008, .75, 6).translate(0, -.26, 0), M.steel(), u); g.add(u); umb.push({ u, f }); }));
  let crowdOn = null;
  // ── braking boards on the approach, the wedge of water under the slick tyres ──
  for (const [n, z] of [['100', -124], ['50', -74]]) { const tx = canvasTex(256, 176, c => { c.fillStyle = '#efe6cc'; c.fillRect(0, 0, 256, 176); c.strokeStyle = '#a8231f'; c.lineWidth = 12; c.strokeRect(8, 8, 240, 160); c.fillStyle = '#17181c'; c.font = '900 120px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(n, 128, 94); });
    const b = mesh(new THREE.PlaneGeometry(1.1, .76), new THREE.MeshStandardMaterial({ map: tx, roughness: .8, side: THREE.DoubleSide }), g, false); b.position.set(-36.6, 1.35, z); b.rotation.y = PI; mesh(M.G.rbox(.08, 1.7, .08, .01).translate(-36.6, .85, z + .03), M.timber('#57432f')); }
  const wedgeM = ctx.keepAlpha(new THREE.MeshPhysicalMaterial({ color: '#cfe0ea', roughness: .08, envMapIntensity: 2.4, transparent: true, opacity: .5, depthWrite: false }));
  const wedges = [0, 1].map(() => { const sh = new THREE.Shape(); sh.moveTo(-.34, 0); sh.lineTo(.5, 0); sh.lineTo(.12, .05); sh.lineTo(-.3, .06); const m = mesh(new THREE.ExtrudeGeometry(sh, { depth: .24, bevelEnabled: false }).translate(0, 0, -.12), wedgeM, g, false); m.renderOrder = 6; return m; });
  // ── effects ──
  const rainFx = RN.rain(ctx, { n: 9000 }), splFx = RN.splashes(ctx, { n: 1400, area: 24 });
  const bow = RN.spray(ctx, { n: 900, size: .07 }), tail = RN.spray(ctx, { n: 700, size: .04 }), jets = RN.spray(ctx, { n: 4200, size: .022, soft: .1 }), mist = RN.spray(ctx, { n: 300, size: .1 }), straw = RN.spray(ctx, { n: 800, size: .04, col: '#e2c36a', soft: 0 });
  const dustY = DU.trail(ctx, { n: 900, col: '#c9b591', solids: 120 }), puffs = DU.impact(ctx, { max: 4, col: '#d8c58e' });
  const hitB = []; for (let i = 0; i < W.bales.n; i++) { const h = W.bales.home(i); if (Math.abs(h.p.x + 42) < 2.3) hitB.push(i); } let balesMoved = false;
  const qT = new THREE.Quaternion(), ax = V(0, 0, 0);
  // ── camera: world keys from the grid to the lightning (B), then the travelling in the red car's frame (C), then world keys for the last corner (D) ──
  const Ecorner = V(-38.5, .5, -15.9), Kc = [-26.5, .5, -7.6], BOARD = [-28, 4.62, 6.66];
  const camB = spline([
    [tJ1,         9.72, .37, -.5,     9.7, .355, -.91,    40],
    [T(98),       9.2, .42, .35,      9.75, .36, -.9,     44],
    [T(101),      7.9, .8, .6,        10.8, .5, -1.4,     46],
    [T(106),      10.85, .36, -.1,    12.2, .33, -.95,    36],
    [T(110),      11.0, .4, .15,      12.2, .34, -.95,    34],
    [T(112),      7.3, 1.0, -.8,      15.6, 2.3, 0,       56],
    [T(114),      7.7, 1.1, -.75,     15.6, 2.0, 0,       54],
    [24.6,        7.6, 1.15, -.8,     15.6, 1.8, -.3,     54],
    [25.2,        1.8, 1.7, -1.9,     -1, 1.2, -12,       54],
    [25.9,        -9.3, 1.7, -3.4,    -30, .8, -12,       34],
    [26.55,       -19, 1.2, -5.6,     -36, .6, -14,       34],
    [27.15,       ...Kc,              Ecorner.x, .5, Ecorner.z, 48],
    [28.4,        -26.4, .55, -6.9,   -30, .6, .5,        48],
    [T(136),      -26.2, .55, -6.6,   ...BOARD,           20],
    [T(137) + .15, -26.2, .55, -6.6,  ...BOARD,           16.5],
    [29.55,       -26.2, .55, -6.6,   -28, 4.4, 6.66,     17],
    [30.15,       -26.2, .6, -6.6,    -22.6, .6, -.4,     44],
    [T(144),      -25.8, .62, -6.5,   -21.4, .6, -.3,     46],
    [T(148),      -33, 1.6, -1.5,     -42.5, 2.9, 8,      44],
    [T(153),      -36.5, 1.9, -.5,    -42, 2.9, 8,        42],
    [T(153) + .15, -35.8, 1.8, -.2,   -41.6, 2.8, 8,      42],
    [T(159) + .1, -22.5, .95, 1.9,    -22.0, .85, 6.1,    42],
    [T(162),      -22.2, 1.0, 2.1,    -22.1, .9, 6.1,     42],
    [T(165),      -23.0, 1.15, 3.0,   -23.9, 1.1, 7.1,    44],
    [T(170),      -23.45, 1.25, 3.75, -23.9, 1.2, 7.1,    46],
    [T(173),      -23.5, 1.2, 3.9,    -23.9, 1.45, 7.1,   46],
    [T(175),      -23.2, 1.0, 4.4,    -24.6, 6.5, 12,     50],
    [T(177),      -23.1, 1.1, 3.6,    -23.4, 4.0, 9,      48],
    [T(178),      -23.0, 1.2, 2.9,    -22.55, 1.1, 6.3,   44],
    [T(181) + .2, -22.2, .9, -6.6,    -22.6, 1.2, 6.3,    24],
    [T(186),      -22.3, .9, -6.2,    -22.7, 1.0, 6.3,    20],
    [T(188),      -22.3, .88, -6.1,   -22.6, .8, 6.2,     20],
    [T(191),      -21.6, .85, -5.4,   -22.9, 1.25, 6.4,   17.5],
    [T(197),      -21.4, .85, -5.2,   -23.0, 1.3, 6.5,    17],
    [T(199),      -20.8, 2.2, -8,     -23, 1.8, 6.5,      28],
    [tJ2,         -20, 5, -12,        -23, 2.5, 6.5,      42],
  ], true);
  const g55 = 9, yf = -g55;   // the yellow car in the red car's frame once the gap has closed
  const camC = spline([   // [t, f, y, r,  target f, y, r,  fov] in the red car's frame
    [tJ2,         43, 6.5, 2.5,       26, 0, 0,           52],
    [T(204),      24.5, 2.3, 2.9,     10, .2, 0,          50],
    [T(209) + .05, 3.5, .36, 2.5,     1.2, .1, .69,       40],
    [T(216),      3.2, .32, 2.4,      1.2, .1, .69,       38],
    [T(219),      2.9, .28, 2.3,      1.25, .08, .69,     34],
    [T(226),      3.3, .3, 2.6,       1.25, .1, .69,      34],
    [T(231),      2.9, 1.0, 1.9,      -.1, .8, 0,         44],
    [T(236),      2.6, 1.05, 1.5,     0, .78, 0,          42],
    [T(240),      2.3, 1.0, 1.3,      -.2, .85, 0,        40],
    [T(243),      -2.4, .32, 2.4,     -1.3, .34, .69,     36],
    [T(248),      -2.9, .4, 2.6,      -1.3, .5, .6,       40],
    [T(252),      yf - 1.6, .34, 2.5, yf + 1.2, .1, .69,  36],
    [T(255),      yf - 1.2, .3, 2.45, yf + 1.2, .1, .69,  32],
    [T(261),      yf - .8, .32, 2.4,  yf + 1.25, .1, .72, 32],
    [T(264) + .1, yf - .55, .4, 2.4,  yf + 1.3, .12, .72, 34],
    [T(266),      yf - .2, 1.0, 2.7,  -5, .6, .4,         50],
    [T(268),      -8.0, 1.4, 2.0,     0, .7, 0,           34],
    [T(272),      -6.9, 1.5, 1.5,     3, .5, -.2,         32],
    [T(275),      -5.3, 2.2, 1.1,     1.4, .3, -.1,       32],
    [T(279),      -4.0, 2.3, 1.2,     1.5, .3, -.1,       32],
    [T(282),      -3.6, 1.5, .4,      3, .5, -.4,         44],
    [T(286),      -6, 1.2, -1.2,      6, .5, 0,           44],
  ], true);
  const CS = [-36.2, .5, -18.0];
  const camD = spline([
    [T(282),      -42.2, 1.2, -44,    -42, .6, -36,       44],
    [T(286),      -40.2, 1.0, -30,    -42, .6, -18,       44],
    [63.6,        -37.4, .6, -22,     -42, .5, -8,        40],
    [T(291),      -36.3, .52, -18.2,  -42, 1.0, 1.5,      30],
    [tHit,        ...CS,              -42, 1.3, 2.5,      20],
    [65.0,        ...CS,              -42, 1.5, 3,        19],
    [L.DUR,       -36.25, .52, -17.9, -42, 1.6, 3.2,      18],
  ], true);
  const mix7 = (a, b, u) => a.map((x, i) => lerp(x, b[i], u));
  const camAt = t => {
    if (t < tJ2) { const c = camB(t), w = ss(seg(t, 25.5, 26.3)) * (1 - ss(seg(t, 28.3, 28.8))); if (w > 0) { const y = yel(t).pos, k = ss(seg(t, 26.45, 26.95)), e = onPath(Math.min(18, 20 * (t - 25.45)), -2.2).pos, tg = [lerp(e.x, y.x, k), .5, lerp(e.z, y.z, k)]; for (let i = 0; i < 3; i++) c[3 + i] = lerp(c[3 + i], tg[i], w); } return c; }
    const r = camC(t), st = red(Math.min(t, tHit - .001)), a = inFrame({ pos: V(-42, 0, st.pos.z), yaw: PI / 2 }, r[0], r[1], r[2]), b = inFrame({ pos: V(-42, 0, st.pos.z), yaw: PI / 2 }, r[3], r[4], r[5]), c = [a.x, a.y, a.z, b.x, b.y, b.z, r[6]];
    const u = ss(seg(t, T(282), T(286))); if (u <= 0) return c; const d = camD(t), sh = A.shake(t, tHit, { amp: .03, frames: 3 }); for (let i = 0; i < 3; i++) d[i] += sh[i]; return u >= 1 ? d : mix7(c, d, u); };
  // ── focus keys (film.js builds the track) ──
  let tyreF = V(9.7, .355, -.91), boardF = V(...BOARD), bossH = BP.clone().setY(1.5), mecH = MP.clone().setY(1.5), stH = ST.clone().setY(1.5), redH = V(0, 0, 0), yelT = V(0, 0, 0), redT = V(0, 0, 0), redRT = V(0, 0, 0), crashF = V(-42, 1.0, 2.6);
  const focusKeys = [
    [tJ1, () => tyreF, { look: 'close', pull: .2 }], [T(101), () => redH, { pull: .4 }], [T(105), () => tyreF, { look: 'close', pull: .4 }], [T(112), () => stH, { pull: .4 }],
    [24.9, [-30, .6, -8], { look: 'wide', pull: .5 }], [26.0, () => redT, { pull: .3 }], [26.7, () => yelT, { pull: .3 }], [28.6, () => boardF, { pull: .35, look: 'wide' }], [T(140), () => yelT, { pull: .3 }],
    [T(146), [-42, 2.6, 7.5], { look: 'wide', pull: .5 }], [T(158), [RADIO.x, .6, RADIO.z], { pull: .5 }], [T(161), () => bossH, { pull: .4 }], [T(164), () => mecH, { pull: .5 }], [T(174), [-26, 12, 30], { look: 'wide', pull: .5 }],
    [T(178), () => bossH, { pull: .4 }], [T(196), () => mecH, { pull: .35 }], [T(199), () => bossH, { look: 'wide', pull: .4 }],
    [tJ2, () => redT, { look: 'wide', pull: .2 }], [T(208), () => redT, { look: 'close', pull: .5 }], [T(230), () => redH, { pull: .5 }], [T(242), () => redRT, { look: 'close', pull: .4 }],
    [T(250), () => yelT, { look: 'close', pull: .6 }], [T(263), () => yelT, { pull: .4 }], [T(266), () => redH, { pull: .5 }], [T(284), () => redH, { look: 'wide', pull: .5 }], [T(290), () => crashF, { look: 'wide', pull: .5 }],
  ];
  const who = (p, name, key) => ({ name, key, head: p.J && p.J.Hc ? arr(p.J.Hc) : null, feet: p.J && p.J.anL ? [(p.J.anL.x + p.J.anR.x) / 2, 0, (p.J.anL.z + p.J.anR.z) / 2] : null, face: p.J && p.J.F ? arr(p.J.F) : null });
  const Ex = (def, name, t, seed) => R6.expr({ ...exOf(def, name, R6.EX), blink: R6.blink(t, seed) });
  const offP = p => p.draw({ ...R6.stand(p.G, [0, -80, 0], 0, 0, { seed: 1 }), on: false }, { t: 0 });
  const exBoss = ex(CV.patron, [[0, 'worry'], [T(159), 'tired'], [T(163), 'worry'], [T(177), 'surprise'], [T(180), 'worry'], [T(185), 'angry', .12], [T(198), 'worry'], [T(201), 'surprise', .1]], 5);
  const exMec = ex(CV.mecano, [[0, 'calm'], [T(165), 'think'], [T(178), 'calm'], [T(196), 'smug']], 3);
  const exEqA = ex(CV.equipier_a, [[0, 'worry'], [T(178), 'surprise'], [T(184), 'worry']], 7), exEqB = ex(CV.equipier_b, [[0, 'tired'], [T(178), 'surprise'], [T(184), 'worry']], 8);
  const exSt = ex(CV.gent_flatcap, [[0, 'calm'], [tDrop - .2, 'yell', .1], [tDrop + .5, 'surprise']], 4);
  const wetAt = t => t < T(176) ? 0 : t < tJ2 ? .45 * ss(seg(t, T(176), tJ2)) : .78 + .22 * ss(seg(t, tJ2, T(206)));
  const rainAt = t => t < T(176) ? 0 : t < tJ2 ? .05 + .12 * ss(seg(t, T(176), T(198))) + .2 * ss(seg(t, T(198), tJ2)) : 1;
  const shadowAt = t => t < 25.2 ? [10, 0, 34] : t < T(158) ? [-30, 0, 40] : t < tJ2 ? [-22, 4, 30] : null;
  function off() { RED.group.visible = YEL.group.visible = false; offP(drvY); flag.visible = hat.visible = false; for (const w of wedges) w.visible = false; rainFx.set({ k: 0 }); splFx.set({ k: 0 }); for (const s of [bow, tail, jets, mist, straw]) s.mesh.visible = false; dustY.mesh.visible = false; puffs.mesh.visible = false;
    if (crowdOn !== false) { for (const c of crowds) for (const f of c.figs) f.p.draw({ ...c.state(f.i, 0), on: false }, { t: 0 }); crowdOn = false; } for (const q of umb) q.u.visible = false; if (balesMoved) { W.bales.reset(); balesMoved = false; } W.lap(49, 0); }
  function update(t) {
    const rs = red(t), ys = yel(t), cam = ctx.camera.position, rainy = t >= tJ2;
    setCar(RED, rs); setCar(YEL, ys);
    redT = RED.wheelC(1).clone(); redRT = RED.wheelC(3).clone(); redH = RED.headW(); yelT = ys.hide ? yelT : (rainy && t < 61 ? YEL.wheelC(1).clone() : YEL.headW()); tyreF = t < T(103) ? RED.wheelC(3).clone() : RED.wheelC(1).clone();
    // drivers
    const eR = exRed(t); drive(rival, RED, rs, eR, t, t > tSteer && t < tHit ? arr(inFrame(rs, 12, 1, -6)) : null);
    if (ys.hide) offP(drvY); else drive(drvY, YEL, ys, exYel(t), t);
    // the starter: flag up, down on "tombe", then he hugs the middle of the road while the cars leave on both sides
    const gridOn = t < 25.6; flag.visible = gridOn;
    if (gridOn) { const d = ss(seg(t, tDrop - .1, tDrop + .12)), S = R6.stand(stew.G, arr(ST), PI, t, { seed: 6 }); S.hands = { R: { mix: [{ head: [.25, 1.25, 2.3], kind: 'fist' }, { a: [.62, .3, -.5], kind: 'fist' }, d] }, L: { a: [.2, .35, -.45], kind: 'open' } }; S.lean = .1 * d;
      const eS = exSt(t); stew.draw({ ...S, E: eS.E, sq: eS.sq, lookAt: [9, 1, 0] }, { t }); stH = stew.J.Hc.clone();
      const hp = stew.J.paR ? stew.J.paR.clone() : ST.clone().setY(2.1); flag.position.copy(hp); const dir = V(-.25 - .75 * d, 1 - 1.25 * d, .1).normalize(); flag.quaternion.setFromUnitVectors(V(0, 1, 0), dir); flag.rotateY(PI + .6 * Math.sin(t * 7) * (1 - d)); } else offP(stew);
    // ── the pit crew by the lap tower ──
    const pitOn = t > T(144) && t < tJ2;
    if (pitOn) {
      const pass = [lerp(-44, 14, seg(t, T(169) - .2, T(171) + .3)), .6, -.5], passing = t > T(169) - .3 && t < T(171) + .4, skyP = [-26, 14, -30], up2 = ss(seg(t, T(198), T(199) + .2));
      // the boss: taps the radio, watches the race, holds out a palm, throws his hat, yells at the sky
      let SB = R6.stand(boss.G, arr(BP), -PI / 2, t, { seed: 5 }); const eB = exBoss(t);
      const tap = ss(seg(t, T(159), T(160))) * (1 - ss(seg(t, T(162) + .1, T(162) + .45)));
      if (tap > 0) { SB.hands = { R: { mix: [null, { p: V(RADIO.x - .05, .78 + .05 * Math.abs(Math.sin((t - T(160)) * 9)), RADIO.z), kind: 'open' }, tap] } }; SB.lean = .16 * tap; SB.roll = -.12 * tap; }
      const palm = ss(seg(t, T(176), T(177) + .1)) * (1 - ss(seg(t, T(184), T(185))));
      if (palm > 0) SB.hands = { R: { mix: [null, { a: [.52, .2, -.02], kind: 'open' }, palm] } };
      const grab = ss(seg(t, T(185), tThrow - .05)), thr = ss(seg(t, tThrow, tThrow + .16)), rest = ss(seg(t, tLand + .5, tLand + .9));
      if (grab > 0 && t < T(191)) { SB.hands = { R: { mix: [{ head: [.1, .55, 1.15], kind: 'fist' }, { a: [.5, .25, -.75], kind: 'fist' }, thr] }, L: { mix: [null, { a: [.3, .3, -.55], kind: 'fist' }, thr * (1 - rest)] } }; SB.lean = .22 * thr * (1 - rest); const stamp = t > tLand ? Math.abs(Math.sin((t - tLand) * 13)) * (1 - seg(t, tLand, tLand + .7)) : 0; SB.bob = (SB.bob || 0) - .03 * stamp; }
      if (t >= tThrow) SB.hatOff = true;
      if (t >= T(191) - .1 && t < T1(197) + .3) SB = A.over(SB, A.yell(t, { k: ss(seg(t, T(191) - .1, T(191) + .1)) * (1 - ss(seg(t, T1(197), T1(197) + .3))) }));
      const talk = t >= T(191) && t < T1(197) ? R6.talkE(t, 1, 4) : {};
      boss.draw({ ...SB, E: { ...eB.E, ...talk }, sq: eB.sq, lookAt: t < T(162) + .2 ? [RADIO.x, .7, RADIO.z] : passing ? pass : t < T(176) ? [-10, .8, -2] : t < T(179) ? [BP.x + .25, 1.0, BP.z - .5] : t < T(185) ? skyP : t < T(190) ? arr(HG) : skyP }, { t }); bossH = boss.J.Hc.clone();
      hat.visible = t >= tThrow; if (hat.visible) { const u = seg(t, tThrow, tLand), a = bossH.clone().add(V(.3, .1, -.25)), bnc = t > tLand ? .12 * Math.abs(Math.sin((t - tLand) * 9)) * Math.exp(-(t - tLand) * 5) : 0; hat.position.set(lerp(a.x, HG.x, u), lerp(a.y, .0, u * u) + bnc, lerp(a.z, HG.z, u)); hat.rotation.set(u < 1 ? u * 5 : PI, 0, u < 1 ? u * 2 : .2); if (u >= 1) hat.position.y = .14 + bnc; }
      // the mechanic: hands in his pockets, eyes on the sky from "lui"
      let SM = R6.stand(mec.G, arr(MP), -PI / 2 - .15, t, { seed: 3 }); SM = A.over(SM, A.pocket({})); const eM = exMec(t), upM = ss(seg(t, T(164), T(165) + .2));
      mec.draw({ ...SM, E: eM.E, sq: eM.sq, lean: -.05 * upM, lookAt: upM > .5 ? [-26 + 3 * Math.sin(t * .4), 11, -24] : [-12, 1, -2] }, { t }); mecH = mec.J.Hc.clone();
      // team mates: one stands with the pit board, one sits on two tyres; both follow the cars, then the sky
      let SA = R6.stand(eqA.G, arr(EP), -PI / 2 + .15, t, { seed: 8 }); SA = A.over(SA, A.hips({})); if (up2 > 0) SA.hands = { L: { mix: [null, { head: [.1, .7, 1.2], kind: 'open' }, up2] }, R: { mix: [null, { head: [.1, .7, 1.2], kind: 'open' }, up2] } };
      const eA = exEqA(t); eqA.draw({ ...SA, E: eA.E, sq: eA.sq, lookAt: passing ? pass : t > T(177) ? skyP : [-6, .8, -1] }, { t });
      let SQ = R6.sit(eqB.G, arr(QP), -PI / 2, .5); SQ.hands = { L: { a: [.45, .1, -.45], kind: 'open' }, R: { a: [.45, .1, -.45], kind: 'open' } };
      const eQ = exEqB(t); eqB.draw({ ...SQ, E: eQ.E, sq: eQ.sq, lookAt: passing ? pass : t > T(177) ? skyP : [-8, .8, -1] }, { t });
    } else { offP(boss); offP(mec); offP(eqA); offP(eqB); hat.visible = false; }
    // ── lap board ──
    { const u = ss(seg(t, T(137) - .14, T(137) + .1)); W.lap(u < .5 ? 49 : 50, u < .5 ? u : u - 1); }
    // ── the crowd: watches, laughs on "on l'appelle", one grates the air; umbrellas and a flinch in the rain ──
    const cOn = (t > 25.4 && t < T(160)) || t > T(283);
    if (cOn) { crowdOn = true; const kL = ss(seg(t, T(151), T(152) + .2)) * (1 - ss(seg(t, T(158), T(159)))), watch = rainy ? arr(rs.pos.clone().setY(.8)) : arr(ys.pos.clone().setY(.6));
      crowds.forEach((c, k) => c.figs.forEach(f => { let S = c.state(f.i, t); const tt = t + f.i * .13 + k * .31;
        if (kL > 0) { S = A.over(S, A.laugh(tt, { belly: (f.i + k) % 2 === 0, k: kL })); if ((f.i + k) % 3 === 0) S = A.over(S, A.point(watch, { side: f.i % 2 ? 'L' : 'R', k: kL })); }
        if (k === 0 && f.i === 3 && t > T(154) && t < T1(157) + .4) { const q = ss(seg(t, T(154), T(155))) * (1 - ss(seg(t, T1(157) + .1, T1(157) + .4))); S.hands = { L: { mix: [null, { chest: [.3, .02, .02], kind: 'open' }, q] }, R: { mix: [null, { chest: [.36, -.02 + .11 * Math.sin((t - T(155)) * 16), .1], kind: 'fist' }, q] } }; }
        if (rainy && (f.i + k) % 2 === 0 && t < tHit + .1) S.hands = { ...(S.hands || {}), R: { a: [.3, .12, .12], kind: 'fist' } };
        f.p.draw({ ...S, lookAt: kL > .3 || rainy ? watch : S.lookAt || watch }, { t }); })); }
    else if (crowdOn !== false) { for (const c of crowds) for (const f of c.figs) f.p.draw({ ...c.state(f.i, 0), on: false }, { t: 0 }); crowdOn = false; }
    for (const q of umb) { q.u.visible = cOn && rainy; if (q.u.visible && q.f.p.J && q.f.p.J.Hc) { const hc = q.f.p.J.Hc; q.u.position.set(hc.x + .1, hc.y + .62, hc.z - .05); q.u.rotation.set(.1 * Math.sin(q.f.i), 0, .08 * Math.cos(q.f.i * 2)); } }
    // ── dry-track dust behind the sliding yellow car ──
    const sliding = t > 26.6 && t < 30.2; dustY.mesh.visible = sliding; if (sliding) dustY.set(t, [{ at: te => { const s = yel(te); return { p: s.pos, dir: fwdOf(s.yaw), v: (s.slide || 0) > .15 ? 16 : 0 }; }, gauge: 1.4, back: 1.4, k: 1.3, life: 3, dt: .07 }]);
    puffs.mesh.visible = t > tLand - .1 && t < tLand + 2 && pitOn; if (puffs.mesh.visible) puffs.set(t, [{ t0: tLand, pos: arr(HG), r: .22, k: .5 }]);
    // ── rain, splashes, the water the tyres throw ──
    const kr = rainAt(t), tint = rainy ? [.8, .84, .9] : [1, 1, 1];
    rainFx.set({ t, k: kr, wind: [2.2, 1.2], tint }); splFx.set({ t, k: Math.min(1, kr * 1.2), centre: [cam.x + (ctx.camera.getWorldDirection(ax).x) * 5, cam.z + ax.z * 5], y: .04, tint });
    for (let i = 0; i < 2; i++) { const w = wedges[i]; w.visible = rainy && (rs.aq || 0) > .05 && t < tSteer; if (w.visible) { const c = RED.wheelC(i); w.position.set(c.x, .012, c.z + .02); w.rotation.y = -PI / 2; w.scale.set(1, rs.aq, 1); } }
    const wheel = (st, fx, side) => inFrame(st, fx, .04, side * .69);
    if (rainy) {
      bow.set({ t, k: (t < tHit ? .55 + .45 * (rs.aq || 0) : 0), life: .34, t1: tHit, tint, alpha: .75, grow: 2.5,
        originAt: (te, id) => { const s = red(te); return inFrame(s, 1.2 + .34, .03, (H(id, 1) < .5 ? -1 : 1) * .69 + (H(id, 2) - .5) * .22); },
        velAt: (te, id) => { const s = red(te), F = fwdOf(s.yaw), R = rightOf(s.yaw); return F.multiplyScalar(vR * (1.0 + .12 * H(id, 3))).addScaledVector(R, (H(id, 4) - .5) * 6).setY(.8 + 1.8 * H(id, 5)); } });
      const sp = ss(seg(t, T(242) - .2, T(243) + .2));
      tail.set({ t, k: t < tHit ? .4 + .6 * sp : 0, life: .62, t1: tHit, tint, alpha: .6, grow: 3,
        originAt: (te, id) => { const s = red(te); return inFrame(s, -1.3 - .3, .06, (H(id, 1) < .5 ? -1 : 1) * .69 + (H(id, 2) - .5) * .2); },
        velAt: (te, id) => { const s = red(te), F = fwdOf(s.yaw), R = rightOf(s.yaw); return F.multiplyScalar(vR - 3 - 6 * H(id, 3)).addScaledVector(R, (H(id, 4) - .5) * 1.6).setY((2 + 2.5 * H(id, 5)) * (1 + 1.3 * ss(seg(te, T(242) - .2, T(243) + .2)))); } });
      jets.set({ t, k: 1, life: .3, tint: [1, 1, 1], alpha: .95, grow: .5,
        originAt: (te, id) => { const s = yel(te), fx = H(id, 6) < .72 ? 1.2 : -1.3, out = H(id, 2) < .5 ? -1 : 1; return inFrame(s, fx - .04, .05, (H(id, 1) < .5 ? -1 : 1) * .69 + out * .11); },
        velAt: (te, id) => { const s = yel(te), F = fwdOf(s.yaw), R = rightOf(s.yaw), out = H(id, 2) < .5 ? -1 : 1; return F.multiplyScalar(s.v * (.6 + .2 * H(id, 3))).addScaledVector(R, out * (3.6 + 2.4 * H(id, 4))).setY(.5 + 1.0 * H(id, 5)); } });
      mist.set({ t, k: 0, life: .8, tint, alpha: .15, grow: 4,
        originAt: (te, id) => { const s = yel(te); return inFrame(s, -1.7, .1, (H(id, 1) - .5) * 1.4); },
        velAt: (te, id) => { const s = yel(te), F = fwdOf(s.yaw), R = rightOf(s.yaw); return F.multiplyScalar(s.v * .55).addScaledVector(R, (H(id, 4) - .5) * 2).setY(1.2 + 1.5 * H(id, 5)); } });
      straw.set({ t, k: t >= tHit ? 1 : 0, life: 1.3, t0: tHit, t1: tHit + .28, tint: [.9, .9, .9], alpha: 1, grow: .2, grav: 5.5, floor: .03,
        originAt: (te, id) => V(-42 + (H(id, 1) - .5) * 3.6, .4 + H(id, 2) * .9, 3.0 + H(id, 6) * .8), velAt: (te, id) => V((H(id, 3) - .5) * 8, 2.5 + 6 * H(id, 4), -1.5 + 6 * H(id, 5)) });
    } else for (const s of [bow, tail, jets, mist, straw]) s.mesh.visible = false;
    // ── the hay bales ──
    if (t >= tHit) { balesMoved = true; const tau = t - tHit; for (const i of hitB) { const h = W.bales.home(i), dx = h.p.x + 42, vx = dx * 2.4 + (H(i, 1) - .5) * 2, vy = 2.6 + 3.4 * H(i, 2) + h.p.y * 1.5, vz = 3.2 + 3.6 * H(i, 3), tl = (vy + Math.sqrt(vy * vy + 19.6 * Math.max(0, h.p.y - .24))) / 9.8, q = Math.min(tau, tl);
        ax.set(H(i, 4) - .5, H(i, 5) - .5, H(i, 6) - .5).normalize(); qT.setFromAxisAngle(ax, q * (4 + 5 * H(i, 7))); W.bales.set(i, V(h.p.x + vx * q, Math.max(.24, h.p.y + vy * q - 4.9 * q * q), Math.min(5.15, h.p.z + vz * q)), qT); } }
    else if (balesMoved) { W.bales.reset(); balesMoved = false; }
  }
  const subjects = t => [who(stew, 'starter', t >= T(112) && t < T(114)), who(boss, 'patron', (t >= T(159) && t < T(163)) || (t >= T(178) && t < T(198))), who(mec, 'mecano', t >= T(165) && t < T(172))];
  return { camAt, update, off, subjects, focusKeys, wetAt, rainAt, shadowAt, red, yel, tHit };
}
