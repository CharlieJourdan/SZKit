// Etat sur disque : reglages, videos (jobs), rendus. Tout est en fichiers JSON, rien en memoire seulement.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const JOBS = path.join(ROOT, 'jobs');
export const RENDERS = path.join(ROOT, 'renders');
export const STAGING = path.join(ROOT, 'depot');
export const ESSAI = path.join(ROOT, 'essai', 'chaine-test');
const CONFIG = path.join(ROOT, 'config.json');

// Les cinq etapes du kit (table de sz-start, colonne Max / Ultra) et leur modele par defaut.
export const PHASES = {
  story: { nom: 'Texte et design', role: 'relecture' },
  look: { nom: 'Images de style', role: 'mecanique' },
  visual: { nom: "Construction de l'image", role: 'construction' },
  sound: { nom: 'Son', role: 'mecanique' },
  publish: { nom: 'Finition et dossier de mise en ligne', role: 'relecture' },
};
const DEFAULT_MODELS = {
  story: { model: 'claude-fable-5-2', effort: 'high' },
  look: { model: 'claude-opus-5-5', effort: 'high' },
  visual: { model: 'claude-fable-5-2', effort: 'xhigh' },
  sound: { model: 'claude-opus-5-5', effort: 'high' },
  publish: { model: 'claude-fable-5-2', effort: 'high' },
};

export function readJson(file, fallback = null) {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return fallback; }
}
export function writeJson(file, data) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = file + '.' + process.pid + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2));
  for (let i = 0; ; i++) {
    try { fs.renameSync(tmp, file); return; } catch (e) { if (i > 20) throw e; Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 25); }
  }
}

export function defaultConfig() {
  return {
    port: 4517,
    workspacesRoot: path.dirname(ROOT),
    extraChannels: [],
    kitPluginDir: path.join(os.homedir(), 'Documents', 'segment-zero-style-1.2.0', 'segment-zero-style', 'plugin'),
    timelineModel: path.join(path.dirname(ROOT), 'SZ-Lab', 'episodes', 'pink-invent', 'make_timeline.py'),
    maxBuild: 3,
    maxRenders: 2,
    gpuLimitMiB: 11000,
    chunkSeconds: 5,
    chunkTimeoutMin: 60,
    defaultBudgetUsd: 3,
    permissionMode: 'auto',
    autoSwitchProfile: false,
    models: structuredClone(DEFAULT_MODELS),
    profiles: [{ id: 'principal', name: 'Compte principal', dir: null, enabled: true }],
  };
}
export function loadConfig() {
  const c = { ...defaultConfig(), ...(readJson(CONFIG) || {}) };
  c.models = { ...structuredClone(DEFAULT_MODELS), ...(c.models || {}) };
  if (!c.profiles?.length) c.profiles = defaultConfig().profiles;
  return c;
}
export function saveConfig(c) { writeJson(CONFIG, c); }

// ---------- chaines ----------
function channelInfo(dir, dry = false) {
  let name = path.basename(dir);
  try { const m = fs.readFileSync(path.join(dir, 'CHANNEL.md'), 'utf8').match(/^#\s*Channel:\s*(.+)$/m); if (m) name = m[1].trim(); } catch { }
  return { id: path.basename(dir), name, dir, dry };
}
export function listChannels(cfg = loadConfig()) {
  const out = [];
  const seen = new Set();
  const add = (dir, dry) => {
    const k = dir.toLowerCase(); if (seen.has(k)) return;
    if (fs.existsSync(path.join(dir, 'CHANNEL.md')) && fs.existsSync(path.join(dir, 'tools', 'render.mjs'))) { seen.add(k); out.push(channelInfo(dir, dry)); }
  };
  try {
    for (const d of fs.readdirSync(cfg.workspacesRoot, { withFileTypes: true }))
      if (d.isDirectory() && path.join(cfg.workspacesRoot, d.name) !== ROOT) add(path.join(cfg.workspacesRoot, d.name), false);
  } catch { }
  for (const p of cfg.extraChannels || []) add(p, false);
  add(ESSAI, true);
  return out;
}

// ---------- videos (jobs) ----------
export const jobDir = id => path.join(JOBS, id);
export const jobFile = id => path.join(JOBS, id, 'job.json');
export function loadJob(id) { return readJson(jobFile(id)); }
export function saveJob(job) { job.updatedAt = Date.now(); writeJson(jobFile(job.id), job); }
export function listJobs() {
  let ids = []; try { ids = fs.readdirSync(JOBS); } catch { }
  return ids.map(loadJob).filter(Boolean).sort((a, b) => a.createdAt - b.createdAt);
}
export function logJob(id, line) {
  try { fs.appendFileSync(path.join(jobDir(id), 'journal.log'), `[${new Date().toLocaleString('fr-FR')}] ${line}\n`); } catch { }
}
export function slugify(s) {
  return String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);
}
export function sha256(file) {
  return crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
}
export function inside(parent, child) {
  const r = path.relative(path.resolve(parent), path.resolve(child));
  return r === '' || (!r.startsWith('..') && !path.isAbsolute(r));
}

// ---------- rendus ----------
export const renderDir = id => path.join(RENDERS, id);
export const renderFile = id => path.join(RENDERS, id, 'render.json');
export function loadRender(id) { return readJson(renderFile(id)); }
export function saveRender(r) { r.updatedAt = Date.now(); writeJson(renderFile(r.id), r); }
export function listRenders() {
  let ids = []; try { ids = fs.readdirSync(RENDERS).filter(n => fs.existsSync(renderFile(n))); } catch { }
  return ids.map(loadRender).filter(Boolean).sort((a, b) => a.createdAt - b.createdAt);
}
export const queueFile = path.join(RENDERS, 'file.json');
export function loadQueue() { return readJson(queueFile, { paused: false, reason: '', badStreak: 0 }); }
export function saveQueue(q) { writeJson(queueFile, q); }

export function pidAlive(pid) {
  if (!pid) return false;
  try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; }
}
// Environnement propre pour tout ce que le Studio lance : aucune variable Claude heritee, jamais de cle d'API Anthropic.
export function cleanEnv(extra = {}) {
  const env = {};
  for (const [k, v] of Object.entries(process.env)) if (!/^(CLAUDE|ANTHROPIC)/i.test(k)) env[k] = v;
  return { ...env, ...extra };
}
