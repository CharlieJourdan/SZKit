// film.js: "oeufs-crus" (Au Japon, on mange les œufs crus). Three continuous takes: the diner (morning -> afternoon), the supermarket, the egg sorting plant.
// One camera idea: the camera follows the egg; a place changes inside a white egg that fills the frame (the two listed cuts).
// Times come from timeline.json through core/layout.js (L.T(i) = start of word i); never raw seconds for story events.
import * as L from './core/layout.js';
import { fade } from './kit/transitions.js';

export async function build(ctx) {
  const only = ctx.Q.get('take');                                              // ?take=diner renders one take alone (faster previews)
  const F = await (await import('./props/food.js')).build(ctx);
  const K = { F };
  const names = ['diner', 'market', 'plant'].filter(n => !only || only.split(',').includes(n));
  const takes = [];
  for (const n of names) { try { const m = await import('./takes/' + n + '.js'); takes.push(await m.build(ctx, K)); } catch (e) { if (!String(e).includes('Failed to fetch') && !String(e).includes('import')) throw e; console.warn('take missing: ' + n); } }
  takes.sort((a, b) => a.t0 - b.t0);
  const WH = fade(ctx), jumps = takes.slice(1).map(k => k.t0);
  const at = t => { let k = takes[0]; for (const x of takes) if (t >= x.t0) k = x; return k; };
  const wipe = t => { let a = 0; for (const j of jumps) a = Math.max(a, Math.min(1, Math.max(0, 1.45 * (1 - Math.abs(t - j) / .38)))); return a; };
  let cur = null;
  const api = {
    dur: L.DUR,
    camAt: t => at(t).camAt(t),
    update(ts, tc) { const k = at(tc); if (k !== cur) { for (const x of takes) x.show(x === k); cur = k; } k.update(ts, tc); const a = wipe(tc); WH.set({ col: '#fff7ea', a }); },
    subjects(t) { api.update(t, t); return at(t).subjects ? at(t).subjects(t) : []; },
    contacts(t) { api.update(t, t); return at(t).contacts ? at(t).contacts(t) : []; },
    cuts: jumps.map((t, i) => ({ t, why: i === 0 && !only ? 'place change diner -> supermarket inside the white egg' : 'place change inside the white egg' })),
    noDof: [],
    mbMin: () => 4,
  };
  return api;
}
