// film.js: "oeufs-crus" v2 (Au Japon, on mange les œufs crus). Clean cuts: one shot per sentence or clause (2-4 s), on the owner's request (his word comes before
// the kit's one-continuous-camera rule; kit "clean cuts" path, references/camera.md §1). Five takes = five places, each with its list of shots (takes/shots.js):
//   diner (counter restaurant, morning; and the last shot of the film) · sukiyaki (a second restaurant, tatami room, afternoon) · market (supermarket)
//   abroad ("dans beaucoup de pays": a kitchen somewhere else) · plant (egg sorting centre, outside then inside)
// A take returns { spans: [[t0, t1], …], camAt(t), update(ts, tc), show(on), subjects(t), contacts(t), cuts: [{ t, why }] }. Times are word times (L.T(i)).
import * as L from './core/layout.js';

const T = L.T;
export const SPANS = {                                                         // who owns which words (the takes use the same numbers)
  diner: [[0, T(60)], [T(259), L.DUR + 1]],
  sukiyaki: [[T(60), T(113)]],
  market: [[T(113), T(152)], [T(173), T(187)]],
  abroad: [[T(152), T(173)]],
  plant: [[T(187), T(259)]],
};

export async function build(ctx) {
  const only = ctx.Q.get('take');                                              // ?take=diner (or diner,market) renders these takes alone (faster previews)
  const F = await (await import('./props/food.js')).build(ctx);
  const K = { F };
  const names = Object.keys(SPANS).filter(n => !only || only.split(',').includes(n));
  const takes = [];
  for (const n of names) { try { const m = await import('./takes/' + n + '.js'); const k = await m.build(ctx, K); k.name = n; k.spans = SPANS[n]; takes.push(k); } catch (e) { if (!String(e).includes('Failed to fetch') && !String(e).includes('import')) throw e; console.warn('take missing: ' + n); } }
  const inSpan = (k, t) => k.spans.some(([a, b]) => t >= a && t < b);
  const dist = (k, t) => Math.min(...k.spans.map(([a, b]) => t < a ? a - t : t >= b ? t - b : 0));
  const at = t => takes.find(k => inSpan(k, t)) || takes.reduce((p, k) => dist(k, t) < dist(p, t) ? k : p);   // a missing take: the nearest loaded one stands in
  const bounds = [...new Set(Object.entries(SPANS).filter(([n]) => names.includes(n)).flatMap(([, s]) => s.map(x => x[0])).filter(t => t > 0))];
  const cuts = [...bounds.map(t => ({ t, why: 'change of place on the sentence (owner request: real scene changes)' })), ...takes.flatMap(k => k.cuts || [])].sort((a, b) => a.t - b.t);
  let cur = null;
  const api = {
    dur: L.DUR,
    camAt: t => at(t).camAt(t),
    update(ts, tc) { const k = at(tc); if (k !== cur) { for (const x of takes) x.show(x === k); cur = k; } k.update(ts, tc); },
    subjects(t) { api.update(t, t); return at(t).subjects ? at(t).subjects(t) : []; },
    contacts(t) { api.update(t, t); return at(t).contacts ? at(t).contacts(t) : []; },
    cuts,
    noDof: [],
    mbMin: () => 4,
  };
  return api;
}
