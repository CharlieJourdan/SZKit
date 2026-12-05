// takes/diner.js: take 1 of "oeufs-crus": the counter diner, morning (s1-s4) then late afternoon (s5-s6), one continuous camera.
// build(ctx, K) -> { t0, t1, camAt(t) world, update(ts, tc), subjects(t), show(on), eggPoint(t) }   K = { F (food factories), cast (puppets), E (expression helper) }
// All times are word times (L.T). Local diner frame: counter along X, customers on -Z facing +Z, cook on +Z, the camera looks toward +X.
import * as THREE from 'three';
import * as L from '../core/layout.js';
import { spline, seg, ss, focusTrack, focus, place } from '../core/cam.js';
import * as R6 from '../cast/figure.js';
import * as A from '../cast/acting.js';
import { CAST_OEUFS as C, exOf } from '../cast/costumes_oeufs.js';

const T = L.T, PI = Math.PI, lerp = (a, b, u) => a + (b - a) * u, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sst = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const bump = (x, a, b) => x <= a || x >= b ? 0 : Math.sin(PI * (x - a) / (b - a));
const mix3 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];

export async function build(ctx, K) {
  const D = await (await import('../sets/diner.js')).build(ctx, { k: 0 });
  const F = K.F, at = (x, y, z) => D.at(x, y, z), W = p => D.at(p[0], p[1], p[2]), SX = [-1.6, -.8, 0, .8, 1.6], SZ = -.78, BZ = -.2, CT = 1.0;
  const add = o => { if (o.isObject3D) o = { group: o, set() {} }; if (!o.set) o.set = () => {}; ctx.scene.add(o.group); return o; };
  const tEnd = T(113) - .1, tPM = T(60);                                    // end of the take (white egg wipe), change of hour
  const pm = t => ss(seg(t, T(60) - .1, T(61) + .9));                        // light 0 morning -> 1 afternoon
  const am = t => t < T(61) + .35;                                           // morning props on the counter (swapped while the camera looks at the ceiling)

  // ── cast ──
  const emp = R6.make(ctx, C.salaryman), voy = R6.make(ctx, C.voyageur), oba = R6.make(ctx, C.obasan), etu = R6.make(ctx, C.etudiant), cook = R6.make(ctx, C.serveur);
  const ET = (def, keys, seed) => R6.exprTrack(keys.map(k => [k[0], exOf(def, k[1], R6.EX), k[2]]), seed);
  const eEmp = ET(C.salaryman, [[0, 'calm'], [T(5), 'smile', .2], [T(9), 'calm', .3], [T(98), 'grin', .2], [T(104), 'smile', .3]], 3);
  const eVoy = ET(C.voyageur, [[0, 'calm'], [T(3), 'surprise', .15], [T(9), 'think', .3], [T(13), 'smile', .25], [T(16), 'grin', .2], [T(22), 'smile', .3], [T(33), 'surprise', .18], [T(35) + .1, 'deadpan', .25],
    [T(41), 'think', .2], [T(45), 'worry', .2], [T(48), 'think', .2], [T(53), 'surprise', .15], [T(57), 'deadpan', .3], [T(61), 'calm', .3], [T(66), 'smile', .3], [T(70), 'grin', .2], [T(83), 'think', .2],
    [T(93), 'surprise', .15], [T(95) + .15, 'deadpan', .25], [T(102), 'worry', .2], [T(110), 'gulp', .2]], 5);
  const eOba = ET(C.obasan, [[0, 'smile'], [T(53), 'grin', .2], [T(57), 'smile', .3], [T(98), 'laugh', .15], [T(101), 'grin', .3], [T(106), 'smile', .3]], 7);
  const eEtu = ET(C.etudiant, [[0, 'calm'], [T(54), 'smile', .2], [T(57), 'calm', .3], [T(100), 'grin', .2], [T(104), 'calm', .3]], 9);
  const eCook = ET(C.serveur, [[0, 'calm'], [T(26), 'smile', .2], [T(33), 'grin', .2], [T(36), 'calm', .3], [T(45), 'smile', .2], [T(93), 'grin', .2], [T(96), 'calm', .3]], 11);

  // ── props ──
  const P = {};
  const seat = i => at(SX[i], 0, SZ), bowlAt = i => at(SX[i], CT, BZ);
  // morning: everyone has a rice bowl; the employee, the lady and the student crack an egg over theirs
  const mk = i => { const b = add(F.riceBowl()), c = add(F.eggCrack()), r = add(F.rawEgg()); b.group.position.copy(bowlAt(i)); c.group.scale.setScalar(1.9); r.group.scale.setScalar(1.6); return { b, c, r, i }; };
  P.emp = mk(0); P.oba = mk(2); P.etu = mk(3);
  P.tray = add(F.tray()); P.vBowl = add(F.riceBowl()); P.dish = add(F.dish()); P.egg = add(F.egg()); P.egg.group.scale.setScalar(1.3); P.sticks = add(F.chopsticks());
  P.fg = add(F.tray()); P.fg.group.position.copy(at(-1.98, CT, .2)); P.fg.group.rotation.y = .5;
  for (const [dx, dz, rz] of [[-.05, .0, 1.4], [.07, .04, 1.75]]) { const e = F.egg(); e.scale.setScalar(1.3); e.position.set(dx, .06, dz); e.rotation.z = rz; P.fg.group.add(e); }
  // afternoon: sukiyaki pots, beef plate, the small bowls of beaten raw egg
  P.pot = add(F.sukiyaki()); P.pot.group.position.copy(at(-.8, CT, -.05));
  P.pot2 = add(F.sukiyaki()); P.pot2.group.position.copy(at(.4, CT, -.05));
  P.plate = add(F.beefPlate()); P.plate.group.position.copy(at(-.42, CT, -.1));
  P.beef = add(F.beef()); P.vSticks = add(F.chopsticks());
  P.eb = [0, 1, 2, 3].map(i => { const e = add(F.eggBowl()); return e; });
  const ebAt = i => at(SX[i] + (i === 1 ? -.34 : .12), CT, i === 1 ? -.16 : -.22);

  // ── generic seated customer ──
  const sitS = (p, i, t, o = {}) => { const S = R6.sit(p.G, seat(i), PI / 2 + (o.turn || 0), .68); S.lean = o.lean ?? .16; S.bob = Math.sin(t * 1.7 + i) * .004;
    const rest = s => ({ grip: at(SX[i] + s * .17, CT + .03, -.3), kind: 'open', palm: [0, -1, 0] }); S.hands = { L: rest(1), R: rest(-1) }; return S; };
  // egg cracked over the bowl: lift (tl), crack (tc), yolk lands (td). Returns hand grips and drives the props.
  function crackAct(S, pr, t, tl, tc, td) {
    const b = bowlAt(pr.i), top = b.y + pr.b.riceTop, up = ss(seg(t, tl, tl + .35)), tap = bump(t, tc - .16, tc), yE = lerp(b.y + .2, b.y + .42, up) - .03 * tap, open = ss(seg(t, tc, tc + .14));
    const away = ss(seg(t, td + .25, td + .7));
    const e = new THREE.Vector3(b.x, yE, b.z + .0); pr.c.group.position.copy(e); pr.c.group.rotation.set(0, 0, 0); pr.c.set({ open }); pr.c.group.visible = t < td + .7;
    const fall = cl((t - tc - .05) / Math.max(.05, td - tc - .05)), yY = lerp(yE - .035, top + .026, fall * fall), land = ss(seg(t, td, td + .16));
    pr.r.group.visible = t >= tc + .04; pr.r.group.position.set(b.x, top + (1 - land) * (yY - top), b.z);
    pr.r.set({ stretch: cl((yE - yY) / .3) * (1 - land), flat: land, wob: bump(t, td, td + .5) * Math.sin((t - td) * 30), sag: pr.b.riceSag || 0 });
    if (t < td + .7) { const sp = .125 + .045 * open, dn = away * .2 + .012; S.hands = { L: { grip: [e.x + sp, e.y - dn, e.z - away * .1], kind: 'fist' }, R: { grip: [e.x - sp, e.y - dn, e.z - away * .1], kind: 'fist' } }; }
    return S;
  }
  const eat = (S, i, t, ph = 0) => { const u = (t * .55 + ph) % 1, k = bump(u, .1, .7); S.hands.R = { mix: [S.hands.R, { head: [.9, .05, -.35], kind: 'fist' }, k] }; return S; };

  // ── the cook's walk with the tray (s3) ──
  const door = [2.75, 0, 1.0], spot = [-.68, 0, .74], far = [1.75, 0, .78];
  const cookPath = s => { const u = cl(s / 3.45); return W([lerp(door[0], spot[0], u), 0, lerp(door[2], spot[2], ss(cl(u * 1.6)))]); };
  const tWalk0 = T(22) - .25, tWalk1 = T(26) - .25, tDown = T(26), tDish = T(33);
  const trayHome = at(SX[1] + .0, CT, -.12);
  // second visit (s5): the small bowl of raw egg
  const tW2 = T(89) - .5, tW3 = T(93) - .3, tBowl = T(93);
  const cookPath2 = s => { const u = cl(s / 2.2); return W([lerp(far[0], spot[0] - .45, u), 0, lerp(far[2], spot[2], u)]); };

  // ── camera (local keys -> world) ──
  const k = (t, x, y, z, tx, ty, tz, fov, ten) => { const p = at(x, y, z), q = at(tx, ty, tz); return ten == null ? [t, p.x, p.y, p.z, q.x, q.y, q.z, fov] : [t, p.x, p.y, p.z, q.x, q.y, q.z, fov, ten]; };
  const cam = spline([
    k(0, -3.0, 1.34, 1.3, -1.42, 1.22, -.3, 54),                       // image 0: the egg over the rice, the employee's face behind it
    k(T(5), -2.3, 1.25, .8, -1.58, 1.2, -.24, 50),                   // push-in on the egg during the first second
    k(T(8) + .1, -2.12, 1.22, .62, -1.6, 1.13, -.22, 48),                // the yolk lands
    k(T(13), -3.6, 1.6, 1.6, 1.5, 1.5, -.9, 58),                    // back and up: the traveller, the room, the window and the tower
    k(T(21), -3.05, 1.5, 1.2, -.78, 1.2, -.55, 56),                    // push in while he settles
    k(T(26), -3.75, 1.42, .75, -.74, 1.1, -.2, 57),                    // arc low to the left: glide along the counter with the tray
    k(T(33), -3.2, 1.36, .7, -.5, 1.05, -.15, 59),                    // push: the bowl and the egg in front of him
    k(T(41), -2.95, 1.5, 1.55, -1.0, 1.25, -.4, 55),                    // arc right: he shakes the egg at his ear
    k(T(48), -3.55, 1.66, 1.72, -.3, 1.1, -.5, 57),                    // pull back: he looks around
    k(T(55), -3.15, 1.58, 1.2, -.35, 1.08, -.6, 58),                   // push along the row: everybody cracks an egg
    k(T(60), -3.3, 1.9, 1.5, -.3, 1.5, -.3, 58),
    k(T(61) + .35, -3.2, 2.15, 1.2, -.6, 2.3, .45, 54),               // up to the lanterns while the hour changes
    k(T(66), -3.6, 2.0, 1.0, -.55, 1.0, -.1, 56),                      // down on the pot
    k(T(75), -2.8, 1.76, .75, -1.6, 1.02, -.12, 70),                      // push on the steam
    k(T(83), -3.75, 1.56, 1.35, -.15, 1.05, -.2, 55),                   // arc out: where is the sauce
    k(T(88), -3.95, 1.52, .95, -.95, 1.0, -.2, 56),                      // swing left while he waits for the sauce
    k(T(93), -3.5, 1.5, .55, -1.05, .98, -.2, 57),                      // push: the small bowl of raw egg
    k(T(102), -3.5, 1.64, 1.75, -.2, 1.08, -.6, 58),                  // back along the row: nobody is afraid
    k(T(108), -2.8, 1.6, 1.1, -1.05, 1.05, -.4, 57),
    k(T(112), -2.4, 1.55, .6, -1.14, 1.02, -.16, 40),                     // push into his small bowl
    k(tEnd + .05, -1.2, 1.42, .0, -1.14, 1.03, -.16, 24),
  ], true);
  const camAt = t => cam(t);

  // points the focus follows
  const eggP = t => { const b = bowlAt(0), up = ss(seg(t, T(2), T(2) + .35)); return [b.x, lerp(b.y + .2, b.y + .42, up), b.z]; };
  const headOf = p => () => (p.J && p.J.Hc ? p.J.Hc.toArray() : [0, 0, 0]);
  const FT = focusTrack([
    [0, t => eggP(t), { look: 'close' }], [T(5) + .1, bowlAt(0).clone().add(new THREE.Vector3(0, .12, 0)).toArray(), { pull: .4, look: 'close' }],
    [T(11), headOf(voy), { pull: .6 }], [T(13), at(1.5, 1.4, -.8).toArray(), { pull: .5, look: 'wide' }], [T(16), headOf(voy), { pull: .5 }],
    [T(23), t => P.tray.group.position.toArray(), { pull: .5 }], [T(33), t => P.egg.group.position.toArray(), { pull: .4, look: 'close' }], [T(38), t => P.egg.group.position.toArray(), { look: 'close' }],
    [T(45), headOf(voy), { pull: .4 }], [T(53), at(0, 1.4, -.6).toArray(), { pull: .5, look: 'wide' }],
    [T(61), at(-1.5, 2.2, .5).toArray(), { pull: .6 }], [T(66), at(-.8, 1.2, -.05).toArray(), { pull: .6 }], [T(83), t => P.beef.group.position.toArray(), { pull: .4 }],
    [T(93), ebAt(1).toArray(), { pull: .4, look: 'close' }], [T(102), at(0, 1.4, -.6).toArray(), { pull: .5, look: 'wide' }], [T(105), headOf(voy), { pull: .4 }],
    [T(110), ebAt(1).clone().add(new THREE.Vector3(0, .03, 0)).toArray(), { pull: .5, look: 'close' }],
  ]);

  const vis = (o, on) => { (o.group || o).visible = on; };
  function update(ts, tc) {
    const t = tc, K_ = pm(t), morning = am(t);
    D.light(K_); D.set({ t: ts });
    place(ctx, camAt(ts));
    // ── props state ──
    for (const pr of [P.emp, P.oba, P.etu]) { vis(pr.b, morning); if (!morning) { vis(pr.c, false); vis(pr.r, false); } }
    P.emp.b.set({ t: ts, steam: morning ? .55 : 0, mixed: ss(seg(t, T(9), T(12))) }); P.oba.b.set({ t: ts, steam: morning ? .4 : 0, mixed: ss(seg(t, T(57), T(59))) }); P.etu.b.set({ t: ts, steam: morning ? .4 : 0, mixed: ss(seg(t, T(57), T(59))) });
    const aft = !morning; vis(P.fg, morning);
    for (const o of [P.pot, P.pot2, P.plate, P.beef, P.vSticks]) vis(o, aft);
    P.pot.set({ t: ts, steam: aft ? .7 : 0, flame: aft ? 1 : 0 }); P.pot2.set({ t: ts, steam: aft ? .5 : 0, flame: aft ? 1 : 0 });
    P.eb.forEach((e, i) => { vis(e, aft && (i !== 1 || t >= tW2)); e.set({ t: ts }); if (i !== 1) e.group.position.copy(ebAt(i)); });

    // ── employee (stool 1): cracks his egg in the first two seconds, mixes, eats; afternoon: dips the beef ──
    let S = sitS(emp, 0, t, { turn: .28 });
    if (morning) { S = crackAct(S, P.emp, t, T(2), T(5), T(8)); if (t > T(8) + .7) S = eat(S, 0, t, .2); } else S = eat(S, 0, t, .1);
    emp.draw({ ...S, ...eEmp(t), lookAt: t < T(9) ? eggP(t) : t > T(98) && t < T(104) ? at(0, 1.5, -.7).toArray() : bowlAt(0).toArray() }, { t });
    // ── lady (stool 3) and student (stool 4) ──
    S = sitS(oba, 2, t, { turn: .3 });
    if (morning) { S = t < T(52) ? eat(S, 2, t, .5) : crackAct(S, P.oba, t, T(52), T(53), T(53) + .3); } else S = eat(S, 2, t, .6);
    if (!morning && t > T(98) - .1 && t < T(101)) S = A.over(S, A.laugh(t, {}));
    oba.draw({ ...S, ...eOba(t), ...(t > T(98) && t < T(101) ? {} : {}), lookAt: t > T(98) && t < T(104) ? at(-1.6, 1.5, -.7).toArray() : bowlAt(2).toArray() }, { t });
    S = sitS(etu, 3, t, { turn: .34 });
    if (morning) { S = t < T(53) ? eat(S, 3, t, .85) : crackAct(S, P.etu, t, T(53), T(54) + .1, T(54) + .4); } else S = eat(S, 3, t, .35);
    etu.draw({ ...S, ...eEtu(t), lookAt: bowlAt(3).toArray() }, { t });

    // ── cook ──
    let Cs, trayP = trayHome.clone(), carried = t < tDown;
    if (t < tWalk0) { Cs = R6.stand(cook.G, W(far), -PI / 2, t, { seed: 4 }); Cs.hands = { L: { grip: at(far[0] + .2, 1.02, 1.25).toArray(), kind: 'open' }, R: { grip: at(far[0] - .15, 1.05, 1.25).toArray(), kind: 'fist' } }; Cs.yaw = PI / 2; }
    else if (t < tWalk1) { const u = seg(t, tWalk0, tWalk1); Cs = R6.walk(cook.G, cookPath, 3.45 * ss(u), { stride: .66 }); }
    else if (!morning && t < tW2) Cs = R6.stand(cook.G, W(far), -PI / 2 - .5, t, { seed: 4 });
    else if (morning) { Cs = R6.stand(cook.G, W(spot), -PI / 2, t, { seed: 4 }); if (t > T(36) && morning) { const u = seg(t, T(36), T(41)); Cs = u < 1 ? R6.walk(cook.G, s_ => W(mix3(spot, far, cl(s_ / 2.45))), 2.45 * ss(u), { stride: .62 }) : R6.stand(cook.G, W(far), -PI / 2 - .5, t, { seed: 4 }); } }
    else if (t < tW3) { const u = seg(t, tW2, tW3); Cs = R6.walk(cook.G, cookPath2, 2.2 * ss(u), { stride: .6 }); }
    else if (t < T(95) + .2) Cs = R6.stand(cook.G, W([spot[0] - .45, 0, spot[2]]), -PI / 2, t, { seed: 4 });
    else { const u = seg(t, T(95) + .2, T(101)), sp2 = [spot[0] - .45, 0, spot[2]]; Cs = u < 1 ? R6.walk(cook.G, s_ => W(mix3(sp2, far, cl(s_ / 2.9))), 2.9 * ss(u), { stride: .62 }) : R6.stand(cook.G, W(far), -PI / 2 - .5, t, { seed: 4 }); }   // he goes back to his stove: the row stays clear for the camera
    if (morning && t >= tWalk0) {
      // tray: carried at chest height in front of him, set down in front of the traveller on w26
      const cp = Cs.pos.clone ? Cs.pos.clone() : new THREE.Vector3(...Cs.pos), f = new THREE.Vector3(Math.cos(Cs.yaw), 0, Math.sin(Cs.yaw));
      const carry = cp.clone().addScaledVector(f, .36).setY(D.at(0, 1.22, 0).y), down = ss(seg(t, tDown - .3, tDown));
      trayP = t < tWalk1 ? carry : carry.lerp(trayHome, down);
      if (t < tDown + .15) { const lv = new THREE.Vector3(-f.z, 0, f.x); Cs.hands = { L: { grip: trayP.clone().addScaledVector(lv, -.2).toArray(), kind: 'grip' }, R: { grip: trayP.clone().addScaledVector(lv, .2).toArray(), kind: 'grip' } }; Cs.lean = .1 + .22 * down; }
      else if (t < T(36)) { const push = bump(t, tDish - .3, tDish + .35); Cs.hands = { R: { mix: [A.REST, { grip: trayP.clone().add(new THREE.Vector3(.16, .06, .14)).toArray(), kind: 'point' }, push] } }; Cs.lean = .06 + .2 * push; Cs = A.over(Cs, A.nod(seg(t, tDish + .2, tDish + 1.0), { n: 1, amp: .3 })); }
    }
    vis(P.tray, morning && t >= tWalk0); vis(P.vBowl, morning && t >= tWalk0); vis(P.dish, morning && t >= tWalk0);
    P.tray.group.position.copy(trayP); P.vBowl.group.position.copy(trayP).add(new THREE.Vector3(-.1, .012, 0)); P.vBowl.set({ t: ts, steam: morning && t >= tWalk0 ? .7 : 0, mixed: 0 });
    const slide = .05 * ss(seg(t, tDish - .12, tDish + .05)), dishP = trayP.clone().add(new THREE.Vector3(.15, .012, .05 - slide)); P.dish.group.position.copy(dishP);
    // afternoon: he brings the small bowl of beaten raw egg (w89-w93)
    if (!morning && t >= tW2) { const cp = Cs.pos.clone ? Cs.pos.clone() : new THREE.Vector3(...Cs.pos), down = ss(seg(t, tBowl - .28, tBowl)), carry = cp.clone().add(new THREE.Vector3(0, 0, -.34)).setY(D.at(0, 1.2, 0).y), bp = carry.lerp(ebAt(1), down);
      P.eb[1].group.position.copy(bp); if (t < tBowl + .25) { Cs.hands = { R: { grip: bp.clone().add(new THREE.Vector3(0, .03, .07)).toArray(), kind: 'grip' } }; Cs.lean = .08 + .22 * down; } else Cs = A.over(Cs, A.nod(seg(t, tBowl + .25, tBowl + 1.0), { n: 1, amp: .3 })); }
    cook.draw({ ...Cs, ...eCook(t), lookAt: t >= tWalk0 && t < T(60) ? (t < tDish + 1 ? dishP.toArray() : headOf(voy)()) : !morning && t >= tW2 ? ebAt(1).toArray() : undefined }, { t });

    // ── traveller (stool 2) ──
    let V = sitS(voy, 1, t, { turn: .3, lean: .12 });
    const hp = at(SX[1], 1.45, SZ + .1);                                                       // around his head
    const lookL = at(-1.9, 1.45, -.5).toArray(), lookR = at(.6, 1.45, -.5).toArray(), cookHead = () => headOf(cook)();
    let look = eggP(t);
    if (morning) {
      V.lean = .12 - .16 * bump(t, T(7), T(9) + .3) + .0;                                       // he pulls his head back when the yolk drops
      if (t > T(9)) look = t < T(13) ? bowlAt(0).toArray() : t < T(16) ? at(3, 1.8, -1.05).toArray() : t < T(22) ? at(-2.5, 1.4, 1.2).toArray() : t < tDown ? P.tray.group.position.toArray() : dishP.toArray();
      // he settles on the stool and rubs his hands (w16-w21)
      V.bob += .035 * bump(t, T(16), T(16) + .28) + .02 * bump(t, T(17) + .1, T(17) + .32);
      const rub = ss(seg(t, T(18), T(19))) * (1 - ss(seg(t, T(22), T(23)))); if (rub > 0) { const c = at(SX[1], 1.22, -.42), o = Math.sin(t * 16) * .03; V.hands = { L: { mix: [V.hands.L, { grip: [c.x + .035, c.y + o, c.z], kind: 'open' }, rub] }, R: { mix: [V.hands.R, { grip: [c.x - .035, c.y - o, c.z], kind: 'open' }, rub] } }; }
      // the egg: on the dish, then between two fingers, shaken at his ear, lowered in front of him
      const pick = ss(seg(t, T(38) - .1, T(38) + .25)), ear = ss(seg(t, T(40), T(41))), low = ss(seg(t, T(46), T(48)));
      const eDish = dishP.clone().add(new THREE.Vector3(0, .05, 0)), eEar = at(SX[1] - .4, 1.5 + Math.sin(t * 26) * .025 * (1 - low) * ear, SZ + .36), eLow = at(SX[1] - .12, 1.34, -.36);
      let e = eDish.clone(); if (t >= T(38) + .1) { e = eDish.clone().lerp(at(SX[1] - .15, 1.3, -.3), ss(seg(t, T(38) + .1, T(39)))); e.lerp(eEar, ear); e.lerp(eLow, low); }
      P.egg.group.position.copy(e); P.egg.group.visible = t >= tWalk0;
      if (pick > 0) V.hands.R = { mix: [V.hands.R, { grip: [e.x - .0, e.y - .035, e.z - .02], kind: 'grip' }, pick] };
      if (t > T(38)) look = t < T(40) ? e.toArray() : t < T(45) ? at(1.75, 1.5, .78).toArray() : t < T(48) ? cookHead() : t < T(50) ? lookL : t < T(53) ? lookR : t < T(57) ? bowlAt(2).toArray() : e.toArray();
      if (t > T(40) && t < T(45)) V.head = { tilt: -.22 * ear * (1 - low) };
    } else {
      P.egg.group.visible = false;
      // sukiyaki: he lifts a slice of beef with the chopsticks (w70), holds it up looking for the sauce (w83), the small bowl arrives (w93)
      const lift = ss(seg(t, T(68), T(70))), hold = ss(seg(t, T(80), T(83))), dn = ss(seg(t, T(106), T(109)));
      const pPlate = at(-.42, CT + .06, -.1), pUp = at(SX[1] - .12, 1.36 + .05 * hold, -.34), hand = pPlate.clone().lerp(pUp, lift).lerp(at(SX[1] + .25, 1.2, -.3), dn);
      V.hands.R = { grip: hand.toArray(), kind: 'fist' };
      P.vSticks.group.position.copy(hand).add(new THREE.Vector3(-.02, .0, .02)); P.vSticks.group.rotation.set(0, -PI / 2 + .5, -.35);
      const tip = hand.clone().add(new THREE.Vector3(.08, -.07, .15)); P.beef.group.position.copy(tip); P.beef.group.rotation.set(0, .5, Math.sin(t * 5) * .08); P.beef.group.visible = t > T(69) + .1;
      look = t < T(66) ? at(-.8, 1.2, -.05).toArray() : t < T(80) ? tip.toArray() : t < T(84) ? lookL : t < T(87) ? lookR : t < T(89) ? tip.toArray() : t < tBowl ? cookHead() : t < T(102) ? ebAt(1).toArray() : t < T(104) ? lookL : t < T(105) + .1 ? lookL : t < T(108) ? lookR : ebAt(1).toArray();
      V.lean = .12 - .1 * bump(t, T(93), T(95) + .5);
    }
    voy.draw({ ...V, ...eVoy(t), lookAt: look }, { t });
    focus(ctx, FT, tc, camAt(tc));
  }
  const figs = [['employé', emp, 0], ['voyageur', voy, 1], ['dame', oba, 2], ['étudiant', etu, 3]];
  return {
    t0: 0, t1: tEnd, camAt, update, D, P,
    show(on) { D.group.visible = on; for (const f of [emp, voy, oba, etu, cook]) f.mesh.visible = on; if (!on) for (const o of Object.values(P).flat()) { if (o && o.b) { vis(o.b, false); vis(o.c, false); vis(o.r, false); } else if (o) vis(o, false); } },
    subjects(t) { return figs.map(([name, p, i]) => ({ name, head: p.J.Hc, feet: seat(i), face: p.J.F, key: name === 'employé' ? t < T(3) : name === 'voyageur' ? t >= T(11) && t < tEnd - 1.2 && !(t > T(60) && t < T(66)) : false, plant: { L: null, R: null } })); },
    wipeAt: () => ebAt(1).toArray(),
  };
}
