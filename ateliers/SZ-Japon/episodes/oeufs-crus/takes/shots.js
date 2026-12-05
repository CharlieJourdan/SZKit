// takes/shots.js (v2): the clean-cut camera of "oeufs-crus". The owner asked for real scene changes (a cut per sentence or clause, 2-4 s per shot) instead of the kit's
// one continuous camera; this is the kit's "clean cuts" path (references/camera.md §1): a hard cut between shots, inside each shot ONE slow move between two keys.
//   shots(list, tEnd) -> { camAt(t), cuts, at(t) -> { i, shot, u }, list }
//   list = [{ t, a: [x,y,z, tx,ty,tz, fov], b: [same], name, why, cam }]   sorted by t (word times, L.T(i)); the shot runs from its t to the next shot's t (the last one to tEnd).
//     a -> b: the camera goes from key a to key b over the shot and never stands (60 % linear + 40 % ease-out). Keep the move small and motivated: a push-in
//             (0.3-0.7 m closer, fov 1-3° narrower), a short side drift, or a rise; every channel in one direction.
//     cam: optional function t -> [7] instead of a/b (a spline for a longer move inside one shot, e.g. the hook's push-in).
//     why: the reason listed for the cut that STARTS this shot (default: 'clean cut on the sentence (owner request)').
//   cuts = [{ t, why }] for every shot but the first; the take returns it and film.js lists it for --camcheck.
export function shots(list, tEnd) {
  const S = [...list].sort((p, q) => p.t - q.t);
  const at = t => { let i = 0; while (i < S.length - 1 && S[i + 1].t <= t) i++; const s = S[i], t1 = i < S.length - 1 ? S[i + 1].t : tEnd, u = Math.min(1, Math.max(0, (t - s.t) / Math.max(1e-3, t1 - s.t))); return { i, shot: s, u, t0: s.t, t1 }; };
  const camAt = t => { const { shot: s, u } = at(t); if (s.cam) return s.cam(t); const e = .6 * u + .4 * (1 - (1 - u) * (1 - u)); return s.a.map((v, c) => v + (s.b[c] - v) * e); };
  const cuts = S.slice(1).map(s => ({ t: s.t, why: s.why || 'clean cut on the sentence (owner request)' }));
  return { camAt, cuts, at, list: S };
}
