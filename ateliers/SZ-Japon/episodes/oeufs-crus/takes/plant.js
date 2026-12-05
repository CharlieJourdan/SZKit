// takes/plant.js (v2): take "plant" of "oeufs-crus", clean cuts: shots 24-35 of camera.md (words 187-258, T(187) -> T(259)); the film then cuts back to the restaurant.
//   24 exterior: the front of the egg centre (sets/plant_front.js, shown ONLY in this shot), the traveller walks to the glazed entrance, his carton under his arm
//   25 wide in the hall, he walks in (visitor badge), mouth open, the worker waves him over · 26 two-shot at the belt, she shows the whole line with her arm
//   27 low along the belt, eggs rolling, the two soft behind · 28 washing jets · 29 violet UV tunnel · 30 candling table, eggs light up, she bends over them
//   31 crack detector, hammers · 32 insert on the hero egg: the crack lights red (HIT), the flap ejects it · 33 date printer: the lid closes, the stamp (STAMP), the lift
//   34 insert on the label 「賞味期限 12.18」, the red PÉRIMÉ sign pops behind it (w250) and is crossed out (from T(252) + .05)
//   35 two-shot at the end of the line: he holds the carton at chest height, she holds the sign up between them, it flips to green CRU ✓, thumbs-up
// build(ctx, K) -> { t0, t1, camAt(t) world, update(ts, tc), subjects(t), show(on), cuts, shots, P (hall set), FR (front set) }   K = { F (food factories) }
// All times are word times (L.T). Local plant frame (sets/plant.js): line along X (eggs travel toward +X at .45 m/s), belt top y = .95, cameras on the +Z side,
// worker, visitor and the tiled wall on -Z. Stations: wash x -5.6, UV -2.2, candling .7, crack detector 3.3, packing 5.6-6.3, printer 6.9, end housing 7.12-7.6, end table 7.9-9.3.
import * as THREE from 'three';
import * as L from '../core/layout.js';
import { seg, ss, focusTrack, focus, place } from '../core/cam.js';
import * as R6 from '../cast/figure.js';
import * as A from '../cast/acting.js';
import { CAST_OEUFS as C, exOf } from '../cast/costumes_oeufs.js';
import { shots } from './shots.js';

const T = L.T, PI = Math.PI, lerp = (a, b, u) => a + (b - a) * u, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0);
const SNAP = 1e-4;                                                          // focus pull on a cut: a snap
const fwd = yaw => V(Math.cos(yaw), 0, Math.sin(yaw)), leftOf = yaw => V(Math.sin(yaw), 0, -Math.cos(yaw));   // rig convention: yaw 0 = +X, + toward +Z; left = Y x F
const qBasis = (X, Y) => { const Z = V().crossVectors(X, Y).normalize(); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X.clone().normalize(), Y.clone().normalize(), Z)); };
const qAxis = (ax, a) => new THREE.Quaternion().setFromAxisAngle(ax.clone().normalize(), a);
// trapezoid velocity ramp 0..1 (accelerates over the first `a`, cruises, brakes over the last `a`): walks keep a believable top speed
const trap = (u, a = .16) => { u = cl(u); const vm = 1 / (1 - a); return u < a ? vm * u * u / (2 * a) : u > 1 - a ? 1 - vm * (1 - u) * (1 - u) / (2 * a) : vm * (u - a / 2); };

// the traveller inside the hall: the same costume with a visitor badge clipped on his chest (white card, blue header)
const VISITOR = { ...C.voyageur, name: 'voyageur_visiteur', costume(B) { C.voyageur.costume(B);
  B.spot(.62, .56, c => { c.lineJoin = 'round'; c.lineWidth = .009; c.strokeStyle = '#1c1c1e'; c.beginPath(); c.moveTo(0, .05); c.lineTo(0, .085); c.stroke();
    c.beginPath(); c.roundRect(-.04, -.055, .08, .105, .008); c.fillStyle = '#fbfaf4'; c.fill(); c.lineWidth = .007; c.strokeStyle = '#1d1722'; c.stroke();
    c.fillStyle = '#3f79b0'; c.fillRect(-.036, .018, .072, .028); c.fillStyle = '#9aa3ad'; c.fillRect(-.026, -.012, .052, .008); c.fillRect(-.026, -.032, .036, .008); }); } };

export async function build(ctx, K) {
  const t0 = T(187), tIn = T(193), tEnd = T(259), HIT = T(237), STAMP = T(243), tTwo = T(255);
  const P = await (await import('../sets/plant.js')).build(ctx, { hit: HIT, stamp: STAMP });
  const FR = await (await import('../sets/plant_front.js')).build(ctx);
  const CB = await (await import('../props/carton.js')).build(ctx), BB = await (await import('../props/bubble.js')).build(ctx);
  const at = (x, y, z) => P.at(x, y, z), Wv = v => P.at(v.x, v.y, v.z);

  // ── the shot list (camera.md 24-35); n(t) = shot number ──
  const kP = (x, y, z, tx, ty, tz, fov) => [...at(x, y, z).toArray(), ...at(tx, ty, tz).toArray(), fov];               // hall keys (plant local)
  const kF = c => [...FR.at(c[0], c[1], c[2]).toArray(), ...FR.at(c[3], c[4], c[5]).toArray(), c[6]];                  // forecourt keys (front local)
  const ease = u => .6 * u + .4 * (1 - (1 - u) * (1 - u));                                                               // the easing of takes/shots.js
  const hE = t => P.heroEgg(t), eBelt = t => P.eggPos(5, 0, t), tEj = HIT + .65;
  // 32: rides with the cracked egg (v1's detail framing, a little closer at the end); after the flap the ride slows down and tilts toward the open flap
  const cam32 = t => { const u = seg(t, T(234), T(241)), tr = t < tEj ? t : tEj + (1 - Math.exp(-(t - tEj) * 3)) / 3, e = eBelt(tr), k = lerp(1.08, .94, ease(u)), dn = ss(seg(t, tEj, tEj + .45));
    return kP(e.x - .13 * k, e.y + .2 * k, e.z + .13 * k, e.x + .01 * dn, e.y - .02 - .025 * dn, e.z + .05 * dn, lerp(35, 34, u)); };
  const SH = shots([
    { t: t0, name: '24 the egg centre', a: kF(FR.anchors.cam.a), b: kF(FR.anchors.cam.b) },                                                 // exterior wide, low: slow push toward the entrance
    { t: tIn, name: '25 the line', a: kP(-2.95, 1.78, 3.95, 1.55, 1.15, -1.1, 48), b: kP(-2.75, 2.2, 3.75, 1.55, 1.15, -1.1, 47.5) },      // wide from the infeed side: slow rise
    { t: T(200), name: '26 she shows the line', a: kP(3.0, 2.0, 2.9, 1.62, .9, -1.1, 48), b: kP(2.6, 2.0, 2.95, 1.58, .9, -1.1, 47.5) },    // two-shot from the other side, over the six rows: drift along the belt
    { t: T(207), name: '27 eggs rolling', a: kP(2.55, 1.3, .8, 1.65, .98, -.3, 48), b: kP(2.72, 1.27, .74, 1.82, .98, -.3, 47) },          // low along the belt: slow track with the eggs
    { t: T(214), name: '28 washing', a: kP(-6.62, 1.28, 1.22, -5.5, 1.0, 0, 48), b: kP(-6.42, 1.24, .98, -5.47, 1.0, 0, 46) },             // into the open hood: push
    { t: T(218), name: '29 UV tunnel', a: kP(-1.22, 1.28, 1.6, -2.3, 1.0, 0, 46), b: kP(-1.46, 1.24, 1.36, -2.3, 1.0, 0, 44) },            // from the other side, into the violet light: push
    { t: T(220), name: '30 candling', a: kP(-.78, 1.98, 2.42, 1.0, .95, -.45, 48), b: kP(-.56, 1.92, 2.16, 1.0, .97, -.45, 47) },          // high three-quarter over the glowing table: push
    { t: T(228), name: '31 crack detector', a: kP(2.98, 1.42, 1.56, 3.26, 1.1, 0, 44), b: kP(3.12, 1.4, 1.5, 3.34, 1.1, 0, 43) },          // between the portal posts onto the hammers: drift
    { t: T(234), name: '32 the cracked egg', cam: cam32 },
    { t: T(241), name: '33 date printer', cam: t => { const u = ease(seg(t, T(241), T(247))), c = cartonL(STAMP).lerp(HOUSE, ss(seg(t, STAMP + .08, T(247))));   // a slow pan, ahead of the lift                                // push while the eye follows the carton onto the housing
      return kP(lerp(6.62, 6.92, u), lerp(1.74, 1.86, u), lerp(1.36, 1.12, u), c.x + .02, c.y + .06, c.z - .02, lerp(40, 38, u)); } },
    { t: T(247), name: '34 the label', a: kP(7.47, 2.14, .7, 7.47, 1.385, -.15, 33), b: kP(7.47, 2.07, .61, 7.47, 1.385, -.15, 32) },      // 45° down on the label, the sign behind it: push
    { t: tTwo, name: '35 raw until then', a: kP(10.14, 1.72, 3.95, 10.14, 1.36, -.4, 46), b: kP(10.14, 1.7, 3.65, 10.14, 1.38, -.4, 45) },      // two-shot at the end of the line: push
  ], tEnd);
  const camAt = t => SH.camAt(t), nOf = t => 24 + SH.at(Math.max(t, t0)).i;

  // ── props: the film's hero carton (stamped on the line), his own carton (under his arm), the PÉRIMÉ / CRU sign, the lift plate ──
  const box = CB.make(); ctx.scene.add(box.group);
  const mine = CB.make(); ctx.scene.add(mine.group);
  const sign = BB.stamp(); ctx.scene.add(sign.group);
  const lift = new THREE.Group(), metal = new THREE.MeshStandardMaterial({ color: 0x59636e, metalness: .6, roughness: .38 });
  const plate = new THREE.Mesh(new THREE.BoxGeometry(.38, .02, .19), metal); plate.position.y = -.011; lift.add(plate);
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(.014, .014, .5, 10), metal); rod.position.set(0, -.26, -.085); lift.add(rod);
  ctx.scene.add(lift);
  const HOUSE = V(7.48, 1.32, -.1), SIGN_P = V(7.48, 1.32, -.245);            // carton spot on the end housing top; the sign stands just behind it
  const tL0 = STAMP + .21, tLa = tL0 + .15, tLb = tLa + .14, tL1 = tLb + .22;   // lift: slide toward -Z, up, over onto the housing
  // carton position (local) at t: on the pack belt at the set's hero slot, then raised by the machine's lift plate onto the end housing
  function cartonL(t) {
    const h = P.heroSlot(Math.min(t, tL0)) || V(6.9, .95, 0); const p = V(h.x, .95, 0);
    if (t <= tL0) return p;
    const a = ss(seg(t, tL0, tLa)), b = ss(seg(t, tLa, tLb)), c = ss(seg(t, tLb, tL1));
    p.z = lerp(0, -.18, a); p.y = lerp(.95, 1.36, b);
    if (c > 0) { p.x = lerp(p.x, HOUSE.x, c); p.z = lerp(-.18, HOUSE.z, c); p.y = lerp(1.36, HOUSE.y, ss(seg(t, tLb + .1, tL1))); }
    return p;
  }
  const openAt = t => 1 - ss(seg(t, T(241) + .02, T(241) + .16));               // the lid closes as shot 33 starts
  const labelW = t => { const p = cartonL(t); return at(p.x, p.y + box.labelCentre.y, p.z); };

  // ── cast ──
  const wk = R6.make(ctx, C.ouvriere), voy = R6.make(ctx, VISITOR), voyOut = R6.make(ctx, C.voyageur);
  const ET = (def, keys, seed) => R6.exprTrack(keys.map(k => [k[0], exOf(def, k[1], R6.EX), k[2]]), seed);
  const eVoy = ET(C.voyageur, [[0, 'calm'], [T(188), 'smile', .3], [tIn, 'calm', .05], [T(196), 'surprise', .15], [T(200), 'smile', .2], [T(204), 'think', .3], [T(214), 'calm', .3],
    [T(222), 'surprise', .2], [T(226), 'think', .3], [T(250), 'worry', .2], [tTwo, 'surprise', .05], [T(257), 'smile', .15], [T(258), 'grin', .15]], 5);
  const eWk = ET(C.ouvriere, [[0, 'calm'], [tIn, 'smile', .1], [T(202), 'proud', .25], [T(207), 'smile', .3], [T(214), 'calm', .3], [T(227), 'smile', .2], [T(250), 'calm', .2],
    [tTwo, 'smug', .05], [T(257), 'grin', .2]], 9);

  // ── blocking ──
  // 24: he crosses the forecourt toward the cut-corner entrance, three-quarter to the camera, and is still walking on the cut
  const FA = V(...FR.anchors.walkA), FB = V(...FR.anchors.walkB), fDir = FB.clone().sub(FA), fLen = fDir.length(); fDir.normalize();
  const fS = t => fLen * lerp(.1, .9, seg(t, t0 - .1, tIn + .1)), fLoc = s => FA.clone().addScaledVector(fDir, s), fPath = s => { const p = fLoc(s); return FR.at(p.x, p.y, p.z).toArray(); };
  // 25: he walks in along the back of the line (from the door end, +X) and stops beside her on « découvres »
  const V25 = [3.9, -1.0], V26 = [2.15, -1.0], vLen = V25[0] - V26[0], tVa = tIn - .9, tVb = T(196) + .05, vS = t => vLen * trap(seg(t, tVa, tVb)), vPath = s => at(V25[0] - s, 0, V25[1]).toArray();
  const W26 = [1.2, -1.0], V27 = [1.75, -1.0], W30 = [1.0, -1.0], V30 = [2.15, -1.0], V35 = [9.9, -.35], W35 = [10.53, -.45], YV35 = 1.4, YW35 = 1.85;
  const posW = t => { const n = nOf(t); return n < 27 ? at(W26[0], 0, W26[1]) : n < 35 ? at(W30[0], 0, W30[1]) : at(W35[0], 0, W35[1]); };
  const posV = t => { const n = nOf(t); return n === 24 ? (p => FR.at(p.x, p.y, p.z))(fLoc(fS(t))) : n === 25 ? at(V25[0] - vS(t), 0, V25[1]) : n === 26 ? at(V26[0], 0, V26[1]) : n === 27 ? at(V27[0], 0, V27[1]) : n < 35 ? at(V30[0], 0, V30[1]) : at(V35[0], 0, V35[1]); };
  const castOn = n => n === 25 || n === 26 || n === 27 || n === 30 || n === 35;   // nobody in the machine, egg and label inserts (28, 29, 31-34: a head would fill the frame)
  // his own carton under his right arm (the camera side outside): long axis forward, held by the back end
  const carry = (pw, yaw) => { const F = fwd(yaw), Rv = leftOf(yaw).multiplyScalar(-1), c = V(pw.x, pw.y, pw.z).addScaledVector(Rv, .3).addScaledVector(F, .3).add(V(0, .98, 0));
    return { o: c.clone().add(V(0, -.05, 0)), q: qBasis(F, UP), grip: c.clone().addScaledVector(F, -.14).add(V(0, -.03, 0)).toArray() }; };
  // 35: the stamped carton in his two hands at chest height, tilted toward the camera
  const held = t => { const F = fwd(YV35), Lv = leftOf(YV35), c = at(V35[0], 0, V35[1]).addScaledVector(F, .37).add(V(0, 1.25 + .006 * Math.sin(t * 1.7), 0)), q = qAxis(Lv, .85).multiply(qBasis(Lv, UP));
    return { c, q, o: c.clone().sub(V(0, .05, 0).applyQuaternion(q)), L: c.clone().addScaledVector(Lv, .165).add(V(0, -.015, 0)).toArray(), R: c.clone().addScaledVector(Lv, -.165).add(V(0, -.015, 0)).toArray() }; };
  // 35: the sign, held up by the worker between the two heads (stick bottom SG), turned to the camera
  const SG = at(10.22, 1.74, -.2), SIGN_K = .9, signMid = SG.clone().add(V(0, .42 * SIGN_K, 0));

  // points the focus follows
  const headOf = p => () => (p.J && p.J.Hc ? p.J.Hc.toArray() : [0, 0, 0]);
  const FT = focusTrack([
    [t0, headOf(voyOut), { look: 'wide' }],
    [tIn, headOf(voy), { pull: SNAP, look: 'wide' }],
    [T(200), headOf(wk), { pull: SNAP }],
    [T(207), at(2.05, .98, .05).toArray(), { pull: SNAP, look: 'close' }], [T(210), at(1.75, .98, -.15).toArray(), { pull: .6, look: 'close' }],
    [T(214), at(-5.55, 1.05, .05).toArray(), { pull: SNAP, look: 'close' }],
    [T(218), at(-2.3, 1.02, 0).toArray(), { pull: SNAP, look: 'close' }],
    [T(220), at(.6, .98, .1).toArray(), { pull: SNAP }], [T(225), headOf(wk), { pull: .5 }],
    [T(228), at(3.2, 1.1, .2).toArray(), { pull: SNAP, look: 'close' }],
    [T(234), t => Wv(hE(Math.min(t, tEj))).toArray(), { pull: SNAP, look: 'close' }],
    [T(241), t => labelW(t).toArray(), { pull: SNAP, look: 'close' }],
    [T(247), t => labelW(t).toArray(), { pull: SNAP, look: 'close' }],
    [tTwo, signMid.toArray(), { pull: SNAP }], [T(257) + .1, headOf(voy), { pull: .3 }],
  ]);

  const OFF = f => f.draw({ ...R6.stand(f.G, at(1, 0, -1.2), 1.6, 0), on: false }, { t: 0 });
  // ── worker ──
  function worker(t, n) {
    if (!castOn(n)) return OFF(wk);
    let S, look;
    if (n === 25) {   // she turns to the line and waves him over with her left hand (he comes from her left)
      S = R6.stand(wk.G, posW(t), 1.55, t, { seed: 3 });
      const kw = ss(seg(t, tIn - .2, tIn + .12)) * (1 - ss(seg(t, T(197), T(198) + .1)));
      if (kw > 0) S = A.over(S, A.wave(t, { low: true, side: 'L', k: kw }));
      look = at(lerp(1.9, -1.5, ss(seg(t, T(196), T(198)))), 1.4, 1.6).toArray();
    } else if (n === 26) {   // « toute la production » : her arm sweeps along the line toward the packing end
      S = R6.stand(wk.G, posW(t), 1.25, t, { seed: 3 });
      const kp = ss(seg(t, T(202) - .18, T(202) + .12)), tg = at(lerp(3.4, 9, ss(seg(t, T(202), T(206)))), lerp(1.15, 1.05, ss(seg(t, T(202), T(206)))), .35).toArray();
      if (kp > 0) S = A.over(S, A.point(tg, { side: 'L', k: kp }));
      look = at(2.7, 1.45, -.5).lerp(V(...tg), kp).toArray();
    } else if (n < 35) {   // 27 (soft, behind the eggs) and 30: bent over the candling table, a nod on « soin »
      S = R6.stand(wk.G, posW(t), 1.62, t, { seed: 3 }); S.lean = n === 27 ? .2 : .34 - .1 * ss(seg(t, T(226), T(227)));
      look = n === 27 ? at(1.7, .97, -.1).toArray() : at(.72, .97, .05).toArray();
      if (n === 30) S = A.over(S, A.nod(seg(t, T(227) - .06, T(228) - .02), { n: 1, amp: .24 }));
    } else {   // 35: holds the sign up with her right hand, thumbs-up with the left, a nod
      S = R6.stand(wk.G, posW(t), YW35, t, { seed: 3 });
      const up = ss(seg(t, T(257) - .12, T(258) - .05));
      S.hands = { R: { grip: SG.clone().add(V(0, .07, 0)).toArray(), kind: 'grip' }, L: { mix: [A.REST, { chest: [.32, .2, .1], kind: 'fist', palmB: [0, 0, -1] }, up] } };
      S = A.over(S, A.nod(seg(t, T(258), tEnd + .1), { n: 1, amp: .22 }));
      look = t < T(257) ? signMid.toArray() : camAt(t).slice(0, 3);
    }
    wk.draw({ ...S, ...eWk(t), lookAt: look, on: true }, { t });
  }

  // ── traveller ──
  function traveller(t, n) {
    if (n === 24) {   // forecourt: walks to the door, glances up at the hall, then at the door
      OFF(voy);
      const S = R6.walk(voyOut.G, fPath, fS(t), { stride: .7, amp: .9 }), c = carry(S.pos, S.yaw);
      S.hands = { ...S.hands, R: { grip: c.grip, kind: 'grip' } };
      mine.group.position.copy(c.o); mine.group.quaternion.copy(c.q);
      const up = FR.at(2.2, 3.6, 2.5), door = FR.at(FR.anchors.handle[0], 1.5, FR.anchors.handle[2] + 1.2);
      voyOut.draw({ ...S, ...eVoy(t), lookAt: up.lerp(door, ss(seg(t, T(190), T(191) + .1))).toArray(), on: true }, { t });
      return;
    }
    OFF(voyOut);
    if (!castOn(n)) return OFF(voy);
    let S, look, own = true;
    if (n === 25) {
      if (t < tVb) S = R6.walk(voy.G, vPath, vS(t), { stride: .78 });
      else { S = R6.stand(voy.G, posV(t), lerp(PI, 2.45, ss(seg(t, tVb, tVb + .35))), t, { seed: 6 }); S.lean = .02 - .08 * ss(seg(t, tVb, tVb + .2)); }   // he pulls back on « découvres »
      look = at(-2.5, 1.25, 1.2).toArray();
    } else if (n === 26) {
      S = R6.stand(voy.G, posV(t), 1.45, t, { seed: 6 });
      const kp = ss(seg(t, T(202), T(203) + .1));
      look = at(2.3, .97, .1).lerp(at(lerp(3.6, 8.5, ss(seg(t, T(202), T(206)))), 1.15, .9), kp).toArray();
    } else if (n < 35) {
      S = R6.stand(voy.G, posV(t), 1.9, t, { seed: 6 }); S.lean = n === 27 ? .16 : .12;
      look = n === 27 ? at(2.0, .97, -.05).toArray() : at(.85, .97, .05).toArray();
    } else {   // 35: the stamped carton at chest height in both hands; eyes on the sign, then to the camera
      own = false; const H = held(t);
      S = R6.stand(voy.G, posV(t), YV35, t, { seed: 6 });
      S.hands = { L: { grip: H.L, kind: 'grip' }, R: { grip: H.R, kind: 'grip' } };
      look = t < T(258) - .08 ? signMid.toArray() : camAt(t).slice(0, 3);
    }
    if (own) { const c = carry(S.pos, S.yaw); S.hands = { ...(S.hands || {}), R: { grip: c.grip, kind: 'grip' } }; mine.group.position.copy(c.o); mine.group.quaternion.copy(c.q); }
    voy.draw({ ...S, ...eVoy(t), lookAt: look, on: true }, { t });
  }

  let shown = true;
  const vis = (o, on) => { (o.group || o).visible = on; };
  function update(ts, tc) {
    const t = tc, n = nOf(t), out = n === 24;
    // ── place and light: the forecourt only in shot 24, the hall otherwise ──
    P.group.visible = shown && !out; FR.show(shown && out);
    if (out) { FR.state(); FR.set({ t: ts }); } else { P.state(); P.set({ t: ts, hit: HIT, stamp: STAMP }); }
    place(ctx, camAt(ts));
    // ── the stamped carton: pack belt -> lift -> end housing (label lit from w246); in shot 35 in his hands ──
    if (n < 35) { box.group.position.copy(Wv(cartonL(t))); box.group.quaternion.identity(); box.set({ open: openAt(t), glow: .9 * ss(seg(t, T(246), T(246) + .35)) }); }
    else { const H = held(t); box.group.position.copy(H.o); box.group.quaternion.copy(H.q); box.set({ open: 0, glow: .9 }); }
    vis(box, shown && !out); mine.set({ open: 0, glow: 0 }); vis(mine, shown && (out || (castOn(n) && n !== 35)));
    lift.visible = shown && !out && t >= tL0 - .12 && t < tL1; if (lift.visible) lift.position.copy(Wv(cartonL(t)));
    // ── the sign: pops behind the label on « pas » (w250), crossed out from T(252) + .05 (seen in the label close-up); in shot 35 she holds it up and it flips to CRU ──
    const flip = seg(t, tTwo + .02, tTwo + .44);
    if (n < 35) { sign.group.position.copy(Wv(SIGN_P)); sign.group.scale.setScalar(.4); }
    else { sign.group.position.copy(SG); sign.group.scale.setScalar(SIGN_K * (1 + .1 * Math.sin(PI * cl((t - tTwo - .36) / .3)))); }
    sign.group.rotation.set(0, 0, 0);
    sign.set({ k: seg(t, T(250), T(250) + .45), strike: ss(seg(t, T(252) + .05, T(252) + .3)), side: flip, t: ts });
    vis(sign, shown && !out && t >= T(250));
    worker(t, n); traveller(t, n);
    focus(ctx, FT, tc, camAt(tc));
  }

  const sub = (name, p, feet, key) => ({ name, head: p.J.Hc, feet, face: p.J.F, key, plant: { L: null, R: null } });
  return {
    t0, t1: tEnd, camAt, update, P, FR, cuts: SH.cuts, shots: SH,
    show(on) { shown = on; P.group.visible = on; FR.show(false); lift.visible = false; for (const f of [wk, voy, voyOut]) { f.mesh.visible = on; f.prox.visible = on; } for (const o of [box, mine, sign]) vis(o, on); },
    subjects(t) {
      const n = nOf(t);
      if (n === 24) return [sub('voyageur', voyOut, posV(t), true)];
      if (!castOn(n)) return [];
      return [sub('ouvrière', wk, posW(t), n === 26 || n === 30), sub('voyageur', voy, posV(t), n === 25 || n === 35)];
    },
  };
}
