// La file de rendu. Regles (mesurees sur cette machine) :
//  - au plus `maxRenders` rendus en qualite finale en meme temps sur TOUTE la machine (ceux des autres outils comptent) ;
//  - memoire graphique sous `gpuLimitMiB` avant d'en lancer un ;
//  - morceaux de 5 secondes, un fichier par morceau, un morceau sain n'est jamais refait ;
//  - controle des images noires sur chaque morceau et sur le film assemble ;
//  - processus detaches, assemblage sans re-encodage, reprise apres une panne.
import fs from 'node:fs';
import path from 'node:path';
import { spawn, execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { ROOT, renderDir, loadRender, saveRender, listRenders, loadQueue, saveQueue, readJson, writeJson, pidAlive, cleanEnv, inside } from './store.mjs';
import { blackRanges, frameCount } from './media.mjs';

const pexec = promisify(execFile);
export const MAX_ATTEMPTS = 3;

export function planChunks(t0, t1, fps, chunkSeconds) {
  const f0 = Math.round(t0 * fps), f1 = Math.round(t1 * fps), step = Math.round(chunkSeconds * fps);
  const chunks = [];
  for (let a = f0, i = 0; a < f1; a += step, i++) {
    const b = Math.min(a + step, f1);
    chunks.push({ i, f0: a, f1: b, t0: a / fps, t1: b / fps, state: 'pending', attempts: 0, history: [] });
  }
  return chunks;
}

// Cree le rendu demande par une session, ou reprend le meme (meme id, memes reglages) sans refaire les morceaux sains.
export function createRender(job, req, cfg) {
  const need = ['id', 'page', 'q', 't1', 'out'];
  for (const k of need) if (req?.[k] === undefined || req[k] === '') throw new Error(`demande de rendu incomplète : « ${k} » manque`);
  const rid = `${job.id}--${String(req.id).replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 40)}`;
  const out = path.resolve(job.channelDir, req.out), page = path.resolve(job.channelDir, req.page);
  const epi = path.join(job.channelDir, 'episodes', job.slug);
  if (!inside(epi, out) || !/\.mp4$/i.test(out)) throw new Error(`le fichier de sortie doit être un .mp4 dans episodes/${job.slug}`);
  if (!inside(job.channelDir, page) || !fs.existsSync(page)) throw new Error(`page introuvable : ${req.page}`);
  const fps = +req.fps || 30, t0 = +req.t0 || 0, t1 = +req.t1, crf = +req.crf || 14;
  if (!(t1 > t0)) throw new Error('durée du rendu invalide (t1 doit être plus grand que t0)');
  const key = JSON.stringify([req.page, req.q, crf, fps, t0, t1, req.out]);
  const old = loadRender(rid);
  if (old && old.key === key && old.state !== 'done') {
    old.state = 'queued'; old.error = '';
    for (const c of old.chunks) if (c.state !== 'ok') { c.state = 'pending'; c.attempts = 0; }
    saveRender(old); return old;
  }
  const chunkDir = path.join(path.dirname(out), `morceaux_${path.basename(out, '.mp4')}_${String(req.id).replace(/[^a-zA-Z0-9_-]/g, '_')}`);
  if (old) { try { fs.rmSync(renderDir(rid), { recursive: true, force: true }); } catch { } if (old.key !== key) try { fs.rmSync(old.chunkDir, { recursive: true, force: true }); } catch { } }
  const r = {
    id: rid, reqId: String(req.id), jobId: job.id, slug: job.slug, channel: job.channelName, dry: !!job.dry, key,
    cwd: job.channelDir, page: req.page.split(path.sep).join('/'), q: String(req.q), crf, fps, t0, t1,
    out, outRel: req.out, chunkDir, label: req.label || req.id,
    state: 'queued', createdAt: Date.now(), error: '', blackConfirmed: [],
    chunks: planChunks(t0, t1, fps, cfg.chunkSeconds),
  };
  for (const c of r.chunks) c.file = path.join(chunkDir, `m_${String(c.f0).padStart(5, '0')}_${String(c.f1).padStart(5, '0')}.mp4`);
  saveRender(r);
  return r;
}

// Decision pure : quels morceaux lancer maintenant ? (testee seule dans src/essai/test-file.mjs)
export function decide({ renders, lane, machineRenders, gpuUsedMiB, cfg, now, lastStartAt, paused }) {
  const mine = renders.filter(r => !!r.dry === (lane === 'dry') && ['queued', 'running'].includes(r.state));
  const pending = mine.filter(r => r.chunks.some(c => c.state === 'pending'));
  if (!pending.length) return { start: null, reason: '' };
  if (lane === 'real') {
    if (paused) return { start: null, reason: 'file en pause' };
    if (gpuUsedMiB == null) return { start: null, reason: 'mémoire graphique illisible' };
  }
  const running = mine.reduce((n, r) => n + r.chunks.filter(c => c.state === 'running').length, 0);
  const busy = Math.max(running, lane === 'real' ? machineRenders : 0);
  if (busy >= cfg.maxRenders) return { start: null, reason: `${busy} rendu(s) déjà en cours sur la machine (maximum ${cfg.maxRenders})` };
  if (lane === 'real' && gpuUsedMiB >= cfg.gpuLimitMiB) return { start: null, reason: `mémoire graphique trop pleine (${gpuUsedMiB} Mo, limite ${cfg.gpuLimitMiB} Mo)` };
  const settle = lane === 'real' ? 25000 : 800;
  if (now - (lastStartAt || 0) < settle) return { start: null, reason: 'attente de la mesure après le dernier lancement' };
  pending.sort((a, b) => a.chunks.filter(c => c.state === 'running').length - b.chunks.filter(c => c.state === 'running').length || a.createdAt - b.createdAt);
  const r = pending[0];
  return { start: { renderId: r.id, i: r.chunks.find(c => c.state === 'pending').i }, reason: '' };
}

function sameBlack(a, b) {
  return a.length === b.length && a.every((x, k) => Math.abs(x[0] - b[k][0]) < 0.12 && Math.abs(x[1] - b[k][1]) < 0.12);
}
const lastStart = { real: 0, dry: 0 };
const joining = new Set();
export const waitReason = { real: '', dry: '' };

function startChunk(r, c, cfg) {
  c.attempts++;
  const dir = renderDir(r.id);
  const spec = {
    i: c.i, attempt: c.attempts, f0: c.f0, f1: c.f1, t0: c.t0, t1: c.t1, file: c.file, cwd: r.cwd, page: r.page, q: r.q, crf: r.crf, fps: r.fps,
    script: r.dry ? path.join(r.cwd, 'tools', 'render.mjs') : 'tools/render.mjs',
    log: path.join(dir, `morceau_${c.i}.log`), result: path.join(dir, `morceau_${c.i}.essai${c.attempts}.json`),
  };
  const specFile = path.join(dir, `morceau_${c.i}.spec.json`);
  writeJson(specFile, spec);
  const child = spawn(process.execPath, [path.join(ROOT, 'src', 'chunk-runner.mjs'), specFile], { detached: true, stdio: 'ignore', windowsHide: true, env: cleanEnv() });
  child.unref();
  c.state = 'running'; c.pid = child.pid; c.startedAt = Date.now(); c.resultFile = spec.result;
  if (r.state === 'queued') { r.state = 'running'; r.startedAt = r.startedAt || Date.now(); }
}

function closeAttempt(r, c, res, queue) {
  c.pid = null;
  c.history.push({ attempt: c.attempts, ok: res.ok, reason: res.reason, black: res.black, secPerFrame: res.secPerFrame, endedAt: res.endedAt || Date.now() });
  if (res.ok) { c.state = 'ok'; c.secPerFrame = res.secPerFrame; c.endedAt = res.endedAt; if (!r.dry) queue.badStreak = 0; return; }
  // Noir au meme endroit deux fois de suite : c'est le film (fondu, plan noir voulu), pas une panne. On garde, et on le dit.
  const prev = c.history[c.history.length - 2];
  if (res.reason === 'images noires' && prev?.reason === 'images noires' && sameBlack(prev.black, res.black)) {
    fs.renameSync(c.file.replace(/\.mp4$/, `.noir${c.attempts}.mp4`), c.file);
    c.state = 'ok'; c.secPerFrame = res.secPerFrame; c.endedAt = res.endedAt; c.blackConfirmed = res.black;
    r.blackConfirmed.push(...res.black);
    return;
  }
  if (!r.dry && res.reason !== 'interrompu') queue.badStreak = (queue.badStreak || 0) + 1;
  if (c.attempts >= MAX_ATTEMPTS) { c.state = 'failed'; r.state = 'failed'; r.error = `morceau ${c.i + 1} (${c.t0.toFixed(1)}–${c.t1.toFixed(1)} s) : ${res.reason}, ${MAX_ATTEMPTS} essais`; }
  else c.state = 'pending';
}

async function join(r) {
  try {
    const list = path.join(renderDir(r.id), 'liste.txt');
    fs.writeFileSync(list, r.chunks.map(c => `file '${c.file.replace(/\\/g, '/').replace(/'/g, "'\\''")}'`).join('\n'));
    const tmp = r.out.replace(/\.mp4$/, '.assemblage.mp4');
    fs.mkdirSync(path.dirname(r.out), { recursive: true });
    await pexec('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', '-movflags', '+faststart', tmp], { windowsHide: true });
    const total = r.chunks.reduce((n, c) => n + (c.f1 - c.f0), 0);
    const frames = frameCount(tmp);
    const black = blackRanges(tmp).map(([a, b]) => [+(a + r.t0).toFixed(3), +(b + r.t0).toFixed(3)]);
    const unexpected = black.filter(b => !r.blackConfirmed.some(k => b[0] >= k[0] - 0.15 && b[1] <= k[1] + 0.15));
    const fresh = loadRender(r.id);
    fresh.frames = frames; fresh.blackJoined = black;
    if (frames !== total) { fresh.state = 'failed'; fresh.error = `film assemblé : ${frames} images au lieu de ${total}`; }
    else if (unexpected.length) { fresh.state = 'failed'; fresh.error = `film assemblé : images noires inattendues ${JSON.stringify(unexpected)}`; }
    else { fs.renameSync(tmp, r.out); fresh.state = 'done'; fresh.endedAt = Date.now(); }
    saveRender(fresh);
  } catch (e) {
    const fresh = loadRender(r.id); fresh.state = 'failed'; fresh.error = "l'assemblage a échoué : " + String(e.message).slice(0, 300); saveRender(fresh);
  } finally { joining.delete(r.id); }
}

export function stats(r) {
  const done = r.chunks.filter(c => c.state === 'ok');
  const measured = done.filter(c => c.secPerFrame).slice(-3);
  const spf = measured.length ? measured.reduce((s, c) => s + c.secPerFrame, 0) / measured.length : null;
  const left = r.chunks.filter(c => c.state !== 'ok').reduce((n, c) => n + (c.f1 - c.f0), 0);
  const par = Math.max(1, r.chunks.filter(c => c.state === 'running').length);
  // Estimation a partir de la vitesse mesuree seulement : rien tant qu'aucun morceau n'est fini.
  const etaSec = spf != null && r.state === 'running' ? Math.round(left * spf / par) : null;
  return { done: done.length, total: r.chunks.length, running: r.chunks.filter(c => c.state === 'running').length, secPerFrame: spf ? +spf.toFixed(2) : null, etaSec, framesLeft: left };
}

// Un tour de la file : ramasser les morceaux finis, relancer, assembler.
export function tick(machine, cfg) {
  const queue = loadQueue();
  const now = Date.now();
  const renders = listRenders();
  for (const r of renders) {
    if (!['queued', 'running'].includes(r.state)) continue;
    let dirty = false;
    for (const c of r.chunks) {
      if (c.state !== 'running') continue;
      const res = readJson(c.resultFile);
      if (res) { closeAttempt(r, c, res, queue); dirty = true; }
      else if (!pidAlive(c.pid)) { closeAttempt(r, c, { ok: false, reason: 'interrompu', black: [] }, queue); dirty = true; }
      else if (now - c.startedAt > cfg.chunkTimeoutMin * 60000) {
        try { spawn('taskkill', ['/PID', String(c.pid), '/T', '/F'], { windowsHide: true }); } catch { }
        closeAttempt(r, c, { ok: false, reason: `bloqué plus de ${cfg.chunkTimeoutMin} min`, black: [] }, queue); dirty = true;
      }
    }
    if (r.state !== 'failed' && r.chunks.every(c => c.state === 'ok') && !joining.has(r.id)) {
      r.state = 'joining'; dirty = true; joining.add(r.id);
      saveRender(r); join(r);
    } else if (dirty) saveRender(r);
  }
  if (!queue.paused && (queue.badStreak || 0) >= 3) {
    queue.paused = true;
    queue.reason = 'Trois morceaux ratés de suite : la carte graphique est peut-être en panne (contexte graphique perdu). Redémarrez le PC, puis cliquez sur « Reprendre ».';
  }
  saveQueue(queue);
  // un rendu "en assemblage" orphelin apres un redemarrage du Studio
  for (const r of listRenders()) if (r.state === 'joining' && !joining.has(r.id)) { joining.add(r.id); join(r); }

  for (const lane of ['real', 'dry']) {
    const d = decide({ renders: listRenders(), lane, machineRenders: machine.renderProcs?.length ?? 0, gpuUsedMiB: machine.gpu?.usedMiB ?? null, cfg, now, lastStartAt: lastStart[lane], paused: queue.paused });
    waitReason[lane] = d.reason;
    if (d.start) {
      const r = loadRender(d.start.renderId);
      startChunk(r, r.chunks[d.start.i], cfg);
      saveRender(r); lastStart[lane] = now;
    }
  }
}

export function resumeQueue() { saveQueue({ paused: false, reason: '', badStreak: 0 }); }
export function retryRender(id) {
  const r = loadRender(id); if (!r) return;
  for (const c of r.chunks) if (c.state !== 'ok') { c.state = 'pending'; c.attempts = 0; }
  r.state = 'queued'; r.error = ''; saveRender(r);
}
