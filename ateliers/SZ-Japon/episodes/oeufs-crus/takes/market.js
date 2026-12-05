// takes/market.js (v2): take "market" of "oeufs-crus", clean cuts: shots 15-19 (T(113) -> T(152)) and 22-23 (T(173) -> T(187)). Not shown between T(152) and T(173) (take "abroad").
//   15 exterior: the supermarket front and its car park (sets/parking_lot.js at LOT_O, light town_mid + its own painted sky), shown ONLY in shot 15 (the aisle set is hidden then)
//   16 wide in the aisle, the neon rows click on · 17 medium, he takes a carton · 18 insert on the label 「賞味期限 12.18」 (v1's detail framing) · 19 close, shrug, the painted "?"
//   22 the lady and the employee drop a carton into their red baskets · 23 medium on the traveller, carton in front of him, he scratches his head, "?" over his head
// build(ctx, K) -> { camAt(t) world, update(ts, tc), subjects(t), contacts(t), show(on), cuts }   K = { F (food factories) }
// All times are word times (L.T). Local market frame (sets/market.js): aisle along X, egg wall on +Z (shelf fronts z = 1.1), fridges on -Z, the cameras look toward +X.
// Car park frame (sets/parking_lot.js LOT): shop front in the plane x = 7 facing +X, entrance z = -1.75, south bay row z 1.7..6.7.
import * as THREE from 'three';
import * as L from '../core/layout.js';
import { seg, ss, focusTrack, focus, place } from '../core/cam.js';
import * as R6 from '../cast/figure.js';
import * as A from '../cast/acting.js';
import { CAST_OEUFS as C, exOf } from '../cast/costumes_oeufs.js';
import { shots } from './shots.js';

const LOT_O = [8000, 0, 4000];   // origin of the car park: far from the other sets (kitchen z -3000, diner -6000, market -9000, plant -12000) and their sky domes (r 3000, camera far 4000)

const T = L.T, T1 = L.T1, PI = Math.PI, lerp = (a, b, u) => a + (b - a) * u, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const bump = (x, a, b) => x <= a || x >= b ? 0 : Math.sin(PI * (x - a) / (b - a));
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0);
const fwd = yaw => V(Math.cos(yaw), 0, Math.sin(yaw)), leftOf = yaw => V(Math.sin(yaw), 0, -Math.cos(yaw));   // rig convention: yaw 0 = +X, + toward +Z; left = Y x F
const qBasis = (X, Y) => { const Z = V().crossVectors(X, Y).normalize(); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X.clone().normalize(), Y.clone().normalize(), Z)); };
const qAxis = (ax, a) => new THREE.Quaternion().setFromAxisAngle(ax.clone().normalize(), a);
const slerp = (a, b, u) => a.clone().slerp(b, u);

export async function build(ctx, K) {
  const MK = await import('../sets/market.js'), M = await MK.build(ctx), CT = await import('../props/carton.js'), CB = await CT.build(ctx), BB = await (await import('../props/bubble.js')).build(ctx);
  const at = (x, y, z) => M.at(x, y, z), W = v => M.at(v.x, v.y, v.z);                                        // market local -> world (pure translation)
  const add = o => { ctx.scene.add(o.group || o); return o; };
  M.hide(true);                                                            // the shelf instance of the pick carton is replaced by the hero carton for the whole take

  // ── shot 15: the car park (sets/parking_lot.js), its sky and sky light (town_mid), a loose trolley in the foreground ──
  const PK = await import('../sets/parking_lot.js'), lot = await PK.build(ctx, { origin: LOT_O }), LW = (x, y, z) => V(LOT_O[0] + x, LOT_O[1] + y, LOT_O[2] + z);
  const sky = await (await import('../world/sky_simple.js')).build(ctx, { state: 'mid' }); sky.dome.position.set(...LOT_O);
  ctx.setState('town_mid', false, true); sky.set('mid'); ctx.scene.environment = null; sky.bake('town_mid');   // the state 'town_mid' is registered by sets/town_kit.js (imported by the lot)
  const hemi = new THREE.HemisphereLight(0xc4ccff, 0x8a6650, 0); ctx.scene.add(hemi);                          // the town's fill light, on only in shot 15
  const trol = PK.trolley(ctx, { full: 0, parent: lot.group }); trol.group.position.set(24.35, 0, 6.05); trol.group.rotation.y = 2.05;
  const LA = V(21.41, 0, 2.39), LB = V(21.87, 0, 4.65), lotLen = LA.distanceTo(LB), lotYaw = Math.atan2(LB.z - LA.z, LB.x - LA.x);   // he crosses the south bays in front of the shop, three-quarter to the camera
  const lotPos = t => LA.clone().lerp(LB, seg(t, T(113) - .2, T(119) + .2)), lotPath = s => { const p = LA.clone().lerp(LB, cl(s / lotLen)); return LW(p.x, p.y, p.z).toArray(); };

  // ── cast ──
  const voy = R6.make(ctx, C.voyageur), oba = R6.make(ctx, C.obasan), sal = R6.make(ctx, C.salaryman);
  const ET = (def, keys, seed) => R6.exprTrack(keys.map(k => [k[0], typeof k[1] === 'string' ? exOf(def, k[1], R6.EX) : k[1], k[2]]), seed);
  const JAW = { wide: 1, browA: 1, browY: .24, browTilt: -.3, smile: 0, mopen: 1, mw: .15 };               // jaw dropped (w124)
  const eVoy = ET(C.voyageur, [[0, 'calm'], [T(114), 'smile', .25], [T(119), 'calm', .05], [T(121), 'surprise', .15], [T(124), JAW, .12], [T(125) + .3, 'calm', .3], [T(128), 'think', .2],
    [T(135) + .3, 'deadpan', .2], [T(138), 'think', .25], [T(147), 'deadpan', .2], [T(160), 'think', .2], [T(184) + .05, 'deadpan', .25]], 5);
  const eOba = ET(C.obasan, [[0, 'calm'], [T(179), 'smile', .25]], 7);
  const eSal = ET(C.salaryman, [[0, 'calm'], [T(176), 'smile', .25]], 9);

  // ── props ──
  const hero = add(CB.make()), cOba = add(CB.make()), cSal = add(CB.make()), qm = add(BB.qmark());
  const redM = new THREE.MeshStandardMaterial({ color: '#b0302c', roughness: .38, metalness: 0 });
  // simple red hand basket hanging from its handle: origin = top of the handle, long side along local X, body below
  const mkBasket = () => { const g = new THREE.Group(), h = .24, y0 = -.37, bx = (w, hh, d, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, hh, d), redM); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; g.add(m); };
    bx(.38, .014, .25, 0, y0 + .007, 0); for (const s of [-1, 1]) { bx(.42, h, .012, 0, y0 + h / 2, s * .14); bx(.012, h, .28, s * .21, y0 + h / 2, 0); }
    for (const s of [-1, 1]) { const tb = new THREE.Mesh(new THREE.TorusGeometry(.15, .01, 8, 20, PI), redM); tb.position.set(0, y0 + h, s * .035); tb.scale.y = .85; tb.castShadow = true; g.add(tb); }
    g.userData.bottom = y0 + .014; return add(g); };
  const bOba = mkBasket(), bSal = mkBasket();

  // ── the hero in the aisle: the last steps of his walk in (shot 16), then he stands at H; body yaw track (unwrapped radians) ──
  const P0 = V(4.4, 0, -.3), H = V(.42, 0, .52), walkLen = P0.distanceTo(H), yArr = Math.atan2(H.z - P0.z, H.x - P0.x);
  const tW0 = T(119) - 1.6, tW1 = T(122) + .1, YF = 3.4;             // YF: facing the camera side (three-quarter) while he examines the carton
  const yawV = t => { let y = yArr; y = lerp(y, 2.62, ss(seg(t, T(125) + .1, T(127) + .1))); y = lerp(y, YF, ss(seg(t, T(128) + .3, T(130) + .2))); return y; };
  const vPath = s => W(P0.clone().lerp(H, cl(s / walkLen))).toArray();

  // ── the hero carton: a pure function of time -> { o (local origin = centre of the bottom), q, c (centre), hold } ──
  const an = M.anchors, qShelf = new THREE.Quaternion().setFromEuler(new THREE.Euler(...an.pickRot, 'XYZ')), oShelf = V(...an.pickBase);
  const HALF = V(0, .05, 0), EAX = .17;
  const qCar = y => qBasis(leftOf(y), UP);                                // carried: long axis across his body, lid up, hinge toward him, label reads from the front
  const qArm = y => qBasis(fwd(y), UP);                                   // under the left arm: long axis forward
  const chestC = y => H.clone().addScaledVector(fwd(y), .36).add(V(0, 1.08, 0));
  const faceC = y => H.clone().addScaledVector(fwd(y), .42).addScaledVector(leftOf(y), .05).add(V(0, 1.28, 0));
  const highC = y => H.clone().addScaledVector(fwd(y), .4).add(V(0, 1.24, 0));                    // shot 23: chest height, tilted toward the camera
  const armC = y => H.clone().addScaledVector(leftOf(y), .3).addScaledVector(fwd(y), .36).add(V(0, .98, 0));   // at his left side, held by the back end, sticking forward
  const cShelf = oShelf.clone().add(HALF.clone().applyQuaternion(qShelf));
  // phases: shelf (< w128) · lift to the chest (w128-w130) · turns it (w130-w131) · flips it upside down (w131, end of shot 17) · raises it, bottom toward him, label to the camera
  //   (w133-w134, start of the insert; the label then faces the camera until w146) · under the left arm (w146, shrug) · [not shown w152-w173] · in front of his chest, tilted (shots 22-23)
  const tFlip = T(131) - .02, tRise0 = T(133) + .05, tRise1 = T(134) + .25, tFront = T(160);
  function cartonAt(t) {
    const y = yawV(t), Lv = leftOf(y); let c, q, hold = 'shelf';
    if (t < T(128)) { c = cShelf.clone(); q = qShelf.clone(); }
    else if (t < T(146)) {
      const u = ss(seg(t, T(128), T(130))); c = cShelf.clone().lerp(chestC(y), u); c.y += .06 * bump(u, 0, 1); q = slerp(qShelf, qCar(y), u); hold = u < .55 ? 'left' : 'two';
      if (t >= T(130)) { const s = .5 * Math.sin(2 * PI * seg(t, T(130), T(131) - .04)); q = qAxis(UP, s).multiply(qCar(y)); }
      if (t >= tFlip) { const a1 = PI * ss(seg(t, tFlip, tFlip + .3)), a2 = -PI / 2 * ss(seg(t, tRise0, tRise1)), wig = .05 * Math.sin(t * 2.3) * ss(seg(t, T(135), T(136)));
        q = qAxis(Lv, a1 + a2 + wig).multiply(qCar(y)); c = chestC(y).lerp(faceC(y), ss(seg(t, tRise0, tRise1))); c.y += .008 * Math.sin(t * 1.7); }
    } else if (t < tFront) { const u = ss(seg(t, T(146), T(146) + .6)), qF = qAxis(Lv, PI / 2).multiply(qCar(y)); c = faceC(y).lerp(armC(y), u); c.y += .05 * bump(u, 0, 1); q = slerp(qF, qArm(y), u); hold = u < .5 ? 'two' : 'arm'; }
    else { c = highC(y); c.y += .006 * Math.sin(t * 1.7); q = qAxis(Lv, .35 + .04 * Math.sin(t * 1.3)).multiply(qCar(y)); hold = 'front'; }
    const o = c.clone().sub(HALF.clone().applyQuaternion(q));
    return { o, q, c, hold, X: V(1, 0, 0).applyQuaternion(q) };
  }
  const labelAt = t => { const P = cartonAt(t); return P.o.clone().add(V(0, .1, 0).applyQuaternion(P.q)); };

  // ── shoppers (shot 22): the last steps down the aisle with a carton, drop it into the basket without looking twice (employee w176, lady w179), walk on to the fridges ──
  const SH = [
    { p: oba, e: eOba, c: cOba, b: bOba, A: V(9.6, 0, -.75), B: V(2.8, 0, -.72), Cc: V(2.0, 0, -1.15), tA: T(176) + .15 - 6, tB: T(176) + .15, tD: T(179), tC: T(180) + .1, seed: 2, hy: .9, bh: .74, hf: .36 },
    { p: sal, e: eSal, c: cSal, b: bSal, A: V(9.8, 0, .3), B: V(2.3, 0, .42), Cc: V(1.5, 0, -.95), tA: T(174) + .1 - 6.2, tB: T(174) + .1, tD: T(176), tC: T(177) + .1, seed: 3, hy: .97, bh: .8, hf: .28 } ];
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
    return { S, yaw, pos, hb, qb, co, cq, look: t > sp.tD - .6 && t < sp.tD + .4 ? bin : pos.clone().addScaledVector(F, 3).add(V(0, 1.3, 0)), grip: t < tRel ? gripR : null };
  }

  // ── camera: one shot per clause, ONE slow move a -> b in each (takes/shots.js) ──
  const kA = (x, y, z, tx, ty, tz, fov) => [...at(x, y, z).toArray(), ...at(tx, ty, tz).toArray(), fov];                                   // aisle keys (market local)
  const kL = (x, y, z, tx, ty, tz, fov) => [...LW(x, y, z).toArray(), ...LW(tx, ty, tz).toArray(), fov];                                   // car park keys (lot local)
  // shot 18 = v1's detail framing: the date label in his hands, straight on, 1.3 -> 1.1 m, fov 32.5 -> 29 (digits >= 80 px, label at ~45 % of the height)
  const LFIX = labelAt(T(141)), dDir = fwd(YF + .2).add(V(0, .1, 0)).normalize(), det = (d, fov) => [...W(LFIX.clone().addScaledVector(dDir, d)).toArray(), ...W(LFIX.clone().add(V(0, -.03, 0))).toArray(), fov];
  const b19 = kA(-2.68, 1.52, -.61, .42, 1.46, .52, 41);
  const SHL = shots([
    { t: T(113), name: '15 exterior: the supermarket front, he crosses the car park', a: kL(27.5, .55, 6.4, 18.19, 1.25, 2.83, 55), b: kL(26.94, .59, 6.19, 18.0, 1.3, 2.75, 53.5) },
    { t: T(119), name: '16 wide in the aisle: the wall of eggs, the neon rows click on', a: kA(-2.2, 1.5, -1.1, .95, 1.6, .98, 56), b: kA(-2.8, 2.35, -1.15, .6, 1.85, 1.35, 58) },
    { t: T(125), name: '17 medium: he takes a carton', a: kA(-2.91, 1.62, -1.07, .35, 1.28, .5, 50), b: kA(-2.5, 1.57, -.88, .35, 1.28, .5, 48.5) },
    { t: T(133), name: '18 insert: the label', a: det(1.3, 32.5), b: det(1.1, 29) },
    { t: T(146), name: '19 close: shrug, "?"', a: kA(-2.4, 1.5, -.51, .42, 1.45, .52, 39.5), b: b19 },
    { t: T(152), name: '(not shown: take abroad)', a: b19, b: kA(-2.9, 1.54, -.7, .42, 1.46, .52, 43) },
    { t: T(173), name: '22 medium wide: the two shoppers and their baskets', a: kA(-1.6, 1.45, -.9, 2.53, 1.0, -.135, 54), b: kA(-1.3, 1.43, -.8, 2.5, 1.0, -.18, 53) },
    { t: T(181), name: '23 medium: he looks at his carton, scratches his head', a: kA(-3.3, 1.58, .06, .35, 1.38, .5, 50), b: kA(-2.86, 1.54, .12, .35, 1.38, .5, 48.5) },
  ], T(187));
  const camAt = SHL.camAt;

  // ── focus: a key on every cut (pull 0), then pulls inside the shot ──
  const headOf = p => () => (p.J && p.J.Hc ? p.J.Hc.toArray() : W(H.clone().add(V(0, 1.58, 0))).toArray());
  const FT = focusTrack([
    [T(113), headOf(voy), { pull: 0, look: 'wide' }],
    [T(119), at(.9, 1.5, 1.1).toArray(), { pull: 0, look: 'wide' }],
    [T(125), headOf(voy), { pull: 0, look: 'full' }], [T(128) + .2, t => W(cartonAt(t).c).toArray(), { pull: .5 }],
    [T(133), W(LFIX).toArray(), { pull: 0, look: 'close' }],
    [T(146), headOf(voy), { pull: 0, look: 'full' }],
    [T(173), headOf(sal), { pull: 0, look: 'full' }], [T(177), headOf(oba), { pull: .5 }],
    [T(181), t => W(cartonAt(t).c).toArray(), { pull: 0, look: 'full' }], [T(184), headOf(voy), { pull: .5 }],
  ]);
  const lit = t => 5 * seg(t, T(121) - .05, T(123));

  // contacts of the last update (palm <-> grip), for the frame check
  let CTS = [], LAST = [], shown = true;
  const parts = () => [hero.group, cOba.group, cSal.group, bOba, bSal];
  function update(ts, tc) {
    const t = tc, inLot = t < T(119); CTS = [];
    lot.group.visible = sky.dome.visible = inLot; hemi.intensity = inLot ? .34 : 0; M.group.visible = !inLot; for (const g of parts()) g.visible = !inLot;
    const C0 = camAt(ts); place(ctx, C0); const camP = V(C0[0], C0[1], C0[2]);

    if (inLot) {   // ── shot 15: the car park at noon; he walks across the bays in front of the shop ──
      ctx.setState('town_mid', false, true); ctx.setShadow({ cx: LOT_O[0] + 22, cz: LOT_O[2] + 2, half: 30 }); lot.set({ t });
      const S = R6.walk(voy.G, lotPath, lotLen * seg(t, T(113) - .2, T(119) + .2), { stride: .66 });
      voy.draw({ ...S, ...eVoy(t), lookAt: LW(25.5, 1.6, 9.5).toArray() }, { t });
      for (const f of [oba, sal]) f.mesh.visible = f.prox.visible = false; qm.group.visible = false; LAST = [];
      focus(ctx, FT, tc, camAt(tc)); return;
    }
    M.state(); M.set({ t: ts, lit: lit(t) });

    // ── hero carton ──
    const P = cartonAt(t), y = yawV(t), F = fwd(y), Lv = leftOf(y);
    hero.group.position.copy(W(P.o)); hero.group.quaternion.copy(P.q); hero.set({ open: 0, glow: 0 });
    const endL = P.c.clone().addScaledVector(P.X, EAX), endR = P.c.clone().addScaledVector(P.X, -EAX);   // carried: +X = his left

    // ── shoppers ──
    const shp = SH.map(sp => { const r = shopper(sp, t); r.S.on = t >= sp.tA; sp.p.draw({ ...r.S, ...sp.e(t), lookAt: W(r.look).toArray() }, { t });
      sp.b.position.copy(W(r.hb)); sp.b.quaternion.copy(r.qb); sp.c.group.position.copy(W(r.co)); sp.c.group.quaternion.copy(r.cq); sp.c.set({ open: 0 }); sp.b.visible = sp.c.group.visible = r.S.on;
      if (r.grip && r.S.on) CTS.push({ name: sp.p.def.name + ' hand R ↔ carton', a: 'paR', b: r.grip, who: sp.p }); return r; });
    LAST = shp;
    // ── the hero ──
    let S;
    if (t < tW1) S = R6.walk(voy.G, vPath, walkLen * ss(seg(t, tW0, tW1)), { stride: .66 });
    else { S = R6.stand(voy.G, W(H).toArray(), y, t, { seed: 4 }); S.hands = { L: A.REST, R: A.REST }; }
    let look = W(H.clone().addScaledVector(fwd(yArr), 3).add(V(0, 1.4, .4))).toArray();
    if (t >= T(120)) look = at(-.8, 3.0 + .3 * ss(seg(t, T(121), T(124))), .7).toArray();                  // the lights switch on above him: head back
    if (t >= T(120) && t < T(125) + .2) S.lean = (S.lean || 0) - .1 * ss(seg(t, T(121), T(123)));
    if (t >= T(125)) look = W(P.c.clone().lerp(V(-2.7, 1.6, -1.0), .42 * (1 - ss(seg(t, T(128), T(128) + .4))))).toArray();   // eyes on the shelf, the head stays three-quarter to the camera
    // reach and take (left hand), then both hands on the ends; under the left arm (shrug); both hands again in shots 22-23, the right one leaves to scratch his head
    const gL = { grip: W(endL).toArray(), kind: 'grip' }, gR = { grip: W(endR).toArray(), kind: 'grip' };
    if (t >= tW1 && t >= T(126) + .2 && t < T(128)) S.hands.L = { mix: [A.REST, gL, ss(seg(t, T(126) + .2, T(128)))] };
    if (t >= T(128) && P.hold !== 'arm') { S.hands.L = gL; CTS.push({ name: 'hand L ↔ carton', a: 'paL', b: endL }); }
    if (P.hold === 'two' && t < T(146) + .6) { S.hands.R = t < T(130) ? { mix: [A.REST, gR, ss(seg(t, T(128) + .25, T(129) + .1))] } : gR; if (t > T(129) + .1 && t < T(146)) CTS.push({ name: 'hand R ↔ carton', a: 'paR', b: endR }); }
    if (P.hold === 'arm') { const fe = P.c.clone().addScaledVector(P.X, -(EAX - .03)).add(V(0, -.03, 0)); S.hands.L = { grip: W(fe).toArray(), kind: 'grip' }; CTS.push({ name: 'hand L ↔ carton (arm)', a: 'paL', b: fe }); }
    if (P.hold === 'front') { const sc = ss(seg(t, T(181) + .2, T(181) + .6)), scr = { mix: [{ head: [.3, .72, .72], kind: 'open' }, { head: [.14, .8, .86], kind: 'open' }, .5 + .5 * Math.sin(t * 15)] };
      S.hands.R = sc > 0 ? { mix: [gR, scr, sc] } : gR; if (sc <= 0) CTS.push({ name: 'hand R ↔ carton', a: 'paR', b: endR }); S.head = { ...(S.head || {}), tilt: .1 * sc }; }
    if (t >= T(146) && t < T(152)) {                                                                       // shot 19: shrug with the free right hand, shoulders up, head tilt
      const w = bump(t, T(146) + .1, T(149) + .35), sh = Math.min(1, 1.6 * w);
      S.hands.R = { mix: [S.hands.R || A.REST, { chest: [.3, .34, -.22], kind: 'open', palmB: [0, -.2, 1] }, sh] }; S.bob = (S.bob || 0) + .03 * sh; S.head = { ...(S.head || {}), tilt: .16 * sh };
      look = camP.toArray();
    }
    if (t >= T(152) && t < T(181)) look = t < T(177) ? headOf(sal)() : headOf(oba)();                      // shot 22 (he is outside the frame): watches the employee, then the lady
    if (t >= T(181)) look = W(P.c).toArray();
    voy.draw({ ...S, ...eVoy(t), lookAt: look }, { t });

    // ── the painted "?" over his head: pops on w149 (shot 19); there from the start of shot 23 ──
    const kq = t < T(160) ? cl((t - T(149) + .05) / .4) : cl((t - T(181) - .12) / .4), hc = voy.J.Hc.clone().add(V(.0, .26 + .1 + .03 * Math.sin(t * 2.1), 0));
    qm.group.position.copy(hc); qm.group.rotation.set(0, Math.atan2(camP.x - hc.x, camP.z - hc.z), 0); qm.set({ k: kq, t }); qm.group.visible = kq > .001;

    focus(ctx, FT, tc, camAt(tc));
  }

  const inS = (t, a, b) => t >= T(a) && t < T(b);
  return {
    camAt, update, M, cuts: SHL.cuts, shots: SHL.list,
    show(on) { shown = on; M.group.visible = lot.group.visible = sky.dome.visible = on; if (!on) hemi.intensity = 0; for (const f of [voy, oba, sal]) { f.mesh.visible = on; f.prox.visible = on; } for (const g of [...parts(), qm.group]) g.visible = on; },
    subjects(t) {   // key = who plays the words: the traveller in shots 15, 17, 19, 23 (small in 16, the label insert 18 has no figure subject); the two shoppers in shot 22
      const hk = inS(t, 113, 119) || inS(t, 125, 133) || inS(t, 181, 187), sk = inS(t, 173, 181);
      const feet = t < T(119) ? (p => LW(p.x, p.y, p.z))(lotPos(t)) : W(H);
      return [
        { name: 'voyageur', head: voy.J.Hc, feet, face: voy.J.F, key: hk, plant: { L: null, R: null } },
        ...(LAST.length ? [{ name: 'dame', head: oba.J.Hc, feet: W(LAST[0].pos), face: oba.J.F, key: sk, plant: { L: null, R: null } },
          { name: 'employé', head: sal.J.Hc, feet: W(LAST[1].pos), face: sal.J.F, key: sk, plant: { L: null, R: null } }] : []),
      ];
    },
    contacts(t) { return CTS.map(c => ({ name: c.name, a: (c.who || voy).J[c.a], b: W(c.b), max: .01 })); },
  };
}
