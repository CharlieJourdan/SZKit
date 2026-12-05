// Vie d'une video : creation, tours de session, arrets pour l'utilisateur, rendus, profils.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawn } from 'node:child_process';
import {
  ROOT, STAGING, PHASES, loadConfig, listChannels, jobDir, loadJob, saveJob, listJobs, logJob, slugify, sha256, inside,
  readJson, writeJson, pidAlive, loadRender, saveRender,
} from './store.mjs';
import { briefText, firstPrompt, coldPrompt, resumePrompt } from './prompts.mjs';
import { startTurn, readTurn, checkProfile, copyTranscript } from './claude.mjs';
import { createRender, retryRender, stats } from './render-queue.mjs';

const PROFILE_STATE = path.join(ROOT, 'profils-etat.json');
export const profileState = () => readJson(PROFILE_STATE, {});
export function setProfileState(id, patch) { const s = profileState(); s[id] = { ...(s[id] || {}), ...patch }; writeJson(PROFILE_STATE, s); return s[id]; }

export function createJob(body) {
  const cfg = loadConfig();
  const ch = listChannels(cfg).find(c => c.id === body.channelId);
  if (!ch) throw new Error('Chaîne introuvable.');
  const title = String(body.title || '').trim();
  const slug = slugify(body.slug || title);
  if (!title || !slug) throw new Error('Il faut un titre.');
  const script = String(body.script || '').trim();
  if (!script) throw new Error('Il faut le texte du script.');
  const voiceSrc = stagingPath(body.voiceToken);
  if (!voiceSrc) throw new Error('Il faut le fichier de la voix.');
  if (fs.existsSync(path.join(ch.dir, 'episodes', slug))) throw new Error(`Un épisode « ${slug} » existe déjà dans cette chaîne. Choisissez un autre nom court.`);
  if (listJobs().some(j => j.channelDir === ch.dir && j.slug === slug && !['cancelled'].includes(j.state))) throw new Error(`Une vidéo « ${slug} » existe déjà dans le Studio pour cette chaîne.`);
  const inspoSrc = body.inspoToken ? stagingPath(body.inspoToken) : null;

  const inboxRoot = path.join(ch.dir, 'inbox');
  fs.mkdirSync(inboxRoot, { recursive: true });
  const n = Math.max(0, ...fs.readdirSync(inboxRoot).map(d => parseInt(d, 10) || 0)) + 1;
  const inboxRel = path.join('inbox', `${n}-${slug}`);
  const inbox = path.join(ch.dir, inboxRel);
  fs.mkdirSync(path.join(inbox, 'studio'), { recursive: true });
  const ext = f => (path.extname(f).toLowerCase().replace(/[^.a-z0-9]/g, '') || '.bin');
  const voiceName = 'voix' + ext(voiceSrc), scriptName = 'texte.txt', inspoName = inspoSrc ? 'source' + ext(inspoSrc) : null;
  fs.copyFileSync(voiceSrc, path.join(inbox, voiceName));
  fs.writeFileSync(path.join(inbox, scriptName), script + '\n');
  if (inspoSrc) fs.copyFileSync(inspoSrc, path.join(inbox, inspoName));

  const id = `${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${ch.id.toLowerCase().replace(/[^a-z0-9]/g, '')}-${slug}-${crypto.randomBytes(2).toString('hex')}`;
  fs.mkdirSync(jobDir(id), { recursive: true });
  // La voix : une copie de reference gardee par le Studio, et le fichier de la chaine mis en lecture seule.
  fs.copyFileSync(voiceSrc, path.join(jobDir(id), 'voix-originale' + ext(voiceSrc)));
  try { fs.chmodSync(path.join(inbox, voiceName), 0o444); } catch { }
  const job = {
    id, title, slug, n, channelId: ch.id, channelName: ch.name, channelDir: ch.dir, dry: !!ch.dry,
    inboxRel, voiceName, scriptName, inspoName, voiceSha: sha256(path.join(inbox, voiceName)),
    camera: body.camera === 'coupes' ? 'coupes' : 'continue',
    budgetUsd: Math.max(0, Number(body.budgetUsd ?? cfg.defaultBudgetUsd) || 0),
    sessionId: crypto.randomUUID(), profile: null, phase: 'story',
    state: 'queued', next: { type: 'first' }, stop: null, turns: [], alerts: [], createdAt: Date.now(),
  };
  fs.writeFileSync(path.join(inbox, 'studio', 'BRIEF.md'), briefText(job));
  saveJob(job);
  logJob(id, `vidéo créée : ${ch.name} · ${title} · caméra ${job.camera === 'coupes' ? 'coupes franches' : 'continue'} · budget images ${job.budgetUsd} $`);
  for (const t of [body.voiceToken, body.inspoToken]) { const p = t && stagingPath(t); if (p) try { fs.rmSync(p); } catch { } }
  return job;
}
function stagingPath(token) {
  if (!token || !/^[a-f0-9]{16}$/.test(token)) return null;
  try { const f = fs.readdirSync(STAGING).find(n => n.startsWith(token + '-')); return f ? path.join(STAGING, f) : null; } catch { return null; }
}

const signalPath = job => path.join(job.channelDir, job.inboxRel, 'studio', 'signal.json');
const alert = (job, text) => { job.alerts.push({ at: Date.now(), text }); logJob(job.id, 'ALERTE : ' + text); };

function checkVoice(job) {
  const f = path.join(job.channelDir, job.inboxRel, job.voiceName);
  let ok = false; try { ok = sha256(f) === job.voiceSha; } catch { }
  if (ok) return;
  const backup = path.join(jobDir(job.id), 'voix-originale' + path.extname(job.voiceName));
  try { try { fs.chmodSync(f, 0o666); } catch { } fs.copyFileSync(backup, f); fs.chmodSync(f, 0o444); alert(job, 'Le fichier de la voix avait changé : il a été remis à l’identique depuis la copie de référence.'); }
  catch (e) { alert(job, 'Le fichier de la voix a changé et n’a pas pu être remis en place : ' + e.message); }
}

function pickProfile(job, cfg, jobs) {
  const st = profileState();
  const usable = cfg.profiles.filter(p => p.enabled !== false);
  if (job.profile) return usable.find(p => p.id === job.profile) || null;
  const load = p => jobs.filter(j => j.profile === p.id && ['running', 'queued', 'waiting_render', 'waiting_user'].includes(j.state)).length;
  const ok = usable.filter(p => job.dry || (st[p.id]?.loggedIn !== false && !(st[p.id]?.limitedAt > Date.now() - 3600e3)));
  return (ok.length ? ok : usable).sort((a, b) => load(a) - load(b))[0] || null;
}

function begin(job, cfg, jobs) {
  const profile = pickProfile(job, cfg, jobs);
  if (!profile) { job.state = 'error'; job.error = 'Aucun profil Claude actif. Ajoutez-en un dans « Profils ».'; saveJob(job); return; }
  job.profile = profile.id;
  if (!job.dry) {
    let st = profileState()[profile.id];
    if (!st || st.loggedIn !== true || Date.now() - (st.checkedAt || 0) > 6 * 3600e3) st = setProfileState(profile.id, checkProfile(profile));
    if (!st.loggedIn) { job.state = 'auth'; job.error = `Le profil « ${profile.name} » n'est pas connecté.`; saveJob(job); logJob(job.id, job.error); return; }
  }
  const input = job.next || { type: 'continue', reason: 'reprise' };
  let prompt, promptAsArg = false, resume = true;
  if ((input.type === 'first' || input.type === 'cold') && job.turns.length) job.sessionId = crypto.randomUUID();
  if (input.type === 'first') { prompt = firstPrompt(job); promptAsArg = true; resume = false; }
  else if (input.type === 'cold') { prompt = coldPrompt(job); promptAsArg = true; resume = false; }
  else prompt = resumePrompt(job, input);
  try { fs.rmSync(signalPath(job), { force: true }); } catch { }
  try {
    const turn = startTurn(job, { prompt, promptAsArg, phase: job.phase, profile, resume });
    turn.input = input;
    job.turns.push(turn); job.state = 'running'; job.error = ''; job.next = null;
    logJob(job.id, `tour ${turn.n} lancé · ${PHASES[job.phase]?.nom || job.phase} · ${turn.model} ${turn.effort} · profil ${profile.name}`);
  } catch (e) { job.state = 'error'; job.error = e.message; }
  saveJob(job);
}

function endTurn(job, turn, cfg) {
  const t = readTurn(job, turn.n);
  turn.endedAt = t.endedAt || Date.now(); turn.outcome = t.outcome; turn.cost = t.cost; turn.denials = t.denials;
  checkVoice(job);
  const prof = cfg.profiles.find(p => p.id === job.profile);
  const worked = (t.result?.num_turns || 0) > 1;
  const replay = worked ? { type: 'continue', reason: 'the session was cut off' } : turn.input;
  if (t.outcome === 'auth') {
    setProfileState(job.profile, { loggedIn: false, checkedAt: Date.now() });
    job.state = 'auth'; job.next = replay; job.error = `Le profil « ${prof?.name || job.profile} » doit être reconnecté.`;
  } else if (t.outcome === 'limit') {
    setProfileState(job.profile, { limitedAt: Date.now(), limitText: t.text.slice(0, 200) });
    job.state = 'limit'; job.next = replay; job.error = `Limite d'usage atteinte sur le profil « ${prof?.name || job.profile} ». ${(t.result?.result || t.text).slice(0, 160)}`;
    if (cfg.autoSwitchProfile) { const other = otherProfile(job, cfg); if (other) { saveJob(job); moveToProfile(job.id, other.id); return; } }
  } else if (t.outcome === 'no_session') {
    job.sessionId = crypto.randomUUID(); job.next = { type: 'cold' }; job.state = 'queued';
    logJob(job.id, 'conversation introuvable sur ce profil : nouvelle session qui repart de STATUS.md (méthode du kit)');
  } else if (t.outcome === 'error') {
    job.state = 'error'; job.next = replay; job.error = 'La session s’est arrêtée sur une erreur : ' + (t.text || 'processus interrompu').slice(0, 300);
  } else applySignal(job, turn, cfg);
  logJob(job.id, `tour ${turn.n} terminé → ${job.state}${job.error ? ' · ' + job.error : ''}`);
  saveJob(job);
}

function applySignal(job, turn, cfg) {
  const file = signalPath(job);
  const sig = readJson(file);
  if (!sig) {
    if (turn.input?.type === 'no_signal') { job.state = 'error'; job.next = { type: 'no_signal' }; job.error = 'La session a fini deux fois sans dire où elle en est (pas de fichier signal).'; }
    else { job.next = { type: 'no_signal' }; job.state = 'queued'; }
    return;
  }
  try { fs.renameSync(file, file.replace(/\.json$/, `-${turn.n}.json`)); } catch { }
  if (PHASES[sig.phase]) job.phase = sig.phase;
  const rel = p => { const abs = path.resolve(job.channelDir, String(p)); return inside(job.channelDir, abs) && fs.existsSync(abs) ? path.relative(job.channelDir, abs).split(path.sep).join('/') : null; };
  const previews = (Array.isArray(sig.previews) ? sig.previews : []).map(rel).filter(Boolean);
  const message = String(sig.message || '').slice(0, 4000);
  switch (sig.status) {
    case 'stop':
      if (!['look', 'animatic', 'final'].includes(sig.stop)) { job.state = 'error'; job.error = `Signal illisible : arrêt « ${sig.stop} » inconnu.`; job.next = { type: 'no_signal' }; return; }
      job.state = 'waiting_user'; job.stop = { kind: sig.stop, previews, message, at: Date.now() }; job.lastPreview = previews[0] || job.lastPreview; return;
    case 'blocked':
      job.state = 'waiting_user'; job.stop = { kind: 'question', previews, message, at: Date.now() }; return;
    case 'phase':
      job.next = { type: 'phase' }; job.state = 'queued'; return;
    case 'render':
      try { const r = createRender(job, sig.render, cfg); job.renderId = r.id; job.state = 'waiting_render'; job.renderMessage = message; logJob(job.id, `rendu demandé : ${r.reqId} · ${r.chunks.length} morceaux`); }
      catch (e) { job.next = { type: 'render_failed', id: sig.render?.id || '?', reason: e.message, logs: 'none' }; job.state = 'queued'; }
      return;
    case 'done': {
      const d = sig.deliverables || {};
      job.deliverables = { final: rel(d.final), thumb: rel(d.thumb), upload: rel(d.upload) };
      job.state = 'done'; job.doneAt = Date.now(); job.doneMessage = message; job.lastPreview = job.deliverables.thumb || job.lastPreview;
      if (!job.deliverables.final) alert(job, 'La session dit avoir fini, mais le film final est introuvable à l’endroit indiqué.');
      return;
    }
    default:
      job.state = 'error'; job.error = `Signal illisible : état « ${sig.status} » inconnu.`; job.next = { type: 'no_signal' };
  }
}

function watchRender(job) {
  const r = loadRender(job.renderId);
  if (!r) { job.state = 'error'; job.error = 'Rendu introuvable.'; saveJob(job); return; }
  if (r.state === 'done') {
    const s = stats(r);
    const black = r.blackConfirmed.length ? `black at the same place on two renders of the same chunk, kept as part of the film: ${JSON.stringify(r.blackConfirmed)} (check that these are intended)` : 'clean';
    job.next = { type: 'render_done', id: r.reqId, out: r.outRel, frames: r.frames, secPerFrame: s.secPerFrame ?? '?', black };
    job.state = 'queued'; job.lastRenderId = r.id; job.renderId = null; saveJob(job);
    logJob(job.id, `rendu terminé : ${r.outRel} · ${r.frames} images`);
  } else if (r.state === 'failed') {
    job.state = 'error'; job.errorKind = 'render'; job.error = 'Le rendu a échoué : ' + r.error; saveJob(job);
    logJob(job.id, job.error);
  }
}

// Un tour de l'ordonnanceur des videos.
export function tick() {
  const cfg = loadConfig();
  let jobs = listJobs();
  for (const job of jobs) {
    if (job.state === 'running') {
      const turn = job.turns[job.turns.length - 1];
      const fin = fs.existsSync(path.join(jobDir(job.id), 'tours', `${turn.n}.fin.json`));
      if (fin || (!pidAlive(turn.pid) && Date.now() - turn.startedAt > 8000)) endTurn(job, turn, cfg);
    } else if (job.state === 'waiting_render') watchRender(job);
  }
  jobs = listJobs();
  let running = jobs.filter(j => j.state === 'running').length;
  for (const job of jobs.filter(j => j.state === 'queued')) {
    if (running >= cfg.maxBuild) break;
    begin(job, cfg, jobs); if (loadJob(job.id).state === 'running') running++;
  }
}

// ---------- actions de l'utilisateur ----------
function must(id, states) {
  const job = loadJob(id); if (!job) throw new Error('Vidéo introuvable.');
  if (states && !states.includes(job.state)) throw new Error('Cette action n’est pas possible maintenant.');
  return job;
}
export function approve(id) {
  const job = must(id, ['waiting_user']);
  if (job.stop.kind === 'question') throw new Error('La session pose une question : répondez-lui par écrit.');
  job.next = { type: 'approve', stop: job.stop.kind }; job.history = [...(job.history || []), { ...job.stop, answer: 'validé', answeredAt: Date.now() }];
  job.stop = null; job.state = 'queued'; saveJob(job); logJob(id, `validé par l'utilisateur : ${job.next.stop}`);
}
export function sendNotes(id, text) {
  const job = must(id, ['waiting_user']);
  text = String(text || '').trim(); if (!text) throw new Error('Écrivez vos notes avant de les envoyer.');
  job.next = { type: job.stop.kind === 'question' ? 'answer' : 'notes', stop: job.stop.kind, text };
  job.history = [...(job.history || []), { ...job.stop, answer: text, answeredAt: Date.now() }];
  job.stop = null; job.state = 'queued'; saveJob(job); logJob(id, `notes de l'utilisateur (${job.next.stop}) : ${text}`);
}
export function retry(id) {
  const job = must(id, ['error', 'limit', 'auth']);
  if (job.errorKind === 'render' && job.renderId) { retryRender(job.renderId); job.state = 'waiting_render'; }
  else { job.state = 'queued'; job.next = job.next || { type: 'continue', reason: 'retry asked by the owner' }; }
  if (job.profile) setProfileState(job.profile, { limitedAt: 0 });
  job.error = ''; job.errorKind = ''; saveJob(job); logJob(id, 'relance demandée par l’utilisateur');
}
export function renderToSession(id) {
  const job = must(id, ['error']);
  const r = loadRender(job.renderId); if (!r) throw new Error('Rendu introuvable.');
  job.next = { type: 'render_failed', id: r.reqId, reason: r.error, logs: path.join('renders', r.id) + ' in the SZ-Studio folder (morceau_*.log)' };
  job.state = 'queued'; job.error = ''; job.errorKind = ''; job.renderId = null; saveJob(job);
}
function otherProfile(job, cfg) {
  const st = profileState();
  return cfg.profiles.find(p => p.enabled !== false && p.id !== job.profile && st[p.id]?.loggedIn !== false && !(st[p.id]?.limitedAt > Date.now() - 3600e3));
}
export function moveToProfile(id, profileId) {
  const job = must(id); const cfg = loadConfig();
  if (job.state === 'running') throw new Error('Attendez la fin du tour en cours.');
  const to = cfg.profiles.find(p => p.id === profileId), from = cfg.profiles.find(p => p.id === job.profile);
  if (!to) throw new Error('Profil introuvable.');
  let copied = false;
  if (from && job.turns.length && !job.dry) { try { copied = copyTranscript(job.sessionId, from, to); } catch { } }
  if (!copied && job.turns.length && !job.dry) { job.sessionId = crypto.randomUUID(); job.next = { type: 'cold' }; }
  job.profile = to.id;
  if (['limit', 'auth', 'error'].includes(job.state)) { job.state = 'queued'; job.error = ''; job.next = job.next || { type: 'continue', reason: 'moved to another account' }; }
  saveJob(job);
  logJob(id, `déplacée vers le profil « ${to.name} » (${copied ? 'conversation copiée, la mémoire est gardée' : 'nouvelle session qui repart de STATUS.md'})`);
}
export function cancel(id) {
  const job = must(id);
  const turn = job.turns[job.turns.length - 1];
  if (job.state === 'running' && turn?.pid) try { spawn('taskkill', ['/PID', String(turn.pid), '/T', '/F'], { windowsHide: true }); } catch { }
  if (job.renderId) { const r = loadRender(job.renderId); if (r && ['queued', 'running'].includes(r.state)) { for (const c of r.chunks) if (c.state === 'running' && c.pid) try { spawn('taskkill', ['/PID', String(c.pid), '/T', '/F'], { windowsHide: true }); } catch { } r.state = 'cancelled'; saveRender(r); } }
  job.state = 'cancelled'; job.stop = null; saveJob(job); logJob(id, 'annulée par l’utilisateur (aucun fichier supprimé)');
}
