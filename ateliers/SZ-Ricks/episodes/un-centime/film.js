// film.js: episode "un-centime" (63.95 s, final voice of the user). Plan: camera.md (the camera travels with the cent).
// Three places: K = his kitchen (sets/kitchen.js + kitchen_dress.js), S = her living room, A = the bank's anti-fraud floor (sets/rooms.js). Eleven parts; the ten place changes happen
// under a flash on the coin or on the phone (kit/transitions.js) and are listed in `cuts`. Inside a part the camera is one continuous spline.
// Film contract (main.js): build(ctx) → { dur, update(ts, tc), camAt(t), cuts, noDof, subjects }. Times come from timeline.json through core/layout.js (T = start of word i).
import * as THREE from 'three';
import * as L from './core/layout.js';
import { spline, place, seg, ss, focusTrack, focus } from './core/cam.js';
import * as R6 from './cast/figure.js';
import * as A from './cast/acting.js';
import { CAST_CIVIL as CAST, exOf } from './cast/costumes_civil.js';
import { ORIGIN } from './sets/kitchen.js';
import { mix as mixState } from './world/states_centime.js';
import { flash } from './kit/transitions.js';
import { salon, bureau, fonts } from './sets/rooms.js';
import { coin as mkCoin, phone as mkPhone } from './props/cent_phone.js';
import { UI, hanger, dog, flipClock, blender, tv, leaves, hands, washToy } from './props/centime_props.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), T = L.T, PI = Math.PI, cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const env = (t, a, b, r = .15, f = r) => ss(seg(t, a, a + r)) * (1 - ss(seg(t, b - f, b)));     // 0 → 1 → 0 window
const lerp3 = (a, b, u) => a.clone().lerp(b, u), bez = (a, c, b, u) => a.clone().multiplyScalar((1 - u) * (1 - u)).addScaledVector(c, 2 * u * (1 - u)).addScaledVector(b, u * u);

export async function build(ctx) {
  await fonts();
  // ── places ──
  const K = await (await import('./sets/kitchen.js')).build(ctx, { shaft: .8 }), DR = await (await import('./sets/kitchen_dress.js')).build(ctx, K), SA = await salon(ctx), BU = await bureau(ctx);
  const O = { K: ORIGIN, S: SA.origin, A: BU.origin }, kat = (x, y, z) => K.at(x, y, z);
  // ── the ten place changes and the eleven parts ──
  const J = [T(15), T(33) - .14, T(91) - .12, T(105) - .1, T(145) - .1, T(161) - .1, T(178) - .1, T(200) - .1, T(221) - .1, T(241) - .1], PL = ['K', 'S', 'K', 'S', 'K', 'A', 'K', 'A', 'K', 'S', 'K'];
  const segOf = t => { let i = 0; while (i < J.length && t >= J[i]) i++; return i; };
  // ── cast ──
  const lui = R6.make(ctx, CAST.lui), elle = R6.make(ctx, CAST.elle), elleS = R6.make(ctx, CAST.elle_sweat), val = R6.make(ctx, CAST.valerie), colA = R6.make(ctx, CAST.staff_cardigan), colB = R6.make(ctx, CAST.staff_polo);
  const P0 = kat(.4, 0, 0), yaw0 = PI - .5, P1 = kat(.25, 0, .75), yaw1 = PI - .35, markOf = s => (s === 2 || s === 6 || s === 8) ? [P1, yaw1] : [P0, yaw0];
  // ── props ──
  const cent = mkCoin(ctx, { r: .05 }), PH = mkPhone(ctx, { w: .14, h: .29, col: '#e8413a' }), PH2 = mkPhone(ctx, { w: .125, h: .26, col: '#f08a6e' });
  const HG = hanger(ctx), DG = dog(ctx), FC = flipClock(ctx), BL = blender(ctx), TV = tv(ctx), WT = washToy(ctx), HN = hands(ctx, kat(...DR.clock));
  const LV = leaves(ctx, ['1', '2', '3', '1', '5', '30', '60', '90', '120', '150', '180', '180']);
  HG.obj.position.copy(kat(...DR.hook)); HG.obj.rotation.y = PI;
  const hangPt = kat(DR.hook[0], DR.hook[1] - .15, DR.hook[2]), WK = kat(3.15, 1.6, .55), WS = SA.at(3.15, 1.6, .5), PT = SA.at(.62, .434, .4), PLand = SA.at(.74, .47, .4), DGP = kat(-.55, 0, 1.05);
  PH2.obj.rotation.set(0, 0, -PI / 2);
  FC.obj.rotation.y = -PI / 2; FC.obj.scale.setScalar(.6); TV.obj.rotation.y = PI / 2; BL.obj.position.copy(kat(.38, .9, -1.3)); WT.obj.position.copy(BU.at(.25, .74, .3)); WT.obj.rotation.y = 1.1;
  const lamp = new THREE.PointLight(0xffc27a, 0, 7, 1.6); lamp.position.copy(kat(.9, 1.88, .15)); ctx.scene.add(lamp);
  const tvL = new THREE.PointLight(0x7fb4ff, 0, 6, 1.5); tvL.position.copy(kat(-2.1, 1.05, -.1)); ctx.scene.add(tvL);
  const FL = flash(ctx);
  // ── times ──
  const tF = T(5) + .04, tWin = T(11), tPop1 = T(32) + .3, tSend = T(76) + .3, tPop2 = T(90), tF2 = T(116) + .15, tCatch = T(210) + .1, tF3 = T(249) + .1;

  // ── cameras: one spline per part (keys in the place's local metres) ──
  const cs = (o, keys) => { const parts = [[]]; for (const k of keys) k === 'CUT' ? parts.push([]) : parts[parts.length - 1].push([k[0], o.x + k[1], o.y + k[2], o.z + k[3], o.x + k[4], o.y + k[5], o.z + k[6], k[7], k[8] || 0]);   // 'CUT' = a cut inside the part (listed in X)
    const sp = parts.map(p => ({ t0: p[0][0], f: spline(p, true) })); return t => { let i = sp.length - 1; while (i > 0 && t < sp[i].t0) i--; return sp[i].f(t); }; };
  const X = [T(58), T(139) + .1, T(213) + .1, T(246) + .1, T(31), T(152), T(76) + .4, T(83)];   // cuts to and from the phone inserts, each under a flash on the phone
  const CAMS = [
    cs(O.K, [[0, -3.90, 2.00, .50, .45, .80, .02, 46], [1.0, -3.18, 1.95, .56, .5, 1.05, .08, 45], [T(7) + .2, -3.05, 1.95, .62, .9, 1.35, .2, 44], [T(9) + .1, -1.5, 1.85, .95, 2.6, 1.45, .3, 42], [T(11), -.5, 1.72, 1.1, 3.15, 1.55, .5, 38], [J[0], 2.72, 1.61, .6, 3.15, 1.6, .55, 32]]),
    cs(O.S, [[J[0], 2.78, 1.61, .53, 3.15, 1.6, .5, 32], [T(18), 1.5, 1.75, .5, 2.1, 1.15, .45, 38], [T(20) + .15, .25, 1.45, .42, .56, .44, .4, 34], [T(26), .23, 1.38, .44, .56, .44, .4, 33], [T(29) + .2, .2, 1.3, .46, .58, .44, .4, 32], [T(31), .19, 1.27, .47, .58, .44, .4, 31.5], 'CUT', [T(31), -2.5, 1.44, .3, 1.2, 1.0, -.2, 42], [T(32), -2.7, 1.45, .36, 1.2, 1.0, -.2, 42], [J[1], -2.9, 1.5, .42, 1.2, 1.0, -.2, 42]]),
    cs(O.K, [[J[1], -3.5, 1.6, -.75, .05, 1.3, 1.0, 46], [T(38), -3.2, 1.6, -.5, .02, 1.35, 1.1, 44], [T(40) + .1, -.9, 1.6, .75, -.05, 1.5, 1.6, 44], [T(42) + .25, -.95, 1.6, .7, -.05, 1.5, 1.6, 43], [T(45), -4.1, 1.5, -.2, .25, 1.25, .75, 44], [T(47) + .3, -3.9, 1.55, .3, .25, 1.3, .75, 44],
      [T(55), -3.55, 1.75, 1.1, .25, 1.35, .75, 44], [T(58), -3.5, 1.76, .9, .25, 1.35, .75, 43], 'CUT', [T(58), .42, 1.73, -.4, -.21, 1.26, .55, 30], [T(61), .4, 1.71, -.38, -.21, 1.26, .55, 29.5], [T(66) + .3, .36, 1.68, -.33, -.21, 1.26, .55, 27], [T(76), .28, 1.62, -.2, -.21, 1.26, .55, 23.5], [tSend + .1, .27, 1.61, -.19, -.21, 1.26, .55, 23.2], 'CUT', [tSend + .1, .2, 1.75, -.3, 2.6, 1.6, .5, 37],
      [T(78), .9, 1.75, .2, 2.6, 1.6, .5, 36], [T(81), 1.2, 1.72, .28, 2.95, 1.6, .5, 34.5], [T(83), 1.3, 1.71, .3, 2.98, 1.6, .5, 34], 'CUT', [T(83), -1.95, .5, .42, -.4, .4, 1.05, 42], [T(87), -2.2, .45, .6, -.4, .35, 1.05, 40], [J[2], -2.6, .62, .5, -.4, .42, 1.05, 39]]),
    cs(O.S, [[J[2], -2.7, 1.5, .4, 1.2, 1.0, -.2, 41], [T(95), -1.7, 1.5, .5, 1.0, .8, .1, 39], [T(98), -.2, 1.35, .45, .72, .5, .38, 36], [T(104) + .2, .1, 1.3, .43, .56, .44, .4, 34], [J[3], .14, 1.28, .43, .56, .44, .4, 33.5]]),
    cs(O.K, [[J[3], -3.7, 1.65, .9, .4, 1.2, .0, 44], [T(110), -3.5, 1.6, .6, .4, 1.25, 0, 43], [T(112), -3.4, 1.45, .1, -1.4, 1.15, -.15, 41], [T(113) + .15, -4.1, 1.42, .15, -2.47, 1.2, -.15, 38], [T(115), -4.0, 1.4, .13, -2.47, 1.2, -.15, 37], [T(116) + .1, -3.6, 1.6, .7, -.2, 1.2, -.05, 43],
      [T(118), -3.6, 1.65, .85, .4, 1.25, 0, 44], [T(121), -3.5, 1.65, .8, .4, 1.25, 0, 44], [T(126), -3.3, 1.6, .75, .4, 1.12, -.3, 46], [T(128) + .2, -3.2, 1.58, .72, .4, 1.1, -.35, 46], [T(131), -3.5, 1.55, .2, .3, 1.15, -.1, 45], [T(133) + .2, -3.55, 1.55, .3, .3, 1.2, -.05, 44],
      [T(136), -3.6, 1.65, .8, .4, 1.25, 0, 44], [T(139) + .1, -3.4, 1.62, .7, .4, 1.3, 0, 43], 'CUT', [T(139) + .1, .4, 1.73, -1.16, -.08, 1.26, -.13, 30], [T(141), .36, 1.7, -1.12, -.08, 1.26, -.13, 28], [J[4], .34, 1.68, -1.08, -.08, 1.26, -.13, 26.5]]),
    cs(O.A, [[J[4], -3.3, 1.5, .5, 1.0, 1.15, .05, 40], [T(147) + .3, -2.9, 1.5, .9, 1.0, 1.15, .0, 40], [T(150), -2.2, 1.5, 1.2, 1.0, 1.15, .0, 40], [T(152), -2.0, 1.5, 1.35, 1.0, 1.15, .0, 40], 'CUT', [T(152), 2.0, 1.52, -1.36, .2, 1.05, -.3, 36.5], [T(154) + .4, 1.85, 1.48, -1.2, .2, 1.05, -.3, 34], [T(158), 1.7, 1.5, -1.3, .3, .86, .3, 29], [J[5], 1.66, 1.5, -1.28, .3, .86, .3, 28.5]]),
    cs(O.K, [[J[5], -4.6, 1.6, -.9, .2, 1.35, .85, 46], [T(163), -4.45, 1.6, -.75, .05, 1.3, 1.0, 46], [T(170), -3.95, 1.65, -.15, .05, 1.3, 1.0, 45], [T(177), -3.45, 1.6, .5, .0, 1.35, 1.1, 44], [J[6], -3.4, 1.6, .6, .0, 1.35, 1.1, 44]]),
    cs(O.A, [[J[6], -3.1, 1.5, -.7, 1.0, 1.15, .05, 40], [T(183), -3.5, 1.5, -.15, 1.35, 1.2, -.45, 40], [T(186), -3.7, 1.55, -.1, 1.1, 1.18, 0, 42], [T(190), -4.1, 1.6, .6, 1.2, 1.2, 0, 44], [T(196), -4.6, 1.65, 1.0, 1.4, 1.25, -.3, 46], [J[7], -4.8, 1.68, 1.2, 1.4, 1.25, -.3, 46]]),
    cs(O.K, [[J[7], -3.0, 1.62, -.5, .4, 1.5, 1.0, 44], [T(203), -3.3, 1.65, -.6, .5, 1.55, 1.1, 42], [T(205), -3.6, 1.62, -.2, .8, 1.5, .9, 43], [T(207), -3.6, 1.6, .2, 1.2, 1.4, .7, 44], [T(210) + .2, -3.55, 1.55, .35, .3, 1.25, .75, 43], [T(213) + .1, -3.5, 1.52, .45, .3, 1.25, .75, 42.5], 'CUT', [T(213) + .1, .42, 1.73, -.4, -.21, 1.26, .55, 30], [T(215), .38, 1.7, -.36, -.21, 1.26, .55, 28], [J[8], .35, 1.68, -.32, -.21, 1.26, .55, 26]]),
    cs(O.S, [[J[8], -1.9, 1.45, -.1, 1.2, 1.0, -.3, 38], [T(223), -2.2, 1.48, .12, 1.2, 1.0, -.27, 39], [T(224) + .2, -2.8, 1.5, .3, 1.2, 1.0, -.25, 40], [T(226) + .3, -3.0, 1.5, .45, 1.2, 1.0, -.2, 40], [T(230), -1.2, 1.5, .5, .9, .75, .15, 40], [T(233) + .1, .2, 1.3, .45, .57, .44, .4, 33], [T(238), .22, 1.4, .44, .56, .44, .4, 34], [J[9], .24, 1.44, .44, .56, .44, .4, 34.5]]),
    cs(O.K, [[J[9], .34, 1.68, -1.08, -.08, 1.26, -.13, 27], [T(245), .37, 1.7, -1.12, -.08, 1.26, -.13, 29], [T(246) + .1, .39, 1.71, -1.14, -.08, 1.26, -.13, 29.3], 'CUT', [T(246) + .1, -3.0, 1.9, .2, .5, 1.1, .06, 44], [T(249) + .2, -3.3, 1.95, .3, .5, 1.0, .06, 45], [T(254), -3.5, 1.97, .42, .47, .9, .03, 45.5], [L.DUR, -3.90, 2.0, .5, .45, .8, .02, 46]]),
  ];
  const camAt = t => CAMS[segOf(t)](t);
  const lens = (C, d) => { const p = V(C[0], C[1], C[2]), f = V(C[3] - C[0], C[4] - C[1], C[5] - C[2]).normalize(); return p.addScaledVector(f, d); };

  // ── light: the kitchen's states over the film (a change inside a shot is a blend), the other rooms have one state each ──
  const KS = [[0, 'kitchen_am', 0], [T(49) - .15, 'kitchen_eve', .6], [T(77) - .2, 'kitchen_am', .5], [T(129) - .1, 'kitchen_eve', .4], [T(134), 'kitchen_am', .5], [T(202), 'kitchen_eve', 1.0], [T(205) - .1, 'kitchen_am', .4], [J[9], 'kitchen_gold', 0]];
  const kState = t => { let i = 0; while (i < KS.length - 1 && t >= KS[i + 1][0]) i++; const [t0, name, d] = KS[i], u = d > 0 ? ss(seg(t, t0, t0 + d)) : 1, prev = i ? KS[i - 1][1] : name;
    const w = { kitchen_am: 0, kitchen_eve: 0, kitchen_gold: 0 }; w[name] += u; w[prev] += 1 - u; return { name, prev, u, eve: w.kitchen_eve, gold: w.kitchen_gold }; };
  const BD = { am: [1.5, 1.48, 1.45], eve: [.2, .26, .5], gold: [1.65, 1.08, .62] }, FAR = { am: [.5, .95, 1.75], eve: [.04, .07, .2], gold: [1.5, .78, .38] };
  let curKey = '';
  const applyPlace = (s, t) => { const p = PL[s]; let key = p;
    K.group.visible = DR.group.visible = p === 'K'; SA.group.visible = p === 'S'; BU.group.visible = p === 'A';
    if (p === 'K') { const k = kState(t), q = Math.round(k.u * 40); key = 'K' + k.name + (k.u < 1 ? k.prev + q : '');
      if (key !== curKey) { K.state(k.u < 1 ? mixState(k.prev, k.name, q / 40) : k.name); const am = 1 - k.eve - k.gold, c = n => BD.am[n] * am + BD.eve[n] * k.eve + BD.gold[n] * k.gold, f = n => FAR.am[n] * am + FAR.eve[n] * k.eve + FAR.gold[n] * k.gold;
        DR.backdrop.material.color.setRGB(c(0), c(1), c(2)); if (DR.far) DR.far.material.color.setRGB(f(0), f(1), f(2)); DR.lamp(k.eve); lamp.intensity = 14 * k.eve; if (K.set) K.set({ shaft: .8 * (1 - k.eve) }); } }
    else if (key !== curKey) { lamp.intensity = 0; (p === 'S' ? SA : BU).state(); }
    curKey = key; };

  // ── the coin: a pure function of t (and of the camera and the hand of that frame) → { p, s (scale) } ──
  const toss = (t, tFl) => { const u = ((t - tFl + .3) / 1.1 % 1 + 1) % 1, v = (u - .27) / .73; return u > .27 && t < tFl - .28 ? .36 * 4 * v * (1 - v) : 0; };
  const flyOut = (t, tFl, H, O2 = WK) => { const s = t - tFl, u = cl(s / .95), e = 1 - (1 - u) * (1 - u), c = lerp3(H, O2, .35).add(V(0, .75, 0)); const p = bez(H, c, O2, e); if (s > .95) p.x += (s - .95) * 2.2; return p; };
  const coinAt = (t, s, C, hand, phonePt) => {
    if (s === 0) { if (t < tF) return { p: hand.clone().add(V(0, toss(t, tF) - .03 * ss(seg(t, tF - .22, tF - .04)), 0)), s: 1 }; const u = cl((t - tF) / (tWin - tF)), e = 1 - Math.pow(1 - u, 2.2);
      return { p: bez(hand, lerp3(hand, WK, .3).add(V(0, .85, 0)), WK, e).add(V(0, .02 * Math.sin(t * 5), 0)), s: 1 }; }
    if (s === 1) { if (t < T(20)) return { p: bez(WS, SA.at(1.9, 1.95, .5), PLand, Math.pow(seg(t, J[0], T(20)), 1.5)), s: 1 }; if (t < tPop1) return { p: PLand, s: 1 - ss(seg(t, T(20), T(20) + .1)) };
      const w = ss(seg(t, tPop1, J[1])); return { p: lerp3(PLand.clone().add(V(0, .3 * Math.sin(w * PI), 0)), lens(C, .33), w), s: ss(seg(t, tPop1, tPop1 + .1)) }; }
    if (s === 2) { if (t < T(34) + .15) { const w = ss(seg(t, J[1], T(34) + .15)); return { p: lerp3(lens(C, .33), hand.clone().add(V(0, .04, 0)), w), s: 1 }; } if (t < tSend) return { p: hand, s: 0 };
      if (t < tPop2) return { p: flyOut(t, tSend, phonePt), s: ss(seg(t, tSend, tSend + .08)) * (1 - ss(seg(t, tSend + 1.7, tSend + 1.9))) }; const w = ss(seg(t, tPop2, J[2])); return { p: lerp3(phonePt.clone().add(V(0, .25 * Math.sin(w * PI), 0)), lens(C, .33), w), s: ss(seg(t, tPop2, tPop2 + .1)) }; }
    if (s === 3) { const w = ss(seg(t, J[2], T(91) + .45)); return { p: bez(lens(C, .33), SA.at(.2, 1.1, .4), PLand, w), s: 1 - ss(seg(t, T(91) + .42, T(91) + .55)) }; }
    if (s === 4) { if (t < tF2) return { p: hand.clone().add(V(0, toss(t, tF2), 0)), s: 1 }; return { p: flyOut(t, tF2, hand), s: 1 - ss(seg(t, tF2 + 1.6, tF2 + 1.8)) }; }
    if (s === 8) { const t0 = T(206) + .1; if (t < t0) return { p: hand, s: 0 }; if (t < tCatch) { const u = seg(t, t0, tCatch); return { p: bez(kat(4.3, 1.9, .55), kat(2.0, 2.0, .6), hand.clone().add(V(0, .035, 0)), u * (2 - u) * .5 + u * .5), s: 1 }; } return { p: hand.clone().add(V(0, .035, 0)), s: 1 }; }
    if (s === 10) { if (t < T(246)) return { p: hand, s: 0 }; if (t < tF3) return { p: hand.clone().add(V(0, toss(t, tF3), 0)), s: ss(seg(t, T(246), T(246) + .15)) }; return { p: flyOut(t, tF3, hand), s: 1 }; }
    return { p: hand || P0, s: 0 }; };

  // ── phone screens (redrawn only when their content changes) ──
  const typed = (txt, t, a, b) => txt.slice(0, Math.round(txt.length * seg(t, a, b)));
  let k1 = '', k2 = '', kM = '';
  const hisScreen = (t, s) => { let key, fn;
    if (s === 2 || s === 3) { if (t < T(83)) { const am = Math.round(6 * seg(t, T(71), T(72) + .3)), note = typed('Rends-moi mon sweat gris.', t, T(73), T(76) + .1), slot = env(t, T(61) + .1, T(63) + .5, .12) * (.55 + .45 * Math.sin(t * 16)), pr = env(t, tSend - .08, tSend + .12, .06), sent = t > tSend + .1;
        const q = Math.round(slot * 8); key = `b${am}|${note.length}|${q}|${pr > .5}|${sent}`; fn = UI.bank({ amount: am, note, slot: q / 8, press: pr, sent, caret: !sent && Math.floor(t * 3) % 2 === 0 && t > T(70), to: 'Mon ex' }); }
      else { const note = typed('Même le chien s’ennuie de toi.', t, T(84) + .1, T(90)); key = 'c' + note.length; fn = UI.bank({ amount: 6, note, to: 'Mon ex', time: '07:58', caret: true }); } }
    else if (s === 4 || s === 5 || s === 6) { if (t < T(139)) { key = 'idle'; fn = UI.bank({ amount: 6, note: '', to: 'Mon ex', time: '08:00' }); } else { key = 'call' + Math.round(t * 15); fn = UI.call(1, t); } }
    else if (s === 8 || s === 9) { if (t < T(213)) { key = 'idle8'; fn = UI.bank({ amount: 0, note: '', to: 'Mon ex', time: '08:00' }); } else { const k = Math.round(12 * seg(t, T(213), T(213) + .4)); key = 'pay' + k; fn = UI.notif([['0,01 €', 'Valérie, de la banque. Un café ?']], k / 12, { a: '#bfe3d6', b: '#4f9a93' }); } }
    else if (s === 10) { if (t < T(245)) { const k = Math.round(12 * seg(t, J[9] - .2, J[9] + .2)); key = 'ex' + k; fn = UI.notif([['', 'Pourquoi tu n’écris plus ?', 'MON EX']], k / 12, { a: '#f3b79a', b: '#b0587a', time: '19:42' }); }
      else { const words = ['Pizza', 'Pizza ou', 'Pizza ou sushi', 'Pizza ou sushi ce', 'Pizza ou sushi ce soir ?']; let n = -1; for (let i = 0; i < 5; i++) if (t >= T(254 + i)) n = i; key = 'pz' + n; fn = UI.bank({ amount: 6, note: n < 0 ? '' : words[n], to: 'Valérie', time: '19:42', caret: true }); } }
    else { key = 'home'; fn = UI.bank({ amount: 0, note: '', to: 'Mon ex', time: '08:00' }); }
    if (key !== k1) { k1 = key; PH.screen(fn); } };
  const herScreen = (t, s) => { let key, fn;
    if (s <= 1) { if (t < T(23)) { const k = Math.round(12 * seg(t, T(20), T(20) + .35)); key = 'n' + k; fn = UI.notif([['0,01 €', 'Rends-moi mon sweat gris.']], k / 12); }
      else { const b = [27, 28, 29, 32].map(w => Math.round(10 * seg(t, T(w), T(w) + .3)) / 10); key = 'a' + b.join(); fn = UI.apps(b); } }
    else if (s <= 4) { const more = t >= T(96), k = Math.round(12 * (more ? seg(t, T(96), T(96) + .35) : seg(t, T(91) + .45, T(91) + .8))); key = 'st' + more + k;
      fn = UI.notif(more ? [['0,01 €', 'Ton chat me manque aussi.'], ['0,01 €', 'Même le chien s’ennuie de toi.'], ['0,01 €', 'Rends-moi mon sweat gris.']] : [['0,01 €', 'Même le chien s’ennuie de toi.'], ['0,01 €', 'Rends-moi mon sweat gris.'], ['0,01 €', 'Rends-moi mon sweat gris.']], k / 12, { time: '21:40' }); }
    else { const b = [0, 1, 2, 3].map(i => Math.round(10 * (1 - seg(t, T(234) + i * .12, T(234) + i * .12 + .22))) / 10); key = 'u' + b.join(); fn = UI.apps(b); }
    if (key !== k2) { k2 = key; PH2.screen(fn); } };
  const monitors = t => { const k = Math.round(12 * seg(t, T(154), T(154) + .35)), key = 'm' + k; if (key !== kM) { kM = key; BU.screens[0].draw(UI.flag(k / 12)); BU.screens[1].draw(UI.calm(1)); BU.screens[2].draw(UI.calm(2)); } };

  // ── acting ──
  const eL = n => exOf(CAST.lui, n, R6.EX);
  const exL = R6.exprTrack([[0, eL('smug'), .2], [T(5) + .25, eL('smile'), .25], [J[1], 'calm', .2], [T(38), eL('worry'), .25], [T(43) + .1, eL('smug'), .25], [T(49), 'think', .3], [T(53), 'grin', .2],
    [T(56), eL('calm'), .25], [T(62), eL('smug'), .25], [tSend, 'grin', .2], [T(83), eL('smile'), .3], [J[3], 'proud', .2], [T(119), 'puff', .2], [T(124), 'proud', .2], [T(128), 'scared', .12], [T(129) + .3, 'deadpan', .3],
    [T(134), eL('calm'), .3], [T(139), eL('surprise'), .12], [T(141), 'scared', .2], [J[5], eL('worry'), .2], [T(161) + .1, 'gulp', .2], [T(166), eL('worry'), .3], [J[7], eL('smile'), .2], [T(203), 'grin', .3],
    [T(205), eL('calm'), .3], [tCatch, eL('surprise'), .12], [T(215), 'grin', .3], [J[9], 'deadpan', .2], [T(246), eL('smug'), .25], [tF3 + .25, eL('smile'), .25], [T(256), 'grin', .3]], 3);
  const exE = R6.exprTrack([[0, 'calm', .2], [T(20) + .15, 'surprise', .12], [T(23), 'angry', .25], [T(32) + .2, { ...R6.EX.angry, puff: .6 }, .2], [J[2], 'deadpan', .2], [T(93), 'think', .3], [T(95), 'deadpan', .25], [T(101), { open: .7, smile: .45, mw: .15, browA: 1, browY: .04 }, .35],
    [J[8], { open: .5, smile: .9, mw: .19, browA: 1, browY: .05 }, .2], [T(229), 'think', .3], [T(234), { wide: .5, browA: 1, browY: .1, browTilt: -.4, smile: -.2, mw: .1 }, .25]], 5);
  const exV = R6.exprTrack([[0, 'calm', .2], [T(148), { open: .75, browA: 1, browTilt: .35, browY: -.03, smile: -.15, mw: .13 }, .3], [T(155), 'think', .3], [J[6], 'deadpan', .2], [T(181), { wide: .6, browA: 1, browY: .12, smile: .1, mw: .1, puff: .7 }, .3], [T(183) + .2, 'laugh', .12], [T(187), 'grin', .25]], 7);
  const hsm = (S, side, tg, w) => w <= .001 ? S : { ...S, hands: { ...S.hands, [side]: { mix: [(S.hands && S.hands[side]) || null, tg, cl(w)] } } };
  const flickPose = (t, tFl) => { const k = ss(seg(t, tFl - .25, tFl - .05)) * (1 - ss(seg(t, tFl, tFl + .12))), pop = ss(seg(t, tFl, tFl + .1)) * (1 - ss(seg(t, tFl + .25, tFl + .7))); return { k, pop, tg: { chest: [.24, .27, -.2 - .04 * k + .1 * pop], kind: 'fist' } }; };
  let head = P0.clone().setY(1.6), palmL = P0.clone().setY(1.25), phoneP = P0.clone().setY(1.0), coinP = P0.clone(), headE = SA.seat.clone().setY(1.2), headV = BU.desks[0].seat.clone().setY(1.35);
  const show = (p, on) => { p.mesh.visible = on; return on; };
  const v3 = p => p && p.isVector3 ? p.clone() : V(p[0], p[1], p[2]);

  function drawLui(t, s, C) { const [P, yaw] = markOf(s), F = V(Math.cos(yaw), 0, Math.sin(yaw));
    let S = R6.stand(lui.G, P, yaw, t, { seed: 2 }), look = C.slice(0, 3), talk = 0, bobX = 0;
    // right hand: the phone in front of the chest, or at the ear during the calls
    const ear = s === 4 ? ss(seg(t, T(143), T(144) + .2)) : s === 6 ? 1 : s === 8 ? 1 - ss(seg(t, T(204) + .2, T(205) + .2)) : 0;
    const up = s === 2 ? env(t, T(56) + .1, T(77), .4) : s === 4 ? env(t, T(138), T(143) + .2, .4) : s === 8 ? ss(seg(t, T(212), T(213))) : s === 10 ? 1 - ss(seg(t, T(246) + .1, T(246) + .5)) : 0;   // the phone comes up beside the shoulder for the screen inserts
    S = { ...S, hands: { ...S.hands, R: { mix: [{ mix: [{ chest: [.33, .3, -.14], kind: 'fist' }, { chest: [.36, .34, -.05], kind: 'fist' }, up] }, { head: [.12, .98, -.02], kind: 'fist' }, ear] } }, holds: true, hand: 'R', vessel: 0 };
    // left hand and body, beat by beat
    if (s === 0 || s === 4 || s === 10) { const f = s === 0 ? tF : s === 4 ? tF2 : tF3, q = flickPose(t, f), on = s === 10 ? ss(seg(t, T(246), T(246) + .25)) : s === 4 ? 1 - ss(seg(t, tF2 + .9, tF2 + 1.3)) : 1;
      S = hsm(S, 'L', q.tg, on); S.crouch = .972 - .012 * q.k + .008 * q.pop; S.lean = .02 + .03 * q.k - .05 * q.pop; look = t < f + .1 ? (coinP.y > palmL.y + .12 ? coinP.toArray() : look) : (t < f + 1.3 ? coinP.toArray() : look); }
    if (s === 2) { S = hsm(S, 'L', { chest: [.3, .26, -.12], kind: 'open', palmB: [0, 0, 1] }, env(t, J[1], T(36), .2));                                                       // catches the coin
      const pt = env(t, T(39), T(43), .25); if (pt > 0) { const g = A.point(hangPt, { side: 'L', k: pt }); S = { ...S, hands: { ...S.hands, ...g.hands } }; if (pt > .5) look = hangPt.toArray(); }
      S = hsm(S, 'L', { head: [.85, .25, -.72 + .03 * Math.sin(t * 9)], kind: 'fist' }, env(t, T(43) + .1, T(48), .2));                                                        // hand at the chin: the sly thought
      S = hsm(S, 'L', { head: [.4, 1.15, 1.55], kind: 'point', dirB: [0, 0, 1] }, env(t, T(53) - .1, T(56), .15));                                                           // the idea: finger up
      const ty = env(t, T(58), tSend + .3, .3) + env(t, T(84), J[2], .3), tap = .02 * Math.abs(Math.sin(t * 19)) * ((t > T(71) && t < tSend) || t > T(84) ? 1 : 0) + .03 * env(t, tSend - .1, tSend + .1, .08);
      S = hsm(S, 'L', { mix: [{ chest: [.33 - tap, -.02, -.27], kind: 'point', dirB: [.3, -1, -.2] }, { chest: [.4 - tap, -.26, -.06], kind: 'point', dirB: [.3, -1, -.2] }, up] }, ty * (1 - .9 * up) + .9 * up * env(t, tSend - .25, tSend + .25, .12)); if (ty > .5 && !(t > tSend && t < T(83))) look = phoneP.toArray(); if (t > tSend && t < T(83)) look = coinP.toArray();
      S.lean = .02 - .06 * env(t, T(53), T(56)); }
    if (s === 4) { const st = env(t, T(107), T(111), .3); S = hsm(S, 'L', { head: [.1, 1.25, 1.9], kind: 'open' }, st); S.roll = (S.roll || 0) - .12 * st;                                                       // "un sport": a stretch
      const sh = env(t, T(118), T(124), .2); S = hsm(S, 'L', { chest: [.17, -.08, -.2], kind: 'fist' }, sh); S.roll = (S.roll || 0) + .018 * sh * Math.sin(t * 46); bobX = .006 * sh * Math.sin(t * 52);                 // cold
      if (t >= T(128) && t < T(130)) { S = A.react(S, 'flinch', t, T(128) + .05); look = v3(BL.obj.position).add(V(0, .3, 0)).toArray(); }
      const td = env(t, T(130), T(134), .25); S = hsm(S, 'L', { chest: [.36, .22, -.5 + .03 * Math.sin(t * 8)], kind: 'fist', palmB: [0, 0, -1] }, td); if (td > .5) look = kat(-2.47, 1.0, -.15).toArray();
      if (t >= T(139)) { S = A.react(S, 'flinch', t, T(139)); if (t < T(143)) look = phoneP.toArray(); } }
    if (s === 6) { S = hsm(S, 'L', { head: [.95, .05, .05], kind: 'open', palmB: [-1, 0, 0] }, env(t, T(161), T(165), .2)); talk = env(t, T(164), T(177) + .4, .2);
      S = hsm(S, 'L', { chest: [.3, .3, -.2 + .06 * Math.sin(t * 5.5)], kind: 'open', palmB: [0, 0, 1] }, env(t, T(166), T(174), .3));
      const pt = env(t, T(175), J[6], .25); if (pt > 0) { const g = A.point(hangPt, { side: 'L', k: pt }); S = { ...S, hands: { ...S.hands, ...g.hands } }; } S.lean = .02 + .05 * env(t, T(161), T(166)); }
    if (s === 8) { talk = env(t, J[7], T(204) + .3, .2); S = hsm(S, 'L', { chest: [.33, .3, -.16 + .07 * Math.sin(t * 6)], kind: 'open', palmB: [0, 0, 1] }, env(t, J[7], T(205), .3));
      S = hsm(S, 'L', { chest: [.34, .22, -.24], kind: 'open', palmB: [0, 0, 1] }, ss(seg(t, T(207), T(208) + .2))); if (t > T(206) + .1 && t < T(212)) look = coinP.toArray(); if (t >= T(213) + .2) look = phoneP.toArray(); }
    if (s === 10 && t < T(246)) { look = phoneP.toArray(); S = hsm(S, 'L', { chest: [.4, -.26 + .12 * ss(seg(t, T(245), T(245) + .2)), -.06], kind: 'point', dirB: [.3, -1, -.2] }, env(t, T(244), T(246), .2)); }
    const e = exL(t); let E = e.E; if (talk > .05) E = { ...E, ...R6.talkE(t, talk, 3) };
    S.pos = v3(S.pos).addScaledVector(F, bobX);
    lui.draw({ ...S, E, sq: e.sq, lookAt: look }, { t }); A.inHand(lui, 'R', PH.obj, S, { tilt: -.25 * (1 - ear) });
    const Jn = lui.J; if (Jn && Jn.Hc) head = Jn.Hc.clone(); const pl = lui.palm('L'); if (pl) palmL = v3(pl).add(V(0, .085, 0)); phoneP = PH.obj.position.clone().add(V(0, .08, 0)); }

  function drawElle(t, s, C) { const p = s === 9 ? elleS : elle; show(elle, s !== 9); show(elleS, s === 9);
    let S = R6.sit(p.G, SA.seat, SA.seatYaw, SA.seatY), look = C.slice(0, 3), lean = -.06; const ph = PT.clone().add(V(.1, .02, 0));
    if (s === 1) { const pt = env(t, T(24), T(32) + .5, .3); if (pt > 0) { const g = A.point(ph, { side: 'R', k: pt }); S = { ...S, hands: { ...S.hands, ...g.hands } }; } lean = -.06 + .3 * pt; if (t > T(20) && t < T(32) + .35) look = ph.toArray();
      const cr = ss(seg(t, T(32) + .4, T(32) + .7)); for (const k of ['L', 'R']) S = hsm(S, k, { chest: [.17, -.1, -.2], kind: 'fist' }, cr); lean -= .12 * cr; }
    if (s === 3) { const rc = env(t, T(93), T(95) + .3, .3); S = hsm(S, 'R', { aim: ph, kind: 'open' }, rc * .8); lean = -.06 + .22 * rc; if (t < T(96) + .6 || (t > T(100) && t < T(103))) look = ph.toArray(); }
    if (s === 9) { for (const k of ['L', 'R']) S = hsm(S, k, { chest: [.17, -.1, -.22 + .01 * Math.sin(t * 2.5)], kind: 'fist' }, 1 - ss(seg(t, T(232), T(233) + .2))); const pt = env(t, T(233), J[9], .3); if (pt > 0) { const g = A.point(ph, { side: 'R', k: pt }); S = { ...S, hands: { ...S.hands, ...g.hands } }; lean = -.06 + .28 * pt; look = ph.toArray(); }
      S.roll = .04 * Math.sin(t * 2.2) * (1 - pt); }
    const e = exE(t); p.draw({ ...S, lean, E: e.E, sq: e.sq, lookAt: look }, { t }); if (p.J && p.J.Hc) headE = p.J.Hc.clone(); }

  function drawOffice(t, s, C) { const d = BU.desks[0]; let S = R6.sit(val.G, d.seat, PI, .5), look = C.slice(0, 3); const e = exV(t); let E = e.E, sq = e.sq;
    for (const k of ['L', 'R']) S = hsm(S, k, { chest: [.36, .12, -.33 + .012 * Math.sin(t * 17 + (k === 'L' ? 0 : 2))], kind: 'open', palmB: [0, 0, -1] }, s === 5 ? 1 : 1 - ss(seg(t, T(183), T(184))));
    if (s === 5) { const tk = env(t, T(145), T(160), .2); if (tk > .05) E = { ...E, ...R6.talkE(t, tk, 5) }; if (t > T(149)) look = v3(d.screen).toArray(); if (t > T(156)) look = WT.obj.position.toArray(); }
    if (s === 7) { if (t >= T(183) + .2 && t < T(187)) { const g = A.laugh(t, { belly: true }); S = { ...S, ...g, hands: { ...S.hands, ...(g.hands || {}) } }; if (g.E) E = g.E; if (g.sq) sq = g.sq; }
      if (t >= T(187)) { const tk = env(t, T(187), T(199) + .5, .2); E = { ...E, ...R6.talkE(t, tk, 5) }; S = hsm(S, 'R', { head: [.9, .45, .22], kind: 'point' }, env(t, T(189), T(192), .2)); S = hsm(S, 'L', { chest: [.34, .28, -.18 + .06 * Math.sin(t * 6)], kind: 'open', palmB: [0, 0, 1] }, env(t, T(192), J[7], .3)); S.roll = .03 * Math.sin(t * 9) * tk; } }
    val.draw({ ...S, E, sq, lookAt: look }, { t }); if (val.J && val.J.Hc) headV = val.J.Hc.clone();
    // the two colleagues pop up behind the partitions on "mixeur" and laugh
    const up = s === 7 ? ss(seg(t, T(195) + .1, T(195) + .4)) : 0; show(colA, up > 0); show(colB, up > 0);
    if (up > 0) [[colA, -1.1, 1], [colB, 1.1, 2]].forEach(([p, z, sd]) => { let Sc = R6.stand(p.G, BU.at(2.0, 0, z), PI + (z < 0 ? .2 : -.2), t, { seed: sd + 4 }); const g = A.laugh(t + sd * .13, { belly: sd === 1 }); Sc = { ...Sc, ...g, hands: { ...Sc.hands, ...(g.hands || {}) }, crouch: .62 + .352 * up + .02 * Math.sin(t * 9 + sd) };
      if (sd === 2) Sc = hsm(Sc, 'R', { aim: headV, kind: 'point' }, .9); p.draw({ ...Sc, lookAt: headV.toArray() }, { t }); }); }

  // ── focus: what is sharp, and the word of each pull ──
  const cn = () => coinP, hL = () => head, hE = () => headE, hV = () => headV, ph = () => phoneP, p2 = () => PT.clone().add(V(.1, 0, 0)), CLO = { pull: .35, look: 'close' };
  const FT = focusTrack([[0, hL], [T(5) - .05, cn, { pull: .4, look: 'close' }], [T(20), p2, CLO], [T(31), hE, { pull: .15, look: 'wide' }], [tPop1 + .2, cn, CLO], [T(34), hL, { pull: .4, look: 'wide' }], [T(40), () => hangPt, { pull: .4, look: 'close' }], [T(43), hL, { pull: .4, look: 'wide' }],
    [T(58), ph, { pull: .5, look: 'close' }], [tSend + .1, cn, CLO], [T(84), () => DGP.clone().setY(.35), { pull: .4, look: 'close' }], [T(88), hL, { pull: .5, look: 'wide' }], [tPop2 + .2, cn, CLO], [T(91) + .3, p2, CLO], [J[3], hL, { pull: .2, look: 'wide' }],
    [T(112), () => FC.obj.position.clone().add(V(0, .1, 0)), { pull: .35, look: 'close' }], [T(115) + .2, hL, { pull: .4, look: 'wide' }], [T(139) + .1, ph, { pull: .5, look: 'close' }], [J[4], hV, { pull: .2, look: 'wide' }], [T(150), () => v3(BU.desks[0].screen), { pull: .6, look: 'close' }],
    [T(157), () => WT.obj.position.clone().add(V(0, .12, 0)), CLO], [J[5], hL, { pull: .2, look: 'wide' }], [J[6], hV, { pull: .2, look: 'wide' }], [J[7], hL, { pull: .2, look: 'wide' }], [T(207), cn, { pull: .4, look: 'wide' }], [tCatch + .2, hL, { pull: .4, look: 'wide' }],
    [T(213) + .2, ph, { pull: .5, look: 'close' }], [J[8], hE, { pull: .15, look: 'wide' }], [T(231), p2, { pull: .5, look: 'close' }], [J[9], ph, { pull: .15, look: 'close' }], [T(246) + .2, hL, { pull: .5, look: 'wide' }]]);
  // flash points of the place changes: [before, after]
  const headsetV = () => headV.clone().add(V(0, 0, .22)), jar = () => v3(SA.jar), JP = [[cn, cn], [cn, cn], [cn, cn], [p2, cn], [ph, headsetV], [headsetV, ph], [ph, headsetV], [headsetV, ph], [ph, hE], [p2, ph]], XP = [ph, ph, ph, cn, p2, () => v3(BU.desks[0].screen), cn, () => DGP.clone().setY(.35)];

  const api = {
    dur: L.DUR, camAt, noDof: [], cuts: J.map((t, i) => ({ t, why: 'place change under the flash on ' + (i < 3 ? 'the coin' : 'the phone') })).concat(X.map(t => ({ t, why: 'cut to or from the phone insert, under a flash on the phone' }))).sort((a, b) => a.t - b.t),
    update(ts, tc) {
      const t = tc, s = segOf(t), C = camAt(ts), p = PL[s]; applyPlace(s, t); place(ctx, C);
      // cast
      const inK = p === 'K'; show(lui, inK); if (inK) drawLui(t, s, C);
      if (p === 'S') drawElle(t, s, C); else { show(elle, false); show(elleS, false); }
      if (p === 'A') { show(val, true); drawOffice(t, s, C); } else { show(val, false); show(colA, false); show(colB, false); }
      // phones and screens
      PH.obj.visible = inK; if (inK) hisScreen(t, s); PH2.obj.visible = p === 'S'; if (p === 'S') { PH2.obj.position.copy(PT); herScreen(t, s); } if (p === 'A') monitors(t);
      // coin
      const c = coinAt(t, s, C, palmL, phoneP); coinP = c.p.clone(); cent.position.copy(coinP); cent.scale.setScalar(Math.max(.0001, c.s)); cent.visible = c.s > .01 && p !== 'A'; cent.rotation.set(0, .6 + t * 1.3, t * 17);
      // small props
      const swing = t0 => t > t0 ? .28 * Math.exp(-3 * (t - t0)) * Math.sin((t - t0) * 11) : 0;
      HG.obj.visible = inK; HG.set(.03 * Math.sin(t * 1.7) + swing(T(40)) + swing(T(176)));
      DG.obj.visible = inK; if (inK) DG.set({ pos: s === 2 ? DGP : kat(DR.basket[0], .1, DR.basket[2]), cam: C, sigh: s === 2 && t > T(86) + .1 ? 1 : 0, t });
      const s4 = s === 4; FC.obj.visible = TV.obj.visible = BL.obj.visible = s4;
      if (s4) { TV.obj.position.copy(kat(-2.47, .74, -.15)); FC.obj.position.copy(kat(-2.47, 1.1, -.15)); FC.set(t < T(114) ? '7:59' : '8:00', t < T(114) ? 1 : cl((t - T(114)) / .12));
        BL.set(env(t, T(128), T(129) + .3, .06, .25), t); TV.set(t); tvL.intensity = 5 * env(t, T(129), T(134) + .3, .3) * (.7 + .3 * Math.sin(t * 23)); } else tvL.intensity = 0;
      HN.set(40 * ss(seg(t, T(202), T(204) + .5)) + (t > T(205) ? 20 : 0));
      WT.obj.visible = p === 'A'; if (p === 'A') { WT.set(t > T(157) ? (t - T(157)) * 11 : 0); BU.clock.set(20 + t / 60, Math.floor(t)); }
      // calendar leaves
      const cy = Math.atan2(C[0] - C[3], C[2] - C[5]);
      LV.forEach((l, i) => { let v = false, P = null, rz = 0;
        if (i < 3 && s === 0) { const u = seg(t, T(11) + i * .16, T(11) + i * .16 + .85); if (u > 0 && u < 1) { v = true; P = kat(1.9 + .5 * i, 2.15 - 1.2 * u + .25 * Math.sin(u * 6 + i), -.35 + 1.5 * u + .1 * i); rz = 2.5 * u + i; } }
        if (i === 3 && s === 2) { const u = seg(t, T(77), T(82) + .3); if (u > 0 && u < 1) { v = true; P = kat(2.35, 2.25 - .7 * ss(seg(u, 0, .25)) - .25 * u, .12 * Math.sin(t * 3)); rz = .15 * Math.sin(t * 4); } }
        if (i === 4 && s === 2) { const u = seg(t, T(83), T(88)); if (u > 0 && t < J[2]) { v = true; const f = Math.min(1, u * 1.5); P = kat(-.15 + .15 * Math.sin(f * 7), 1.5 - 1.48 * f * f, .68 + .1 * Math.sin(f * 5)); rz = f < 1 ? 1.2 * Math.sin(f * 8) : .2; } }
        if (i >= 5 && s === 4) { const j = i - 5, u = seg(t, T(134) - .15 + j * .11, T(134) + 1.15 + j * .11); if (u > 0 && u < 1) { v = true; P = kat(-1.9 + .32 * j + .12 * Math.sin(u * 9 + j), 2.5 - 2.5 * u, -.55 + .16 * j + .2 * Math.sin(u * 5 + j * 2)); rz = 2 * Math.sin(u * 7 + j); } }
        l.obj.visible = v; if (v) { l.obj.position.copy(P); l.obj.rotation.set(0, cy, rz); } });
      // flash on the place changes
      let fk = 0, fp = coinP; J.forEach((tj, i) => { const k = cl(1.7 * (1 - Math.abs(t - tj) / .28)); if (k > fk) { fk = k; fp = (t < tj ? JP[i][0] : JP[i][1])(); } }); X.forEach((tx, i) => { const k = cl(1.5 * (1 - Math.abs(t - tx) / .2)); if (k > fk) { fk = k; fp = XP[i](); } }); FL.set({ at: fp, k: fk });
      focus(ctx, FT, tc, C);
    },
    subjects(t) { api.update(t, t); const s = segOf(t), a = p => p ? [p.x, p.y, p.z] : null, inR = (R) => R.some(([x, y]) => t >= x && t < y), out = [];
      if (PL[s] === 'K') out.push({ name: 'lui', key: inR([[0, T(8)], [J[1] + .4, T(36)], [T(44), T(57)], [J[3] + .2, T(111)], [T(117), T(138)], [J[5] + .3, J[6]], [J[7] + .3, T(212)], [T(249) + .2, L.DUR]]), head: a(lui.J && lui.J.Hc), feet: markOf(s)[0].toArray(), face: a(lui.J && lui.J.F) });
      if (PL[s] === 'S') { const p = s === 9 ? elleS : elle; out.push({ name: 'elle', key: inR([[T(32) + .1, J[1]], [T(224) + .2, T(227)]]), head: a(p.J && p.J.Hc), feet: SA.seat.toArray(), face: a(p.J && p.J.F) }); }
      if (PL[s] === 'A') out.push({ name: 'valerie', key: inR([[J[4] + .3, T(148)], [J[6] + .3, J[7]]]), head: a(val.J && val.J.Hc), feet: BU.desks[0].seat.toArray(), face: a(val.J && val.J.F) });
      return out; },
  };
  return api;
}
