// world/states_centime.js (episode un-centime): light states of this film, each a copy of the closest shipped state with only what the look target asks for changed.
//   kitchen_am   = `kitchen` tuned to the anchor refs/K0a.jpg (measured with tools/lookcheck.mjs): much less room light (env 1.15 -> .25), a stronger sun through the window (16 -> 30),
//                  so the room sits in soft shade and the sun patch, the window and the rims carry the highlights. Sun direction, shadow map and post family are the kitchen's.
//   kitchen_eve  = the same room in the evening: the sun is only a weak blue dusk light, the pendant lamp (a point light the film switches on) carries the picture.
//   kitchen_gold = the same room at golden hour (the last scene): a low orange sun, warm highlights.
//   mix(a, b, u) writes the blend of two of these states into `kitchen_mix` (numbers and colour triples are interpolated; the sun direction and the shadow map are shared), for a light
//                  change inside a shot. The film then applies `kitchen_mix` like any other kitchen state.
import * as L from '../core/layout.js';
const K = L.STATES.kitchen;
const AM = { ...K, I: 30, env: .52, post: { ...K.post, expo: 1.12, bloom: .5, contrast: .9, sat: 1.05, sharp: .85 }, label: 'un-centime: his kitchen in the morning, low room light, hard sun patch through the window' };
export const STATES_CENTIME = {
  kitchen_am: AM,
  kitchen_eve: { ...AM, col: [.55, .68, 1.0], I: 3.2, env: .3, post: { ...AM.post, expo: 1.16, bloom: .7, shTint: [.90, .96, 1.12], hiTint: [1.08, 1.0, .88] }, puppet: { key: [1.0, .9, .74], amb: [.62, .68, .86] }, label: 'un-centime: his kitchen in the evening, blue dusk outside, warm pendant lamp' },
  kitchen_gold: { ...AM, col: [1.0, .66, .36], I: 30, env: .5, post: { ...AM.post, bloom: .62, sat: 1.12, shTint: [.98, .96, 1.06], hiTint: [1.08, 1.0, .88] }, puppet: { key: [1.0, .9, .76], amb: [.9, .84, .84] }, label: 'un-centime: his kitchen at golden hour' },
};
for (const k of Object.keys(STATES_CENTIME)) if (!L.STATES[k]) L.STATES[k] = STATES_CENTIME[k];
const lerp = (a, b, u) => typeof a === 'number' && typeof b === 'number' ? a + (b - a) * u : Array.isArray(a) && Array.isArray(b) && typeof a[0] === 'number' ? a.map((x, i) => x + (b[i] - x) * u) : (u < .5 ? a : b);
export function mix(a, b, u) { const A = L.STATES[a], B = L.STATES[b], o = { ...A }; for (const k of ['col', 'I', 'env']) o[k] = lerp(A[k], B[k], u);
  o.post = { ...A.post }; for (const k of Object.keys(B.post)) o.post[k] = lerp(A.post[k] ?? B.post[k], B.post[k], u);
  if (A.puppet && B.puppet) o.puppet = { key: lerp(A.puppet.key, B.puppet.key, u), amb: lerp(A.puppet.amb, B.puppet.amb, u) }; o.label = 'un-centime: light change inside a shot'; L.STATES.kitchen_mix = o; return 'kitchen_mix'; }
