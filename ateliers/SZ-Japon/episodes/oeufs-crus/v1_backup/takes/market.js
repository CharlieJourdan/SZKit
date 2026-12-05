// takes/market.js: take 2 of "oeufs-crus": the supermarket egg aisle (s7-s12, up to word 193), one continuous camera from a white egg on the shelf to a white egg in his carton.
// build(ctx, K) -> { t0, t1, camAt(t) world, update(ts, tc), subjects(t), contacts(t), show(on) }   K = { F (food factories) }
// All times are word times (L.T / L.T1). Local market frame (sets/market.js): aisle along X, egg wall on +Z (shelf fronts z = 1.1), fridges on -Z, the camera looks toward +X.
// Egg 7 of a carton (front row, middle) is the egg we come out of (the shelf carton he later takes) and the egg we go into (the same carton, open, in his hands).
import * as THREE from 'three';
import * as L from '../core/layout.js';
import { spline, seg, ss, focusTrack, focus, place } from '../core/cam.js';
import * as R6 from '../cast/figure.js';
import * as A from '../cast/acting.js';
import { CAST_OEUFS as C, exOf } from '../cast/costumes_oeufs.js';

const T = L.T, T1 = L.T1, PI = Math.PI, lerp = (a, b, u) => a + (b - a) * u, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const bump = (x, a, b) => x <= a || x >= b ? 0 : Math.sin(PI * (x - a) / (b - a));
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0);
const fwd = yaw => V(Math.cos(yaw), 0, Math.sin(yaw)), leftOf = yaw => V(Math.sin(yaw), 0, -Math.cos(yaw));   // rig convention: yaw 0 = +X, + toward +Z; left = Y x F
const qBasis = (X, Y) => { const Z = V().crossVectors(X, Y).normalize(); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X.clone().normalize(), Y.clone().normalize(), Z)); };
const qAxis = (ax, a) => new THREE.Quaternion().setFromAxisAngle(ax.clone().normalize(), a);
const slerp = (a, b, u) => a.clone().slerp(b, u);

export async function build(ctx, K) {
  const MK = await import('../sets/market.js'), M = await MK.build(ctx), CT = await import('../props/carton.js'), CB = await CT.build(ctx), BB = await (await import('../props/bubble.js')).build(ctx);
  const at = (x, y, z) => M.at(x, y, z), W = v => M.at(v.x, v.y, v.z), O = M.at(0, 0, 0), Lc = w => w.clone().sub(O);   // local <-> world (pure translation)
  const add = o => { ctx.scene.add(o.group || o); return o; };
  const t0 = T(113) - .1, t1 = T(193), tE = T(193) - .15;                  // white egg wipe at both ends; the egg fills the frame by tE
  M.hide(true);                                                            // the shelf instance of the pick carton is replaced by the hero carton for the whole take

  // ── cast ──
  const voy = R6.make(ctx, C.voyageur), oba = R6.make(ctx, C.obasan), sal = R6.make(ctx, C.salaryman);
  const ET = (def, keys, seed) => R6.exprTrack(keys.map(k => [k[0], typeof k[1] === 'string' ? exOf(def, k[1], R6.EX) : k[1], k[2]]), seed);
  const JAW = { wide: 1, browA: 1, browY: .24, browTilt: -.3, smile: 0, mopen: 1, mw: .15 };               // jaw dropped (w124)
  const eVoy = ET(C.voyageur, [[0, 'calm'], [T(117), 'smile', .25], [T(121), 'surprise', .15], [T(124), JAW, .12], [T(126), 'calm', .3], [T(128), 'think', .2], [T(134), 'think', .2],
    [T(136) + .1, 'deadpan', .2], [T(139), 'think', .25], [T(146), 'think', .2], [T(149), 'deadpan', .25], [T(155), 'think', .2], [T(166), 'deadpan', .25], [T(170), 'worry', .2],
    [T(173), 'surprise', .12], [T(175), 'calm', .3], [T(181), 'think', .25], [T(185), 'think', .2], [T(187), 'calm', .25], [T(189), 'think', .2]], 5);
  const eOba = ET(C.obasan, [[0, 'calm'], [T(180), 'smile', .25], [T(183), 'calm', .3]], 7);
  const eSal = ET(C.salaryman, [[0, 'calm'], [T(183), 'smile', .25], [T(186), 'calm', .3]], 9);

  // ── props ──
  const hero = add(CB.make()), cOba = add(CB.make()), cSal = add(CB.make()), bub = add(BB.bubble()), qm = add(BB.qmark());
  const redM = new THREE.MeshStandardMaterial({ color: '#b0302c', roughness: .38, metalness: 0 });
  // simple red hand basket hanging from its handle: origin = top of the handle, long side along local X, body below
  const mkBasket = () => { const g = new THREE.Group(), h = .24, y0 = -.37, bx = (w, hh, d, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, hh, d), redM); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; g.add(m); };
    bx(.38, .014, .25, 0, y0 + .007, 0); for (const s of [-1, 1]) { bx(.42, h, .012, 0, y0 + h / 2, s * .14); bx(.012, h, .28, s * .21, y0 + h / 2, 0); }
    for (const s of [-1, 1]) { const tb = new THREE.Mesh(new THREE.TorusGeometry(.15, .01, 8, 20, PI), redM); tb.position.set(0, y0 + h, s * .035); tb.scale.y = .85; tb.castShadow = true; g.add(tb); }
    g.userData.bottom = y0 + .014; return add(g); };
  const bOba = mkBasket(), bSal = mkBasket();
  const eggLamp = new THREE.PointLight(0xfff1dc, 0, 1.6, 2); ctx.scene.add(eggLamp);   // the opening egg is white under the wipe (the neons are still off): faded out by T(117)

  // ── the hero: walk in (s7), stand at H; body yaw track (unwrapped radians) ──
  const P0 = V(4.4, 0, -.3), H = V(.42, 0, .52), walkLen = P0.distanceTo(H), yArr = Math.atan2(H.z - P0.z, H.x - P0.x);
  const tW0 = T(113) + .05, tW1 = T(123), YF = 3.4;                  // YF: facing the camera side (three-quarter) while he examines the carton
  const yawV = t => { let y = yArr; y = lerp(y, 2.15, ss(seg(t, T(125) + .1, T(127) + .1))); y = lerp(y, YF, ss(seg(t, T(128) + .3, T(130) + .2))); return y; };
  const vPath = s => W(P0.clone().lerp(H, cl(s / walkLen))).toArray();

  // ── the hero carton: a pure function of time -> { o (world origin = centre of the bottom), q, centre } ──
  const an = M.anchors, qShelf = new THREE.Quaternion().setFromEuler(new THREE.Euler(...an.pickRot, 'XYZ')), oShelf = V(...an.pickBase);
  const HALF = V(0, .05, 0), EGG7 = CT.EGG(7), EAX = .17;
  const qCar = y => qBasis(leftOf(y), UP);                                // carried: long axis across his body, lid up, hinge toward him, label reads from the front
  const qArm = y => qBasis(fwd(y), UP);                                   // under the left arm: long axis forward
  const chestC = y => H.clone().addScaledVector(fwd(y), .36).add(V(0, 1.08, 0));
  const faceC = y => H.clone().addScaledVector(fwd(y), .42).addScaledVector(leftOf(y), .05).add(V(0, 1.28, 0));
  const highC = y => H.clone().addScaledVector(fwd(y), .4).add(V(0, 1.3, 0));                     // s11-s12: chest/chin height, tilted toward the camera
  const armC = y => H.clone().addScaledVector(leftOf(y), .3).addScaledVector(fwd(y), .36).add(V(0, .98, 0));   // at his left side, held by the back end, sticking forward
  const cShelf = oShelf.clone().add(HALF.clone().applyQuaternion(qShelf));
  // phases: shelf (< w128) · lift to the chest (w128-w130) · turns it (w130-w133) · flips it upside down (w134) · raises it, bottom toward him, label to the camera (w135-w145) ·
  //   under the left arm (s9-s11) · back in front of the chest (w183-w185) · the lid opens (w187)
  function cartonAt(t) {
    const y = yawV(t), F = fwd(y), Lv = leftOf(y); let c, q, hold = 'shelf';
    if (t < T(128)) { c = cShelf.clone(); q = qShelf.clone(); }
    else if (t < T(146)) {
      const u = ss(seg(t, T(128), T(130))); c = cShelf.clone().lerp(chestC(y), u); c.y += .06 * bump(u, 0, 1); q = slerp(qShelf, qCar(y), u); hold = u < .55 ? 'left' : 'two';
      if (t >= T(130)) { const s = .55 * Math.sin(2 * PI * seg(t, T(130), T(134))); q = qAxis(UP, s).multiply(qCar(y)); }
      if (t >= T(134)) { const a1 = PI * ss(seg(t, T(134), T(134) + .55)), a2 = -PI / 2 * ss(seg(t, T(135) + .2, T(138))), wig = .05 * Math.sin(t * 2.3) * ss(seg(t, T(138), T(139)));
        q = qAxis(Lv, a1 + a2 + wig).multiply(qCar(y)); c = chestC(y).lerp(faceC(y), ss(seg(t, T(135) + .2, T(138)))); c.y += .008 * Math.sin(t * 1.7); }
    } else if (t < T(183)) { const u = ss(seg(t, T(146), T(146) + .6)), qF = qAxis(Lv, PI / 2).multiply(qCar(y)); c = faceC(y).lerp(armC(y), u); c.y += .05 * bump(u, 0, 1); q = slerp(qF, qArm(y), u); hold = u < .5 ? 'two' : 'arm'; }
    else { const u = ss(seg(t, T(183), T(185))); c = armC(y).lerp(highC(y), u); q = slerp(qArm(y), qAxis(Lv, .35).multiply(qCar(y)), u); hold = u < .4 ? 'arm' : 'two'; }
    const o = c.clone().sub(HALF.clone().applyQuaternion(q));
    return { o, q, c, hold, X: V(1, 0, 0).applyQuaternion(q), open: ss(seg(t, T(187) + .06, T(188) + .2)) };
  }
  const eggAt = t => { const P = cartonAt(t); return P.o.clone().add(EGG7.clone().applyQuaternion(P.q)); };
  // lid tab (front edge) in carton-local coordinates for an open value: the lid turns about the hinge line (y .048, z -.075) by open * 120 deg
  const tabLocal = op => { const th = op * PI * 2 / 3, r = .157; return V(0, CT.DIM.hingeY + r * Math.sin(th), CT.DIM.hingeZ + r * Math.cos(th)); };

  // ── shoppers (s11): walk in from the far end with a carton, drop it into the basket without looking twice, walk on to the fridges ──
  const SH = [
    { p: oba, e: eOba, c: cOba, b: bOba, A: V(9.6, 0, -.75), B: V(2.8, 0, -.72), Cc: V(2.0, 0, -1.15), tA: T(155), tB: T(180) - .15, tD: T(181), tC: T(182) + .15, seed: 2, hy: .9, bh: .74, hf: .36 },
    { p: sal, e: eSal, c: cSal, b: bSal, A: V(9.8, 0, .3), B: V(2.3, 0, .42), Cc: V(1.5, 0, -.95), tA: T(152), tB: T(176), tD: T(184), tC: T(185) + .3, seed: 3, hy: .97, bh: .8, hf: .28 } ];
  function shopper(sp, t) {
    const lAB = sp.A.distanceTo(sp.B), lBC = sp.B.distanceTo(sp.Cc), yAB = Math.atan2(sp.B.z - sp.A.z, sp.B.x - sp.A.x), yBC = Math.atan2(sp.Cc.z - sp.B.z, sp.Cc.x - sp.B.x), dC = 1.25;
    let S, yaw, pos;
    if (t < sp.tB) { const s = lAB * cl((t - sp.tA) / (sp.tB - sp.tA)); S = R6.walk(sp.p.G, q => W(sp.A.clone().lerp(sp.B, cl(q / lAB))).toArray(), s, { stride: .62 }); yaw = yAB; pos = sp.A.clone().lerp(sp.B, cl(s / lAB)); }
    else if (t < sp.tC) { yaw = lerp(yAB, yAB + Math.atan2(Math.sin(yBC - yAB), Math.cos(yBC - yAB)), ss(seg(t, sp.tC - .45, sp.tC))); pos = sp.B.clone(); S = R6.stand(sp.p.G, W(pos).toArray(), yaw, t, { seed: sp.seed }); }
    else { const s = lBC * ss(cl((t - sp.tC) / dC)); S = R6.walk(sp.p.G, q => W(sp.B.clone().lerp(sp.Cc, cl(q / lBC))).toArray(), Math.min(s, lBC - .001), { stride: .55 }); yaw = yBC; pos = sp.B.clone().lerp(sp.Cc, cl(s / lBC)); }
    const F = fwd(yaw), Lv = leftOf(yaw), sw = Math.sin(t * 7.3 + sp.seed) * .012 * (t < sp.tB || t > sp.tC ? 1 : 0);
    const hb = pos.clone().addScaledVector(Lv, .25).addScaledVector(F, .14 + sw).add(V(0, sp.bh, 0));                       // basket handle (left hand)
    const qb = qBasis(F, UP), qc = qBasis(Lv, UP), bin = hb.clone().add(V(0, sp.b.userData.bottom + .012, 0));        // carton bottom centre inside the basket
    const hand = pos.clone().addScaledVector(F, sp.hf).addScaledVector(Lv, -.04).add(V(0, sp.hy, 0));                     // carton centre held in front (right hand)
    // the carton goes from the hand to just above the basket (tD - .42 -> tD - .1), the hand lets go, it drops in (tD - .1 -> tD)
    const tRel = sp.tD - .1, u = ss(seg(t, sp.tD - .42, tRel)), qIn = qBasis(F, UP), above = bin.clone().add(V(0, .22, 0)).addScaledVector(Lv, -.15).addScaledVector(F, .02);
    const cq = slerp(qc, qIn, u), cIn = bin.clone().add(HALF.clone().applyQuaternion(qIn));
    let cc = hand.clone().add(HALF.clone().applyQuaternion(qc)).lerp(above.clone().add(HALF.clone().applyQuaternion(qIn)), u); cc.y += .06 * bump(u, 0, 1);
    if (t > tRel) { const f = cl((t - tRel) / (sp.tD - tRel)); cc = cc.lerp(cIn, f * f); }
    const co = cc.clone().sub(HALF.clone().applyQuaternion(cq)), cX = V(1, 0, 0).applyQuaternion(cq), gripR = cc.clone().addScaledVector(cX, -EAX);
    S.hands = { ...(S.hands || {}), L: { grip: W(hb).toArray(), kind: 'grip' } };
    const rel = ss(seg(t, tRel, tRel + .5)), gR = { grip: W(t < tRel ? gripR : above.clone().add(HALF).addScaledVector(F, -EAX)).toArray(), kind: t < tRel ? 'grip' : 'open' };
    S.hands.R = t < tRel ? gR : { mix: [gR, S.hands.R || A.REST, rel] };
    S.on = t >= sp.tA;
    return { S, yaw, pos, hb, qb, co, cq, look: t > sp.tD - .6 && t < sp.tD + .4 ? bin : pos.clone().addScaledVector(F, 3).add(V(0, 1.3, 0)), grip: t < tRel ? gripR : null };
  }

  // ── camera (local keys -> world) ──
  const k = (t, x, y, z, tx, ty, tz, fov) => { const p = at(x, y, z), q = at(tx, ty, tz); return [t, p.x, p.y, p.z, q.x, q.y, q.z, fov]; };
  const kv = (t, p, q, fov) => k(t, p.x, p.y, p.z, q.x, q.y, q.z, fov);
  const e0 = Lc(W(oShelf.clone().add(EGG7.clone().applyQuaternion(qShelf))));     // local centre of egg 7 on the shelf
  const tL = T(184) + .1, Ls = V(-1.55, 1.62, -1.12), LsT = V(.9, 1.25, .3);       // start of the push into the egg (continues the s11 key)
  const cam = spline([
    kv(t0, e0.clone().add(V(-.01, .012, -.118)), e0, 22),                         // image 0: the shelf egg fills the frame (under the white wipe)
    kv(T(115), e0.clone().add(V(-.1, .01, -.6)), e0.clone().add(V(0, -.005, 0)), 30),   // pull back: the carton among the cartons
    k(T(117) + .3, -.4, 1.35, -.7, 2.0, 1.25, .1, 50),                         // "supermarché": the aisle, he walks in from the far end (lights off)
    k(T(120), -1.5, 1.48, -1.0, 2.0, 1.3, .25, 52),
    k(T(122), -2.1, 1.74, -1.1, 1.0, 1.62, .95, 56),                             // the neon rows switch on; the camera rises along the shelves
    k(T(124), -2.8, 2.35, -1.15, .6, 1.85, 1.35, 58),                           // "d'œufs": the whole wall up to the ceiling, him small on the left (above the caption band)
    k(T(126), -2.65, 1.95, -1.2, .45, 1.55, .8, 56),                            // down to him
    k(T(128), -2.85, 1.66, -.8, .3, 1.3, .7, 54),                              // he takes a carton
    k(T(134), -2.3, 1.55, -1.45, .58, 1.32, .55, 50),                            // slow push on the carton (mostly by the lens: he stays <= ~18 %)
    k(T(141), -2.75, 1.52, -.66, .12, 1.34, .46, 49),                          // the label faces the camera
    k(T(145) + .15, -2.78, 1.5, -.56, .1, 1.34, .45, 48.5),
    k(T(148), -2.6, 1.6, -1.32, .3, 1.42, .5, 50),                              // s9: slight arc back
    k(T(151), -2.6, 1.72, -1.2, .35, 1.52, .6, 54),
    k(T(155), -2.35, 1.86, -.92, .3, 1.58, .72, 56),                            // s10: rises to the bubble
    k(T(158), -2.4, 2.0, -.8, .28, 1.62, .78, 58),
    k(T(166), -2.25, 2.2, -.2, .3, 1.72, .82, 57),
    k(T(172), -2.05, 2.25, -.05, .3, 1.76, .82, 56),
    k(T(174), -2.2, 1.8, -.88, .8, 1.4, .3, 54),                                // s11: back down, arc toward the shoppers
    k(T(181), -1.75, 1.62, -1.25, 2.3, 1.25, -.4, 48),                          // the lady drops her carton
    k(T(184), -1.6, 1.6, -1.2, 1.0, 1.25, .3, 50),                              // the man drops his, he and his carton on the right
    kv(tL, Ls, LsT, 50),
  ], true);
  // s12: push into egg 7 of his (open) carton: direction swings from the s11 view to above-front, distance 2.3 m -> 0.12 m by tE (log-space, easing in), fov 50 -> 22
  const lock = t => {
    const eg = eggAt(t), F = fwd(YF), u = cl((t - tL) / (tE - tL)), w = Math.pow(u, 2.2);
    const s0 = Ls.clone().sub(eggAt(tL)), d0 = s0.length(), d1 = .12, d = t > tE ? lerp(d1, .105, cl((t - tE) / (t1 - tE))) : d0 * Math.pow(d1 / d0, w);
    const dEnd = F.clone().multiplyScalar(Math.cos(.5)).add(V(0, Math.sin(.5), 0)).normalize(), dir = s0.normalize().lerp(dEnd, ss(seg(t, tL, tE - .25))).normalize();
    const p = eg.clone().addScaledVector(dir, d), tg = LsT.clone().lerp(eg, ss(seg(t, tL, tL + .55)));
    const fov = lerp(50, 22, ss(seg(t, tL + .15, tE)));
    return [...W(p).toArray(), ...W(tg).toArray(), fov];
  };
  // s8 detail: the date label in his hands, straight on, 1.25 -> 1.1 m, fov 32 -> 29 (digits >= 80 px, label at ~45 % of the height); blended in over w135-w138, out for the shrug (w146-w148)
  const wDet = t => ss(seg(t, T(135) + .1, T(138) + .1)) * (1 - ss(seg(t, T(145) + .25, T(148) + .15)));
  const labelAt = t => { const P = cartonAt(t); return P.o.clone().add(V(0, .1, 0).applyQuaternion(P.q)); };
  const det = t => { const lb = labelAt(t), d = lerp(1.25, 1.1, seg(t, T(138), T(145))), dir = fwd(YF + .2).add(V(0, .1, 0)).normalize();
    const p = lb.clone().addScaledVector(dir, d), tg = lb.clone().add(V(0, -.03, 0)); return [...W(p).toArray(), ...W(tg).toArray(), lerp(32, 29, seg(t, T(138), T(145)))]; };
  const camAt = t => { if (t >= tL) return lock(t); const a = cam(t), w = wDet(t); if (w <= 0) return a; const b = det(t); return a.map((x, i) => lerp(x, b[i], w)); };

  // ── focus ──
  const headOf = p => () => (p.J && p.J.Hc ? p.J.Hc.toArray() : W(H.clone().add(V(0, 1.58, 0))).toArray());
  const FT = focusTrack([
    [t0, W(e0).toArray(), { look: 'close' }], [T(117), headOf(voy), { pull: .5 }], [T(121), at(.9, 1.5, 1.1).toArray(), { pull: .5, look: 'wide' }],
    [T(125), headOf(voy), { pull: .4 }], [T(128), t => W(cartonAt(t).c).toArray(), { pull: .4 }], [T(136), t => W(labelAt(t)).toArray(), { pull: .5, look: 'close' }],
    [T(146), headOf(voy), { pull: .4 }], [T(158), t => bub.group.position.clone().add(new THREE.Vector3(0, .95, 0)).toArray(), { pull: .5 }], [T(173), headOf(voy), { pull: .4 }],
    [T(176), headOf(oba), { pull: .6 }], [T(182), headOf(sal), { pull: .5 }], [T(185), t => W(cartonAt(t).c).toArray(), { pull: .4, look: 'close' }],
    [T(187), t => W(eggAt(t)).toArray(), { pull: .5, look: 'close' }],
  ]);
  const LAMP = 1.2;
  const lit = t => 5 * seg(t, T(121) - .05, T(123));

  // contacts of the last update (palm <-> grip), for the frame check
  let CTS = [], LAST = [];
  function update(ts, tc) {
    const t = tc; CTS = [];
    M.state(); M.set({ t: ts, lit: lit(t) });
    eggLamp.position.copy(W(e0.clone().add(V(-.06, .1, -.28)))); eggLamp.intensity = LAMP * (1 - ss(seg(t, T(115), T(117))));
    const C0 = camAt(ts); place(ctx, C0);
    const camP = V(C0[0], C0[1], C0[2]);

    // ── hero carton ──
    const P = cartonAt(t), y = yawV(t), F = fwd(y), Lv = leftOf(y);
    hero.group.position.copy(W(P.o)); hero.group.quaternion.copy(P.q); hero.set({ open: P.open, glow: 0 });
    const endL = P.c.clone().addScaledVector(P.X, EAX), endR = P.c.clone().addScaledVector(P.X, -EAX);   // carried: +X = his left

    // ── shoppers ──
    const shp = SH.map(sp => { const r = shopper(sp, t); sp.p.draw({ ...r.S, ...sp.e(t), lookAt: W(r.look).toArray() }, { t });
      sp.b.position.copy(W(r.hb)); sp.b.quaternion.copy(r.qb); sp.c.group.position.copy(W(r.co)); sp.c.group.quaternion.copy(r.cq); sp.c.set({ open: 0 }); sp.b.visible = sp.c.group.visible = r.S.on;
      if (r.grip) CTS.push({ name: sp.p.def.name + ' hand R ↔ carton', a: 'paR', b: r.grip, who: sp.p }); return r; });
    LAST = shp;
    // ── the hero ──
    let S;
    if (t < tW1) S = R6.walk(voy.G, vPath, walkLen * ss(seg(t, tW0, tW1)), { stride: .66 });
    else { S = R6.stand(voy.G, W(H).toArray(), y, t, { seed: 4 }); S.hands = { L: A.REST, R: A.REST }; }
    let look = W(H.clone().addScaledVector(fwd(yArr), 3).add(V(0, 1.4, .4))).toArray();
    if (t >= T(120)) look = at(-.8, 3.0 + .3 * ss(seg(t, T(121), T(124))), .7).toArray();                  // the lights switch on above him: head back
    if (t >= T(120) && t < T(125) + .2) S.lean = (S.lean || 0) - .1 * ss(seg(t, T(121), T(123)));
    if (t >= T(125)) look = W(P.c).toArray();
    // reach and take (left hand), then both hands on the ends; under the left arm (s9-s11); right hand lifts the lid (w187)
    const gL = { grip: W(endL).toArray(), kind: 'grip' }, gR = { grip: W(endR).toArray(), kind: 'grip' };
    if (t >= T(126) + .2 && t < T(128)) S.hands.L = { mix: [A.REST, gL, ss(seg(t, T(126) + .2, T(128)))] };
    if (t >= T(128) && P.hold !== 'arm') { S.hands.L = gL; CTS.push({ name: 'hand L ↔ carton', a: 'paL', b: endL }); }
    if (P.hold === 'two' && t < T(146) + .6) { S.hands.R = t < T(130) ? { mix: [A.REST, gR, ss(seg(t, T(128) + .25, T(129) + .1))] } : gR; if (t > T(129) + .1 && t < T(146)) CTS.push({ name: 'hand R ↔ carton', a: 'paR', b: endR }); }
    if (P.hold === 'arm') { const fe = P.c.clone().addScaledVector(P.X, -(EAX - .03)).add(V(0, -.03, 0)); S.hands.L = { grip: W(fe).toArray(), kind: 'grip' }; CTS.push({ name: 'hand L ↔ carton (arm)', a: 'paL', b: fe }); }
    if (t >= T(183) && t < T(187)) { const u = ss(seg(t, T(183) + .3, T(185))); S.hands.R = { mix: [A.REST, gR, u] }; if (u > .99) CTS.push({ name: 'hand R ↔ carton', a: 'paR', b: endR }); }
    if (t >= T(187)) { // right hand: to the lid tab, lifts it, back to the right end
      const tab = P.o.clone().add(tabLocal(P.open).applyQuaternion(P.q)), toTab = ss(seg(t, T(187) - .25, T(187) + .06)), back = ss(seg(t, T(188) + .25, T(189) + .2));
      const gT = { grip: W(tab.clone().add(V(0, .015, 0))).toArray(), kind: 'grip' };
      S.hands.R = back > 0 ? { mix: [gT, gR, back] } : { mix: [gR, gT, toTab] };
    }
    if (t >= T(146) && t < T(152)) {                                                                       // s9: shrug with the free right hand, shoulders up, head tilt
      const w = bump(t, T(146) + .1, T(149) + .2), sh = Math.min(1, 1.6 * w);
      S.hands.R = { mix: [S.hands.R || A.REST, { chest: [.3, .34, -.22], kind: 'open', palmB: [0, -.2, 1] }, sh] }; S.bob = (S.bob || 0) + .03 * sh; S.head = { ...(S.head || {}), tilt: .16 * sh };
      look = camP.toArray(); if (t > T(148) + .1) look = at(-1.6, 1.75, -.4).toArray();
    }
    if (t >= T(152) && t < T(173)) { look = at(-1.4, 2.25, -.45).toArray(); if (t > T(170)) look = camP.toArray(); }                 // s10: thinking, eyes up; winces at the camera
    if (t >= T(152)) S = A.react(S, 'duck', t, T(172) + .05, { k: .45 });
    if (t >= T(173) && t < T(185)) look = t < T(182) ? headOf(oba)() : headOf(sal)();                     // s11: watches the lady, then the man
    if (t >= T(185)) look = W(P.c).toArray();
    voy.draw({ ...S, ...eVoy(t), lookAt: look }, { t });


    // ── thought bubble (s10) above his head, facing the camera; the "?" (s11) above his carton ──
    const hp = H.clone().add(V(0, 1.6, 0)), hw = W(hp);
    bub.group.position.copy(hw); bub.group.rotation.set(0, Math.atan2(camP.x - hw.x, camP.z - hw.z), 0);
    const kb = t < T(173) ? cl((t - T(155) + .05) / .6) : 1 - cl((t - T(173)) / .16);
    bub.set({ k: kb, page: ss(seg(t, T(170) - .1, T(170) + .3)), cross: seg(t, T(172), T1(172)), t });
    bub.group.visible = kb > .001;
    const qp = W(P.c.clone().addScaledVector(Lv, .3).addScaledVector(F, .05).add(V(0, .1 + .12 * ss(seg(t, T(186), T(186) + .5)), 0)));
    qm.group.position.copy(qp); qm.group.rotation.set(0, Math.atan2(camP.x - qp.x, camP.z - qp.z), 0);
    const kq = t < T(188) ? cl((t - T(186)) / .45) : 1 - cl((t - T(188)) / .25); qm.set({ k: kq, t }); qm.group.visible = kq > .001;

    focus(ctx, FT, tc, camAt(tc));
  }

  const parts = () => [hero.group, cOba.group, cSal.group, bub.group, qm.group, bOba, bSal];
  return {
    t0, t1, camAt, update, M,
    show(on) { M.group.visible = on; eggLamp.visible = on; for (const f of [voy, oba, sal]) f.mesh.visible = on; for (const g of parts()) g.visible = on; },
    subjects(t) {
      const hk = t >= T(117) && t < T(175) && wDet(t) < .02;   // w136-w146: detail shot of the carton label (the carton is the subject, the head rule does not apply)                                // the hero plays s7-s10 and the start of s11; in the push into the egg (s12) only the egg matters
      return [
        { name: 'voyageur', head: voy.J.Hc, feet: W(H), face: voy.J.F, key: hk, plant: { L: null, R: null } },
        { name: 'dame', head: oba.J.Hc, feet: LAST[0] ? W(LAST[0].pos) : oba.J.P, face: oba.J.F, key: t >= T(180) && t < T(182), plant: { L: null, R: null } },
        { name: 'employé', head: sal.J.Hc, feet: LAST[1] ? W(LAST[1].pos) : sal.J.P, face: sal.J.F, key: t >= T(183) && t < T(185), plant: { L: null, R: null } },
      ];
    },
    contacts(t) { return CTS.map(c => ({ name: c.name, a: (c.who || voy).J[c.a], b: W(c.b), max: .01 })); },
  };
}
