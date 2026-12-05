// film.js: grossesse-dix-mois. Camera plan: camera.md. Times come from timeline.json through core/layout.js (word indices), never raw seconds.
// Film contract (main.js): build(ctx) → { dur, update(ts, tc), camAt(t), subjects(t), cuts, noDof }
// Places: RUE (sets/tokyo_street.js) · MAISON (sets/two_rooms.js) · AVENUE (sets/ny_avenue.js) · CABINET (sets/clinic.js). Place changes pass through a calendar twin under a flash.
import * as THREE from 'three';
import * as L from './core/layout.js';
import { spline, place, seg, ss, focusTrack, focus } from './core/cam.js';
import * as R6 from './cast/figure.js';
import * as A from './cast/acting.js';
import { CAST_CIVIL, MOMS, MEDECIN, exOf } from './cast/costumes_civil.js';
import { flash } from './kit/transitions.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const T = L.T, T1 = L.T1, PI = Math.PI;
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const back = u => { u = cl(u); const c = 1.9; return 1 + (c + 1) * (u - 1) ** 3 + c * (u - 1) ** 2; };   // ease-out with a small overshoot
const win = (t, a, b, f = .3) => ss(seg(t, a, a + f)) * (1 - ss(seg(t, b - f, b)));                     // 0 → 1 → 0 window with eased edges
const hopY = (t, t0, h = .22, d = .42) => { const u = (t - t0) / d; return u <= 0 || u >= 1 ? 0 : h * 4 * u * (1 - u); };

export async function build(ctx) {
  const Q = ctx.Q;
  // ── sets ──
  const W = await (await import('./sets/tokyo_street.js')).assemble(ctx);
  const tokyoDome = ctx.scene.getObjectByName('sky');
  const CAL = await import('./props/calendar.js');
  const Hs = await (await import('./sets/two_rooms.js')).build(ctx, { blind: .25 });
  let Nv = null, Cl = null;
  const skip = (Q.get('skip') || '').split(',');   // ?skip=avenue,cabinet: test the film while a set is not built yet
  if (!skip.includes('avenue')) Nv = await (await import('./sets/ny_avenue.js')).assemble(ctx, { t0: L.T(135) - .12 });
  if (!skip.includes('cabinet')) Cl = await (await import('./sets/clinic.js')).build(ctx, {});

  // street board
  const board = await CAL.build(ctx, { kind: 'board', n: 10, extra: 9 });
  board.group.position.set(...W.anchors.board); board.group.rotation.y = W.anchors.boardYaw ?? 0; ctx.scene.add(board.group);
  const EXTRA0 = [.6, 1.2];
  if (board.extra) { board.extra.position.x = EXTRA0[0]; board.extra.position.y = EXTRA0[1]; board.extra.position.z += .08; }
  board.group.updateMatrixWorld(true);
  const bw = p => board.group.localToWorld(V(...p));
  const P10 = bw(board.anchors.face), P9 = bw([EXTRA0[0], EXTRA0[1], board.anchors.face[2] + .06]);

  // hand props: two hand calendars, two "36" cards, two phones, two ultrasound photos
  const handCal = async col => { const c = await CAL.build(ctx, { kind: 'hand', col, n: 7 }); const g = new THREE.Group(); c.group.scale.setScalar(1.7); c.group.position.y = .12; g.add(c.group); ctx.scene.add(g); g.visible = false; return { g, c }; };
  const hcJ = await handCal('#d8323a'), hcU = await handCal('#2f5fc4');
  const cardTex = (txt, bg, fg) => { const c = document.createElement('canvas'); c.width = 512; c.height = 384; const g = c.getContext('2d'); g.fillStyle = bg; g.fillRect(0, 0, 512, 384); g.strokeStyle = fg; g.lineWidth = 14; g.strokeRect(14, 14, 484, 356);
    g.fillStyle = fg; g.font = '900 250px Montserrat, "Arial Black", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 256, 204); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  const flat = (w, h, map, o = {}) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, o.d ?? .012), new THREE.MeshStandardMaterial({ map, color: o.col ?? '#ffffff', roughness: .8 })); m.castShadow = true; const g = new THREE.Group(); m.position.y = o.up ?? h / 2; g.add(m); ctx.scene.add(g); g.visible = false; return g; };
  const card36J = flat(.62, .46, cardTex('36', '#fff7ef', '#b3262e')), card36U = flat(.62, .46, cardTex('36', '#f3f7ff', '#2449a8'));
  const phoneJ = flat(.085, .17, null, { col: '#2a2733', d: .014, up: 0 }), phoneU = flat(.085, .17, null, { col: '#2a2733', d: .014, up: 0 });
  const echoTex = () => { const c = document.createElement('canvas'); c.width = 256; c.height = 200; const g = c.getContext('2d'); g.fillStyle = '#14161c'; g.fillRect(0, 0, 256, 200); const gr = g.createRadialGradient(128, 10, 10, 128, 10, 170); gr.addColorStop(0, '#c9ced6'); gr.addColorStop(.6, '#6d7480'); gr.addColorStop(1, '#22262e');
    g.fillStyle = gr; g.beginPath(); g.moveTo(128, 8); g.arc(128, 8, 170, PI * .25, PI * .75); g.closePath(); g.fill(); g.fillStyle = '#e8ecf2'; g.beginPath(); g.ellipse(120, 118, 34, 22, .3, 0, 7); g.fill(); g.beginPath(); g.arc(150, 96, 14, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 8; g.strokeRect(4, 4, 248, 192);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
  const echoJ = flat(.3, .235, echoTex()), echoU = flat(.3, .235, echoTex());
  // a prop in a hand: at the palm, facing the way the character faces (or toward a point)
  const inPalm = (g, p, k, yaw, on, lift = 0) => { g.visible = !!on; if (!on || !p.J) return; const pa = p.palm(k); g.position.copy(pa); g.position.y += lift; g.rotation.set(0, PI / 2 - yaw, 0); };

  // ── cast ──
  const mk = d => R6.make(ctx, d);
  const JP = MOMS.jp.map(mk), US = MOMS.us.map(mk), doc = mk(MEDECIN);
  const ex = [['granny', 2], ['shopper', 5], ['kid', 8]].map(([k, sd], i) => ({ p: mk(CAST_CIVIL[k]), def: CAST_CIVIL[k], a: W.anchors.extras[i], sd }));
  const all = [...JP, ...US, doc, ...ex.map(x => x.p)];
  const track = (def, keys, seed) => R6.exprTrack(keys.map(([t, n, d]) => [t, exOf(def, n, R6.EX), d ?? .22]), seed);
  const DJ = MOMS.jp[0], DU = MOMS.us[0];

  // ── times ──
  const J1 = T(9) - .2, J2 = T(117) - .06, J3 = T(135) - .12, J4 = T(141) - .2, J5 = T(201) - .2, END = L.DUR;
  const placeAt = t => t < J1 ? 'rue' : t < J2 ? 'maison' : t < J3 ? 'rue2' : t < J4 ? 'avenue' : t < J5 ? 'maison2' : 'cabinet';

  // ── MAISON geometry (world = local + ORIGIN) ──
  const HA = Hs.anchors, O = [0, 0, HA.up.spot[2] + .6];              // local origin of the house in world z
  const h = (x, y, z) => [x + O[0], y + O[1], z + O[2]];
  const UP = 2.8, PJ = h(.15, UP, -.85), PU = h(.15, 0, -.85), YAW = 1.22;
  const CU = HA.up.cal, CD = HA.down.cal, calU = HA.up.calendar, calD = HA.down.calendar;
  const hk = (t, x, y, z, tx, ty, tz, f, ten) => { const k = [t, ...h(x, y, z), ...h(tx, ty, tz), f]; if (ten !== undefined) k.push(ten); return k; };
  const WIDE = [.3, 1.9, 9.2, 0, 1.85, 0, 40];

  // ── cameras ──
  const t10 = T(5), t9 = T(8);
  const camRue = spline([
    [0, -0.3, 1.0, 6.3, 0.45, 1.75, -0.35, 46],
    [0.95, 0.3, 1.2, 4.0, 0.9, 1.7, -0.35, 45, .5],
    [t10 + .1, 0.6, 1.28, 3.7, 1.0, 1.62, -0.35, 44],
    [t9, 0.98, 1.22, 3.6, 1.2, 1.42, -0.3, 44],
    [J1 - .12, 1.0, 1.4, 3.0, P10.x, P10.y, P10.z, 40],
    [J1 + .1, 1.0, 1.55, 2.2, P10.x, P10.y, P10.z, 36],
  ], true);
  const camA = spline([
    hk(J1 - .1, .95, 4.33, .2, 1.0, 4.35, -1.5, 40),
    hk(J1 + .12, .9, 4.3, 1.0, 1.0, 4.35, -1.5, 40),
    hk(T(12), .5, 2.0, 7.6, .2, 1.95, 0, 40),
    hk(T(15), ...WIDE),
    hk(T(20), -.3, 1.94, 7.9, 0, 1.90, 0, 40),
    hk(T(25), -.5, 4.2, 3.6, -1.1, 4.3, -1.5, 40),
    hk(T(27), -.5, 3.4, 3.7, -1.1, 3.4, -1.5, 40),
    hk(T(29) + .1, -.5, 1.45, 3.6, -1.1, 1.5, -1.5, 40),
    hk(T(33), .3, 1.90, 8.4, 0, 1.85, 0, 40),
    hk(T(37), .5, 1.95, 7.6, .3, 1.9, 0, 40),
    hk(T(40) + .1, 1.3, 3.9, 4.3, 1.55, 3.85, -1.5, 40),
    hk(T(44), .5, 3.95, 4.4, .7, 4.0, -1.5, 40),
    hk(T(46) + .2, .5, 1.3, 4.6, .7, 1.35, -1.5, 40),
    hk(T(52) - .12, .3, 1.90, 8.6, 0, 1.85, 0, 40),
    hk(T(53), .2, 1.92, 8.2, 0, 1.88, 0, 40),
    hk(T(57), .6, 3.7, 4.6, .75, 4.05, -1.5, 41),
    hk(T(64), .55, 4.1, 3.6, .6, 4.2, -1.5, 42),
    hk(T(73), .6, 4.22, 3.0, .72, 4.25, -1.5, 42),
    hk(T(74) + .2, .62, 4.22, 2.85, .72, 4.25, -1.5, 42),
    hk(T(76) + .2, .5, 1.5, 3.5, .65, 1.5, -1.5, 42),
    hk(T(84), .2, 1.47, 3.4, .7, 1.5, -1.5, 42),
    hk(T(92), .5, 1.5, 3.1, .75, 1.52, -1.5, 42),
    hk(T(98), .4, 1.90, 8.9, 0, 1.85, 0, 40),
    hk(T(107), -.3, 1.90, 8.0, 0, 1.85, 0, 40),
    hk(T(113), -.2, 1.95, 7.2, .2, 1.95, 0, 40),
    hk(J2 - .12, .6, 3.9, 3.8, CU[0] - O[0], 4.3, -1.5, 40),
    hk(J2 + .1, .8, 4.2, 2.8, CU[0] - O[0], 4.35, -1.5, 38),
  ], true);
  // RUE 2: she walks toward us under the cherry trees, then stops and lifts her hand calendar
  const zW = t => -9.5 + 3.0 * ss(seg(t, J2 - .3, T(130)));            // her z along the street centre (eased walk, stops at w130)
  const JW = t => [W.anchors.walk ? .15 : 0, 0, zW(t)];
  const camB = spline([
    [J2 - .1, .2, 1.1, zW(J2) + .75, .16, 1.04, zW(J2), 40],
    [T(119), .45, 1.15, zW(T(119)) + 3.7, .12, 1.0, zW(T(119)), 44],
    [T(126), .5, 1.15, zW(T(126)) + 4.2, .12, 1.0, zW(T(126)), 44],
    [T(131), .45, 1.18, -6.5 + 3.7, .18, 1.0, -6.5, 43],
    [T(133) + .1, .36, 1.12, -6.5 + 2.0, .2, .9, -6.5, 42],
    [J3 + .1, .3, 1.05, -6.5 + 1.1, .2, .95, -6.5, 40],
  ], true);
  // AVENUE
  const NH = Nv ? Nv.anchors.hero : [0, 0, -6.5], nm = Nv ? Nv.anchors.cam.medium : [.45, 1.25, -3.6, .2, 1.4, -6.5, 44], nw = Nv ? Nv.anchors.cam.wide : nm;
  const dirN = V(nm[0] - NH[0], 0, nm[2] - NH[2]).normalize(), yawN = Math.atan2(dirN.z, dirN.x);
  const nAt = (d, y, f) => [NH[0] + dirN.x * d + dirN.z * .25, y, NH[2] + dirN.z * d - dirN.x * .25, NH[0] - dirN.z * .12, 1.0, NH[2] + dirN.x * .12, f];
  const camC = spline([
    [J3 - .1, ...nAt(1.0, 1.1, 40)],
    [T(137), ...nAt(4.8, 1.2, 46)],
    [T(140), ...nAt(3.4, 1.18, 44)],
    [J4 - .1, ...nAt(2.0, 1.12, 42)],
    [J4 + .1, ...nAt(.9, 1.1, 40)],
  ], true);
  const camD = spline([
    hk(J4 - .1, .95, 1.53, .2, 1.0, 1.55, -1.5, 40),
    hk(J4 + .12, .9, 1.5, 1.0, 1.0, 1.55, -1.5, 40),
    hk(T(145), ...WIDE),
    hk(T(149), .3, 2.00, 8.6, 0, 1.95, 0, 40),
    hk(T(152), .5, 4.2, 3.4, .68, 4.25, -1.5, 42),
    hk(T(156), .58, 4.22, 2.9, .72, 4.25, -1.5, 42),
    hk(T(159), .55, 3.4, 3.2, .7, 3.4, -1.5, 42),
    hk(T(162), .5, 1.5, 3.3, .68, 1.5, -1.5, 42),
    hk(T(166) + .2, .55, 1.5, 3.1, .72, 1.52, -1.5, 42),
    hk(T(170), ...WIDE),
    hk(T(178), -.2, 2.05, 9.2, 0, 2.05, 0, 40),
    hk(T(181) + .2, -.3, 2.1, 9.0, 0, 2.1, 0, 40),
    hk(T(184), .1, 4.3, 3.3, .12, 4.38, -.85, 42),
    hk(T(186), .1, 4.3, 3.1, .12, 4.38, -.85, 42),
    hk(T(189), .6, 1.5, 3.3, .15, 1.58, -.85, 42),
    hk(T(199), .6, 1.52, 2.95, .15, 1.58, -.85, 42),
    hk(J5 - .12, .2, 1.8, 1.8, .15, 2.05, -.85, 40),
    hk(J5 + .1, .18, 1.95, 1.0, .15, 2.1, -.85, 38),
  ], true);
  // CABINET
  const CA = Cl ? Cl.anchors : null;
  let camE;
  if (CA) {
    const b = CA.board.c, c = (t, x, y, z, tx, ty, tz, f) => [t, b[0] + x, y, b[2] + z, b[0] + tx, ty, b[2] + tz, f];
    camE = spline([
      c(J5 - .1, 0, 2.52, 1.2, 0, 2.62, 0, 38),
      c(J5 + .12, 0, 2.42, 1.9, 0, 2.6, 0, 40),
      c(T(204), .6, 1.35, 5.0, 0, 1.6, .4, 42),
      c(T(214), .1, 1.38, 4.6, 0, 1.62, .4, 42),
      c(T(219), -.4, 1.4, 4.4, .12, 1.62, .4, 42),
      c(T(226), -.6, 1.43, 4.15, .15, 1.65, .4, 42),
      c(T(229), -.9, 1.7, 3.57, -.9, 1.9, 0, 40),
      c(T(235), -.85, 1.75, 3.2, -.8, 1.95, 0, 40),
      c(T(238), .45, 1.25, 7.45, 0, 1.30, 0, 44),
      c(T(243), .2, 1.25, 7.2, 0, 1.30, 0, 44),
      c(T(250), -.25, 1.25, 7.0, 0, 1.30, 0, 44),
      c(T(258), .2, 1.25, 6.7, 0, 1.30, 0, 44),
      c(T(261) + .1, .1, 1.25, 6.6, 0, 1.30, 0, 44),
      c(END + .2, 0, 1.22, 6.25, 0, 1.25, 0, 44),
    ], true);
  }
  const camAt = t => { const p = placeAt(t); return p === 'rue' ? camRue(t) : p === 'maison' ? camA(t) : p === 'rue2' ? camB(t) : p === 'avenue' ? camC(t) : p === 'maison2' ? camD(t) : camE ? camE(t) : camD(Math.min(t, J5)); };

  // ── focus: sharp on what the camera aims at; pulls on the hook's words ──
  const FTrue = focusTrack([[0, [-.35, 1.56, 1.6]], [T(3), [P10.x, P10.y, P10.z], { pull: .45, look: 'close' }], [T(7), [P9.x, P9.y, P9.z], { pull: .35, look: 'close' }], [t9 + .2, [P10.x, P10.y, P10.z], { pull: .3, look: 'close' }]]);
  const aim = t => { const c = camAt(t); return [c[3], c[4], c[5]]; };
  const FTaim = focusTrack([[0, aim]]);

  // ── flashes on the calendar twins ──
  const FL = flash(ctx);
  const JUMPS = [[J1, () => P10], [J2, () => V(...CU)], [J3, () => { const c = camAt(J3 - .02); return V(c[3], c[4], c[5]); }], [J4, () => { const c = camAt(J4 - .02); return V(c[3], c[4], c[5]); }], [J5, () => card36U.position.clone().add(V(0, .25, 0))]];

  // ── place switching (sets, light states) ──
  let cur = null;
  const groups = { rue: W.group, maison: Hs.group, avenue: Nv ? Nv.group : null, cabinet: Cl ? Cl.group : null };
  const enter = p => {
    const key = p === 'rue2' ? 'rue' : p === 'maison2' ? 'maison' : p === 'avenue' && !Nv ? 'rue' : p === 'cabinet' && !Cl ? 'maison' : p;
    if (key === cur) return; cur = key;
    for (const k in groups) if (groups[k]) groups[k].visible = k === key;
    board.group.visible = key === 'rue'; if (tokyoDome) tokyoDome.visible = key === 'rue';
    if (key === 'rue') { ctx.setState('tokyo', false, true); if (ctx.envs.tokyo) ctx.scene.environment = ctx.envs.tokyo; } else if (key === 'maison') Hs.state(); else if (key === 'avenue') Nv.enter(); else if (key === 'cabinet') Cl.state();
  };

  // ── acting helpers ──
  const hide = () => { for (const p of all) p.mesh.visible = false; for (const g of [hcJ.g, hcU.g, card36J, card36U, phoneJ, phoneU, echoJ, echoU]) g.visible = false; };
  const show = (p, S, t) => { p.draw(S, { t }); p.mesh.visible = true; };
  const handUp = (k, up = 1.55, out = .55, fwd = .35) => ({ head: [fwd, out, up], kind: 'fist', palmB: [1, 0, 0], poleB: [-.2, 1, -.4] });
  const handChest = (fwd = .26, out = .1, up = -.3) => ({ chest: [fwd, out, up], kind: 'fist', poleB: [-.5, 1, -.2] });
  const handEar = () => ({ head: [.55, .95, .1], kind: 'fist', poleB: [-.3, 1, -.6] });
  const belly = { chest: [.2, .02, -.44], kind: 'open' };
  const mixH = (S, k, tgt, w) => { if (w > 0) S.hands = { ...(S.hands || {}), [k]: { mix: [S.hands && S.hands[k] || null, tgt, cl(w)] } }; };

  // expression tracks
  const exJ = track(DJ, [[0, 'wow'], [T(4), 'smile'], [T(9), 'smile'], [T(12), 'wow'], [T(21), 'calm'], [T(31), 'smile'], [T(47), 'proud'], [T(53), 'calm'], [T(62), 'puzzled'], [T(66), 'smile'], [T(73), 'proud'], [T(93), 'puzzled'], [T(108), 'smile'], [T(117), 'calm'], [T(123), 'puzzled'], [T(131), 'proud'],
    [T(141), 'calm'], [T(152), 'proud'], [T(157), 'smile'], [T(167), 'calm'], [T(179), 'wow'], [T(182), 'puzzled'], [T(201), 'calm'], [T(227), 'wow'], [T(244), 'smile'], [T(259), 'wow']], 3);
  const exU = track(DU, [[0, 'smile'], [T(12), 'wow'], [T(21), 'calm'], [T(31), 'smile'], [T(47), 'proud'], [T(53), 'calm'], [T(62), 'puzzled'], [T(76), 'calm'], [T(83), 'shock'], [T(93), 'puzzled'], [T(108), 'smile'], [T(117), 'calm'], [T(135), 'puzzled'], [T(139), 'smile'],
    [T(141), 'calm'], [T(160), 'calm'], [T(164), 'proud'], [T(167), 'calm'], [T(179), 'wow'], [T(182), 'puzzled'], [T(195), 'shock'], [T(201), 'calm'], [T(227), 'wow'], [T(244), 'smile'], [T(259), 'wow']], 7);
  const exD = track(MEDECIN, [[0, 'calm'], [T(201), 'smile'], [T(206), 'calm'], [T(215), 'smile'], [T(227), 'proud'], [T(236), 'smile'], [T(250), 'proud']], 11);

  // ── MAISON acting (both rooms): one function for both women; who = 'j' | 'u' ──
  function house(t, cp) {
    const second = t > J3, k = second ? 3 : t < T(56) ? 0 : 1;
    // calendars
    const flipN = (cal, t0, from, to, d = .34) => { if (t >= t0 - d) cal.set({ n: to, from, flip: ss(seg(t, t0 - d, t0 + .06)) }); };
    if (!second) {
      // months fly by on « quelques mois plus tard » (w54–57): heart → 1 … 5 upstairs, heart → 1 … 4 downstairs; then 6 on w73, 5 on w92
      const seq = (cal, list, a, b) => { const n = list.length - 1, u = seg(t, a, b) * n, i = Math.min(n - 1, Math.floor(u)); cal.set(t < a ? { n: list[0], from: list[0], flip: 0, cross: 0 } : { n: list[i + 1], from: list[i], flip: ss(cl(u - i)), cross: 0 }); };
      seq(calU, [null, 1, 2, 3, 4, 5], T(54), T(58)); seq(calD, [null, 1, 2, 3, 4], T(54) + .1, T(58) + .1);
      flipN(calU, T(73), 5, 6); flipN(calD, T(92), 4, 5);
    } else {
      const seq = (cal, list, a, b) => { const n = list.length - 1, u = seg(t, a, b) * n, i = Math.min(n - 1, Math.floor(u)); cal.set(t < a ? { n: list[0], from: list[0], flip: 0 } : { n: list[i + 1], from: list[i], flip: ss(cl(u - i)) }); };
      seq(calU, [6, 7, 8, 9], T(142), T(149)); seq(calD, [5, 6, 7, 8], T(142) + .15, T(149) + .15);
      flipN(calU, T(155), 9, 10); flipN(calD, T(166), 8, 9);
    }
    Hs.set({ day: second ? .55 : .5 * ss(seg(t, T(54), T(60))) , blind: .25 + .75 * ss(seg(t, T(29) - .1, T(29) + .35)) });
    Hs.update(t);
    const camP = [cp[0], cp[1], cp[2]];
    for (const who of ['j', 'u']) {
      const jp = who === 'j', p = (jp ? JP : US)[k], def = (jp ? MOMS.jp : MOMS.us)[k], base = jp ? PJ : PU, cal = jp ? CU : CD, sd = jp ? 2 : 6, dl = jp ? 0 : .07;   // the second woman reacts a little later
      const tt = t - dl; let pos = [...base]; const lookCam = [camP[0], base[1] + 1.6 + (camP[1] - base[1] - 1.6) * .3, camP[2]];
      let S, look = lookCam, lift = null;
      if (!second) {
        pos[1] += hopY(tt, T(52) - .05) + hopY(tt, T(52) + .42, .12, .34);
        S = R6.stand(p.G, pos, YAW, t, { seed: sd });
        const ph = win(tt, T(12) - .1, T(21), .3); mixH(S, 'R', handEar(), ph); inPalm(jp ? phoneJ : phoneU, p, 'R', YAW, false);
        if (ph > .5) lift = { g: jp ? phoneJ : phoneU, k: 'R', lift: .02 };
        const wv = win(tt, T(18), T(21), .25); if (wv > 0) S = A.over(S, A.wave(t, { side: 'L', low: true, k: wv }));
        if (tt > T(23) && tt < T(31)) look = jp ? HA.up.window : (tt > T(28) ? HA.down.window : lookCam);
        const ec = win(tt, T(34), T(41), .3); mixH(S, 'L', handUp('L', .1, 1.25, .5), ec); if (ec > .5) lift = { g: jp ? echoJ : echoU, k: 'L', lift: .0 };
        const pt = win(tt, T(43), T(47), .28); if (pt > 0) S = A.over(S, A.point(jp ? HA.up.tag : HA.down.tag, { side: 'L', k: pt }));
        const up = seg(tt, T(51) + .1, T(53) + .3); if (up > 0 && up < 1) S = A.over(S, A.armsUp(up));
        // six / cinq: each shows her calendar
        const p6 = jp ? win(tt, T(70), T(75) + .3, .3) : win(tt, T(89), T(93), .3); if (p6 > 0) { S = A.over(S, A.point(cal, { side: 'L', k: p6 })); look = p6 > .5 && (jp ? tt < T(73) + .3 : tt < T(92) + .3) ? cal : lookCam; }
        if (!jp) { const ph2 = win(tt, T(75), T(82), .3); mixH(S, 'R', handChest(.3, .05, -.2), ph2); if (ph2 > .5) { lift = { g: phoneU, k: 'R', lift: .02 }; look = tt < T(78) ? [base[0] + .2, base[1] + 1.2, base[2] + .4] : cal; } }
        const ck = win(tt, T(94), T(101), .3); if (ck > 0) { S = A.over(S, A.point([cal[0], cal[1] - .1 + .08 * Math.sin(t * 9), cal[2]], { side: 'L', k: ck })); look = cal; }
        const sh = win(tt, T(104), T(108), .28); if (sh > 0) { mixH(S, 'L', { a: [.3, .75, -.35], kind: 'open', palmB: [0, 0, 1] }, sh); mixH(S, 'R', { a: [.3, .75, -.35], kind: 'open', palmB: [0, 0, 1] }, sh); S.head = { ...(S.head || {}), tilt: .12 * sh }; }
        const lg = win(tt, T(112), T(117), .3); if (lg > .05) S = A.over(S, A.laugh(t, { k: lg, belly: true }));
      } else {
        S = R6.stand(p.G, pos, YAW, t, { seed: sd });
        const pc = jp ? win(tt, T(151), T(158), .3) : win(tt, T(162), T(167) + .2, .3); if (pc > 0) { S = A.over(S, A.point(cal, { side: 'L', k: pc })); if (pc > .5) look = cal; }
        const cd = ss(seg(tt, T(172) - .1, T(172) + .3)) * (1 - ss(seg(tt, T(182) + .1, T(182) + .5)));
        const cd2 = jp ? 0 : ss(seg(tt, T(197), T(197) + .4));       // the American lifts her card again before the jump into it
        const c = Math.max(cd, cd2); if (c > 0) { mixH(S, 'L', handUp('L', 1.35, .5, .3), c); mixH(S, 'R', handUp('R', 1.35, .5, .3), c); }
        if (c > .5) lift = { g: jp ? card36J : card36U, k: 'L', lift: .02, card: true };
        const pz = (jp ? win(tt, T(182), T(188), .3) : win(tt, T(188), T(197), .3)); if (pz > 0) { mixH(S, 'R', { head: [.75, .25, -.75], kind: 'point', poleB: [-.4, .2, -.8] }, pz); S.head = { ...(S.head || {}), tilt: .1 * pz }; }
      }
      if (!S.hands || !S.hands.R) mixH(S, 'R', belly, 1);
      const X = (jp ? exJ : exU)(tt);
      S.lookAt = look; show(p, { ...S, E: S.E && S.E.mopen !== undefined && win(tt, T(112), T(117), .3) > .3 ? S.E : X.E, sq: X.sq }, t);
      if (lift) { if (lift.card) { const a = p.palm('L'), b = p.palm('R'); lift.g.visible = true; lift.g.position.copy(a).lerp(b, .5); lift.g.position.y -= .08; lift.g.rotation.set(0, PI / 2 - YAW + .35, 0); const sc = Math.max(.001, back(seg(tt, T(179) - .06, T(179) + .14))); lift.g.scale.set(1, 1, 1); lift.g.children[0].material.map && (lift.g.children[0].material.opacity = 1); lift.g.userData.k = sc; }
        else inPalm(lift.g, p, lift.k, YAW - .5, true, lift.lift); }
    }
    // the doctor waves from the doorway on « médecin »
    if (!second && t > T(38) && t < T(43) + .3) { const dk = win(t, T(38), T(43) + .3, .3), dp = HA.doorway.spot; let S = R6.stand(doc.G, [dp[0], dp[1], dp[2] + .25 * dk - .25], PI / 2 + .25, t, { seed: 9 }); S = A.over(S, A.wave(t, { side: 'R', low: true, k: dk })); show(doc, { ...S, E: exD(T(202)).E, lookAt: camP }, t); }
  }

  // ── RUE acting ──
  function rue(t, cp) {
    W.update?.(t);
    const fl = ss(seg(t, t10 - .34, t10 + .06));
    board.set({ n: 10, from: null, flip: fl, glow: .25 * ss(seg(t, t10, t10 + .3)), extraN: 9, extraCross: ss(seg(t, t9 - .02, t9 + .16)) });
    if (board.extra) { const k = back(seg(t, T(7) - .04, T(7) + .16)); board.extra.visible = t > T(7) - .04; board.extra.scale.setScalar(Math.max(.001, k) * 1.4); }
    const p = JP[3], HERO = [-.35, 0, 1.6], pt = ss(seg(t, .08, .42)), look = ss(seg(t, T(4) - .1, T(4) + .25));
    let H = R6.stand(p.G, HERO, 1.02, t, { seed: 2 });
    H = A.over(H, A.point([P10.x, P10.y + .1, P10.z], { side: 'L', k: pt })); mixH(H, 'R', belly, 1);
    H.lookAt = look > .5 ? [P10.x, P10.y, P10.z] : [cp[0], cp[1] + .35, cp[2]];
    const X = exJ(t); show(p, { ...H, E: X.E, sq: X.sq }, t);
    extras(t);
  }
  function extras(t) { ex.forEach((x, i) => { const S = R6.stand(x.p.G, [x.a[0], 0, x.a[2]], x.a[3], t, { seed: x.sd }); show(x.p, { ...S, E: R6.expr({ ...exOf(x.def, 'calm', R6.EX), blink: R6.blink(t, x.sd) }), lookAt: i === 1 ? [P10.x, P10.y, P10.z] : undefined }, t); }); }
  function rue2(t, cp) {
    W.update?.(t); board.set({ n: 10, flip: 1, extraN: 9, extraCross: 1 });
    const p = JP[2], z = zW(t), walking = t < T(130), sW = (z + 9.5) + 20;
    const path = s => [.15, 0, -9.5 + (s - 20)];
    let S = walking ? R6.walk(p.G, path, sW, { stride: .62, amp: .8 }) : R6.stand(p.G, [.15, 0, -6.5], PI / 2, t, { seed: 2 });
    if (walking && t > T(129) - .25) S = R6.mixS(S, R6.stand(p.G, [.15, 0, z], PI / 2, t, { seed: 2 }), ss(seg(t, T(129) - .25, T(130))));
    const lf = 0;
    mixH(S, 'L', { mix: [handChest(.28, .18, -.42), handUp('L', .55, .8, .45), lf] }, 1); mixH(S, 'R', belly, walking ? 0 : 1);
    hcJ.c.set({ n: 8, from: 7, flip: ss(seg(t, T(133) - .3, T(133) + .06)) });
    const X = exJ(t); S.lookAt = lf > .5 && t < T(134) ? hcJ.g.position.clone().add(V(0, .3, 0)) : [cp[0], cp[1] + .3, cp[2]];
    show(p, { ...S, E: X.E, sq: X.sq }, t); inPalm(hcJ.g, p, 'L', PI / 2, true, -.02);
  }
  function avenue(t, cp) {
    if (Nv) Nv.update?.(t); else W.update?.(t);
    const p = US[2]; let S = R6.stand(p.G, NH, yawN, t, { seed: 6 });
    const lf = 0;
    mixH(S, 'L', { mix: [handChest(.28, .18, -.42), handUp('L', .55, .8, .45), lf] }, 1); mixH(S, 'R', belly, 1);
    hcU.c.set({ n: 7, from: 6, flip: ss(seg(t, T(140) - .3, T(140) + .06)) });
    const X = exU(t); S.lookAt = t > T(138) && t < T(140) + .4 ? hcU.g.position.clone().add(V(0, .3, 0)) : [cp[0], cp[1] + .3, cp[2]];
    show(p, { ...S, E: X.E, sq: X.sq }, t); inPalm(hcU.g, p, 'L', yawN, true, -.02);
  }
  function cabinet(t, cp) {
    if (!Cl) { house(Math.min(t, J5 - .01), cp); return; }
    Cl.update?.(t);
    const numsP = 10 * seg(t, T(245), T(250) + .1), numsB = 9 * seg(t, T(252), T(258) + .1);
    const pink = t < T(228) ? 0 : t < T(236) ? 12 * seg(t, T(228), T(235)) : 12 + 28 * ss(seg(t, T(236), T(242)));
    const blue = 40 * ss(seg(t, T(238), T(243)));
    Cl.set({ pink, blue, numsPink: numsP, numsBlue: numsB, cross: 0 });
    const dP = CA.doctor, b = CA.board.c;
    let D = R6.stand(doc.G, dP, PI / 2, t, { seed: 9 });
    const shk = win(t, T(206), T(211), .25), wag = win(t, T(211), T(215), .25), toCal = win(t, T(217), T(227), .3), toB = win(t, T(228), T(236), .3), both = win(t, T(238), END + 1, .4);
    if (shk > 0) D.head = { yaw: .35 * Math.sin(t * 11) * shk, pitch: 0, tilt: 0 };
    if (wag > 0) mixH(D, 'R', { head: [.8, .7 + .12 * Math.sin(t * 13), .3], kind: 'point', palmB: [1, 0, 0], poleB: [-.2, .4, -.8] }, wag);
    if (toCal > 0) mixH(D, 'L', handUp('L', .1, 1.3, .5), toCal);            // he holds up a calendar month page: crossed out on « calendrier »
    if (toB > 0) D = A.over(D, A.point([b[0] - CA.board.w * .2, b[1] + .3, b[2]], { side: 'R', k: toB }));
    if (both > 0) { mixH(D, 'L', { a: [.2, .9, .1], kind: 'open', palmB: [0, 0, 1] }, both); mixH(D, 'R', { a: [.2, .9, .1], kind: 'open', palmB: [0, 0, 1] }, both); }
    const XD = exD(t); D.lookAt = toB > .5 ? undefined : [cp[0], cp[1] + .2, cp[2]]; show(doc, { ...D, E: XD.E, sq: XD.sq }, t);
    if (toCal > .5) { hcJ.c.set({ n: 9, flip: 1, cross: ss(seg(t, T(225) - .1, T(225) + .25)) }); inPalm(hcJ.g, doc, 'L', PI / 2, true, -.02); }
    // on the last words the two women pop up at the bottom of the frame (below the caption band, clear of the cubes), turn to each other and cheer
    if (t > T(236)) {
      const up = back(seg(t, T(236), T(237) + .2)), tn = ss(seg(t, T(259), T(261))), ch = seg(t, T(261) - .1, END + .4);
      [[JP[3], -.4, 1, exJ, 2], [US[3], .4, -1, exU, 6]].forEach(([p, x, sg, X, sd]) => {
        const q = [b[0] + x, -2.25 + 1.3 * up + .2 * ss(seg(t, L.T1(261), L.T1(261) + .35)) + hopY(t, T(261) + .05, .14, .4), b[2] + 4.6], yaw = -PI / 2 + sg * (.3 + 1.3 * tn);
        let S = R6.stand(p.G, q, yaw, t, { seed: sd }); if (ch > 0 && ch < 1) S = A.over(S, A.armsUp(.15 + .5 * ch));
        const xx = X(t); S.lookAt = tn > .5 ? [q[0] - sg * 2, q[1] + 1.6, q[2] + 1.5] : [b[0], b[1], b[2]]; show(p, { ...S, E: xx.E, sq: xx.sq }, t);
      });
    }
  }

  const api = {
    dur: END,
    camAt,
    subjects(t) { this.update(t, t); const P = placeAt(t), o = [];
      // a character is a key subject while her head is inside the frame (someone in the other room or off screen is not this shot's subject); the two women at the very end are a soft foreground
      const vis = p => { const v = p.J.Hc.clone().project(ctx.camera); return v.z < 1 && Math.abs(v.x) < .8 && Math.abs(v.y) < .92; };
      const add = (name, p, key = true) => { if (p.mesh.visible && p.J) o.push({ name, head: p.J.Hc, feet: [p.J.Hc.x, p.J.Hc.y - 1.56, p.J.Hc.z], key: key && vis(p), face: p.J.F, plant: { L: null, R: null } }); };
      JP.forEach(p => add('japonaise', p, P !== 'cabinet')); US.forEach(p => add('americaine', p, P !== 'cabinet')); add('medecin', doc, P === 'cabinet');
      return o; },
    update(ts, tc) {
      const P = placeAt(tc), cp = camAt(P === placeAt(ts) ? ts : tc);
      enter(P); place(ctx, cp); hide();
      if (P === 'rue') rue(tc, cp); else if (P === 'maison' || P === 'maison2') house(tc, cp); else if (P === 'rue2') rue2(tc, cp); else if (P === 'avenue') avenue(tc, cp); else cabinet(tc, cp);
      // cards pop in on « Trente-six »
      for (const g of [card36J, card36U]) if (g.visible) g.scale.setScalar((g.userData.k ?? 1) * 1.7);
      focus(ctx, P === 'rue' ? FTrue : FTaim, tc, camAt(tc));
      // flash on the calendar twin around each jump
      let k = 0, at = null; for (const [tj, f] of JUMPS) { const kk = cl(1.6 * (1 - Math.abs(tc - tj) / .34)); if (kk > k) { k = kk; at = f(); } }
      FL.set(k > 0 && at ? { at, k } : { at: V(0, 0, 0), k: 0 });
    },
    cuts: [{ t: J1, why: 'RUE → MAISON through the giant 10 into the wall calendar, under the flash' }, { t: J2, why: 'MAISON → RUE, wall calendar → hand calendar, under the flash' }, { t: J3, why: 'Tokyo → New York through the 8 into the 7, under the flash' },
      { t: J4, why: 'AVENUE → MAISON, hand calendar → wall calendar, under the flash' }, { t: J5, why: 'MAISON → CABINET, the 36 card → the board, under the flash' }],
    noDof: [],
    mbMin: () => 4,
  };
  return api;
}
