// takes/sukiyaki.js (v2): the afternoon in the SECOND restaurant, a tatami room with low tables (sets/tatami.js). Words 60-112, shots 9-14 of camera.md, clean cuts (takes/shots.js).
// build(ctx, K) -> { camAt(t) world, update(ts, tc), show(on), subjects(t), cuts, D, P }   K = { F } food factories (props/food.js).
// All times are word times (L.T). Local room frame: the camera looks toward +X, LEFT is -Z (the shoji wall and the sun). Everybody sits on a cushion facing -X (three-quarter
// front for the cameras). The acting is the v1 afternoon (v1_backup/takes/diner.js after tPM), adapted to low tables: the traveller lifts a slice of beef (w68-70), holds it up
// looking for the sauce (w80-83), the waiter comes through the fusuma door, kneels and sets down the small bowl of beaten raw egg (w93), the guests dip and laugh (w98-102),
// the traveller lifts his bowl, worried (w104-112).
import * as THREE from 'three';
import * as L from '../core/layout.js';
import { seg, ss, focusTrack, focus, place } from '../core/cam.js';
import { shots } from './shots.js';
import * as R6 from '../cast/figure.js';
import * as A from '../cast/acting.js';
import { CAST_OEUFS as C, exOf } from '../cast/costumes_oeufs.js';
import { TOP, SEATS } from '../sets/tatami.js';

const T = L.T, PI = Math.PI, lerp = (a, b, u) => a + (b - a) * u, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const bump = (x, a, b) => x <= a || x >= b ? 0 : Math.sin(PI * (x - a) / (b - a));
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

export async function build(ctx, K) {
  const D = await (await import('../sets/tatami.js')).build(ctx, {});
  const F = K.F, at = (x, y, z) => D.at(x, y, z), t0 = T(60), tEnd = T(113);
  const add = o => { if (o.isObject3D) o = { group: o, set() {} }; if (!o.set) o.set = () => {}; ctx.scene.add(o.group); return o; };

  // ── cast ──
  const voy = R6.make(ctx, C.voyageur), emp = R6.make(ctx, C.salaryman), oba = R6.make(ctx, C.obasan), etu = R6.make(ctx, C.etudiant), cook = R6.make(ctx, C.serveur);
  const ET = (def, keys, seed) => R6.exprTrack(keys.map(k => [k[0], exOf(def, k[1], R6.EX), k[2]]), seed);
  const eVoy = ET(C.voyageur, [[0, 'calm'], [T(62), 'smile', .3], [T(70), 'grin', .2], [T(76), 'smile', .3], [T(83), 'think', .2], [T(93), 'surprise', .15], [T(95) + .15, 'deadpan', .25], [T(102), 'worry', .2], [T(110), 'gulp', .2]], 5);
  const eEmp = ET(C.salaryman, [[0, 'calm'], [T(98), 'grin', .2], [T(104), 'smile', .3]], 3);
  const eOba = ET(C.obasan, [[0, 'smile'], [T(98), 'laugh', .15], [T(101), 'grin', .3], [T(106), 'smile', .3]], 7);
  const eEtu = ET(C.etudiant, [[0, 'calm'], [T(100), 'grin', .2], [T(104), 'calm', .3]], 9);
  const eCook = ET(C.serveur, [[0, 'calm'], [T(90), 'smile', .2], [T(93), 'grin', .2], [T(96), 'calm', .3]], 11);

  // ── props: three pots, the beef plate, chopsticks + slice per eater, the small bowls of beaten raw egg (1.5x, brighter yolk yellow so they read) ──
  const P = {};
  const pot = (x, z) => { const p = add(F.sukiyaki()); p.group.position.copy(at(x, TOP, z)); p.group.rotation.y = -PI / 2; return p; };
  P.pots = [pot(-.22, -.95), pot(1.15, 1.05), pot(2.42, -.28)];
  P.plate = add(F.beefPlate()); P.plate.group.position.copy(at(-.22, TOP, -1.36));
  const eggBowl = () => { const e = add(F.eggBowl()); e.group.scale.setScalar(1.5); e.group.traverse(o => { if (o.isMesh && o.geometry.type === 'CircleGeometry') { const m = o.material.clone(); m.emissive = new THREE.Color('#ffc800'); m.emissiveMap = m.map; m.emissiveIntensity = 1.1; o.material = m; } }); return e; };
  const eater = () => ({ sticks: add(F.chopsticks()), beef: add(F.beef()), bowl: eggBowl() });
  P.voy = eater(); P.emp = eater(); P.oba = eater(); P.etu = eater();
  const spot = at(-.1, TOP, -.48);                                                        // where the waiter sets the traveller's bowl down

  // ── sitting on a cushion (on the heels, knees under the table); returns the pose and the body frame ──
  const sitF = (p, xz, yaw, t, i, lean = .1) => { const P0 = at(xz[0], 0, xz[1]), Fw = V3(Math.cos(yaw), 0, Math.sin(yaw)), Lv = V3(Math.sin(yaw), 0, -Math.cos(yaw)), S = R6.sit(p.G, P0, yaw, .15); S.feet = {};
    for (const [k, sg] of [['L', 1], ['R', -1]]) S.feet[k] = { ank: P0.clone().addScaledVector(Lv, sg * .1).addScaledVector(Fw, -.1).add(V3(0, .12, 0)), pole: Fw.clone().add(V3(0, .1, 0)) };
    S.lean = lean; S.bob = Math.sin(t * 1.7 + i) * .004;
    const rest = sg => ({ grip: P0.clone().addScaledVector(Fw, .3).addScaledVector(Lv, sg * .17).add(V3(0, TOP + .035, 0)), kind: 'open', palm: [0, -1, 0] }); S.hands = { L: rest(1), R: rest(-1) };
    return { S, P0, Fw, Lv }; };
  // chopsticks in the right hand: tips forward, inward and down; returns the world tip. handFor(tip) = where the hand must be for the tips to touch a point
  const stickDir = (Fw, Lv) => Fw.clone().multiplyScalar(Math.cos(.5)).addScaledVector(Lv, Math.sin(.5)), TILT = .35, SL = .19;
  const tipOff = (Fw, Lv) => stickDir(Fw, Lv).multiplyScalar(SL * Math.cos(TILT)).add(V3(0, -SL * Math.sin(TILT), 0));
  const setSticks = (st, hand, Fw, Lv) => { const d = stickDir(Fw, Lv); st.group.position.copy(hand); st.group.rotation.set(0, Math.atan2(-d.z, d.x), -TILT); return hand.clone().add(tipOff(Fw, Lv)); };
  const along = (pts, ks, u) => { let i = 0; while (i < ks.length - 2 && u > ks[i + 1]) i++; return pts[i].clone().lerp(pts[i + 1], ss(seg(u, ks[i], ks[i + 1]))); };

  // ── a guest: holds his egg bowl in the left hand, picks a slice from the pot, dips it (tau = 0), eats (u .32-.46). tau = his own clock ──
  const GU = [.0, .1, .32, .46, .7, .8, 1];
  function guest(p, pr, xz, i, t, tau, per, pick, E, o = {}) {
    const { S, P0, Fw, Lv } = sitF(p, xz, PI + (o.turn || 0), t, i, .14), bowlP = P0.clone().addScaledVector(Fw, .36).addScaledVector(Lv, .1).add(V3(0, TOP + .21, 0));
    pr.bowl.group.position.copy(bowlP); pr.bowl.group.rotation.z = .42; pr.bowl.set({ t }); S.hands.L = { grip: bowlP.clone().add(V3(0, -.012, 0)).addScaledVector(Lv, .03), kind: 'open' };
    const u = ((tau / per) % 1 + 1) % 1, dip = bowlP.clone().add(V3(0, .07, 0)), dunk = bowlP.clone().add(V3(0, .045, 0)), mouth = P0.clone().addScaledVector(Fw, .33).add(V3(0, .9, 0));
    const tip = along([dip, dunk, mouth, mouth, pick, pick, dip], GU, u), hand = tip.clone().sub(tipOff(Fw, Lv));
    S.hands.R = { grip: hand.toArray(), kind: 'fist' }; const tp = setSticks(pr.sticks, hand, Fw, Lv);
    pr.beef.group.position.copy(tp); pr.beef.group.rotation.set(0, .5, Math.sin(t * 5 + i) * .08); pr.beef.group.visible = u >= .76 || u < .4;
    let S2 = S; if (o.laugh) S2 = A.over(S, A.laugh(t, {}));
    p.draw({ ...S2, ...E, lookAt: o.look || (u > .25 && u < .5 ? undefined : (u >= .5 ? pick : bowlP).toArray()) }, { t });
  }

  // ── the waiter: through the fusuma door to the end of the traveller's table, kneels, sets the bowl down on w93, leaves toward the kitchen (behind the camera) ──
  const tW2 = T(86) + .13, tW3 = T(92) - .14, tBowl = T(93), tUp = T(95) + .2, tOut = tUp + .3, KN = [-.3, .05], YK = -1.75;
  const poly = pts => { const P3 = pts.map(p => at(p[0], 0, p[1])), d = [0]; for (let i = 1; i < P3.length; i++) d.push(d[i - 1] + P3[i].distanceTo(P3[i - 1])); const len = d[d.length - 1];
    const f = s => { s = cl(s, 0, len); let i = 0; while (i < d.length - 2 && s > d[i + 1]) i++; return P3[i].clone().lerp(P3[i + 1], (s - d[i]) / (d[i + 1] - d[i])); }; f.len = len; return f; };
  const pathIn = poly([[.46, 3.3], [.42, 2.3], [.1, 1.2], KN]), pathOut = poly([KN, [-1.2, .1], [-4.2, .1]]);

  // ── camera: six shots, one slow move each (local keys -> world) ──
  const k7 = (x, y, z, tx, ty, tz, fov) => { const p = at(x, y, z), q = at(tx, ty, tz); return [p.x, p.y, p.z, q.x, q.y, q.z, fov]; };
  const SH = shots([
    { t: t0, name: '9 wide: the tatami room', a: k7(-4.0, 1.55, 1.7, 1.25, .62, -.65, 54), b: k7(-3.55, 1.5, 1.52, 1.25, .6, -.65, 52), why: 'change of place on the sentence (owner request: real scene changes)' },
    { t: T(67), name: '10 insert: the pot', a: k7(-1.3, 1.0, -.35, -.2, .52, -.95, 40), b: k7(-1.12, .92, -.42, -.2, .49, -.95, 38) },
    { t: T(76), name: '11 medium: the traveller, beef held up', a: k7(-1.68, 1.06, 1.52, .3, .82, -.9, 52), b: k7(-1.95, 1.0, .7, .3, .84, -.9, 58) },
    { t: T(88), name: '12 two-shot: the waiter and the bowl', a: k7(-3.45, 1.5, -2.2, -.3, .62, -.6, 56), b: k7(-3.15, 1.42, -2.12, -.22, .55, -.6, 54) },
    { t: T(96), name: '13 wide: the other tables', a: k7(-2.55, 1.52, 1.18, 2.3, .6, .62, 50), b: k7(-1.7, 1.42, 1.6, 2.3, .6, .74, 48) },
    { t: T(104), name: '14 close: the traveller and his bowl', a: k7(-1.98, 1.3, -.34, .2, .79, -.9, 48), b: k7(-1.72, 1.26, -.42, .19, .78, -.9, 45) },
  ], tEnd);
  const camAt = t => SH.camAt(t);

  const headOf = p => () => (p.J && p.J.Hc ? p.J.Hc.toArray() : [0, 0, 0]);
  const potP = at(-.22, TOP + .14, -.95).toArray(), gp = n => () => P[n].bowl.group.position.toArray();
  const FT = focusTrack([
    [t0, headOf(voy), { pull: 0, look: 'wide' }],
    [T(67), potP, { pull: 0, look: 'close' }], [T(69) + .1, () => P.voy.beef.group.position.toArray(), { pull: .4, look: 'close' }],
    [T(76), () => P.voy.beef.group.position.toArray(), { pull: 0 }], [T(81), headOf(voy), { pull: .4 }],
    [T(88), headOf(voy), { pull: 0 }], [T(92), gp('voy'), { pull: .4, look: 'close' }],
    [T(96), headOf(oba), { pull: 0, look: 'wide' }],
    [T(104), headOf(voy), { pull: 0, look: 'close' }], [T(109) + .1, gp('voy'), { pull: .5, look: 'close' }],
  ]);

  const vis = (o, on) => { (o.group || o).visible = on; };
  function update(ts, tc) {
    const t = tc;
    D.state(); D.set({ t: ts }); place(ctx, camAt(ts));
    P.pots.forEach((p, i) => { vis(p, true); p.set({ t: ts, steam: i ? .5 : .7, flame: 1 }); }); vis(P.plate, true);
    for (const n of ['voy', 'emp', 'oba', 'etu']) for (const k of ['sticks', 'beef', 'bowl']) vis(P[n][k], true);

    // ── the three guests (their clocks put the dips and the bites on the words of shot 13) ──
    guest(emp, P.emp, SEATS.salaryman, 0, t, t - T(98), 1.7, at(2.5, TOP + .16, -.3), eEmp(t), { turn: -.12, look: t > T(99) && t < T(103) ? at(1.6, 1.0, .9).toArray() : null });
    const la = T(98) + .22, lb = T(101), tauO = t < la ? t - (T(98) + .08) : t < lb ? la - (T(98) + .08) : t - (lb - la) - (T(98) + .08);     // the lady stops over her bowl while she laughs
    guest(oba, P.oba, SEATS.obasan, 2, t, tauO, 1.8, at(1.24, TOP + .16, .98), eOba(t), { turn: .1, laugh: t > T(98) - .1 && t < lb, look: t > T(98) && t < T(104) ? at(2.8, 1.0, -.2).toArray() : null });
    guest(etu, P.etu, SEATS.etudiant, 3, t, t - (T(102) - .32 * 1.6), 1.6, at(1.24, TOP + .16, 1.13), eEtu(t), { turn: .16 });

    // ── waiter ──
    let Cs, bp = null;
    if (t < tW2) Cs = R6.stand(cook.G, pathIn(0), -PI / 2, t, { seed: 4 });
    else if (t < tW3) Cs = R6.walk(cook.G, pathIn, pathIn.len * ss(seg(t, tW2, tW3)), { stride: .62 });
    else if (t < tOut) { const kk = ss(seg(t, tW3, tW3 + .32)) * (1 - ss(seg(t, tUp, tUp + .3))); Cs = R6.kneel(cook.G, pathIn(pathIn.len), YK, kk, 'L'); }
    else { const u = seg(t, tOut, tOut + 1.55); Cs = u < 1 ? R6.walk(cook.G, pathOut, pathOut.len * ss(u), { stride: .64 }) : R6.stand(cook.G, pathOut(pathOut.len), PI, t, { seed: 4 }); }
    if (t < tW2) vis(P.voy.bowl, false);
    else { const cp = Cs.pos.clone ? Cs.pos.clone() : V3(...Cs.pos), f = V3(Math.cos(Cs.yaw), 0, Math.sin(Cs.yaw)), rt = V3(-f.z, 0, f.x), kn = ss(seg(t, tW3, tW3 + .32)), down = ss(seg(t, tBowl - .28, tBowl));
      const carry = cp.clone().addScaledVector(f, .34).addScaledVector(rt, .1).add(V3(0, lerp(1.08, .78, kn), 0)); bp = carry.lerp(spot, down);
      if (t < tBowl + .22) { Cs.hands = { ...(Cs.hands || {}), R: { grip: bp.clone().add(V3(0, .03, 0)).addScaledVector(f, -.05).toArray(), kind: 'grip' } }; if (t >= tW3) Cs.lean = (Cs.lean || 0) + .22 * down; }
      else if (t < tUp) Cs = A.over(Cs, A.nod(seg(t, tBowl + .22, tBowl + .95), { n: 1, amp: .3 })); }
    cook.draw({ ...Cs, ...eCook(t), lookAt: t >= tW2 && t < tBowl + .3 ? spot.toArray() : t >= tBowl + .3 && t < tUp ? headOf(voy)() : undefined }, { t });

    // ── traveller ──
    const { S: V, P0, Fw, Lv } = sitF(voy, SEATS.voyageur, PI, t, 1, .1), restH = V.hands.R.grip.clone().add(V3(0, .05, 0));
    V.bob += .03 * bump(t, T(60) + .05, T(60) + .4) + .015 * bump(t, T(61), T(61) + .3);                             // he settles on his cushion
    const reach = ss(seg(t, T(67) - .05, T(68) + .1)), lift = ss(seg(t, T(69), T(70) + .08)), hold = ss(seg(t, T(80), T(83))), dn = ss(seg(t, T(101), T(102) + .1));
    const pick = at(-.14, TOP + .16, -.99), up = P0.clone().addScaledVector(Fw, .4).addScaledVector(Lv, .34 * ss(seg(t, T(75), T(76) + .01)) + .04).add(V3(0, .62 + .1 * ss(seg(t, T(75), T(76) + .01)) + .1 * hold - .1 * ss(seg(t, T(88), T(90))) + .012 * Math.sin(t * 2.3), 0));
    const tipW = restH.clone().add(tipOff(Fw, Lv)).lerp(pick, reach).lerp(up, lift), hand = tipW.clone().sub(tipOff(Fw, Lv));
    if (dn < 1) { V.hands.R = { mix: [{ grip: hand.toArray(), kind: 'fist' }, V.hands.R, dn] }; const tp = setSticks(P.voy.sticks, hand.clone().lerp(restH, dn), Fw, Lv); P.voy.beef.group.position.copy(tp); P.voy.beef.group.rotation.set(0, .5, Math.sin(t * 5) * .08); }
    else { P.voy.sticks.group.position.copy(at(-.34, TOP + .012, -1.2)); P.voy.sticks.group.rotation.set(0, PI / 2 + .2, 0); }
    P.voy.beef.group.visible = t > T(68) + .12 && dn < .5;
    V.lean = .1 + .12 * reach * (1 - lift) - .1 * bump(t, T(93), T(95) + .5);
    // his bowl: carried by the waiter, on the table from w93, lifted in both hands for the last shot
    const hb = ss(seg(t, T(102), T(103) + .2)), held = P0.clone().addScaledVector(Fw, .34).add(V3(0, .67 + .006 * Math.sin(t * 2.1), 0));
    if (bp) { const b = (t < tBowl ? bp : spot.clone()).lerp(held, hb); P.voy.bowl.group.position.copy(b); P.voy.bowl.group.rotation.z = .42 * hb; P.voy.bowl.set({ t });
      if (hb > 0) for (const [k, sg] of [['L', 1], ['R', -1]]) V.hands[k] = { mix: [V.hands[k], { grip: b.clone().addScaledVector(Lv, sg * .085).add(V3(0, .02, 0)).toArray(), kind: 'open', palm: [Lv.x * -sg, .3, Lv.z * -sg] }, hb] }; }
    const lookL = at(-.5, .7, .9).toArray(), lookR = at(-.4, .8, -2.3).toArray(), sideL = at(.9, 1.0, 1.4).toArray(), sideR = at(.6, 1.0, -2.4).toArray(), bowlNow = () => P.voy.bowl.group.position.toArray();
    const look = t < T(62) ? potP : t < T(64) ? sideR : t < T(66) + .1 ? sideL : t < T(68) ? potP : t < T(80) ? tipW.toArray() : t < T(84) ? lookL : t < T(87) ? lookR : t < T(89) ? tipW.toArray()
      : t < tBowl - .1 ? headOf(cook)() : t < T(104) ? bowlNow() : t < T(106) + .1 ? sideL : t < T(109) ? sideR : bowlNow();
    voy.draw({ ...V, ...eVoy(t), lookAt: look }, { t });
    focus(ctx, FT, tc, camAt(tc));
  }

  const figs = [['voyageur', voy, SEATS.voyageur], ['employé', emp, SEATS.salaryman], ['dame', oba, SEATS.obasan], ['étudiant', etu, SEATS.etudiant]];
  const inShot = (t, a, b) => t >= a && t < b;
  return {
    t0, t1: tEnd, camAt, update, D, P, cuts: SH.cuts, shots: SH,
    show(on) { D.group.visible = on; for (const f of [voy, emp, oba, etu, cook]) f.mesh.visible = on;
      if (!on) { for (const p of P.pots) { p.set({ steam: 0, flame: 0 }); vis(p, false); } vis(P.plate, false); for (const n of ['voy', 'emp', 'oba', 'etu']) for (const k of ['sticks', 'beef', 'bowl']) vis(P[n][k], false); } },
    subjects(t) { return figs.map(([name, p, xz]) => ({ name, head: p.J.Hc, feet: at(xz[0], 0, xz[1]), face: p.J.F,
      key: name === 'voyageur' ? inShot(t, t0, T(67)) || inShot(t, T(76), T(96)) : inShot(t, T(96), T(104)), plant: { L: null, R: null } })); },
  };
}
