// takes/diner.js (v2): the counter diner in the morning, cut into shots (takes/shots.js): shots 1-8 of camera.md (words 0-59), the street outside for shot 2 (sets/street.js),
// and the last shot of the film (36, T(259) -> end): back at the counter, the traveller cracks his own egg.
// build(ctx, K) -> { camAt(t) world, update(ts, tc), show(on), subjects(t), cuts, D (diner set), ST (street set), P (props) }   K = { F (food factories) }
// All times are word times (L.T). Local diner frame: counter along X, customers on -Z facing +Z, cook on +Z; LEFT of a camera looking toward +X is -Z.
import * as THREE from 'three';
import * as L from '../core/layout.js';
import { spline, seg, ss, focusTrack, focus, place } from '../core/cam.js';
import * as R6 from '../cast/figure.js';
import * as A from '../cast/acting.js';
import { CAST_OEUFS as C, exOf } from '../cast/costumes_oeufs.js';
import { shots } from './shots.js';

const T = L.T, PI = Math.PI, lerp = (a, b, u) => a + (b - a) * u, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const bump = (x, a, b) => x <= a || x >= b ? 0 : Math.sin(PI * (x - a) / (b - a));
const SNAP = 1e-4;                                                          // focus pull on a cut: a snap

export async function build(ctx, K) {
  const D = await (await import('../sets/diner.js')).build(ctx, { k: 0 });
  const ST = await (await import('../sets/street.js')).build(ctx);
  const F = K.F, at = (x, y, z) => D.at(x, y, z), W = p => D.at(p[0], p[1], p[2]), SX = [-1.6, -.8, 0, .8, 1.6], SZ = -.78, BZ = -.2, CT = 1.0;
  const add = o => { if (o.isObject3D) o = { group: o, set() {} }; if (!o.set) o.set = () => {}; ctx.scene.add(o.group); return o; };
  const tEnd = L.DUR + .05, tStreet = T(9), tIn = T(15), tOut = T(60), tBack = T(259);
  const street = t => t >= tStreet && t < tIn, back = t => t >= tBack;
  const farSide = t => t >= T(36) && t < T(52);                             // shots 6 and 7: the camera is at the +X end, the customers turn toward it

  // ── cast ──
  const emp = R6.make(ctx, C.salaryman), voy = R6.make(ctx, C.voyageur), oba = R6.make(ctx, C.obasan), etu = R6.make(ctx, C.etudiant), cook = R6.make(ctx, C.serveur);
  const ET = (def, keys, seed) => R6.exprTrack(keys.map(k => [k[0], exOf(def, k[1], R6.EX), k[2]]), seed);
  const eEmp = ET(C.salaryman, [[0, 'calm'], [T(5), 'smile', .2], [T(9), 'calm', .3], [tBack - .4, 'smile', .2], [T(263), 'grin', .2]], 3);
  const eVoy = ET(C.voyageur, [[0, 'calm'], [T(3), 'surprise', .15], [tStreet, 'calm', .02], [T(12), 'grin', .2], [tIn, 'smile', .02], [T(16), 'grin', .2], [T(22), 'smile', .3], [T(33), 'surprise', .18], [T(35) + .1, 'deadpan', .25],
    [T(41), 'think', .2], [T(45), 'worry', .2], [T(48), 'think', .2], [T(53), 'surprise', .15], [T(57), 'deadpan', .3], [tBack - .4, 'smile', .2], [T(263) + .04, 'grin', .14]], 5);
  const eOba = ET(C.obasan, [[0, 'smile'], [T(53), 'grin', .2], [T(57), 'smile', .3]], 7);
  const eEtu = ET(C.etudiant, [[0, 'calm'], [T(54), 'smile', .2], [T(57), 'calm', .3]], 9);
  const eCook = ET(C.serveur, [[0, 'calm'], [T(26), 'smile', .2], [T(33), 'grin', .2], [T(36), 'calm', .3]], 11);

  // ── props ──
  const P = {};
  const seat = i => at(SX[i], 0, SZ), bowlAt = i => at(SX[i], CT, BZ);
  // everyone has a rice bowl; the employee, the lady and the student crack an egg over theirs in the morning shots, the traveller over his in the last shot
  const mk = (i, bowl) => { const b = bowl || add(F.riceBowl()), c = add(F.eggCrack()), r = add(F.rawEgg()); b.group.position.copy(bowlAt(i)); c.group.scale.setScalar(1.9); r.group.scale.setScalar(1.6); return { b, c, r, i }; };
  P.emp = mk(0); P.oba = mk(2); P.etu = mk(3);
  P.tray = add(F.tray()); P.vBowl = add(F.riceBowl()); P.dish = add(F.dish()); P.egg = add(F.egg()); P.egg.group.scale.setScalar(1.3);
  P.voy = mk(1, P.vBowl);
  P.fg = add(F.tray()); P.fg.group.position.copy(at(-1.98, CT, .2)); P.fg.group.rotation.y = .5;
  for (const [dx, dz, rz] of [[-.05, .0, 1.4], [.07, .04, 1.75]]) { const e = F.egg(); e.scale.setScalar(1.3); e.position.set(dx, .06, dz); e.rotation.z = rz; P.fg.group.add(e); }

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
  // the traveller's egg over his own bowl in the last shot: lifted before the cut, cracked on w263, the yolk lands on w264
  const vTL = tBack - .5, vTC = T(263), vTD = T(264), vEgg = t => { const b = bowlAt(1); return [b.x, lerp(b.y + .2, b.y + .42, ss(seg(t, vTL, vTL + .35))), b.z]; };

  // ── the cook's walk with the tray (shot 4) ──
  const door = [2.75, 0, 1.0], spot = [-.68, 0, .74], far = [1.75, 0, .78];
  const cookPath = s => { const u = cl(s / 3.45); return W([lerp(door[0], spot[0], u), 0, lerp(door[2], spot[2], ss(cl(u * 1.6)))]); };
  const tWalk0 = T(22) - .25, tWalk1 = T(26) - .25, tDown = T(26), tDish = T(33);
  const trayHome = at(SX[1] + .0, CT, -.12);

  // ── the traveller's walk to the door (shot 2, street set) ──
  const SA = ST.anchors, wA = ST.at(-3.2, SA.walkA[1], 1.45), wB = ST.at(...SA.walkB), wLen = wA.distanceTo(wB), wPath = s => wA.clone().lerp(wB, cl(s / wLen)).toArray();
  const wS = t => { const u = seg(t, tStreet - .25, tIn - .03); return Math.min(wLen - .002, wLen * (1 - Math.pow(1 - u, 1.5))); };

  // ── camera: one shot per clause (local keys -> world), one slow move inside each shot ──
  const k7 = (x, y, z, tx, ty, tz, fov) => { const p = at(x, y, z), q = at(tx, ty, tz); return [p.x, p.y, p.z, q.x, q.y, q.z, fov]; };
  const kt = (t, ...c) => [t, ...k7(...c)];
  const hook = spline([
    kt(0, -3.0, 1.34, 1.3, -1.42, 1.22, -.3, 54),                       // image 0: the egg over the rice, the employee's face behind it
    kt(T(5), -2.3, 1.25, .8, -1.58, 1.2, -.24, 50),                     // push-in on the egg during the first second
    kt(T(8) + .1, -2.12, 1.22, .62, -1.6, 1.13, -.22, 48),              // the yolk lands
    kt(T(9) + .1, -2.05, 1.21, .56, -1.6, 1.115, -.215, 47.4),          // keeps drifting in until the cut
  ], true);
  const sw = c => [...ST.at(c[0], c[1], c[2]).toArray(), ...ST.at(c[3], c[4], c[5]).toArray(), c[6]];
  const move = (a, b, t0, t1) => t => { const u = cl((t - t0) / (t1 - t0)), e = .6 * u + .4 * (1 - (1 - u) * (1 - u)); return a.map((v, c) => v + (b[c] - v) * e); };   // same easing as shots.js, with its own end time
  const SH = shots([
    { t: 0, name: '1 hook', cam: t => hook(t) },
    { t: tStreet, name: '2 street', a: sw(SA.cam.a), b: sw(SA.cam.b) },                                                                    // exterior wide: slow rise and push toward the front
    { t: tIn, name: '3 settles', a: k7(-3.3, 1.55, 1.3, -1.05, 1.2, -.7, 52), b: k7(-3.12, 1.52, 1.2, -1.02, 1.21, -.7, 51.5) },           // cook's side, -X end: the traveller three-quarter front, the employee beside him
    { t: T(22), name: '4 waiter', a: k7(-3.45, 1.5, -.25, 1.6, 1.3, .95, 57), b: k7(-3.2, 1.46, -.4, -.5, 1.2, .6, 56.5) },                // customers' side, along the counter: drifts with the waiter and his tray
    { t: T(28), name: '5 tray insert', a: k7(-.1, 1.72, -.32, -.76, .97, -.13, 40), b: k7(-.17, 1.66, -.3, -.72, 1.0, -.12, 38) },       // high three-quarter insert from above the counter: the rice, then the egg
    { t: T(36), name: '6 egg at the ear', a: k7(1.9, 1.52, 1.1, -1.3, 1.2, -.55, 50), b: k7(1.65, 1.5, 1.3, -1.32, 1.22, -.55, 50) },      // cook's side, +X end (the other side than shot 3): small arc
    { t: T(48), name: '7 the row', a: k7(2.45, 1.8, .95, -.4, 1.02, -.85, 58), b: k7(2.8, 1.9, 1.15, -.35, 1.02, -.82, 60) },            // wide down the counter from the far end: slow track back
    { t: T(52), name: '8 lady and student', cam: move(k7(-2.2, 2.05, 1.3, .62, .98, -.72, 57), k7(-2.0, 2.0, 1.22, .64, 1.0, -.72, 56.5), T(52), tOut) },   // high two-shot (each egg reads under the faces), push-in
    { t: tBack, name: '36 his own egg', a: k7(-3.3, 1.4, 1.3, -1.25, 1.2, -.45, 56), b: k7(-3.05, 1.37, 1.25, -1.2, 1.2, -.42, 55), why: 'change of place on the sentence: back at the counter (loop to image 0)' },
  ], tEnd);
  const camAt = t => SH.camAt(t);

  // points the focus follows
  const eggP = t => { const b = bowlAt(0), up = ss(seg(t, T(2), T(2) + .35)); return [b.x, lerp(b.y + .2, b.y + .42, up), b.z]; };
  const headOf = p => () => (p.J && p.J.Hc ? p.J.Hc.toArray() : [0, 0, 0]);
  const gp = o => () => o.group.position.toArray();
  const FT = focusTrack([
    [0, t => eggP(t), { look: 'close' }], [T(5) + .1, bowlAt(0).clone().add(new THREE.Vector3(0, .12, 0)).toArray(), { pull: .4, look: 'close' }],
    [tStreet, headOf(voy), { pull: SNAP, look: 'wide' }],
    [tIn, headOf(voy), { pull: SNAP }],
    [T(22), headOf(cook), { pull: SNAP }], [T(25), gp(P.tray), { pull: .5 }],
    [T(28), gp(P.vBowl), { pull: SNAP, look: 'close' }], [T(33) - .15, gp(P.egg), { pull: .4, look: 'close' }],
    [T(36), gp(P.egg), { pull: SNAP }], [T(44), headOf(voy), { pull: .4 }],
    [T(48), at(-.2, 1.35, -.7).toArray(), { pull: SNAP, look: 'wide' }],
    [T(52), bowlAt(2).clone().add(new THREE.Vector3(0, .35, 0)).toArray(), { pull: SNAP }], [T(56), at(.4, 1.45, -.7).toArray(), { pull: .5 }],
    [tBack, t => vEgg(t), { pull: SNAP, look: 'close' }],
  ]);

  const vis = (o, on) => { (o.group || o).visible = on; };
  const figsAll = [emp, voy, oba, etu, cook];
  function update(ts, tc) {
    const t = tc, out = street(t), end = back(t), dn = !out;
    // ── place and light: the street only during shot 2, the diner (morning light) otherwise ──
    D.group.visible = dn; ST.show(out);
    if (out) { ST.state(); ST.set({ t: ts }); } else { D.light(0); D.set({ t: ts }); }
    place(ctx, camAt(ts));
    for (const f of figsAll) f.mesh.visible = dn; voy.mesh.visible = true;
    // ── props state ──
    for (const pr of [P.emp, P.oba, P.etu]) vis(pr.b, dn);
    P.emp.b.set({ t: ts, steam: dn ? .55 : 0, mixed: ss(seg(t, T(9), T(12))) }); P.oba.b.set({ t: ts, steam: dn ? .4 : 0, mixed: ss(seg(t, T(57), T(59))) }); P.etu.b.set({ t: ts, steam: dn ? .4 : 0, mixed: ss(seg(t, T(57), T(59))) });
    vis(P.fg, dn);
    const served = dn && t >= tWalk0;                                                         // the traveller's tray is on its way or on the counter
    if (out) { for (const pr of [P.emp, P.oba, P.etu, P.voy]) { vis(pr.c, false); vis(pr.r, false); } for (const o of [P.tray, P.vBowl, P.dish, P.egg]) vis(o, false); P.vBowl.set({ t: ts, steam: 0, mixed: 0 }); }

    if (dn) {
      const sgn = farSide(t) ? -1 : 1;
      // ── employee (stool 1): cracks his egg in the first two seconds, mixes, eats; in the last shot he watches the traveller and smiles ──
      let S = sitS(emp, 0, t, { turn: sgn * .28 });
      S = crackAct(S, P.emp, t, T(2), T(5), T(8)); if (t > T(8) + .7 && !end && !(t >= T(36) && t < T(48))) S = eat(S, 0, t, .2);   // (he keeps still behind the egg in shot 6)
      if (end) S.lean = .1;
      emp.draw({ ...S, ...eEmp(t), lookAt: t < T(9) ? eggP(t) : end ? at(SX[1] + .1, 1.36, .25).toArray() : bowlAt(0).toArray() }, { t });
      // ── lady (stool 3) and student (stool 4): eat, then crack their eggs (w52-w54) and mix ──
      S = sitS(oba, 2, t, { turn: sgn * .3 });
      S = t < T(52) ? eat(S, 2, t, .5) : crackAct(S, P.oba, t, T(52), T(53), T(53) + .3); if (t < T(52)) { vis(P.oba.c, false); vis(P.oba.r, false); }
      oba.draw({ ...S, ...eOba(t), lookAt: bowlAt(2).toArray() }, { t });
      S = sitS(etu, 3, t, { turn: sgn * .34 });
      S = t < T(53) ? eat(S, 3, t, .85) : crackAct(S, P.etu, t, T(53), T(54) + .1, T(54) + .4); if (t < T(53)) { vis(P.etu.c, false); vis(P.etu.r, false); }
      etu.draw({ ...S, ...eEtu(t), lookAt: bowlAt(3).toArray() }, { t });

      // ── cook: at his stove, then walks in with the tray (w22-w26), sets it down, pushes the egg dish (w33) ──
      let Cs, trayP = trayHome.clone();
      if (t < tWalk0 || end) { Cs = R6.stand(cook.G, W(far), -PI / 2, t, { seed: 4 }); Cs.hands = { L: { grip: at(far[0] + .2, 1.02, 1.25).toArray(), kind: 'open' }, R: { grip: at(far[0] - .15, 1.05, 1.25).toArray(), kind: 'fist' } }; Cs.yaw = PI / 2; }
      else if (t < tWalk1) { const u = seg(t, tWalk0, tWalk1); Cs = R6.walk(cook.G, cookPath, 3.45 * ss(u), { stride: .66 }); }
      else Cs = R6.stand(cook.G, W(spot), -PI / 2, t, { seed: 4 });
      if (served && !end) {
        // tray: carried at chest height in front of him, set down in front of the traveller on w26
        const cp = Cs.pos.clone ? Cs.pos.clone() : new THREE.Vector3(...Cs.pos), f = new THREE.Vector3(Math.cos(Cs.yaw), 0, Math.sin(Cs.yaw));
        const carry = cp.clone().addScaledVector(f, .36).setY(D.at(0, 1.22, 0).y), down = ss(seg(t, tDown - .3, tDown));
        trayP = t < tWalk1 ? carry : carry.lerp(trayHome, down);
        if (t < tDown + .15) { const lv = new THREE.Vector3(-f.z, 0, f.x); Cs.hands = { L: { grip: trayP.clone().addScaledVector(lv, -.2).toArray(), kind: 'grip' }, R: { grip: trayP.clone().addScaledVector(lv, .2).toArray(), kind: 'grip' } }; Cs.lean = .1 + .22 * down; }
        else if (t < T(36)) { const push = bump(t, tDish - .3, tDish + .35); Cs.hands = { R: { mix: [A.REST, { grip: trayP.clone().add(new THREE.Vector3(.16, .06, .14)).toArray(), kind: 'point' }, push] } }; Cs.lean = .06 + .2 * push; Cs = A.over(Cs, A.nod(seg(t, tDish + .2, tDish + 1.0), { n: 1, amp: .3 })); }
      }
      const onTray = served && !end;
      vis(P.tray, onTray); vis(P.dish, onTray); vis(P.vBowl, onTray || end);
      P.tray.group.position.copy(trayP); P.vBowl.group.position.copy(end ? bowlAt(1) : trayP.clone().add(new THREE.Vector3(-.1, .012, 0))); P.vBowl.set({ t: ts, steam: onTray || end ? .7 : 0, mixed: 0 });
      const slide = .05 * ss(seg(t, tDish - .12, tDish + .05)), dishP = trayP.clone().add(new THREE.Vector3(.15, .012, .05 - slide)); P.dish.group.position.copy(dishP);
      cook.draw({ ...Cs, ...eCook(t), lookAt: served && !end ? (t < tDish + 1 ? dishP.toArray() : headOf(voy)()) : undefined }, { t });
      cook.mesh.visible = t < T(36) || end;                                                    // after the egg is served he is back in the kitchen (the cameras of shots 6-8 look down his lane)

      // ── traveller (stool 2) ──
      let V = sitS(voy, 1, t, { turn: sgn * .3, lean: .12 });
      const lookL = at(-1.9, 1.45, -.5).toArray(), lookR = at(.6, 1.45, -.5).toArray(), kitchen = at(2.75, 1.55, 1.0).toArray();
      let look = eggP(t);
      if (end) {
        // last shot: his own egg, held over his steaming rice at the cut, cracked on w263; grin
        P.egg.group.visible = false;
        V = crackAct(V, P.voy, t, vTL, vTC, vTD); V.lean = .14 + .05 * bump(t, vTC - .2, vTD + .2); look = vEgg(t);
      } else {
        vis(P.voy.c, false); vis(P.voy.r, false);
        V.lean = .12 - .16 * bump(t, T(7), T(9) + .3);                                             // he pulls his head back when the yolk drops
        if (t > T(9)) look = t < T(16) + .25 ? at(1.2, 1.7, .9).toArray() : t < T(22) ? at(-2.9, 1.45, 1.2).toArray() : t < tDown ? P.tray.group.position.toArray() : dishP.toArray();
        // he drops onto the stool (w15-w16), settles, rubs his hands (w18-w21)
        V.bob += (t >= tIn ? .13 * (1 - ss(seg(t, tIn - .05, T(16) + .12))) : 0) - .03 * bump(t, T(16) + .12, T(16) + .42) + .02 * bump(t, T(17) + .1, T(17) + .32);
        const rub = ss(seg(t, T(18), T(19))) * (1 - ss(seg(t, T(22), T(23)))); if (rub > 0) { const c = at(SX[1], 1.22, -.42), o = Math.sin(t * 16) * .03; V.hands = { L: { mix: [V.hands.L, { grip: [c.x + .035, c.y + o, c.z], kind: 'open' }, rub] }, R: { mix: [V.hands.R, { grip: [c.x - .035, c.y - o, c.z], kind: 'open' }, rub] } }; }
        // the egg: on the dish, then between two fingers (w38), shaken at his ear (w41), lowered in front of him (w46-w48)
        const pick = ss(seg(t, T(38) - .1, T(38) + .25)), ear = ss(seg(t, T(40), T(41))), low = ss(seg(t, T(46), T(48)));
        const eDish = dishP.clone().add(new THREE.Vector3(0, .05, 0)), eEar = at(SX[1] - .25 + Math.cos(t * 26) * .012 * (1 - low) * ear, 1.62 + Math.sin(t * 26) * .03 * (1 - low) * ear, SZ + .48), eLow = at(SX[1] - .12, 1.34, -.36);
        let e = eDish.clone(); if (t >= T(38) + .1) { e = eDish.clone().lerp(at(SX[1] - .15, 1.3, -.3), ss(seg(t, T(38) + .1, T(39)))); e.lerp(eEar, ear); e.lerp(eLow, low); }
        P.egg.group.position.copy(e); P.egg.group.visible = served;
        if (pick > 0) V.hands.R = { mix: [V.hands.R, { grip: [e.x - .0, e.y - .035, e.z - .02], kind: 'grip' }, pick] };
        if (t > T(38)) look = t < T(40) ? e.toArray() : t < T(48) ? kitchen : t < T(50) ? lookL : t < T(52) ? lookR : t < T(57) ? bowlAt(2).toArray() : e.toArray();
        if (t > T(40) && t < T(45)) V.head = { tilt: -.22 * ear * (1 - low) };
      }
      voy.draw({ ...V, ...eVoy(t), lookAt: look }, { t });
    } else {
      // ── shot 2: he walks along the front to the door, looks up at the city on « Tokyo », reaches for the noren ──
      const s = wS(t), V = R6.walk(voy.G, wPath, s, { stride: .7, amp: .9 }), p = wA.clone().lerp(wB, s / wLen);
      const up = ss(seg(t, T(12) - .1, T(12) + .2)) * (1 - ss(seg(t, T(14), T(14) + .2))), reach = ss(seg(t, tIn - .42, tIn - .08));
      const ahead = ST.at(SA.noren[0], 1.55, SA.noren[2] + .3), sky = p.clone().add(new THREE.Vector3(2.2, 3.4, 1.6));
      if (reach > 0) V.hands.R = { mix: [V.hands.R, { grip: ST.at(...SA.noren).toArray(), kind: 'open' }, reach * .8] };
      voy.draw({ ...V, ...eVoy(t), lookAt: ahead.lerp(sky, up).toArray() }, { t });
    }
    focus(ctx, FT, tc, camAt(tc));
  }
  const figs = [['employé', emp, 0], ['voyageur', voy, 1], ['dame', oba, 2], ['étudiant', etu, 3]];
  const mine = t => t < tOut || t >= tBack;
  return {
    camAt, update, D, ST, P, cuts: SH.cuts, shots: SH,
    show(on) { D.group.visible = on; ST.show(false); for (const f of figsAll) f.mesh.visible = on;
      if (!on) for (const o of Object.values(P)) { if (o && o.b) { vis(o.b, false); vis(o.c, false); vis(o.r, false); } else if (o) vis(o, false); } },
    subjects(t) {
      const sub = (name, p, feet, key) => ({ name, head: p.J.Hc, feet, face: p.J.F, key: key && mine(t), plant: { L: null, R: null } });
      if (street(t)) return [sub('voyageur', voy, wA.clone().lerp(wB, wS(t) / wLen), true)];
      const list = figs.map(([name, p, i]) => sub(name, p, seat(i), name === 'employé' ? t < T(3) : name === 'voyageur' ? (t >= tIn && t < T(22)) || (t >= T(36) && t < T(48)) || t >= tBack : t >= T(52) && t < tOut));
      if (t >= T(22) && t < T(28)) list.push(sub('serveur', cook, cook.J.Hc.clone().setY(D.at(0, 0, 0).y), true));
      return list;
    },
  };
}
