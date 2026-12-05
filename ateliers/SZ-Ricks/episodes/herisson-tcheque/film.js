// film.js: episode "herisson-tcheque" (66.35 s, the user's final voice). A Czech commander puts a steel star on the border road and refuses to fix it to the ground;
// months later the tank that rams it ends up perched on it. One place (sets/steppe.js dressed as a border post by sets/frontiere.js), two light states
// (cz_summer → cz_autumn, blended on line 9), one continuous camera (camera.md), a focus track on every beat.
// Own modules: props/herisson.js (the hedgehog and its rolling), sets/frontiere.js (barrier, hut, blocks, balance, piano, suitcase), cast/costumes_military.js (commandant, soldat_cz).
// Film contract: build(ctx) → { dur, update(ts, tc), camAt(t), cuts, noDof, mbMin, subjects(t) }. Every time comes from the word timeline (L.T(i) = start of word i).
import * as THREE from 'three';
import * as L from './core/layout.js';
import { spline, place, seg, ss, focusTrack, focus } from './core/cam.js';
import { makeLight } from './core/world.js';
import * as R6 from './cast/figure.js';
import * as A from './cast/acting.js';
import { exOf } from './cast/costumes.js';
import { CAST_MILITARY as CM, vary } from './cast/costumes_military.js';
import * as CR from './cast/crowd.js';
import './world/states_war.js';
import { SKIES } from './world/sky_simple.js';
import * as HG from './props/herisson.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), D = (x, y, z) => V(x, y, z).normalize();
const T = L.T, T1 = L.T1, FD = L.DUR, PI = Math.PI, lerp = (a, b, u) => a + (b - a) * u, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const bump = (t, a, b) => (t <= a || t >= b) ? 0 : Math.sin(PI * (t - a) / (b - a));
const pop = (t, t0, d = .3) => { const u = seg(t, t0, t0 + d); if (u <= 0) return 0; if (u >= 1) return 1; const x = u - 1, s = 1.9; return x * x * ((s + 1) * x + s) + 1; };
const inout = (t, a, b, d = .3) => pop(t, a, d) * (1 - ss(seg(t, b, b + d * .7)));
// piecewise keys [[t, v, ease?]]: ease of the segment ENDING at that key: 'ss' (default), 'in' (accelerate), 'out' (brake), 'lin'
const kf = keys => t => { if (t <= keys[0][0]) return keys[0][1]; const n = keys.length; if (t >= keys[n - 1][0]) return keys[n - 1][1]; let i = 0; while (keys[i + 1][0] <= t) i++;
  const a = keys[i], b = keys[i + 1], u = (t - a[0]) / (b[0] - a[0]), e = b[2] || 'ss', w = e === 'in' ? u * u : e === 'out' ? 1 - (1 - u) * (1 - u) : e === 'lin' ? u : u * u * (3 - 2 * u); return a[1] + (b[1] - a[1]) * w; };
const integ = keys => { const acc = [0]; for (let i = 1; i < keys.length; i++) acc.push(acc[i - 1] + keys[i - 1][1] * (keys[i][0] - keys[i - 1][0]));   // ∫ of a piecewise-constant speed [[t, v] …]
  return t => { if (t <= keys[0][0]) return 0; let i = 0; while (i < keys.length - 1 && keys[i + 1][0] <= t) i++; return acc[i] + keys[i][1] * (t - keys[i][0]); }; };

export async function build(ctx) {
  ctx.setRange(.1, 6000);
  // ── light states: copies of the steppe states with a lower sun from the side (light-and-grade.md §1) ──
  const SS = L.STATES.steppe_summer, SF = L.STATES.steppe_frost;
  L.STATES.cz_summer = { ...SS, sun: D(-.80, .50, .33), col: [1.0, .94, .82], I: 6.6, env: .5, post: { ...SS.post, expo: .9, contrast: .96, sharp: .62 }, label: 'border road, summer afternoon: sun 30° from the west (left of the camera)' };
  L.STATES.cz_autumn = { ...SF, sun: D(.62, .40, .67), col: [1.0, .80, .56], I: 6.4, env: .62, fog: ['#ead6b6', .0030], post: { ...SF.post, expo: .9, contrast: .97, sharp: .62, fogMax: .38, sat: 1.30, shTint: [.90, .94, 1.10], hiTint: [1.10, 1.0, .86] },
    puppet: { key: [1.0, .90, .76], amb: [.76, .80, 1.0] }, label: 'border road, autumn morning: low golden sun 24° from the south-east (right of the camera), long shadows, haze' };
  SKIES.cz_summer = SKIES.summer; SKIES.cz_autumn = { ...SKIES.gold, seed: SKIES.summer.seed, cover: Math.max(.5, SKIES.gold.cover) };
  const ST = await import('./sets/steppe.js'), W = await ST.build(ctx), sky = await (await import('./world/sky_simple.js')).build(ctx);
  for (const s of ['cz_autumn', 'cz_summer']) { ctx.setState(s, false, true); sky.set(s); sky.bake(s); }
  const hemi = new THREE.HemisphereLight(SS.hemi[0], SS.hemi[1], SS.hemi[2]); ctx.scene.add(hemi);
  const setLight = makeLight(ctx, { sky });
  const F = await (await import('./sets/frontiere.js')).build(ctx);
  // ── times ──
  const tMid = 24.0;                                    // the blink between the seasons (line 9): everything that changed over the months switches here
  const season = t => ss(seg(t, T(96), T(99) + .55));
  const h1 = T(79) + .12, h2 = T(83) + .1, h3 = T(85) + .56, HITS = [h1, h2, h3];   // the commander's hammer blows
  const tRam = T(149) + .03, tSurge = T(174) + .1, tTip = T(229) - .3;               // the tank hits the hedgehog · floors it · tips over onto it
  // ── the hero hedgehog ──
  const H = HG.build(ctx); ctx.scene.add(H.group);
  let yaw0 = 0, bestSc = -9; for (let i = 0; i < 240; i++) { const y = i * PI / 360, r = H.roller({ pos: [0, 0], yaw: y, dirs: [[-1, 0]] }), s = r.steps[0], mid = s.A.clone().add(s.B).multiplyScalar(.5).normalize(); if (-mid.x > bestSc) { bestSc = -mid.x; yaw0 = y; } }
  const RO = H.roller({ pos: [0, 0], yaw: yaw0, dirs: [[-1, 0], [-1, 0]] }), HX = RO.end.p.x, TIPY = H.len / Math.sqrt(3), CL = .43, LR = 2.7;
  const heroK = t => { if (t < tRam) return .1 * bump(t, T(22) - .05, T(24) + .25) * Math.abs(Math.cos((t - T(22)) * 9));
    if (t < tSurge) { const k = kf([[tRam, 0], [tRam + 1.0, 1, 'out']])(t), a = t - tRam - 1.0; return a > 0 ? 1 - .1 * Math.exp(-3.2 * a) * Math.abs(Math.sin(a * 6.5)) - .035 * bump(t, T(163), T(163) + .5) : k; }
    return kf([[tSurge + .15, 1], [tSurge + 1.35, 2]])(t); };
  const heroDrop = t => t < .22 ? .42 : t < .42 ? .42 * (1 - ((t - .22) / .2) ** 2) : .07 * Math.exp(-(t - .42) * 7) * Math.abs(Math.sin((t - .42) * 13));
  const hop = (t, t0, h = .02) => { const a = t - t0; return a > 0 && a < .2 ? h * Math.sin(PI * a / .2) : 0; };
  const heroPose = t => { const p = RO.at(heroK(t)); p.p.y += heroDrop(t) + HITS.reduce((s, h) => s + hop(t, h), 0);
    if (t < .42) p.q.premultiply(new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), -.16 * (1 - t / .42))); return p; };
  // ── the line of hedgehogs along the border (line 8): light copies, popping in with each blow and then in a wave to the horizon ──
  const rnd = L && ctx.util && ctx.util.rng ? ctx.util.rng(77) : (() => { let s = 77; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
  const LINE = []; for (let n = 0; n < 72; n++) { const z = -5.3 - 3.3 * n; LINE.push({ x: (rnd() - .5) * .5, z, yaw: rnd() * 6.28, s: z < -8 ? 1.12 : 1, tp: n < 2 ? h1 + .04 * n : n < 6 ? h2 + .05 * (n - 2) : h3 + .02 + .028 * (n - 6) }); }
  for (let n = 0; n < 9; n++) LINE.push({ x: (rnd() - .5) * .5, z: 14.5 + 3.3 * n, yaw: rnd() * 6.28, s: 1, tp: h3 + .1 + .05 * n });
  const LN = HG.instanced(ctx, LINE); ctx.scene.add(LN.mesh);
  // ── tanks ──
  const PZ = await import('./props/panzer4.js');
  const mkTank = async n => { const tk = await PZ.build(ctx, { n }), outer = new THREE.Group(); outer.rotation.y = -PI / 2; outer.add(tk.group); ctx.scene.add(outer); return { ...tk, outer }; };
  const TK = await mkTank(7), TK2 = await mkTank(4), TK3 = await mkTank(9);
  // contact shadow under each tank (the low autumn sun throws the real shadow behind the hull, away from the camera, and the tank read as floating in the animatic)
  const shTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 6, 64, 64, 64); gr.addColorStop(0, 'rgba(0,0,0,.7)'); gr.addColorStop(.62, 'rgba(0,0,0,.46)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
  for (const tk of [TK, TK2, TK3]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(4.3, 8.2), new THREE.MeshBasicMaterial({ map: shTex, transparent: true, depthWrite: false, color: '#17121c' })); m.rotation.x = -PI / 2; m.position.y = .035; m.renderOrder = 2; tk.outer.add(m); tk.blob = m; }
  TK2.outer.position.set(21.5, 0, 6.8); TK2.outer.rotation.y = -PI / 2 + .12;
  const rxK = kf([[T(110) + .25, 16.2], [T(123) - .2, 9.9], [tRam - .5, 9.9], [tRam, 6.66, 'in'], [tRam + .95, 5.76, 'out'], [tSurge - .25, 5.76], [tSurge + .05, 5.2, 'in'], [tSurge + 1.8, HX + 4.64, 'out'], [T(217), HX + 4.5, 'lin'], [tTip, HX + 2.53]]);
  const spin = integ([[tSurge + .1, 2.2], [tSurge + 1.8, .7], [T(217), 4.2], [tTip, 6], [tTip + 2.5, 4], [FD + 1, 4]]);
  const rev = t => Math.max(.12, bump(t, T(143), T(147)) , ss(seg(t, tRam - .7, tRam - .3)) * (1 - ss(seg(t, tRam + .9, tRam + 1.6))), ss(seg(t, tSurge - .5, tSurge - .2)) * (.55 + .45 * ss(seg(t, T(215), T(218)))) * (t < T(110) ? 0 : 1));
  const tankPose = t => { const rx = rxK(t), w = ss(seg(t, tSurge + .1, tSurge + 1.45)), thA = w * Math.asin(Math.min(.8, (TIPY - CL) / Math.max(1.3, rx - HX)));
    let x = rx - LR * Math.cos(thA), y = LR * Math.sin(thA), th = thA;
    if (t > tTip) { const a = t - tTip, th0 = Math.asin((TIPY - CL) / 2.53), thB = th0 * Math.exp(-2.6 * a) * Math.cos(2 * PI * a / 1.3) + .012 * Math.sin(2 * PI * t / 2.3), xB = HX + .05 - CL * Math.sin(thB), yB = TIPY - CL * Math.cos(thB), b = ss(seg(a, 0, .3));
      x = lerp(x, xB, b); y = lerp(y, yB, b); th = thB; }
    const r = rev(t), sh = r * .006 * Math.sin(2 * PI * 21 * t); return { x, y: y + sh, th: th + r * .0025 * Math.sin(2 * PI * 17 * t + 1), roll: (16.2 - rx) + spin(t) }; };
  const setTank = t => { const p = tankPose(t); const sink = t > tMid ? -.11 * (1 - ss(seg(t, tRam - 1.6, tRam - .6))) : 0; TK.outer.position.set(p.x, sink, 0); TK.blob.position.y = .03 - sink;   /* autumn arrival: the tracks sit in the muddy ruts */ TK.group.position.y = p.y; TK.group.rotation.x = -p.th; TK.set({ roll: p.roll }); TK.outer.updateMatrixWorld(true);
    const x3 = kf([[T(110) + .6, 23.8], [T(123) + .4, 17.2]])(t); TK3.outer.position.set(x3, 0, -.25); TK3.set({ roll: 23.8 - x3 }); return p; };
  const tankPt = (x, y, z) => TK.group.localToWorld(V(x, y, z));
  // ── small props ──
  const piano = F.piano; piano.position.set(2.05, 0, -1.7); piano.rotation.y = -.5; ctx.scene.add(piano);
  const BAL = F.balance; BAL.group.position.set(3.5, 0, -10.5); ctx.scene.add(BAL.group);
  const balTank = await PZ.build(ctx, { n: 7 }); balTank.group.scale.setScalar(.52); balTank.group.rotation.y = -PI / 2; BAL.panR.add(balTank.group);
  const balH = HG.build(ctx); balH.group.scale.setScalar(.62); BAL.panL.add(balH.group);
  const hamW = new THREE.Group(); ctx.scene.add(hamW); hamW.add(F.hammer);
  const stake = F.stake; ctx.scene.add(stake);
  const suit = F.suitcase; ctx.scene.add(suit);
  const JK = HG.build(ctx, { len: .5, look: 'jack' }); ctx.scene.add(JK.group);
  const H3 = HG.build(ctx); ctx.scene.add(H3.group);
  // ── effects ──
  const FX = await import('./props/war_fx.js'), IS = await import('./kit/impact_sparks.js'), STM = await import('./kit/steam.js'), DU = await import('./kit/dust.js');
  const star = FX.impact(ctx, null, { sparks: 14 }), sparks = IS.sparks(ctx, { n: 260 });
  const smoke = STM.plume(ctx, { pos: [0, 1, 0], dir: [1.2, 1.6, 0], n: 46, life: 1.5, r0: .12, r1: .95, spread: .1, wind: [.5, .1, .2], lit: [.34, .33, .34], dark: [.07, .07, .08], dens: .5, back: .2, seed: 4 });
  const mud = DU.mud(ctx, { n: 200, col: '#5a4530' });
  const puffs = FX.puffs(ctx, null, [{ t0: .42, pos: [.5, .05, .7], r: .22, life: .7, seed: 2 }, { t0: .44, pos: [-.6, .05, -.5], r: .18, life: .6, seed: 5 }, { t0: tRam + .9, pos: [HX / 2 - .9, .05, .8], r: .28, life: .8, seed: 7 }, { t0: tRam + .92, pos: [HX / 2 - .7, .05, -.9], r: .24, life: .7, seed: 8 },
    { t0: tSurge + 1.3, pos: [HX - .9, .05, .9], r: .26, life: .8, seed: 9 }, { t0: tTip + .45, pos: [HX - 2.6, .05, 1.6], r: .5, life: 1.0, seed: 11 }, { t0: tTip + .47, pos: [HX + 2.4, .05, 1.7], r: .45, life: .9, seed: 12 }, { t0: T(50) + .2, pos: [8, .05, -9.6], r: .8, life: 1.0, seed: 13 }], { col: '#cfc4b0' });
  // machine-gun bursts (lines 11–12): bullets fly from the hull gun to the hedgehog and ricochet upward
  const SHOTS = []; for (let j = 0; j < 15; j++) SHOTS.push(T(126) + .02 + j * .095); for (let j = 0; j < 10; j++) SHOTS.push(T(133) + j * .11);
  const hitPt = j => V(-.1 + .5 * Math.sin(j * 2.4), .55 + .7 * Math.abs(Math.sin(j * 1.7 + 1)), .5 * Math.cos(j * 3.1)), ricDir = j => D(-.5 + .5 * Math.sin(j * 5.1), .8 + .3 * Math.cos(j * 2.2), Math.sin(j * 3.7) * .9);
  const trG = new THREE.BoxGeometry(.035, .035, 1), trM = new THREE.MeshBasicMaterial({ color: new THREE.Color(7, 4.6, 1.6) }), tracers = new THREE.InstancedMesh(trG, trM, 10); tracers.frustumCulled = false; ctx.scene.add(tracers);
  const flash = new THREE.Mesh(new THREE.SphereGeometry(.16, 10, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(9, 6, 2) })); ctx.scene.add(flash);
  const mT = new THREE.Matrix4(), qT = new THREE.Quaternion(), ZERO = new THREE.Matrix4().makeScale(1e-5, 1e-5, 1e-5), Zax = V(0, 0, 1);
  const setTracers = t => { const gun = tankPt(.3, 1.72, 2.5); let n = 0, fl = false;
    for (let j = 0; j < SHOTS.length && n < 10; j++) { const a = t - SHOTS[j]; if (a < 0 || a > .2) continue; if (a < .035) fl = true; const hp = hitPt(j); let p, d, len;
      if (a < .06) { d = hp.clone().sub(gun).normalize(); p = gun.clone().lerp(hp, a / .06); len = 1.3; } else { d = ricDir(j); p = hp.clone().addScaledVector(d, (a - .06) * 34); len = .9 * (1 - (a - .06) / .14); }
      qT.setFromUnitVectors(Zax, d); mT.compose(p, qT, V(1, 1, Math.max(.05, len))); tracers.setMatrixAt(n++, mT); }
    for (; n < 10; n++) tracers.setMatrixAt(n, ZERO); tracers.instanceMatrix.needsUpdate = true; flash.visible = fl; flash.position.copy(gun); flash.scale.setScalar(.8 + .5 * Math.sin(t * 190)); };
  // ── cast ──
  const DC = CM.commandant, DS1 = CM.soldat_cz, DS2 = vary('soldat_cz', 3), DO = CM.officer_war, DX = vary('tank_crew', 6);
  const C = R6.make(ctx, DC), S1 = R6.make(ctx, DS1), S2 = R6.make(ctx, DS2), O = R6.make(ctx, DO), X = R6.make(ctx, DX);
  const crewDef = i => vary('tank_crew', [1, 3, 5, 6, 7][i % 5]);   // variants without the ginger hair (seen from behind it filled the head and read as an orange face)
  const crA = CR.make(ctx, { n: 5, defs: crewDef, layout: 'group', origin: [9.6, 0, .3], yaw: PI, gap: [1.0, .95], plan: [[0, 'ease']], seed: 3 });
  const crB = CR.make(ctx, { n: 5, defs: crewDef, layout: 'column', files: 2, origin: [12.4, 0, 3.0], yaw: PI, gap: [1.0, 1.3], speed: 2.15, plan: [[0, 'ease'], [T(110) + .3, 'march'], [T(110) + 2.95, 'ease'], [T(183) - .2, 'march'], [T(183) + 3.4, 'ease']], seed: 6 });
  const ex = (def, ks, seed) => R6.exprTrack(ks.map(([t, n, d]) => [t, typeof n === 'string' ? exOf(def, n, R6.EX) : n, d ?? .2]), seed);
  const exC = ex(DC, [[0, 'calm'], [T(12), 'smug'], [T(19), 'deadpan'], [T(25), 'calm'], [T(56), 'deadpan'], [h1 - .1, 'effort', .08], [h1 + .25, 'deadpan'], [h2 - .1, 'effort', .08], [h2 + .25, 'deadpan'], [h3 - .1, 'effort', .08], [h3 + .3, 'smile'], [tMid, 'deadpan'], [T(135), 'smile'], [T(147), 'deadpan'], [T(230), 'smug'], [T(256), 'deadpan'], [T(260), 'smug']], 11);
  const exS1 = ex(DS1, [[0, 'calm'], [T(16), 'smile'], [T(19) + .2, 'surprise'], [T(24), 'worry'], [T(56), 'worry'], [h1 + .1, 'surprise', .08], [h1 + .6, 'smile'], [tMid, 'worry']], 12);
  const exS2 = ex(DS2, [[0, 'calm'], [T(37), 'smug'], [T(42), 'proud'], [T(53), 'worry'], [tMid, 'worry']], 13);
  const exO = ex(DO, [[0, 'smug'], [T(54), 'laugh'], [T(60) - .05, 'scared', .08], [T(63), 'laugh'], [T(67), 'grin'], [T(74), 'smug'], [T(111), 'smug'], [T(124), 'grin'], [T(135), 'surprise', .1], [T(139), 'calm'], [T(141), 'smug'], [T(147), 'grin'], [T(152) + .2, 'laugh'], [T(161), 'surprise', .1], [T(169), 'angry'],
    [T(183), 'angry'], [T(215), 'angry'], [tTip + .1, 'scared', .08], [T(232), 'surprise'], [T(237), 'angry']], 14);
  const exX = ex(DX, [[0, 'calm'], [T(161), 'surprise'], [T(169), 'worry'], [T(188) + .04, 'scared', .06], [T(192), 'worry'], [T(196), 'surprise'], [T(203), 'calm'], [T(210), 'surprise', .1], [T(214), 'worry']], 15);
  const exCrew = (def, i) => ex(def, [[0, i % 2 ? 'smile' : 'calm'], [T(64) + i * .05, 'laugh'], [tMid, 'smile'], [T(124), 'smile'], [T(135) + i * .04, 'surprise'], [T(141), 'smile'], [tRam + .1 + i * .03, 'surprise'], [T(155) + i * .04, 'laugh'], [T(161) + .3 + i * .05, 'surprise'], [T(169), 'worry'],
    [tTip + .2 + i * .04, 'scared'], [T(232), 'worry'], [T(250), i % 2 ? 'gulp' : 'worry']], 20 + i);
  const exA = crA.figs.map(f => exCrew(f.def, f.i)), exB = crB.figs.map(f => exCrew(f.def, f.i));
  crB.react({ at: tRam + .06, kind: ['lean', 'jump', 'flinch'], spread: 3, near: [0, 0, 0], radius: 30 });
  crB.react({ at: T(156), kind: ['cheer'], spread: 4, near: [0, 0, 0], radius: 40 });
  crB.react({ at: tTip + .45, kind: ['gasp', 'flinch', 'duck'], spread: 3, near: [HX, 0, 0], radius: 40 });
  // ── blocking ──
  const CP = V(-.42, 1.02, .28);                                                   // where the hammer lands on the hero hedgehog (a beam near the joint)
  const Fs = D(.94, 0, -.34), yawS = Math.atan2(Fs.z, Fs.x), PC0 = [CP.x - Fs.x * .93, 0, CP.z - Fs.z * .93], PS1 = [-3.05, 0, 1.05], PS2 = [3.98, 0, 4.95], PCA = V(-5.0, 0, -4.3);
  const hand = A.handoff(V(...PC0), V(...PS1));
  const HAT = [.3, .22, -.38], tg0 = T(71), tg1 = T(71) + .95;                    // the soldier hands the hammer over while the officer asks his question
  const K = h => ({ a: h - 1.02, top: h - .48, act: h - 5 / 30, hit: h, reb: h + 5 / 30, set: h + .5 });
  const SO = { yaw: yawS, C: CP.toArray(), thHit: 104, head: .82, half: .09, lo: .13, pos: PC0 };
  const hamPlace = (end, dir, Xh) => { const Zh = V().crossVectors(Xh, dir).normalize(); hamW.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(Xh, dir, Zh)); hamW.position.copy(end); };
  const reactS = (S, kind, t, t0, o) => { const r = A.react(S, kind, t, t0, o); if (r !== S && r.E) { r._E = r.E; delete r.E; } return r; };
  const draw = (p, S, e, lookAt, t) => p.draw({ ...S, E: S._E ? { ...e.E, ...S._E } : (S.E ? { ...e.E, ...S.E } : e.E), sq: (e.sq ?? 1) * (S.sq ?? 1), ...(lookAt ? { lookAt } : {}) }, { t });
  // the commander's last walk (from line 21): from the work spot across the road, then west along it with his suitcase
  const WP = [PCA.clone(), V(-6.3, 0, 1.1), V(-10.3, 0, 1.6)], wl1 = WP[1].clone().sub(WP[0]).length(), wl2 = WP[2].clone().sub(WP[1]).length(), WLEN = wl1 + wl2;
  const cPath = s => { s = clamp(s, 0, WLEN); const R = 1.2; if (s < wl1 - R) return WP[0].clone().lerp(WP[1], s / wl1).toArray(); if (s > wl1 + R) return WP[1].clone().lerp(WP[2], (s - wl1) / wl2).toArray();
    const u = (s - wl1 + R) / (2 * R), a = WP[0].clone().lerp(WP[1], (wl1 - R) / wl1), b = WP[1].clone().lerp(WP[2], R / wl2); return a.multiplyScalar((1 - u) * (1 - u)).addScaledVector(WP[1], 2 * u * (1 - u)).addScaledVector(b, u * u).toArray(); };
  const tw0 = T(223) + .6, cS = t => WLEN * seg(t, tw0, FD + .4);
  // the curious crew man (lines 15–19): walks west along the verge, steps on the toy jack in the dark
  const XA = V(7.2, 0, 5.0), XB = V(-2.4, 0, 5.3), xl = XA.distanceTo(XB), tx0 = T(161) + .2, tx1 = T(188) - .5, xPath = s => XA.clone().lerp(XB, clamp(s / xl)).toArray();
  // the toy jack: lies on the verge, flies off when he steps on it, lands, rolls twice, then grows into a hedgehog (line 19)
  const J0 = V(-2.78, .144, 5.42), JL = V(-1.6, 0, 6.2), tJ0 = T(188) + .06, tJ1 = tJ0 + .78, JR = JK.roller({ pos: [JL.x, JL.z], yaw: .5, dirs: [[1, .3], [.9, .45]] }), tGrow = T(210) - .04;
  const jackPose = t => { if (t < tJ0) return { q: JK.R0.q.clone(), p: J0.clone() };
    if (t < tJ1) { const u = (t - tJ0) / (tJ1 - tJ0), p = J0.clone().lerp(V(JL.x, .144, JL.z), u); p.y += 1.25 * 4 * u * (1 - u); const q = new THREE.Quaternion().setFromAxisAngle(D(.4, .3, 1), u * 13).multiply(JK.R0.q); return { q: q.slerp(JR.at(0).q, ss(seg(u, .75, 1))), p }; }
    const k = kf([[tJ1 + .05, 0], [tJ1 + .5, 1, 'out'], [T(196), 1], [T(196) + .55, 2, 'out']])(t), a1 = t - tJ1 - .5, a2 = t - T(196) - .55, wob = (a1 > 0 && k <= 1 ? .12 * Math.exp(-4 * a1) * Math.abs(Math.sin(a1 * 9)) : 0) + (a2 > 0 ? .12 * Math.exp(-4 * a2) * Math.abs(Math.sin(a2 * 9)) : 0);
    const r = JR.at(Math.max(0, k - wob)); r.p.y += .1 * bump(t, tJ1, tJ1 + .16); return r; };
  // ── camera: one continuous move (camera.md); keys on words ──
  const camK = [
    [0,            -.9, 1.25, 7.6,     -.85, .95, 0,       46],       // medium: the commander lowers the star onto the road
    [1.0,          -.75, 1.05, 6.0,    -.7, .9, 0,         45],       // push-in on the star as it lands
    [T(11),        -2.5, 1.05, 4.9,    .5, .9, -.7,        46],       // arc west: the piano pops in behind the star
    [T(14) + .1,   -4.5, 1.2, 2.5,     6, 1.35, -.3,       40],       // behind the star, down the road: the barrier and the tanks
    [T(19), -5.0, 1.3, 5.0,     -1.9, 1.1, .5,      44],       // back on the two men: he refuses the hammer
    [T(24), -4.7, 1.25, 5.2,    -1.7, 1.0, .4,      43],
    [T(30),        .9, 1.5, 6.2,       7.4, 1.25, -2.6,    42],       // the barrier and the hut
    [T(39),        .4, 1.3, 9.9,       3.3, .85, 5.2,      40],       // the concrete block
    [T(45),        .7, 1.25, 9.6,      3.35, .85, 5.1,     38],
    [T(50) - .1,   1.2, 1.4, 12.2,     3.6, 4.4, -10.5,    46],       // up to the giant balance
    [T(52),        1.5, 1.45, 12.0,    4.2, 4.0, -10.5,    45],
    [T(56), 4.2, 1.7, 7.6,      12.9, 2.9, 0,       34],       // the officer in his turret
    [T(66), 7.2, 2.2, 4.2,      13.0, 2.95, 0,      24],
    [T(70),        4.4, 1.7, 7.2,      12.2, 2.75, -.2,    34],       // he points
    [T(74) + .35,  1.9, 1.3, 5.9,      -1.5, 1.05, .2,     41, .6],   // back to the man with the hedgehog
    [h1,           1.6, 1.3, 5.6,      -1.4, 1.0, .2,      41],
    [T(85),        .2, 2.6, 7.8,       -.9, 1.0, -3,       46],       // crane up as the line grows
    [T(90),        -1.2, 7.2, 10.5,    0, .6, -28,         48],
    [T(95), -.4, 13.0, 2.0,     0, 0, -60,          50],
    [T(99),        -2.2, 6.0, 11.0,    2, 1, -8,           48],       // autumn: down again
    [T(103),       -3.6, 1.9, 7.4,     7.2, 1.7, -.6,      40],       // the barrier lifts
    [T(109), -1.6, 1.2, 3.4,     8, 1.7, 0,          38],
    [T(117),       -.8, 1.3, 2.9,      6.8, 2.1, 0,        38],       // the tank rolls in
    [T(124),       -4.4, 1.1, 3.3,     5, 1.5, -.2,        40],       // behind the hedgehog: the gun fires
    [T(131), -3.3, 1.0, 2.3,     4, 1.4, -.1,        38],
    [T(135),       -2.9, 1.2, 3.6,     0, .9, 0,           38],       // the bullets bounce off
    [T(138),       -2.7, 1.2, 3.9,     .1, .95, 0,         37],
    [T(141),       -1.6, 1.7, 4.8,     6.9, 2.85, 0,       27],       // his smile
    [T(146),       -1.9, 1.6, 5.2,     6.6, 2.6, 0,        30],
    [T(148),       -3.3, 1.3, 7.6,     2.6, 1.2, 0,        44],       // the ram, seen from the side
    [T(152),       -3.7, 1.2, 6.9,     .2, 1.1, 0,         42],
    [T(156),       -2.6, 1.6, 6.5,     2.5, 2.5, 0,        34],       // victory
    [T(160),       -2.9, 1.5, 6.2,     2.3, 2.3, 0,        35],
    [T(163),       -4.5, .75, 3.3,     -1.0, .8, 0,        36],       // the hedgehog, on another leg
    [T(168),       -4.2, .7, 3.0,      -1.0, .85, 0,       34],
    [T(172),       -5.2, .9, 4.5,      0, 1.2, 0,          40],       // foot down
    [T(178),       -4.7, .55, 2.9,     -1.5, .8, 0,        38],       // under the belly
    [T(182), -4.0, .6, 4.2,      -2.0, .8, 0,        38],
    [T(186), -3.1, 1.0, 9.6,     -2.5, .85, 5.3,     40],       // the crew man in the dark
    [T(191), -2.8, .95, 9.9,     -2.6, .7, 5.3,      42],
    [T(196), -2.4, .62, 8.6,     -1.4, -.22, 6.3,      34],       // the jack on the ground
    [T(202), -2.1, .6, 8.2,     -1.2, -.18, 6.4,     32],
    [T(210) + .3, -2.6, 1.35, 12.9,  -1.7, 1.0, 5.9,     48],       // it is a giant jack
    [T(214), -2.9, 1.4, 13.2,    -1.8, 1.0, 5.9,     47],
    [T(218),       -6.5, 1.1, 6.7,     -1.2, 1.6, 0,       42],       // the tank pushes and climbs
    [T(222),       -6.2, 1.0, 7.3,     -1.4, 1.9, 0,       44],
    [T(230), -7.7, 1.6, 10.6,    -1.8, 2.2, 0,       48],       // perched
    [T(236),       -5.6, .8, 6.9,      -1.7, 1.9, 0,       44],       // tracks in the air
    [T(241),       -9.6, 1.5, 5.9,     -2.4, 3.1, 0,       34],       // he yells
    [T(246),       -12.3, 1.35, 4.5,   -7.4, 1.5, 1.0,     40],       // the commander leaves with his suitcase
    [T(256),       -13.3, 1.3, 4.7,    -9.1, 1.3, 1.7,     38],
    [FD,           -13.7, 1.25, 5.1,   -9.2, 1.2, 1.9,     37]];
  const cam = spline(camK, true);
  const shakeAt = [[.42, .006], [h1, .004], [h2, .004], [h3, .004], [T(50) + .16, .012], [tRam, .014], [tSurge + .12, .012], [tTip + .42, .02]];
  const camAt = t => { const c = cam(t); for (const [t0, amp] of shakeAt) { const s = A.shake(t, t0, { amp }); c[0] += s[0]; c[1] += s[1]; c[2] += s[2]; c[3] += s[0]; c[4] += s[1]; c[5] += s[2]; } return c; };
  // ── focus: what is sharp on each beat ──
  let headC = V(-1.3, 1.5, .6), headO = V(13.4, 3.6, 0), headX = V(6, 1.4, 5), headS1 = V(-3, 1.4, 1), headS2 = V(4, 1.4, 5);
  const heroC = () => H.body.position.clone();
  const FT = focusTrack([
    [0, () => headC], [.75, heroC, { pull: .3, look: 'close' }], [T(11), [2.0, .8, -1.7], { pull: .35 }], [T(13), [12, 2, 0], { pull: .5, look: 'wide' }],
    [T(17), () => headC, { pull: .45 }], [T(27), [7.6, 1.2, -2], { pull: .6, look: 'wide' }], [T(37), [3.3, .9, 5.2], { pull: .6 }], [T(47), [3.6, 4, -10.5], { pull: .5, look: 'wide' }],
    [T(54), () => headO, { pull: .5 }], [T(73) + .1, () => headC, { pull: .5 }], [h1 - .3, CP.toArray(), { pull: .25, look: 'close' }], [T(86), [0, 1, -8], { pull: .6, look: 'wide' }], [T(89), [0, 1, -30], { pull: .6, look: 'wide' }],
    [T(99), [4, 1, -2], { pull: .6, look: 'wide' }], [T(102), [8, 1.5, 0], { pull: .5 }], [T(112), () => headO, { pull: .6 }], [T(124), heroC, { pull: .4 }], [T(126), () => tankPt(0, 1.8, 2.4), { pull: .3 }], [T(132), heroC, { pull: .35, look: 'close' }],
    [T(140), () => headO, { pull: .4 }], [T(147), heroC, { pull: .4 }], [T(154), () => headO, { pull: .4 }], [T(161), heroC, { pull: .4, look: 'close' }], [T(170), () => tankPt(0, 1.2, 2.9), { pull: .4 }], [T(176), heroC, { pull: .35 }],
    [T(184), () => headX, { pull: .45 }], [T(193), () => JK.body.getWorldPosition(V()), { pull: .4, look: 'close' }], [T(208), () => H3.body.getWorldPosition(V()), { pull: .4 }], [T(215), () => tankPt(0, 1.4, 1.5), { pull: .5 }],
    [T(228), () => tankPt(0, 1.4, 0), { pull: .5, look: 'wide' }], [T(232), heroC, { pull: .5 }], [T(238), () => headO, { pull: .45 }], [T(244), () => headC, { pull: .5 }], [T(250), () => headO, { pull: .35 }], [T(255), () => headC, { pull: .35 }]]);
  const arr = p => p == null ? null : Array.isArray(p) ? p : [p.x, p.y, p.z];
  const who = (p, name, key) => ({ name, key, head: p.J && p.J.Hc ? arr(p.J.Hc) : null, feet: p.J && p.J.anL ? [(p.J.anL.x + p.J.anR.x) / 2, Math.min(p.J.anL.y, p.J.anR.y) - .06, (p.J.anL.z + p.J.anR.z) / 2] : null, face: p.J && p.J.F ? arr(p.J.F) : null });
  const hide = (p, v) => { if (p.mesh) p.mesh.visible = v; };
  const cHem = [new THREE.Color(SS.hemi[0]), new THREE.Color(SS.hemi[1]), new THREE.Color('#f3dcc0'), new THREE.Color('#a8906c')];

  return {
    dur: FD, camAt, cuts: [], noDof: [],
    mbMin: t => (Math.abs(t - tRam) < .5 || Math.abs(t - tSurge - .6) < .9 || (t > tTip - .2 && t < tTip + .9) || (t > T(126) && t < T(139)) || HITS.some(h => Math.abs(t - h) < .25) || (t > tJ0 - .1 && t < tJ1 + .2)) ? 8 : 4,
    subjects(t) { this.update(t, t); const L_ = n => T(L.LINE(n)), o = [];
      if (t < L_(3)) o.push(who(C, 'commandant', t < T(10) || t >= T(17))); else if (t < L_(4)) o.push(who(S2, 'soldat au bloc', t > T(37))); else if (t < L_(5)) { /* the balance */ }
      else if (t < L_(7)) o.push(who(O, 'officier', t >= T(56) && t < T(70))); else if (t < T(86)) o.push(who(C, 'commandant', true)); else if (t < L_(10)) { /* the line, the barrier */ }
      else if (t < L_(11)) o.push(who(O, 'officier', t > T(112))); else if (t < L_(13)) { /* the gun and the hedgehog */ } else if (t < L_(14)) o.push(who(O, 'officier', t >= T(141)));
      else if (t < L_(15)) o.push(who(O, 'officier', t > T(154))); else if (t < L_(17)) { /* the hedgehog */ } else if (t < L_(18)) o.push(who(X, 'tankiste', t >= T(187))); else if (t < L_(19)) { /* the jack */ }
      else if (t < L_(20)) o.push(who(X, 'tankiste', t > T(211))); else if (t < L_(22)) { /* the tank */ } else if (t < T(244)) o.push(who(O, 'officier', true)); else o.push(who(C, 'commandant', true));
      return o; },
    update(ts, tc) {
      const t = tc, autumn = t >= tMid, cA = camAt(ts);
      place(ctx, cA);
      // ── light: summer → autumn on line 9, a blink at the switch; the dark of line 17 ──
      const u = season(ts); setLight('cz_summer', 'cz_autumn', u);
      const dark = ss(seg(ts, T(183) + .05, T(184) + .1)) * (1 - ss(seg(ts, T(191) + .3, T(192) + .25))), blink = 1 - .55 * bump(ts, tMid - .3, tMid + .3);
      const P = ctx.post.P; P.expo *= (1 - .66 * dark) * blink; P.sat *= 1 - .45 * dark; ctx.U.expo.value = P.expo; ctx.sun.intensity *= 1 - .8 * dark; if (dark > 0 && ctx.key && ctx.key.key) ctx.key = { ...ctx.key, key: ctx.key.key.map(v => v * (1 - .72 * dark)), amb: ctx.key.amb.map(v => v * (1 - .45 * dark)) };
      hemi.color.copy(cHem[0]).lerp(cHem[2], u); hemi.groundColor.copy(cHem[1]).lerp(cHem[3], u); hemi.intensity = lerp(SS.hemi[2], .62, u) * (1 - .35 * dark);
      if (dark > 0) { hemi.color.lerp(new THREE.Color('#7088c8'), dark * .8); }
      W.set({ season: u * .5, t: ts }); sky.drift(ts * .012 + 6 * ss(seg(ts, T(96) - .2, T(99) + .8)));
      ctx.setShadow({ cx: cA[0] * .35 + cA[3] * .65, cz: Math.min(4, cA[5] * .6 + 1), half: t > T(83) && t < T(101) ? 60 : 30, dist: 150 });
      // ── hero hedgehog, the line, the barrier, the tanks ──
      HG.place(H, heroPose(ts));
      for (let i = 0; i < LINE.length; i++) { const e = LINE[i], a = ts - e.tp; LN.set(i, pop(ts, e.tp, .26), a > 0 && a < .26 ? .5 * (1 - a / .26) ** 2 : 0); } LN.flush();
      F.barrier.set(ss(seg(ts, T(103) - .1, T(103) + .9)) + .02 * bump(ts, T(103) + .9, T(103) + 1.3));
      const tp = setTank(ts);
      // ── piano (line 1), balance (line 4) ──
      const pk = inout(ts, T(10) + .02, T(12) + .15, .26); piano.visible = pk > .002; piano.scale.setScalar(Math.max(pk, .001)); piano.position.y = .12 * bump(ts, T(10), T(10) + .3);
      const bk = inout(ts, T(46) - .05, T(53) - .1, .3), bt = ts - T(50) - .02, wob = .05 * Math.sin(ts * 7) * (bt < 0 ? 1 : 0);
      BAL.set({ k: bk, tilt: bt < 0 ? wob : BAL.maxTilt * (bt < .18 ? (bt / .18) ** 2 : 1 - .16 * Math.exp(-5 * (bt - .18)) * Math.abs(Math.sin((bt - .18) * 11))) });
      balTank.set({ roll: 0 });
      // ── the commander ──
      let SC, sw = null; const eC = exC(t), offP = tankPt(0, 2.67, -.05);
      if (!autumn) {
        const yawC = lerp(lerp(.55, 2.7, ss(seg(t, T(15), T(16) + .2)) * (1 - ss(seg(t, T(26), T(28))))), yawS, ss(seg(t, T(73), T(74) + .2)));
        if (t < HITS[0] - 1.02) { SC = R6.stand(C.G, PC0, yawC, t, { seed: 5 });
          if (t < .34) { const tipW = H.body.localToWorld(V(-H.len / 2 + .25, 0, 0)), tipW2 = H.body.localToWorld(V(0, H.len / 2 - .3, 0)), g = tipW.x < tipW2.x ? tipW : tipW2; SC.hands = { L: { p: [g.x, g.y, g.z + .12], kind: 'grip' }, R: { p: [g.x + .05, g.y - .1, g.z + .32], kind: 'grip' } }; SC.lean = .22; }
          else if (t < T(16)) { SC = A.over(SC, A.hips({ k: ss(seg(t, .5, 1.0)) })); }
          else if (t < T(25) + .3) { const k = ss(seg(t, T(18), T(19) + .1)) * (1 - ss(seg(t, T(24) + .2, T(25) + .3)));
            SC.hands = { R: { mix: [null, { aim: [headS1.x, headS1.y - .15, headS1.z], kind: 'open', palmB: [1, 0, 0] }, k] }, L: { mix: [null, { p: [H.body.position.x - .62, 1.2 + .5 * (H.body.position.y - .736), .3], kind: 'open' }, ss(seg(t, T(21), T(22))) * (1 - ss(seg(t, T(24) + .2, T(25) + .2)))] } };
            SC.head = { ...SC.head, yaw: .3 * Math.sin((t - T(19)) * 13) * bump(t, T(19), T(20) + .25) }; }
          else if (t < tg0) SC = A.over(SC, A.hips());
          else SC = A.over(SC, t < tg1 ? A.take(seg(t, tg0, tg1), { to: hand, side: 'R', at: HAT }) : A.hold({ side: 'R', at: HAT })); }
        else { const i = t < HITS[1] - 1.02 ? 0 : t < HITS[2] - 1.02 ? 1 : 2; sw = A.strike(t, K(HITS[i]), SO); const St = A.stance(C.G, PC0, yawS, t); SC = { ...St, ...sw.S, feet: St.feet, pos: St.pos }; }
        const hc0 = arr(heroC()), look = t < .5 ? [hc0[0], 1.5, hc0[2] + 2.2] : t < T(12) ? [cA[0], 1.4, cA[2]] : t < T(16) ? [13, 2.5, 0] : t < T(25) ? arr(headS1) : t < T(46) ? [cA[0], 1.4, cA[2]] : t < T(74) ? [13, 2.8, 0] : sw ? null : [0, 1, -20];
        draw(C, SC, eC, sw ? CP.toArray() : look, t);
      } else if (t < tw0) { SC = A.over(R6.stand(C.G, PCA.toArray(), .95, t, { seed: 5 }), A.pocket({ side: 'L' })); SC = A.over(SC, A.pocket({ side: 'R' })); draw(C, SC, eC, t < T(110) ? [8, 1.5, 0] : arr(offP), t); }
      else { SC = R6.walk(C.G, cPath, Math.max(.001, cS(t)), { stride: .74, carry: 'R', carryHand: { a: [.04, .16, -1.0], kind: 'fist' }, amp: .8 });
        const sh = bump(t, T(256) - .05, T(257) + .35); if (sh > 0) { SC.hands.L = { mix: [SC.hands.L, { a: [.3, .55, -.2], kind: 'open', palmB: [0, 0, 1] }, sh] }; SC.head = { tilt: -.16 * sh, yaw: 0, pitch: -.05 * sh }; }
        draw(C, SC, eC, t > T(244) ? [cA[0], 1.35, cA[2]] : null, t); }
      if (C.J && C.J.Hc) headC = C.J.Hc.clone();
      // hammer and stake: the soldier offers them (line 2), hands the hammer over (line 6); the suitcase waits by the stack, then goes in the commander's hand
      let SS1;
      if (!autumn) { SS1 = R6.stand(S1.G, PS1, -.12, t, { seed: 7 });
        const off = ss(seg(t, T(16) - .2, T(17) + .1)) * (1 - ss(seg(t, T(22), T(24))));
        SS1 = A.over(SS1, t < tg0 ? A.hold({ side: 'R', at: [lerp(.3, .52, off), .2, lerp(-.42, -.2, off)] }) : A.give(seg(t, tg0, tg1), { to: hand, side: 'R', at: HAT }));
        SS1.hands = { ...SS1.hands, L: { a: [lerp(.1, .5, off), .22, lerp(-.95, -.25, off)], kind: 'fist' } };
        for (const h of HITS) SS1 = reactS(SS1, 'flinch', t, h + 2 / 30);
      } else { const s = 1.25 * (t - tMid + 1.2); SS1 = R6.walk(S1.G, q => [.5 - q, 0, 1.7], Math.max(.001, s), { stride: .76 }); }
      draw(S1, SS1, exS1(t), !autumn ? (t < T(25) ? arr(headC) : t < T(46) ? arr(heroC()) : t < T(74) ? [13, 2.8, 0] : CP.toArray()) : null, t); hide(S1, !(autumn && t > tMid + 14));
      if (S1.J && S1.J.Hc) headS1 = S1.J.Hc.clone();
      if (!autumn) { if (sw) hamPlace(sw.end, sw.dir, sw.Xh); else if (SC.holds) A.inHand(C, 'R', hamW, SC); else A.inHand(S1, 'R', hamW, { ...SS1, holds: true }); F.hammer.rotation.y = sw ? 0 : PI / 2; hamW.visible = true;
        const pl = S1.palm ? S1.palm('L') : null; if (pl) { stake.position.set(pl.x, pl.y - .28, pl.z); stake.rotation.set(0, 0, .12); } stake.visible = !!pl; }
      else { hamW.visible = false; stake.visible = false; }
      if (autumn && t >= tw0) { const pl = C.palm('R'); suit.position.set(pl.x, pl.y - .02, pl.z); suit.rotation.set(0, -(SC.yaw || 0), 0); } else { suit.position.set(-4.35, .47, -3.9); suit.rotation.set(0, .5, 0); }
      suit.visible = autumn;
      // ── the second soldier at the concrete block ──
      let SS2;
      if (!autumn) { SS2 = R6.stand(S2.G, PS2, 2.35, t, { seed: 9 }); const pat = ss(seg(t, T(37), T(39))) * (1 - ss(seg(t, T(46), T(48))));
        SS2.hands = { R: { mix: [null, { p: [3.52, 1.3 + .1 * Math.abs(Math.sin((t - T(42)) * 9)) * bump(t, T(42), T(45) + .3), 5.16], kind: 'open', palmB: [0, 0, -1] }, pat] } }; SS2 = A.over(SS2, A.pocket({ side: 'L' })); }
      else { const s = 1.3 * (t - tMid + 1.0); SS2 = R6.walk(S2.G, q => [2.6 - q, 0, -1.5], Math.max(.001, s), { stride: .8 }); }
      draw(S2, SS2, exS2(t), !autumn ? (t < T(46) ? [cA[0], 1.4, cA[2]] : [13, 2.8, 0]) : null, t); hide(S2, !(autumn && t > tMid + 14));
      if (S2.J && S2.J.Hc) headS2 = S2.J.Hc.clone();
      // ── the officer in the cupola ──
      const eO = exO(t), yawO = t < T(237) ? 2.75 : 2.95; let SOf = R6.stand(O.G, [offP.x, offP.y - 1.02, offP.z], yawO, t, { seed: 4 }); SOf.lean = (SOf.lean || 0) + tp.th * .6;
      const hero3 = arr(heroC());
      if (!autumn) { const lk = ss(seg(t, T(54), T(54) + .3));
        if (t < T(67)) { SOf = A.over(SOf, A.laugh(t, { belly: true, k: lk })); const fall = bump(t, T(58), T(63) + .1); SOf.roll = (SOf.roll || 0) + .55 * fall; SOf.lean += .25 * fall; SOf.hipOff = [0, -.22 * fall];
          if (fall > .25) SOf = A.over(SOf, A.armsUp(.5, {})); }
        else { SOf = A.over(SOf, A.point(hero3, { side: 'R', k: ss(seg(t, T(67), T(67) + .25)) })); SOf = A.over(SOf, { head: A.laugh(t, { k: .6 }).head }); if (t > T(67) && t < T(74)) SOf.talk = 1; } }
      else if (t < T(124)) SOf = A.over(SOf, A.wave(t, { side: 'R', k: ss(seg(t, T(112), T(113))) * (1 - ss(seg(t, T(121), T(123)))) }));
      else if (t < T(139)) SOf = A.over(SOf, A.point(hero3, { side: 'R', k: 1 - ss(seg(t, T(136), T(138))) }));
      else if (t < T(147)) SOf = A.over(SOf, A.hips());
      else if (t < T(161)) { SOf.lean += .2 * ss(seg(t, T(147), T(149))) * (1 - ss(seg(t, T(152), T(153)))); const vic = ss(seg(t, T(155) - .1, T(156))) * (1 - ss(seg(t, T(160), T(161)))); if (vic > 0) { SOf = A.over(SOf, A.armsUp(.2 + .3 * vic, { kind: 'fist' })); SOf = A.over(SOf, { head: A.laugh(t, { k: vic }).head }); } }
      else if (t < T(215)) { SOf.lean += .22; if (t > T(169)) SOf = A.over(SOf, A.yell(t, { side: 'R', k: ss(seg(t, T(169), T(170))) })); }
      else if (t < tTip) { SOf.lean += .3; SOf.hands = { L: { a: [.55, .3, .1], kind: 'fist' }, R: { a: [.55, .3, .1], kind: 'fist' } }; }
      else if (t < T(237)) { const fl = 1 - ss(seg(t, tTip + 1.2, tTip + 1.9)); SOf = A.over(SOf, A.armsUp(.5, {})); SOf.roll = .3 * Math.sin((t - tTip) * 11) * fl; }
      else { SOf = A.over(SOf, A.yell(t, { side: 'R' })); SOf.lean += .15; }
      const offLook = !autumn ? (t < T(67) ? null : hero3) : t < T(124) ? [6, 1.5, 3] : t < T(237) ? hero3 : arr(headC);
      if (SOf.E && t >= T(237)) delete SOf.E;
      draw(O, SOf, eO, offLook, t); if (O.J && O.J.Hc) headO = O.J.Hc.clone();
      // ── the crews ──
      for (const f of crA.figs) { hide(f.p, !autumn); if (autumn) continue; let S = crA.state(f.i, t); const lk = ss(seg(t, T(64) + f.i * .06, T(64) + .35 + f.i * .06));
        if (lk > 0) S = A.over(S, A.laugh(t + f.i * .13, { belly: f.i % 2 === 0, k: lk })); if (f.i === 1 && t > T(67)) S = A.over(S, A.point(hero3, { side: 'L' }));
        const e = exA[f.i](t); f.p.draw({ ...S, E: S.E ? { ...e.E, ...S.E } : e.E, sq: e.sq, lookAt: t < T(53) ? [13.4, 3.4, 0] : hero3 }, { t }); }
      for (const f of crB.figs) { hide(f.p, autumn); if (!autumn) continue; let S = crB.state(f.i, t);
        if (t > T(155) && t < T(161)) S = A.over(S, A.armsUp(ss(seg(t, T(155) + f.i * .05, T(156) + f.i * .05)) * (1 - ss(seg(t, T(160), T(161)))) * .9));
        const e = exB[f.i](t); f.p.draw({ ...S, E: S.E ? { ...e.E, ...S.E } : e.E, sq: e.sq, lookAt: t < T(124) ? arr(headO) : t < T(237) ? hero3 : arr(headO) }, { t }); }
      // ── the curious crew man, the jack ──
      hide(X, autumn);
      if (autumn) { let SX;
        if (t < tx0) SX = R6.stand(X.G, XA.toArray(), PI, t, { seed: 13 });
        else if (t < tx1) SX = R6.walk(X.G, xPath, Math.max(.001, xl * seg(t, tx0, tx1)), { stride: .95 });
        else { SX = R6.stand(X.G, XB.toArray(), lerp(lerp(PI, 2.2, ss(seg(t, tx1, tx1 + .34))), .5, ss(seg(t, T(193), T(195)))), t, { seed: 13 }); SX = reactS(SX, 'jump', t, T(188) + .03, { k: 1.3 });
          if (t > T(189) && t < T(196)) { const hd = ss(seg(t, T(189), T(189) + .3)) * (1 - ss(seg(t, T(194), T(196)))); SX.feet = { ...SX.feet, R: { ...SX.feet.R, lift: .32 * hd, pitch: .5 * hd } }; SX.bob = (SX.bob || 0) + .05 * Math.abs(Math.sin((t - T(189)) * 9)) * hd; }
          if (t > T(210)) SX = reactS(SX, 'gasp', t, T(210) + .08); }
        const jp = arr(JK.body.getWorldPosition(V()));
        draw(X, SX, exX(t), t < tx1 ? [-3, 1.2, 0] : t < T(215) ? [jp[0], .9, jp[2] + 1.5] : hero3, t); if (X.J && X.J.Hc) headX = X.J.Hc.clone(); }
      const jp = jackPose(ts), g = pop(ts, tGrow, .4), sc = lerp(1, H.len / .5, g), steel = g > .45;
      JK.group.visible = autumn && !steel; H3.group.visible = autumn && steel;
      JK.body.quaternion.copy(jp.q); JK.body.position.set(jp.p.x, jp.p.y * sc, jp.p.z); JK.body.scale.setScalar(sc);
      H3.body.quaternion.copy(jp.q); H3.body.position.set(jp.p.x, jp.p.y * sc, jp.p.z); H3.body.scale.setScalar(sc * .5 / H.len);
      // ── effects ──
      const hits = []; for (let j = 0; j < SHOTS.length; j++) { const a = ts - SHOTS[j] - .06; if (a >= 0 && a < .7) hits.push({ t0: SHOTS[j] + .06, pos: hitPt(j), dir: ricDir(j), k: .5 }); }
      for (const h of HITS) if (ts >= h && ts < h + .7) hits.push({ t0: h, pos: CP.clone(), k: .7 });
      if (ts >= tRam && ts < tRam + .7) hits.push({ t0: tRam, pos: V(.9, 1.0, .2), dir: V(-.6, .8, 0), k: 1 });
      sparks.set(ts, hits.slice(-6)); star.set(ts, hits.slice(-1).map(h => ({ t0: h.t0, pos: h.pos, k: h.k * .22 })), cA);
      setTracers(ts); puffs.set(ts);
      const exh = tankPt(-.92, .9, -2.9), r = rev(ts); smoke.set({ dens: autumn ? .25 + .75 * r : .0, pos: [exh.x, exh.y, exh.z], dir: [1.0 + 2.2 * r, 1.2 + 1.5 * r, -.2] });
      const sp = ts > tSurge + .1 ? (ts < T(217) ? .45 : 1) : 0; mud.set(ts, sp ? [1.5, -1.5].map(z => ({ p: q => { const a = tankPose(q); return V(a.x + 2.75 * Math.cos(a.th), .12 + (ts > tTip ? a.y : 0), z); }, dir: [.8, .75, z > 0 ? .25 : -.25], speed: 4.5, rate: 22 * sp, t0: tSurge + .1, k: 1 })) : []);
      focus(ctx, FT, tc, camAt(tc));
    },
  };
}
