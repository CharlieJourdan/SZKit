// cast/costumes_oeufs_demo.js: costume sheet demo of the oeufs-crus cast in the studio (module query ?m=cast/costumes_oeufs_demo; t = frame index, one frame per time unit).
// A copy of cast/costumes_civil_demo.js reading CAST_OEUFS from ./costumes_oeufs.js. Export: demo(ctx) → { dur, update(t) }; also EXP = expression names per character.
// ?who=voyageur,serveur picks CAST_OEUFS keys (default: all six, in CAST_OEUFS order).
//   frames: one five-view turnaround per character (front, 3/4, side, 3/4 back, back), then six expressions per character, then the line-up: all chosen characters with the pack hero
//   at the left for scale (up to four in one line; more stand in staggered rows of four seen from slightly above).
//   With the default six: 0–5 turnarounds, 6–41 expressions (six per character, same order), 42 line-up.
// ?front=1: one full-figure 3/4-front view per character before the other frames (frames 0 … n − 1).
import * as THREE from 'three';
import { CAST_OEUFS as CAST, exOf } from './costumes_oeufs.js';
import { HERO } from './costumes.js';

const Q = new URLSearchParams(location.search), W = Q.get('who') || 'all';
const K = (W === 'all' ? Object.keys(CAST) : W.split(',')).map(s => s.trim()).filter(k => CAST[k]), FR = Math.PI / 2;
export const EXP = {
  voyageur: ['calm', 'smile', 'surprise', 'worry', 'gulp', 'laugh'], serveur: ['calm', 'smile', 'proud', 'surprise', 'worry', 'laugh'],
  ouvriere: ['calm', 'deadpan', 'smile', 'surprise', 'worry', 'effort'], salaryman: ['calm', 'smile', 'surprise', 'worry', 'gulp', 'laugh'],
  obasan: ['calm', 'smile', 'surprise', 'worry', 'laugh', 'angry'], etudiant: ['calm', 'smile', 'surprise', 'worry', 'laugh', 'scared'] };
const EXP0 = ['calm', 'smile', 'surprise', 'worry', 'laugh', 'angry'];
const ARM = { serveur: [.05, .5, -.74], obasan: [.04, .38, -.82] }, ARM0 = [.04, .4, -.8];
const SP = { serveur: 1.05, obasan: 1.0 };
const TILT = { laugh: [-.14, .2], smug: [.12, 0], proud: [.08, .06], yell: [-.06, .12], scared: [.06, -.05], surprise: [0, .04], gulp: [.05, -.1], worry: [.08, 0], effort: [-.05, 0] };

export async function demo(ctx) {
  const R = await import('./figure.js'); window.RIG = R;
  await (await import('../world/studio.js')).build(ctx, { size: 2.4, color: '#cdc4b8' });
  const V3 = (x, y, z) => new THREE.Vector3(x, y, z), all = [];
  const crouch = d => d.bow ? .95 : .972;
  const pose = (d, p, x, yaw, t, e, o = {}) => {
    const G = p.G, s = R.stand(G, [x, 0, o.z || 0], yaw, t, { crouch: crouch(d), seed: o.seed || 1 }), F = V3(Math.cos(yaw), 0, Math.sin(yaw)), Lv = V3(0, 1, 0).cross(F);
    if (d.bow) for (const [kk, sg] of [['L', 1], ['R', -1]]) s.feet[kk].pole = Lv.clone().multiplyScalar(sg * d.bow * 1.6).addScaledVector(F, .35);
    const a = ARM[d.name] || ARM0; return { ...s, hands: o.hands || { L: { a }, R: { a } }, E: R.expr(exOf(d, e, R.EX)), ...(o.head ? { head: o.head } : {}) };
  };
  const headCam = (p, d) => { const G = p.G, hy = R.standY(G) * crouch(d) + G.TL + G.R * G.neck; return [[0, hy + .1, 3.2], [0, hy + .12, 0], 30]; };
  const V = [], P = {};
  for (const k of K) { P[k] = { turn: [0, 1, 2, 3, 4].map(() => R.make(ctx, CAST[k])), one: R.make(ctx, CAST[k]) }; all.push(...P[k].turn, P[k].one); }
  const TURN = [[0, 1.4, 21], [0, 1.1, 0], 24];
  if (Q.get('front')) for (const k of K) V.push({ cam: [[0, 1.12, 5.4], [0, 1.02, 0], 30], d: [[P[k].one, pose(CAST[k], P[k].one, 0, FR - .25, 1, 'calm')]] });
  for (const k of K) V.push({ cam: TURN, d: P[k].turn.map((p, i) => [p, pose(CAST[k], p, (i - 2) * (SP[k] || 1), FR - i * Math.PI / 4, 1 + i, 'calm')]) });
  for (const k of K) for (const e of (EXP[k] || EXP0)) { const [tl, pi] = TILT[e] || [0, 0]; V.push({ cam: headCam(P[k].one, CAST[k]), d: [[P[k].one, pose(CAST[k], P[k].one, 0, FR - .18, 3, e, { head: { tilt: tl, pitch: pi, yaw: 0 } })]] }); }
  // line-up with the pack hero at the left for scale
  const hero = R.make(ctx, HERO); all.push(hero); const L = [['hero', hero, HERO], ...K.map(k => [k, P[k].one, CAST[k]])], n = L.length;
  if (n <= 4) { const gap = 1.25, dz = Math.max(9.6, ((n - 1) * gap + 1.6) / .3);
    V.push({ cam: [[0, 1.25, dz], [0, 1.05, 0], 30], d: L.map(([k, p, d], i) => [p, pose(d, p, (i - (n - 1) / 2) * gap, FR + (i - (n - 1) / 2) * .2, 1 + i, 'calm')]) }); }
  else { const per = 4, rows = Math.ceil(n / per), gx = 1.3, gz = 2.2, zc = -(rows - 1) * gz * .5, D = 10.5 + rows * 3, el = .2;   // odd rows sit in the gaps of the even rows
    V.push({ cam: [[0, 1.0 + D * Math.sin(el), zc + D * Math.cos(el)], [0, 1.0, zc], 30], d: L.map(([k, p, d], i) => { const r = Math.floor(i / per), j = i % per, x = (j - (per - 1) / 2) * gx + (r % 2 ? gx / 2 : 0);
      return [p, pose(d, p, x, FR + x * .15, 1 + i, 'calm', { z: -r * gz })]; }) }); }
  return { dur: V.length, update(t) {
    const w = V[Math.max(0, Math.min(V.length - 1, Math.floor(t + 1e-6)))], on = new Map(w.d);
    ctx.setCam(...w.cam); ctx.setFocus(8, { max: 0 });
    for (const p of all) p.draw(on.get(p) || { on: false }, { t });
  } };
}
