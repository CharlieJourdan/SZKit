// takes/plant.js: take 3 of "oeufs-crus": the egg grading plant (second half of s12 to s17, from word 193 to the end of the film), one continuous camera.
// build(ctx, K) -> { t0, t1, camAt(t) world, update(ts, tc), subjects(t), show(on) }   K = { F (food factories) }
// All times are word times (L.T). Local plant frame (sets/plant.js): line along X (eggs travel toward +X at .45 m/s), belt top y = .95, camera on the +Z side,
// worker, visitor and the tiled wall on -Z. Stations: wash x -5.6, UV -2.2, candling .7, crack detector 3.3, packing 5.6-6.3, printer 6.9, end housing 7.12-7.6.
// Story here: out of a white egg on the belt (under the film's white wipe) -> the whole line, worker and traveller far down it -> the camera dives to belt height and races
// the eggs through wash, UV and candling -> crack detector close-up on the set's hero egg (cracked, ejected) -> end of line: the hero carton closes, is stamped,
// the worker lifts it onto the end housing, the label glows, the PÉRIMÉ sign lands behind it and is struck through -> the sign flips to CRU, the worker opens the lid,
// the traveller takes an egg and raises it above his head (the first image of the film), the worker nods with a thumbs-up.
import * as THREE from 'three';
import * as L from '../core/layout.js';
import { spline, seg, ss, focusTrack, focus, place } from '../core/cam.js';
import * as R6 from '../cast/figure.js';
import * as A from '../cast/acting.js';
import { CAST_OEUFS as C, exOf } from '../cast/costumes_oeufs.js';

const T = L.T, PI = Math.PI, lerp = (a, b, u) => a + (b - a) * u, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
// trapezoid velocity ramp 0..1 (accelerates over the first `a`, cruises, brakes over the last `a`): walks keep a believable top speed
const trap = (u, a = .16) => { u = cl(u); const vm = 1 / (1 - a); return u < a ? vm * u * u / (2 * a) : u > 1 - a ? 1 - vm * (1 - u) * (1 - u) / (2 * a) : vm * (u - a / 2); };

export async function build(ctx, K) {
  const t0 = T(193), tEnd = L.DUR, HIT = T(237), STAMP = T(243);
  const P = await (await import('../sets/plant.js')).build(ctx, { hit: HIT, stamp: STAMP });
  const CB = await (await import('../props/carton.js')).build(ctx), BB = await (await import('../props/bubble.js')).build(ctx);
  const F = K.F, at = (x, y, z) => P.at(x, y, z), Wv = v => P.at(v.x, v.y, v.z), O = P.at(0, 0, 0);

  // ── props: the film's hero carton, the PÉRIMÉ / CRU sign, the egg he raises ──
  const box = CB.make(); ctx.scene.add(box.group);
  const sign = BB.stamp(); ctx.scene.add(sign.group); sign.group.scale.setScalar(.4);
  const egg = F.egg(); egg.scale.setScalar(.9); ctx.scene.add(egg);
  // the machine's lift plate that carries the carton off the pack belt onto the housing (s16: no hands in this shot)
  const lift = new THREE.Group(), metal = new THREE.MeshStandardMaterial({ color: 0x59636e, metalness: .6, roughness: .38 });
  const plate = new THREE.Mesh(new THREE.BoxGeometry(.38, .02, .19), metal); plate.position.y = -.011; lift.add(plate);
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(.014, .014, .5, 10), metal); rod.position.set(0, -.26, -.085); lift.add(rod);
  ctx.scene.add(lift);
  const EGG_I = 3;                                                          // carton egg he takes: row 0 (his side), column 3
  const HOUSE = V(7.48, 1.32, -.1), SIGN_P = V(7.48, 1.32, -.245), SIGN_F = V(7.2, 1.32, 0);   // carton spot on the end housing top; the sign stands just behind it, then hops left of the carton for the end
  const tL0 = STAMP + .21, tLa = tL0 + .15, tLb = tLa + .14, tL1 = tLb + .22;   // lift: slide toward -Z, up, over onto the housing
  const tPick = T(261), tRaise = T(261) + .04, EGG_UP = P.at(7.36, 2.1, -.63);   // where the raised egg ends (for the eyes)
  // carton position (local) at t: on the pack belt at the set's hero slot, then raised by the machine's lift plate onto the end housing
  const cartonL = t => {
    const h = P.heroSlot(Math.min(t, tL0)) || V(6.9, .95, 0); const p = V(h.x, .95, 0);
    if (t <= tL0) return p;
    const a = ss(seg(t, tL0, tLa)), b = ss(seg(t, tLa, tLb)), c = ss(seg(t, tLb, tL1));
    p.z = lerp(0, -.18, a); p.y = lerp(.95, 1.36, b);
    if (c > 0) { p.x = lerp(p.x, HOUSE.x, c); p.z = lerp(-.18, HOUSE.z, c); p.y = lerp(1.36, HOUSE.y, ss(seg(t, tLb + .1, tL1))); }
    return p;
  };
  const openAt = t => t < T(241) + .2 ? 1 - ss(seg(t, T(241) + .02, T(241) + .16)) : t < T(262) + .02 ? .55 * ss(seg(t, T(258) - .05, T(258) + .3)) : .55 * (1 - ss(seg(t, T(262) + .02, T(263) + .06)));   // s17: he opens it, takes an egg, the lid drops back (the label faces away when open)
  const lidEdge = (t, dx = 0) => { const th = openAt(t) * PI * 2 / 3, c = Math.cos(th), s = Math.sin(th), y = .047, z = .15, p = cartonL(t);
    return at(p.x + dx, p.y + .048 + y * c + z * s, p.z - .075 + (-y * s + z * c)); };
  const cartonEggW = (t, i = EGG_I) => { const p = cartonL(t), e = box.eggAt(i); return at(p.x + e.x, p.y + e.y, p.z + e.z); };
  const labelW = t => { const p = cartonL(t); return at(p.x, p.y + box.labelCentre.y, p.z); };

  // ── cast ──
  const wk = R6.make(ctx, C.ouvriere), voy = R6.make(ctx, C.voyageur);
  const ET = (def, keys, seed) => R6.exprTrack(keys.map(k => [k[0], exOf(def, k[1], R6.EX), k[2]]), seed);
  const eVoy = ET(C.voyageur, [[0, 'calm'], [T(196), 'surprise', .15], [T(201), 'smile', .3], [T(204), 'think', .3], [T(214), 'calm', .3], [T(237), 'surprise', .15], [T(240), 'think', .3],
    [T(250), 'worry', .2], [T(254) + .1, 'surprise', .15], [T(258), 'smile', .25], [T(264), 'grin', .15]], 5);
  const eWk = ET(C.ouvriere, [[0, 'calm'], [T(196), 'smile', .25], [T(202), 'proud', .25], [T(207), 'smile', .3], [T(214), 'calm', .3], [T(246), 'smile', .25], [T(250), 'calm', .2],
    [T(254), 'smug', .2], [T(258), 'smile', .25], [T(263), 'grin', .2]], 9);

  // polyline path in local [x, z] -> s (m) -> world [x, y, z]
  const poly = pts => { const Ls = [0]; for (let i = 1; i < pts.length; i++) Ls.push(Ls[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const f = s => { s = cl(s, 0, Ls[Ls.length - 1]); let i = 1; while (i < Ls.length - 1 && Ls[i] < s) i++; const u = (s - Ls[i - 1]) / ((Ls[i] - Ls[i - 1]) || 1);
      return at(lerp(pts[i - 1][0], pts[i][0], u), 0, lerp(pts[i - 1][1], pts[i][1], u)).toArray(); };
    f.len = Ls[Ls.length - 1]; f.endYaw = Math.atan2(pts[pts.length - 1][1] - pts[pts.length - 2][1], pts[pts.length - 1][0] - pts[pts.length - 2][0]);
    f.startYaw = Math.atan2(pts[1][1] - pts[0][1], pts[1][0] - pts[0][0]); return f; };
  // worker: candling table (s12-s13 beside the fan, walks to the candling table in s14), walks behind the line to the printer (s15), lifts the carton (s16), opens the lid and gives a thumbs-up (s17)
  const W0 = [-3.2, -1.05], WA = [1.15, -1.0], WB = [7.2, -.62], pathW0 = poly([W0, [-1.5, -1.1], WA]), tWa = T(215), tWb = T(226) - .1;
  const pathW = poly([WA, [2.9, -1.02], [4.6, -1.6], [6.3, -1.62], WB]), tW0 = T(228) + .1, tW1 = T(244) - .04;
  // after the lift she walks off to the right, out of the label close-up, to her end spot beside him
  const WF = [8.25, -.8], pathWc = poly([WB, [7.75, -.72], WF]), tWc0 = tL1 + .1, tWc1 = tWc0 + .7;
  // traveller: visitor beside the crack detector (s12-s15), walks to the end of the line and waits off frame left (s15-s16), steps in and takes an egg (s17)
  const V0 = [-3.95, -1.45], VA = [2.3, -1.45], VB = [7.55, -.72], VB1 = [6.5, -1.45], pathV0 = poly([V0, [-3.2, -1.62], [1.9, -1.62], VA]), tVa = T(212), tVb = T(228);
  const pathV = poly([VA, [4.9, -1.8], [6.3, -1.75], VB1]), tV0 = T(231), tV1 = T(247) + .18, pathVd = poly([VB1, [7.1, -1.2], VB]), tVd0 = T(254) + .06, tVd1 = T(257) + .12;
  const posW = t => t < tWa ? at(W0[0], 0, W0[1]) : t < tWb ? V(...pathW0(pathW0.len * trap(seg(t, tWa, tWb)))) : t < tW0 ? at(WA[0], 0, WA[1]) : t < tW1 ? V(...pathW(pathW.len * trap(seg(t, tW0, tW1)))) : t < tWc0 ? at(WB[0], 0, WB[1])
    : t < tWc1 ? V(...pathWc(pathWc.len * trap(seg(t, tWc0, tWc1)))) : at(WF[0], 0, WF[1]);
  const posV = t => t < tVa ? at(V0[0], 0, V0[1]) : t < tVb ? V(...pathV0(pathV0.len * trap(seg(t, tVa, tVb)))) : t < tV0 ? at(VA[0], 0, VA[1]) : t < tV1 ? V(...pathV(pathV.len * trap(seg(t, tV0, tV1)))) : t < tVd0 ? at(VB1[0], 0, VB1[1])
    : t < tVd1 ? V(...pathVd(pathVd.len * trap(seg(t, tVd0, tVd1)))) : at(VB[0], 0, VB[1]);

  // ── camera (local keys -> world) ──
  const k = (t, x, y, z, tx, ty, tz, fov) => { const p = at(x, y, z), q = at(tx, ty, tz); return [t, p.x, p.y, p.z, q.x, q.y, q.z, fov]; };
  const kv = (t, c, q, fov) => k(t, c.x, c.y, c.z, q.x, q.y, q.z, fov);
  // the egg we come out of: row 5 (nearest the camera), the one at x = -7.55 when the wipe is white
  let kS = 1, bd = 1e9; for (let i = 1; i < 88; i++) { const d = Math.abs(P.eggPos(5, i, t0).x + 7.55); if (d < bd) { bd = d; kS = i; } }
  const eL = t => P.eggPos(5, kS, t), hE = t => P.heroEgg(t), off = (v, x, y, z) => v.clone().add(V(x, y, z));
  const cam = spline([
    kv(t0, off(eL(t0), -.04, .022, .038), off(eL(t0), .004, 0, 0), 50),               // inside the white: the egg fills the frame
    kv(t0 + .28, off(eL(t0 + .28), -.15, .07, .14), eL(t0 + .28), 50),               // pull back out of it along the belt
    k(T(196) + .1, -8.3, 1.35, 1.3, -4.5, 1.1, -.6, 52),                             // "tu découvres": back and up, the line opens
    k(T(198), -8.8, 2.1, 2.4, -3.4, 1.2, -.9, 50),
    k(T(200), -8.6, 2.55, 3.0, -3.0, 1.15, -1.0, 46),                                 // high over the tunnels: the line into depth, worker and traveller beside it
    k(T(205), -8.1, 2.5, 2.95, -2.8, 1.15, -1.0, 44),                                 // slow travel toward +X while she shows the line
    k(T(211), -7.6, 2.3, 2.7, -3.2, 1.1, -.8, 45),
    k(T(214), -7.1, 1.42, 1.55, -5.0, 1.0, -.05, 50),                                 // dive to belt height
    k(T(217), -6.25, 1.18, .95, -5.5, 1.02, .02, 52),                                 // "lavés": jets and brushes
    k(T(218), -4.6, 1.2, 1.0, -2.4, 1.02, 0, 50),                                     // "désinfectés": racing the eggs toward the violet tunnel
    k(T(218) + .45, -3.25, 1.18, .95, -2.25, 1.02, 0, 48),
    k(T(220), -1.7, 1.32, 1.0, .25, .95, .05, 48),                                    // "contrôlés": the orange candling table ahead
    k(T(221), -.5, 1.42, .95, .35, .95, .08, 46),                                     // "un par un": close on the glowing eggs (steep: heads out of frame)
    k(T(223), -.25, 1.42, .95, .6, .95, .08, 46),
    k(T(227) - .07, -.5, 1.42, 1.85, .95, 1.25, -.6, 54),                              // tilt up: the worker leans in over the table
    k(T(230) + .09, 2.25, 1.36, 1.25, 3.1, 1.12, .15, 46),                                   // "machines": arrive on the crack detector, brake
    k(T(231), 2.4, 1.3, 1.0, 2.95, 1.05, .3, 42),
    kv(T(233), off(hE(T(233)), -.13, .2, .13), hE(T(233)), 36),                      // "coquille": very close on the hero egg, riding with it
    kv(T(235), off(hE(T(235)), -.12, .19, .125), hE(T(235)), 36),
    kv(T(237), off(hE(T(237)), -.11, .18, .12), hE(T(237)), 34),                      // "fissures": the crack lights red under the hammer
    kv(T(238) + .1, off(hE(T(238) + .1), -.12, .19, .13), hE(T(238) + .1), 36),
    k(HIT + .71, 3.35, 1.45, 1.0, 3.6, .9, .5, 40),                                   // the flap opens: small pan after the ejected egg
    k(T(240) + .22, 3.25, 1.55, 1.4, 3.62, .5, .9, 44),                               // down the chute into the bin
    k(T(243) - .04, 5.9, 1.75, 1.55, 6.92, 1.05, -.05, 40),                           // end of the line: the carton closes, the printer stamps (steep: faces out)
    k(tL0, 6.3, 1.75, 1.0, 7.0, 1.12, -.08, 38),                                      // the lift: only her hands and forearms in frame
    k(tL1 + .05, 6.95, 2.0, .78, 7.47, 1.36, -.12, 36),                               // follow the carton onto the housing, push to the label
    k(T(251), 7.46, 2.12, .66, 7.47, 1.36, -.15, 33),                                  // the sign over the label: 45 degrees down, floor and pallets behind it
    k(T(254) + .06, 7.46, 2.05, .58, 7.47, 1.36, -.15, 33),
    k(T(256) + .1, 7.66, 2.34, 2.85, 7.66, 1.66, -.45, 54),                              // pull back to the pair before he arrives
    k(T(258) + .04, 7.68, 2.32, 2.7, 7.68, 1.66, -.45, 54),                               // pull back to the pair: carton low, him in the middle, her beside him
    k(T(261) + .01, 7.68, 2.3, 2.55, 7.68, 1.68, -.45, 54),
    k(tEnd, 7.68, 2.27, 2.4, 7.68, 1.7, -.45, 54),                                   // slow push-in to the end
  ], true);
  const camAt = t => cam(t);

  // points the focus follows
  const headOf = p => () => (p.J && p.J.Hc ? p.J.Hc.toArray() : [0, 0, 0]);
  const FT = focusTrack([
    [t0, t => Wv(eL(t)).toArray(), { look: 'close' }],
    [T(196), at(-3.4, 1.5, -1.2).toArray(), { pull: .6, look: 'wide' }], [T(204), at(-3, 1.0, 0).toArray(), { pull: .6, look: 'wide' }],
    [T(215), at(-5.55, 1.05, .05).toArray(), { pull: .4, look: 'close' }], [T(218), at(-2.3, 1.02, 0).toArray(), { pull: .4, look: 'close' }],
    [T(220), at(.3, .97, .1).toArray(), { pull: .4, look: 'close' }], [T(222), at(.55, .97, .15).toArray(), { pull: .3, look: 'close' }],
    [T(226), headOf(wk), { pull: .4 }], [T(228) + .2, at(3.05, 1.12, .2).toArray(), { pull: .4 }],
    [T(233), t => Wv(hE(t)).toArray(), { pull: .3, look: 'close' }],
    [T(241) - .03, at(6.92, 1.07, 0).toArray(), { pull: .3, look: 'close' }], [T(243) + .2, t => labelW(t).toArray(), { pull: .4, look: 'close' }],
    [T(261), t => egg.position.toArray(), { pull: .4 }], [T(264) - .1, headOf(voy), { pull: .3 }],
  ]);

  // both characters are out of the lift and sign shots entirely (56.4-58.8 s)
  const castOff = t => t >= T(240) + .3 && t < T(254) + .06;
  // ── worker ──
  function worker(t) {
    let S, look;
    if (t >= tWa - .3 && t < tWb) {
      if (t < tWa) { S = R6.stand(wk.G, posW(t), lerp(2.3, pathW0.startYaw, ss(seg(t, tWa - .3, tWa))), t, { seed: 3 }); look = at(-1, 1.1, 0).toArray(); }
      else { S = R6.walk(wk.G, pathW0, pathW0.len * trap(seg(t, tWa, tWb)), { stride: .82 }); look = at(.7, .97, 0).toArray(); }
    } else if (t < tW0) {
      const yaw = t < tWa ? 2.3 : t < T(227) + .08 ? lerp(pathW0.endYaw, 1.62, ss(seg(t, tWb, tWb + .3))) : lerp(1.62, pathW.startYaw, ss(seg(t, T(227) + .08, tW0)));
      S = R6.stand(wk.G, posW(t), yaw, t, { seed: 3 });
      S.lean = .02 + .36 * ss(seg(t, T(226), T(227))) * (1 - ss(seg(t, T(227) + .14, tW0)));
      look = t < T(200) ? at(-7, 1.4, .9).toArray() : t < T(214) ? at(-6, 1.1, .4).toArray() : at(.7, .97, .05).toArray();
      // s13: she shows the whole line with her arm, from the infeed toward herself
      const kp = ss(seg(t, T(202) - .18, T(202) + .12)) * (1 - ss(seg(t, T(210), T(212))));
      if (kp > 0) { const tg = at(lerp(-8.5, -1.5, ss(seg(t, T(202), T(206)))), lerp(1.2, 1.0, ss(seg(t, T(202), T(206)))), .2).toArray();
        S = A.over(S, A.point(tg, { side: 'R', k: kp })); look = tg; }
    } else if (t < tW1) { S = R6.walk(wk.G, pathW, pathW.len * trap(seg(t, tW0, tW1)), { stride: .86 }); look = undefined; }
    else if (t >= tWc0 && t < tWc1) { S = R6.walk(wk.G, pathWc, pathWc.len * trap(seg(t, tWc0, tWc1)), { stride: .7 }); look = Wv(cartonL(t)).toArray(); }
    else {
      const yaw = t < tWc0 ? lerp(pathW.endYaw, 2.0, ss(seg(t, tW1, tW1 + .3))) : lerp(pathWc.endYaw, 1.85, ss(seg(t, tWc1, tWc1 + .4)));
      S = R6.stand(wk.G, posW(t), yaw, t, { seed: 3 }); const c = Wv(cartonL(t));
      look = c.clone().add(V(0, .05, 0)).toArray();
      // s17: thumbs-up and a nod beside him
      const up = ss(seg(t, T(263) + .08, T(264) + .1));
      if (up > 0) { S.hands = { ...(S.hands || {}), L: { mix: [A.REST, { chest: [.32, .2, .1], kind: 'fist', palmB: [0, 0, -1] }, up] } }; S = A.over(S, A.nod(seg(t, T(264), tEnd - .03), { n: 1, amp: .26 })); }
      if (t > T(258)) look = t < tPick ? cartonEggW(t).toArray() : t < T(263) + .14 ? EGG_UP.toArray() : camAt(t).slice(0, 3);
    }
    wk.draw({ ...S, ...eWk(t), lookAt: look, on: !castOff(t) }, { t });
    return S;
  }

  // ── traveller ──
  function traveller(t) {
    let S, look;
    if (t >= tVa - .3 && t < tVb) {
      if (t < tVa) { S = R6.stand(voy.G, posV(t), lerp(2.4, pathV0.startYaw, ss(seg(t, tVa - .3, tVa))), t, { seed: 6 }); }
      else S = R6.walk(voy.G, pathV0, pathV0.len * trap(seg(t, tVa, tVb)), { stride: .8 });
      look = at(.5, .97, 0).toArray();
    } else if (t < tV0) {
      const yaw = t < tVa ? 2.4 : t < tV0 - .35 ? lerp(pathV0.endYaw, 2.5, ss(seg(t, tVb, tVb + .3))) : lerp(2.5, pathV.startYaw, ss(seg(t, tV0 - .35, tV0)));
      S = R6.stand(voy.G, posV(t), yaw, t, { seed: 6 });
      look = t < T(200) ? at(-7, 1.6, .8).toArray() : t < T(214) ? at(lerp(-8, -1, ss(seg(t, T(200), T(213)))), 1.0, 0).toArray() : t < T(228) ? at(.7, .97, 0).toArray() : at(3.2, 1.0, .3).toArray();
      S.lean = .02 - .07 * ss(seg(t, T(196), T(196) + .2)) * (1 - ss(seg(t, T(199), T(200))));   // he pulls back on "découvres"
    } else if (t < tV1) { S = R6.walk(voy.G, pathV, pathV.len * trap(seg(t, tV0, tV1)), { stride: .8 }); look = undefined; }
    else if (t >= tVd0 && t < tVd1) { S = R6.walk(voy.G, pathVd, pathVd.len * trap(seg(t, tVd0, tVd1)), { stride: .6 }); look = labelW(t).toArray(); }
    else {
      const yaw = t < tVd0 ? lerp(pathV.endYaw, 1.0, ss(seg(t, tV1, tV1 + .4))) : lerp(pathVd.endYaw, 1.55, ss(seg(t, tVd1, tVd1 + .3)));
      S = R6.stand(voy.G, posV(t), yaw, t, { seed: 6 });
      look = t < T(250) ? labelW(t).toArray() : t < T(255) ? at(7.42, 1.45, -.245).toArray() : t < T(258) - .05 ? labelW(t).toArray() : t < tPick ? cartonEggW(t).toArray() : t < T(263) + .14 ? EGG_UP.toArray() : camAt(t).slice(0, 3);
      // s17: opens the lid himself, goes into the carton, takes an egg, raises it above his head
      const kH = ss(seg(t, T(257) + .12, T(258) - .02)), toEgg = ss(seg(t, T(258) + .32, T(261) - .02)), raise = ss(seg(t, tRaise, T(264) + .06));
      if (kH > 0) { const l = lidEdge(t, .05), e = cartonEggW(Math.min(t, tPick));
        const lidG = { grip: [l.x, l.y + .015, l.z], kind: 'grip' }, pick = { grip: [e.x, e.y + .03, e.z], kind: 'grip' }, high = { head: [.35, 1.0, 2.05], kind: 'grip', palmB: [0, 0, -1] };
        const tgt = raise > 0 ? { mix: [pick, high, raise] } : toEgg > 0 ? { mix: [lidG, pick, toEgg] } : lidG;
        S.hands = { R: { mix: [A.REST, tgt, kH] } }; S.lean = .14 * kH * (1 - raise); }
    }
    voy.draw({ ...S, ...eVoy(t), lookAt: look, on: !castOff(t) }, { t });
    return S;
  }

  let shown = true;
  const vis = (o, on) => { (o.group || o).visible = on; };
  function update(ts, tc) {
    const t = tc;
    P.state(); P.set({ t: ts, hit: HIT, stamp: STAMP });
    place(ctx, camAt(ts));
    // carton, sign
    box.group.position.copy(Wv(cartonL(t))); box.group.rotation.set(0, 0, 0);
    box.set({ open: openAt(t), glow: .9 * ss(seg(t, T(246), T(246) + .35)) });
    // on "périmé" it stands behind the label; when it flips to CRU it hops left of the carton (never in front of a face) and grows
    const hop = ss(seg(t, T(255) + .02, T(255) + .44)), sp = SIGN_P.clone().lerp(SIGN_F, hop); sp.y += .14 * Math.sin(PI * hop);
    sign.group.position.copy(Wv(sp)); sign.group.rotation.set(0, lerp(0, .2, hop), 0); sign.group.scale.setScalar(lerp(.4, .7, hop));
    sign.set({ k: seg(t, T(250), T(250) + .45), strike: ss(seg(t, T(252) + .05, T(252) + .3)), side: seg(t, T(255) + .02, T(255) + .44), t: ts });
    vis(sign, t >= T(250));
    box.eggs[EGG_I].visible = t < tPick;
    lift.visible = shown && t >= tL0 - .12 && t < tL1; if (lift.visible) { lift.position.copy(Wv(cartonL(t))); }
    // characters: out of the lift and sign shots entirely (56.4-58.8 s)
    worker(t);
    traveller(t);
    // the egg he holds sits in his fingers (after the draw: the palm of time t)
    egg.visible = t >= tPick;
    if (t >= tPick) { const sc = lerp(.9, 2.0, ss(seg(t, tRaise, T(264) + .06)));   // grows while raised so it reads on a phone
      egg.scale.setScalar(sc); const pa = voy.palm('R'); if (pa) egg.position.copy(pa).add(V(0, .045 * sc, 0)); egg.rotation.set(0, 0, 0); }
    focus(ctx, FT, tc, camAt(tc));
  }

  return {
    t0, t1: tEnd, camAt, update, P,
    show(on) { shown = on; P.group.visible = on; lift.visible = on; for (const f of [wk, voy]) f.mesh.visible = on; vis(box, on); vis(sign, on); egg.visible = on; },
    subjects(t) { return [
      { name: 'ouvrière', head: wk.J.Hc, feet: posW(t), face: wk.J.F, key: (t >= T(200) && t < T(214)) || (t >= T(226) && t < T(228)), plant: { L: null, R: null } },
      { name: 'voyageur', head: voy.J.Hc, feet: posV(t), face: voy.J.F, key: (t >= T(197) && t < T(200)) || t >= T(258) + .2, plant: { L: null, R: null } }]; },
  };
}
