// film.js: episode "pneus-pluie" (the hand-grooved racing tyres that win when the rain comes). One continuous camera that lives at tyre height (camera.md).
// Own modules: sets/circuit.js (the circuit: paddock, garages, last corner, grandstand, bales), props/tyre.js (slick / hand-grooved tyre, gouge, rubber curls),
// props/racecar.js (the single-seater, two liveries), cast/costumes_civil.js (mecano, patron, pilote, pilote_j, equipier_a/b, geant_a/b). Everything else is the engine.
// The eve in the paddock (sentences 1–9) is staged here; race day (sentences 10–30) lives in film_race.js. Two listed cuts: the dip to dark in the tyre groove (eve → race day)
// and the lightning that whites the frame out (pits → the approach straight in the cloudburst).
// Times come from timeline.json through core/layout.js (T(i) = start of word i); never raw seconds for story events.
import * as THREE from 'three';
import * as L from './core/layout.js';
import { spline, place, seg, ss, focusTrack, focus } from './core/cam.js';
import * as R6 from './cast/figure.js';
import * as A from './cast/acting.js';
import { exOf } from './cast/costumes.js';
import { CAST_CIVIL as CV } from './cast/costumes_civil.js';
import * as TY from './props/tyre.js';
import * as RC from './props/racecar.js';
import { makeLight } from './core/world.js';
import { fade, flash } from './kit/transitions.js';
import * as RACE from './film_race.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), T = L.T, T1 = L.T1, PI = Math.PI, TAU = PI * 2;
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const arr = p => p == null ? null : Array.isArray(p) ? p : [p.x, p.y, p.z];

export async function build(ctx) {
  ctx.setRange(.1, 4000);
  const CI = await import('./sets/circuit.js'), W = await CI.build(ctx, {});
  const SK = await import('./world/skies.js'), sky = await SK.build(ctx, { preset: 'gold' });
  const SKY = { circuit_eve: 'gold', circuit: 'summer', circuit_grey: 'drizzle', circuit_rain: 'drizzle' };
  for (const st of ['circuit', 'circuit_grey', 'circuit_rain', 'circuit_eve']) { ctx.setState(st, false, true); sky.set(SKY[st]); sky.bake(st); }
  ctx.setState('circuit_eve', false, true);
  const skyL = Object.create(sky); skyL.blend = (a, b, u) => sky.blend(SKY[a] || a, SKY[b] || b, u); const setLight = makeLight(ctx, { sky: skyL });
  const tJ1 = T1(96) + .12, tJ2 = T(201) + .14, FD = fade(ctx), FL = flash(ctx);
  W.fit(9, 11, 34);
  // ── the mechanic's corner: crate, the tyre he cuts, the gouge, three more tyres, tools ──
  const MC = V(9.8, 0, 11.6), yawM = -.14, Fm = V(Math.cos(yawM), 0, Math.sin(yawM)), Lm = V(0, 1, 0).cross(Fm.clone());
  const g = W.group, mesh = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
  const M = await import('./kit/mat.js');
  { const wood = M.wood({ col: '#8f6d47', boards: 4, tile: 1.2, seed: 2 }), dark = M.timber('#57432f'); const c = mesh(M.G.boxUV(M.G.rbox(.62, .42, .46, .012)), wood, MC.x - .02, .21, MC.z); c.rotation.y = -yawM; for (const s of [-1, 1]) { const b = mesh(M.G.rbox(.05, .43, .48, .008), dark, MC.x - .02 + Fm.z * 0 + s * .27 * Lm.x * 0, .215, MC.z); b.position.add(Lm.clone().multiplyScalar(s * .0)).add(Fm.clone().multiplyScalar(s * .27)); b.rotation.y = -yawM; } }
  const HT = TY.build(ctx, { kind: 'grooved', carve: true, wheel: false, seal: true }); HT.seal(false); g.add(HT.group);
  const tyreC = MC.clone().addScaledVector(Fm, .56); tyreC.y = HT.R; HT.group.position.copy(tyreC); HT.group.rotation.y = -yawM;
  const gouge = TY.gouge(ctx); g.add(gouge);
  // three more new tyres stacked on his left (camera right), the one already finished leaning on them; a tool crate, an oil can, rags
  const sealed = [];
  { const base = MC.clone().addScaledVector(Lm, -1.25).addScaledVector(Fm, .25); for (let i = 0; i < 2; i++) { const t = TY.build(ctx, { kind: 'slick', wheel: false, seal: true }); t.seal(false); sealed.push(t); t.group.rotation.x = PI / 2; t.group.rotation.z = i * 1.3; t.group.position.set(base.x + i * .03, t.w / 2 + i * (t.w + .004), base.z - i * .02); g.add(t.group); }
    const t3 = TY.build(ctx, { kind: 'grooved', wheel: false, seal: true }); t3.seal(false); sealed.push(t3); t3.group.position.set(base.x + .5, t3.R - .01, base.z + .42); t3.group.rotation.set(0, -yawM + 1.25, 0); t3.group.rotateX(-.2); g.add(t3.group);
    const tb = MC.clone().addScaledVector(Lm, .95).addScaledVector(Fm, .5); const red = M.paint('#a8231f', { rough: .5, coat: .3 }), steel = M.steel();
    const box = mesh(M.G.rbox(.52, .2, .24, .02), red, tb.x, .1, tb.z); box.rotation.y = .5; const lid = mesh(M.G.rbox(.52, .03, .24, .012), red, tb.x - .06, .3, tb.z + .13); lid.rotation.set(-1.1, .5, 0);
    for (let i = 0; i < 3; i++) { const sp = mesh(M.G.rbox(.28, .016, .03, .005), steel, tb.x + .35 + i * .05, .012, tb.z - .25 + i * .11); sp.rotation.y = .3 + i * .7; }
    const can = mesh(new THREE.CylinderGeometry(.06, .07, .16, 14), M.paint('#d6a21e', { rough: .5 }), tb.x - .4, .08, tb.z - .2); void can; const sp2 = mesh(new THREE.ConeGeometry(.02, .16, 8), M.brass(.3), tb.x - .4, .22, tb.z - .2); sp2.rotation.z = -.5; }
  // a drum and a jerrycan near the lens (the soft foreground of frame 0)
  { const m = M.paint('#2f5560', { rough: .55, coat: .25 }); mesh(new THREE.CylinderGeometry(.29, .29, .88, 20), m, 12.9, .44, 12.05); for (const y of [.24, .64]) mesh(new THREE.TorusGeometry(.292, .012, 5, 20).rotateX(PI / 2), m, 12.9, y, 12.05); }
  // the ground between the lens and the mechanic (the bottom of the frame): a tool roll with spanners, a mallet, an oil can, a spare tyre lying with a rag, a bucket
  { const steel = M.steel(), canvasM = M.burlap ? M.burlap() : M.matte('#b9a57c', .9), wood = M.timber('#a8713c'), rag = M.matte('#b8433a', .95);
    const roll = mesh(M.G.rbox(.62, .012, .34, .005), canvasM, 11.55, .008, 11.25); roll.rotation.y = .35; const rl = mesh(new THREE.CylinderGeometry(.035, .035, .34, 10).rotateX(PI / 2), canvasM, 11.86, .035, 11.14); rl.rotation.y = .35;
    for (let i = 0; i < 5; i++) { const sp = mesh(M.G.rbox(.022, .012, .2 + i * .025, .004), steel, 11.36 + i * .085, .02, 11.3 - i * .03); sp.rotation.y = .35; const hd = mesh(new THREE.TorusGeometry(.018, .006, 5, 10, 4.6).rotateX(PI / 2), steel, 11.36 + i * .085 + .04, .02, 11.19 - i * .03 - i * .012); hd.rotation.y = .35; }
    const mh = mesh(new THREE.CylinderGeometry(.05, .05, .13, 12).rotateZ(PI / 2), M.matte('#2a2622', .7), 11.2, .05, 12.15); mh.rotation.y = .9; const mhd = mesh(new THREE.CylinderGeometry(.014, .017, .3, 8).rotateX(PI / 2), wood, 11.28, .05, 12.27); mhd.rotation.y = .9 - PI / 2 + 1.2;
    mesh(new THREE.CylinderGeometry(.06, .075, .15, 14), M.paint('#d6a21e', { rough: .5 }), 11.75, .075, 11.85); const sp2 = mesh(new THREE.ConeGeometry(.018, .2, 8), M.brass(.3), 11.82, .2, 11.85); sp2.rotation.z = -.6;
    const lt = TY.build(ctx, { kind: 'slick', wheel: false }); lt.group.rotation.x = PI / 2; lt.group.position.set(11.75, lt.w / 2, 10.35); g.add(lt.group); const rg = mesh(new THREE.SphereGeometry(.16, 12, 8).scale(1, .22, .8), rag, 11.62, lt.w + .02, 10.3); rg.rotation.y = .6;
    const bk = mesh(new THREE.CylinderGeometry(.15, .12, .27, 16, 1, true), Object.assign(M.steel().clone(), { side: THREE.DoubleSide }), 10.95, .135, 10.5); void bk; mesh(new THREE.CircleGeometry(.125, 16).rotateX(-PI / 2), M.matte('#1c1a18', .3), 10.95, .2, 10.5); }
  // rubber curls already on the ground, and one per stroke of the gouge
  const curls = []; for (let i = 0; i < 16; i++) { const c = TY.curl(ctx, i + 2); c.scale.setScalar(1.5); c.position.set(tyreC.x + .12 + hash(i * 1.7) * (i < 9 ? .5 : 1.3), .016, tyreC.z - .5 + hash(i * 3.3) * 1.0); c.rotation.set(PI / 2, 0, hash(i * 5.1) * 6); g.add(c); }
  const KS = [T(2) - .12, T(8) - .05, T(15) - .05, T(20) + .05, T(91) - .05], DS = .46;   // strokes: on "creusé", "tout neufs", "grande", then one more before the boss arrives
  const cutAt = t => 3 + KS.reduce((s, k) => s + ss(seg(t, k, k + DS)), 0), turnAt = t => 3 + KS.reduce((s, k) => s + ss(seg(t, k + DS + .06, k + DS + .34)), 0), BETA = .34;
  const setTyre = t => { const c = Math.min(cutAt(t), 3 + KS.length - .0001); HT.setCut(c); HT.spin(BETA - PI + TAU * (turnAt(t) + .5) / HT.N); HT.group.updateMatrixWorld(true); return c; };
  const tipAt = c => HT.group.localToWorld(HT.grooveAt(Math.floor(c), c - Math.floor(c)));
  let gripNow = tyreC.clone();
  const fly = KS.map((k, i) => { const c = TY.curl(ctx, 40 + i); g.add(c); return c; });
  // ── the yellow car on stands in the small garage; the giant's three red cars next door ──
  const YC = RC.build(ctx, { num: 7, wheels: false, parent: g }); YC.set({ pos: [5.6, 0, 16.3], yaw: -PI / 2 + .12 });
  const RED = [14.6, 18.1, 21.6].map((x, i) => { const c = RC.build(ctx, { col: '#b3222f', stripe: '#f1ede2', num: i + 1, tyres: 'slick', parent: g }); c.set({ pos: [x, 0, 12.3 - i * .15], yaw: -PI / 2 + .3 }); return c; });
  // ── cast ──
  const mec = R6.make(ctx, CV.mecano), boss = R6.make(ctx, CV.patron), eqA = R6.make(ctx, CV.equipier_a), eqB = R6.make(ctx, CV.equipier_b);
  const stew = R6.make(ctx, CV.gent_flatcap);
  const rival = R6.make(ctx, CV.pilote), gA = R6.make(ctx, CV.geant_a), gB = R6.make(ctx, CV.geant_b), gC = R6.make(ctx, CV.geant_a);
  const ex = (def, ks, seed) => R6.exprTrack(ks.map(([t, n, d]) => [t, typeof n === 'string' ? exOf(def, n, R6.EX) : n, d ?? .2]), seed);
  const exMec = ex(CV.mecano, [[0, 'think'], [T(22) + .1, 'calm'], [T(33), 'smug'], [T(39), 'think'], [T(72), 'calm'], [T(81), 'smug'], [T(89), 'think'], [T(95), 'smug']], 3);
  const exBoss = ex(CV.patron, [[0, 'calm'], [T(25), 'surprise', .1], [T(29), 'gulp'], [T(33) - .15, 'angry'], [T(39), 'worry'], [T(62), 'tired'], [T(72), 'worry']], 5);
  const exEq = def => ex(def, [[0, 'calm'], [T(25) + .2, 'surprise'], [T(33), 'worry'], [T(83), 'think'], [T(86), 'smug']], 7);
  const exStew = ex(CV.gent_flatcap, [[0, 'calm'], [T(72), 'think'], [T(80), 'proud']], 6);
  const exA = exEq(CV.equipier_a), exB = exEq(CV.equipier_b);
  const exRival = ex(CV.pilote, [[0, 'smug']], 9);
  // ── blocking ──
  const line = (a, b) => s => { const d = b.clone().sub(a), l = d.length(), q = a.clone().addScaledVector(d, Math.min(s, l) / l); return q.toArray(); };
  const walkTo = (G, a, b, t, t0, t1, yawEnd, o = {}) => {   // walk, then step into the stance one foot at a time: the feet never slide (pattern of the golden-spike example)
    const l = b.clone().sub(a).length(), wk = q => R6.walk(G, line(a, b), Math.max(.001, l * q * .999), { stride: .78, ...o }), end = tt => R6.stand(G, b.toArray(), yawEnd, tt, { seed: o.seed || 1 });
    const st0 = tt => R6.stand(G, a.toArray(), Math.atan2(b.z - a.z, b.x - a.x), tt, { seed: o.seed || 1 });
    if (t < t0 - .4) return st0(t);
    if (t < t0) return A.stepInto(G, st0(t0 - .4), null, null, (t - t0 + .4) / .4, { to: wk(0) });
    if (t < t1) return wk(seg(t, t0, t1));
    if (t < t1 + .6) return A.stepInto(G, wk(1), b.toArray(), yawEnd, (t - t1) / .6, { to: end(t1 + .6) });
    return end(t); };
  const B0 = V(6.9, 0, 15.6), B1 = V(9.45, 0, 13.0), yawB = Math.atan2(tyreC.z - B1.z, tyreC.x + .2 - B1.x), tb0 = T(21) - 1.25, tb1 = T(24);
  const E0 = V(5.9, 0, 16.9), E1 = V(10.1, 0, 13.75), te0 = T(26), te1 = T(30) - .1;
  const tSway0 = T(29), tSway1 = T(32) + .3, tYell0 = T(33), tYell1 = T1(38);
  // ── camera: one take. Keys on words; frame 0 medium with the place, a fast push to the tyre by 1 s, then an arc that opens the garage for the boss ──
  setTyre(tJ1); const tipJ = tipAt(3 + KS.length - .35), nJ = tipJ.clone().sub(tyreC).normalize(); setTyre(0);
  // the steward's brush and paint pot
  const brush = new THREE.Group(), pot = new THREE.Group(); g.add(brush, pot); { const bm = new THREE.Mesh(new THREE.CylinderGeometry(.01, .012, .2, 8).translate(0, .1, 0), M.timber('#7a4a26')); const bt = new THREE.Mesh(new THREE.CylinderGeometry(.02, .014, .06, 8).translate(0, -.02, 0), M.matte('#f2efe6', .6)); brush.add(bm, bt); const pc = new THREE.Mesh(new THREE.CylinderGeometry(.07, .065, .13, 14).translate(0, -.08, 0), M.steel()); const pw = new THREE.Mesh(new THREE.CircleGeometry(.062, 14).rotateX(-PI / 2).translate(0, -.02, 0), M.matte('#f2efe6', .5)); pot.add(pc, pw); }
  const SW0 = V(13.4, 0, 14.0), SW1 = V(10.72, 0, 12.02), SW2 = V(13.6, 0, 12.9), yawS = Math.atan2(tyreC.z - SW1.z, tyreC.x - SW1.x), ts0 = T(60), ts1 = T(68), ts2 = T(81) - .1, ts3 = T(86);
  const cam = spline([
    [0,           14.4, 1.30, 10.9,   9.95, .36, 11.6,   50],
    [1.0,         13.75, 1.12, 10.95, 10.2, .34, 11.6,   46, .6],
    [T(13),       13.25, 1.08, 9.6,   10.0, .46, 11.75,  47],
    [T(22),       13.1, 1.30, 9.2,    9.55, .64, 12.2,   51],
    [T(29),       12.7, 1.38, 9.5,    9.5, .68, 12.3,    51],
    [T(36),       12.2, 1.42, 9.9,    9.45, .72, 12.4,   49],
    [T(39),       12.5, 1.75, 9.3,    9.6, 1.0, 12.6,    50],
    [T(45),       10.6, 5.6, 6.0,     17.6, 1.7, 15.2,   56],     // "le plus gros fabricant": up and over to the giant's garage
    [T(53),       16.0, .62, 9.3,     17.9, .16, 10.9,   46],     // down to the first red car: the new slick tyre
    [T(61),       16.75, .5, 9.9,     17.85, .2, 10.85,  40],
    [T(66),       12.9, 1.45, 9.4,    9.5, .8, 12.4,     49],     // back to the boss: "trop tard"
    [T(70),       13.5, 1.25, 8.9,    10.4, .85, 11.9,   48],     // the steward bends over the tyre
    [T(73),       13.1, 1.05, 9.1,    10.4, .75, 11.8,   45],
    [T(78),       12.0, .7, 10.2,     10.4, .5, 11.6,    36],     // the white seal, close
    [T(80),       12.2, .85, 10.0,    10.3, .7, 11.9,    40],
    [T(84),       13.0, 1.3, 9.3,     10.0, 1.0, 13.2,   48],     // the team mate above the tyre
    [T(88),       12.9, 1.3, 9.5,     10.0, 1.0, 13.1,   47],
    [T(90),       12.1, .95, 10.2,    10.1, .55, 11.7,   44],
    [T(93),       11.4, .66, 10.8,    10.3, .42, 11.6,   40],
    [T(95),       10.95, .6, 11.1,    tipJ.x, tipJ.y, tipJ.z, 34],
    [tJ1,         tipJ.x + nJ.x * .1 + Lm.x * .05, tipJ.y + nJ.y * .1, tipJ.z + nJ.z * .1 + Lm.z * .05,   tipJ.x - nJ.x * .2, tipJ.y - nJ.y * .2, tipJ.z - nJ.z * .2,   30],     // into the fresh groove: dark
  ], true);
  const race = await RACE.build(ctx, { W, tJ1, tJ2, cast: { mec, boss, eqA, eqB, stew, rival } });
  const camAt = t => t < tJ1 ? cam(t) : race.camAt(t);
  let mecHead = V(9.9, 1.1, 11.6), bossHead = V(8.75, 1.5, 13.05), tipNow = tyreC.clone(), stewHead = V(10.7, 1.4, 12), eqHead = V(8.95, 1.5, 13.85), stage = '';
  const offP = p => p.draw({ ...R6.stand(p.G, [0, -80, 0], 0, 0, { seed: 1 }), on: false }, { t: 0 });
  const lightAt = t => t < tJ1 ? ['circuit_eve', 'circuit_eve', 0] : t < T(163) ? ['circuit', 'circuit', 0] : t < T(178) ? ['circuit', 'circuit_grey', ss(seg(t, T(163), T(177)))] : t < tJ2 ? ['circuit_grey', 'circuit_rain', .6 * ss(seg(t, T(196), tJ2))] : ['circuit_rain', 'circuit_rain', 0];
  const FT = focusTrack([
    [0, () => tipNow, { pull: .3 }],
    [T(12), () => mecHead, { pull: .5 }],
    [T(22), () => bossHead, { pull: .5 }],
    [T(25), () => tipNow, { pull: .3, look: 'close' }],
    [T(29), () => bossHead, { pull: .4 }],
    [T(45), [18, 3.6, 14], { look: 'wide', pull: .7 }],
    [T(53), [17.8, .34, 10.8], { look: 'close', pull: .6 }],
    [T(63), () => bossHead, { pull: .6 }],
    [T(70), () => stewHead, { pull: .5 }], [T(73), () => tyreC, { look: 'close', pull: .4 }], [T(82), () => eqHead, { pull: .5 }], [T(89), () => tipNow, { look: 'close', pull: .5 }],
    ...race.focusKeys,
  ]);
  const who = (p, name, key) => ({ name, key, head: p.J && p.J.Hc ? arr(p.J.Hc) : null, feet: p.J && p.J.anL ? [(p.J.anL.x + p.J.anR.x) / 2, 0, (p.J.anL.z + p.J.anR.z) / 2] : null, face: p.J && p.J.F ? arr(p.J.F) : null });
  const E = (def, name, t, seed) => R6.expr({ ...exOf(def, name, R6.EX), blink: R6.blink(t, seed) });
  return {
    dur: L.DUR, camAt, noDof: [], mbMin: () => 4,
    cuts: [{ t: tJ1, why: 'the eve → race day: a dip to dark inside the fresh tyre groove' }, { t: tJ2, why: 'lightning whites the frame out: from the pits to the approach straight in the cloudburst' }],
    subjects(t) { this.update(t, t); return t < tJ1 ? [who(mec, 'mecano', t < T(21)), who(boss, 'patron', t >= T(21) && t < T(39)), who(stew, 'commissaire', t >= T(69) && t < T(73)), who(eqA, 'equipier', t >= T(83) && t < T(89))] : race.subjects(t); },
    contacts(t) { this.update(t, t); return t < T(21) && mec.J && mec.J.paR ? [{ name: 'hand R ↔ gouge', a: mec.J.paR, b: gripNow, max: .02 }] : []; },
    update(ts, tc) {
      const t = tc; place(ctx, camAt(ts)); W.update(ts);
      const [la, lb, lu] = lightAt(t); setLight(la, lb, lu, { slide: true }); W.wet(race.wetAt(t));
      FD.set({ a: t < tJ1 ? ss(seg(t, tJ1 - .3, tJ1 - .05)) : 1 - ss(seg(t, tJ1 + .02, tJ1 + .32)) });
      FL.set({ at: V(-30, 30, 60), k: t < tJ2 ? ss(seg(t, tJ2 - .16, tJ2 - .02)) : 1 - ss(seg(t, tJ2 + .02, tJ2 + .3)) });
      const eve = t < tJ1; if (stage !== (eve ? 'eve' : 'race')) { stage = eve ? 'eve' : 'race'; YC.group.visible = eve; for (const c of RED) c.group.visible = eve; }
      if (!eve) { const sh = race.shadowAt(t); if (sh) W.fit(...sh); else { const c = camAt(ts); W.fit(c[3], c[5], 36); } for (const p of [gA, gB, gC]) offP(p); gouge.visible = false; brush.visible = pot.visible = false; setTyre(tJ1 - .01); race.update(t); focus(ctx, FT, tc, camAt(tc)); return; }
      W.fit(9, 11, 34); race.off(); gouge.visible = true;
      // ── the tyre and the gouge ──
      const c = setTyre(t), tip = tipAt(c); tipNow = tip.clone();
      const kNow = KS.findIndex(k => t >= k - .25 && t < k + DS + .15), working = t < T(22) + .2;
      const nrm = tip.clone().sub(tyreC); nrm.z -= Lm.z * nrm.dot(Lm); nrm.addScaledVector(Lm, -nrm.dot(Lm)).normalize();
      const axis = nrm.clone().multiplyScalar(.5).addScaledVector(Lm, .78).addScaledVector(Fm, -.25).normalize();   // the handle trails behind the cut, toward him
      const lift = kNow < 0 ? .05 : .0 + .04 * (1 - ss(seg(t, KS[kNow] - .25, KS[kNow])));
      const gp = tip.clone().addScaledVector(nrm, lift);
      gouge.position.copy(gp); gouge.quaternion.setFromUnitVectors(V(0, 1, 0), axis);
      fly.forEach((cm, i) => { const k = KS[i], u = seg(t, k, k + DS); if (t < k + .08) { cm.visible = false; return; } cm.visible = true;
        const end = tipAt(3 + i + .999), v0 = V(.5 + .2 * hash(i), 1.1, -.5 + hash(i * 3) * .9), tau = Math.max(0, t - k - DS), tl = (v0.y + Math.sqrt(v0.y * v0.y + 19.6 * (end.y - .013))) / 9.8, q = Math.min(tau, tl);
        if (u < 1) { cm.position.copy(tip).addScaledVector(nrm, .012); cm.scale.setScalar(.25 + .75 * u); cm.rotation.set(0, 0, 1.2); } else { cm.scale.setScalar(1); cm.position.set(end.x + v0.x * q, Math.max(.013, end.y + v0.y * q - 4.9 * q * q), end.z + v0.z * q); cm.rotation.set(q * 9 + (q >= tl ? PI / 2 : 0), q * 5, i); } });
      // ── the mechanic: seated on the crate, the tyre between his knees, cutting; he looks up when the boss arrives, shrugs at the yelling, goes back to work ──
      let SM = R6.sit(mec.G, MC.toArray(), yawM, .42);
      SM.feet = { L: { p: MC.clone().addScaledVector(Lm, .3).addScaledVector(Fm, .42) }, R: { p: MC.clone().addScaledVector(Lm, -.3).addScaledVector(Fm, .42) } };
      const up = ss(seg(t, T(22) - .1, T(22) + .3)) * (1 - ss(seg(t, T(39), T(39) + .4))) + ss(seg(t, T(70), T(71))) * (1 - ss(seg(t, T(88), T(89))));
      SM.lean = .52 - .38 * up + .03 * Math.sin(t * 9) * (kNow >= 0 ? 1 : 0);
      const hR = gp.clone().addScaledVector(axis, .15); gripNow = hR.clone(); const hL = tyreC.clone().add(V(0, HT.R + .02, 0)).addScaledVector(Fm, -.1).addScaledVector(Lm, .07);
      SM.hands = { R: { p: hR, kind: 'fist' }, L: { p: hL, kind: 'grip' } };
      const shrug = ss(seg(t, T(36), T(36) + .25)) * (1 - ss(seg(t, T(38), T(38) + .4)));
      if (shrug > 0) SM.hands.L = { mix: [{ p: hL, kind: 'grip' }, { a: [.25, .55, -.25], kind: 'open' }, shrug] };
      const eM = exMec(t); mecHead = mec.J && mec.J.Hc ? mec.J.Hc.clone() : mecHead;
      mec.draw({ ...SM, E: eM.E, sq: eM.sq, lookAt: up > .5 ? (t > T(69) && t < T(81) ? arr(stewHead) : t >= T(81) && t < T(89) ? arr(eqHead) : [bossHead.x, bossHead.y, bossHead.z]) : [tip.x + Fm.x * 1.1, tip.y + .25, tip.z + Fm.z * 1.1] }, { t });
      if (mec.J && mec.J.paR) { const dv = mec.J.paR.clone().sub(gp), ln = dv.length(); if (ln > .02) { dv.multiplyScalar(1 / ln); gouge.quaternion.setFromUnitVectors(V(0, 1, 0), dv); gripNow = gp.clone().addScaledVector(dv, Math.max(.1, Math.min(.3, ln))); } }
      // ── the boss: out of the garage, sees the grooves, nearly faints, is propped up, then yells and points ──
      let SB = walkTo(boss.G, B0, B1, t, tb0, tb1, yawB, { seed: 5, stride: .74 });
      const sway = ss(seg(t, tSway0, tSway0 + .5)) * (1 - ss(seg(t, tSway1, tSway1 + .35)));
      if (sway > 0) { SB.lean = (SB.lean || 0) - .34 * sway; SB.roll = (SB.roll || 0) + .1 * sway * Math.sin((t - tSway0) * 5); SB.hatTilt = .5 * sway; SB.hands = { L: { a: [.1, .5, -.5 + .5 * sway], kind: 'open' }, R: { head: [.2, .0, .25], kind: 'open' } }; }
      const yl = ss(seg(t, tYell0 - .15, tYell0 + .1)) * (1 - ss(seg(t, tYell1 + .2, tYell1 + .6)));
      if (yl > 0) SB = A.over(SB, A.point([tyreC.x, tyreC.y + .2, tyreC.z], { side: 'R', k: yl }));
      const late = ss(seg(t, T(62), T(63) + .1));
      if (late > 0) SB.hands = { ...(SB.hands || {}), L: { mix: [null, { chest: [.28, .12, .16], kind: 'grip' }, late] } };
      const eB = exBoss(t), talk = t >= tYell0 && t < tYell1 ? R6.talkE(t, 1, 4) : {};
      bossHead = boss.J && boss.J.Hc ? boss.J.Hc.clone() : bossHead;
      boss.draw({ ...SB, E: { ...eB.E, ...talk }, sq: eB.sq, lookAt: t < T(24) ? [MC.x, 1.0, MC.z] : t < T(39) ? [tyreC.x, tyreC.y + .2, tyreC.z] : t < T(62) ? [18, 3, 14] : t < T(68) ? [9.2, 1.0, 12.6] : t < T(81) ? arr(stewHead) : [tyreC.x, tyreC.y + .2, tyreC.z] }, { t });
      // ── team mates: one follows the boss and props him up, the other works at the car in the garage (life in the back) ──
      let SA = walkTo(eqA.G, E0, E1, t, te0, te1, Math.atan2(B1.z - E1.z, B1.x - E1.x), { seed: 8, stride: .8 });
      if (sway > 0 && t > te1) SA.hands = { L: { p: bossHead.clone().add(V(-.1, -.42, .25)), kind: 'open' }, R: { p: bossHead.clone().add(V(-.3, -.5, .1)), kind: 'open' } };
      const loco = ss(seg(t, T(85) - .1, T(86))) * (1 - ss(seg(t, T1(88) + .1, T1(88) + .45)));
      if (loco > 0) SA.hands = { ...(SA.hands || {}), R: { mix: [null, { head: [.3 + .1 * Math.cos(t * 13), 1.0, .32 + .1 * Math.sin(t * 13)], kind: 'fist' }, loco] } };
      const eA = exA(t); eqA.draw({ ...SA, E: eA.E, sq: eA.sq, lookAt: t < T(33) ? arr(bossHead) : loco > .3 ? [12.6, 1.3, 9.6] : [tyreC.x, tyreC.y, tyreC.z] }, { t }); eqHead = eqA.J.Hc.clone();
      // the steward: walks in, bends over the tyre and paints the white seal on it ("règle", "pneus"), straightens up on "départ", walks on
      { let SS = t < ts2 ? walkTo(stew.G, SW0, SW1, t, ts0, ts1, yawS, { seed: 6, stride: .76 }) : walkTo(stew.G, SW1, SW2, t, ts2, ts3, -.4, { seed: 6, stride: .76 });
        const bend = ss(seg(t, ts1 + .3, T(72))) * (1 - ss(seg(t, T(80), T(80) + .35))), th = 1.15 + .9 * ss(seg(t, T(73) - .2, T(73) + .22)) + .9 * ss(seg(t, T(78) - .2, T(78) + .22));
        const bp = tyreC.clone().addScaledVector(Lm, HT.w / 2 + .02).addScaledVector(Fm, .25 * Math.cos(th)).add(V(0, .25 * Math.sin(th), 0)), hp = bp.clone().addScaledVector(Lm, .1).add(V(0, .16, 0));
        if (bend > 0) { SS.lean = (SS.lean || 0) + .55 * bend; SS.hands = { R: { mix: [null, { p: hp, kind: 'fist' }, bend] }, L: { mix: [null, { a: [.3, .2, -.4], kind: 'grip' }, bend] } }; }
        const eS = exStew(t); stew.draw({ ...SS, E: eS.E, sq: eS.sq, lookAt: bend > .4 ? [tyreC.x + Lm.x * .6, tyreC.y + .1, tyreC.z + Lm.z * .6] : t > T(80) ? arr(bossHead) : [tyreC.x, .6, tyreC.z] }, { t }); stewHead = stew.J.Hc.clone();
        brush.visible = pot.visible = t > ts0 && t < ts3 + .5; if (brush.visible) { const pr = stew.J.paR.clone(), d = bend > .5 ? bp.clone().sub(pr).normalize() : V(.2, -1, 0).normalize(); brush.position.copy(pr).addScaledVector(d, .2); brush.quaternion.setFromUnitVectors(V(0, -1, 0), d); pot.position.copy(stew.J.paL); }
        HT.seal(t >= T(73) + .1); for (const q of sealed) q.seal(t >= T(78) + .1); }
      let SE = R6.stand(eqB.G, [4.3, 0, 16.0], .25, t, { seed: 4 }); SE.lean = .22; if (t > T(84) && t < T(89)) SE.head = { yaw: .45 * Math.sin((t - T(84)) * 9), pitch: .05, tilt: 0 }; SE.hands = { R: { p: V(5.05, .78 + .03 * Math.sin(t * 6), 16.05), kind: 'fist' }, L: { p: V(4.95, .7, 16.4), kind: 'grip' } };
      const eE = exB(t); eqB.draw({ ...SE, E: eE.E, sq: eE.sq, lookAt: t > T(25) && t < T(39) ? arr(bossHead) : [5.2, .7, 16.2] }, { t });
      // ── next door: the giant's crew and their driver ──
      const eR = exRival(t); let SR = R6.stand(rival.G, [18.95, 0, 12.8], -2.1, t, { seed: 2 }); SR = A.over(SR, A.hips({})); rival.draw({ ...SR, E: eR.E, sq: eR.sq, lookAt: [12, 1.5, 9] }, { t });
      let S1 = R6.kneel(gA.G, [15.9, 0, 11.7], 2.6, 1, 'R'); S1.hands = { R: { p: V(15.35, .5 + .04 * Math.sin(t * 7), 11.72), kind: 'fist' }, L: { p: V(15.3, .3, 11.95), kind: 'grip' } }; gA.draw({ ...S1, E: E(CV.geant_a, 'calm', t, 3), lookAt: [15.3, .4, 11.8] }, { t });
      let S2 = R6.stand(gB.G, [22.9, 0, 13.3], -1.9, t, { seed: 6 }); S2.hands = { R: { a: [.3, .2, -.35], kind: 'grip' }, L: { a: [.3, .2, -.35], kind: 'grip' } }; gB.draw({ ...S2, E: E(CV.geant_b, 'smile', t, 5), lookAt: [21.6, .8, 12.2] }, { t });
      let S3 = R6.stand(gC.G, [12.4, 0, 14.4], -1.2, t, { seed: 9 }); S3 = A.over(S3, A.hips({})); gC.draw({ ...S3, E: E(CV.geant_a, 'smug', t, 7), lookAt: [9.8, 1, 11.6] }, { t });
      focus(ctx, FT, tc, camAt(tc));
    },
  };
}
