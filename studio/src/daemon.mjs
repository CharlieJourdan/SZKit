// Le Studio : serveur web local (127.0.0.1 seulement) + ordonnanceur des videos et de la file de rendu.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import os from 'node:os';
import { spawn } from 'node:child_process';
import {
  ROOT, JOBS, RENDERS, STAGING, PHASES, loadConfig, saveConfig, listChannels, listJobs, loadJob, jobDir, listRenders, loadQueue,
  inside, slugify, readJson,
} from './store.mjs';
import * as J from './jobs.mjs';
import * as Q from './render-queue.mjs';
import * as M from './machine.mjs';
import { checkProfile, openTerminal, claudeExe } from './claude.mjs';
import { ensureEssai } from './essai/chaine.mjs';

for (const d of [JOBS, RENDERS, STAGING]) fs.mkdirSync(d, { recursive: true });
ensureEssai();
const cfg0 = loadConfig();
const PUBLIC = path.join(ROOT, 'public');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.mp4': 'video/mp4', '.webm': 'video/webm', '.wav': 'audio/wav', '.mp3': 'audio/mpeg', '.md': 'text/plain; charset=utf-8', '.txt': 'text/plain; charset=utf-8', '.json': 'application/json' };

const send = (res, code, data) => { const b = Buffer.from(JSON.stringify(data)); res.writeHead(code, { 'Content-Type': 'application/json', 'Content-Length': b.length, 'Cache-Control': 'no-store' }); res.end(b); };
const body = req => new Promise((ok, ko) => { const c = []; let n = 0; req.on('data', d => { n += d.length; if (n > 2e6) { ko(new Error('trop gros')); req.destroy(); } else c.push(d); }); req.on('end', () => { try { ok(c.length ? JSON.parse(Buffer.concat(c).toString('utf8')) : {}); } catch (e) { ko(e); } }); });

function serveFile(req, res, file) {
  let st; try { st = fs.statSync(file); } catch { res.writeHead(404); return res.end(); }
  if (!st.isFile()) { res.writeHead(404); return res.end(); }
  const type = MIME[path.extname(file).toLowerCase()] || 'application/octet-stream';
  const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
  if (range) {
    const start = range[1] ? +range[1] : 0, end = range[2] ? Math.min(+range[2], st.size - 1) : st.size - 1;
    if (start > end) { res.writeHead(416, { 'Content-Range': `bytes */${st.size}` }); return res.end(); }
    res.writeHead(206, { 'Content-Type': type, 'Content-Range': `bytes ${start}-${end}/${st.size}`, 'Accept-Ranges': 'bytes', 'Content-Length': end - start + 1, 'Cache-Control': 'no-store' });
    return fs.createReadStream(file, { start, end }).pipe(res);
  }
  res.writeHead(200, { 'Content-Type': type, 'Content-Length': st.size, 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-store' });
  fs.createReadStream(file).pipe(res);
}

function jobView(j, cfg) {
  const now = Date.now();
  const work = j.turns.reduce((s, t) => s + ((t.endedAt || now) - t.startedAt), 0);
  const last = j.turns[j.turns.length - 1];
  const prof = cfg.profiles.find(p => p.id === j.profile);
  const m = cfg.models[j.phase] || {};
  let spent = 0; try { spent = readJson(path.join(jobDir(j.id), 'images.json'))?.spent || 0; } catch { }
  return {
    id: j.id, title: j.title, slug: j.slug, channel: j.channelName, channelId: j.channelId, dry: j.dry, state: j.state, phase: j.phase,
    phaseName: PHASES[j.phase]?.nom || j.phase, camera: j.camera, budgetUsd: j.budgetUsd, spentUsd: spent,
    profile: prof?.name || null, profileId: j.profile, model: last ? `${last.model} · ${last.effort}` : `${m.model} · ${m.effort}`,
    nextModel: `${m.model} · ${m.effort}`, stop: j.stop, error: j.error, errorKind: j.errorKind, alerts: j.alerts.slice(-3),
    createdAt: j.createdAt, workMs: work, turns: j.turns.length, lastPreview: j.lastPreview || null, renderId: j.renderId || null,
    deliverables: j.deliverables || null, doneAt: j.doneAt, doneMessage: j.doneMessage, denials: j.turns.reduce((s, t) => s + (t.denials || 0), 0),
    history: (j.history || []).slice(-6), paths: j.deliverables ? Object.fromEntries(Object.entries(j.deliverables).map(([k, v]) => [k, v ? path.join(j.channelDir, v) : null])) : null,
    episodeDir: path.join(j.channelDir, 'episodes', j.slug),
  };
}
function renderView(r) {
  const s = Q.stats(r);
  return { id: r.id, jobId: r.jobId, slug: r.slug, channel: r.channel, dry: r.dry, label: r.label, state: r.state, error: r.error, ...s, out: r.outRel, createdAt: r.createdAt, endedAt: r.endedAt, black: r.blackConfirmed,
    chunks: r.chunks.map(c => ({ s: c.state, a: c.attempts })) };
}
let externalCache = { at: 0, list: [] };
function externalDone(channels, jobs) {
  if (Date.now() - externalCache.at < 30000) return externalCache.list;
  const list = [];
  for (const ch of channels) {
    if (ch.dry) continue;
    let eps = []; try { eps = fs.readdirSync(path.join(ch.dir, 'episodes')); } catch { }
    for (const slug of eps) {
      if (jobs.some(j => j.channelDir === ch.dir && j.slug === slug)) continue;
      const e = path.join(ch.dir, 'episodes', slug), final = path.join(e, 'out', 'final.mp4');
      if (!fs.existsSync(final)) continue;
      let ok = false; try { ok = /Gate C: approved/.test(fs.readFileSync(path.join(e, 'STATUS.md'), 'utf8')); } catch { }
      if (!ok) continue;
      const thumb = ['thumb.jpg', 'thumbnail.jpg', 'thumb.png'].map(n => path.join(e, 'out', n)).find(fs.existsSync) || null;
      const upload = fs.existsSync(path.join(e, 'UPLOAD.md')) ? path.join(e, 'UPLOAD.md') : null;
      list.push({ channel: ch.name, channelId: ch.id, slug, final, thumb, upload, thumbRel: thumb ? path.relative(ch.dir, thumb).split(path.sep).join('/') : null, finalRel: 'episodes/' + slug + '/out/final.mp4', at: fs.statSync(final).mtimeMs });
    }
  }
  externalCache = { at: Date.now(), list: list.sort((a, b) => b.at - a.at) };
  return externalCache.list;
}
function state() {
  const cfg = loadConfig();
  const channels = listChannels(cfg), jobs = listJobs();
  const pst = J.profileState();
  return {
    now: Date.now(), claude: !!claudeExe(),
    config: { maxBuild: cfg.maxBuild, maxRenders: cfg.maxRenders, gpuLimitMiB: cfg.gpuLimitMiB, chunkSeconds: cfg.chunkSeconds, defaultBudgetUsd: cfg.defaultBudgetUsd, models: cfg.models, permissionMode: cfg.permissionMode, autoSwitchProfile: cfg.autoSwitchProfile, workspacesRoot: cfg.workspacesRoot, extraChannels: cfg.extraChannels, kitPluginDir: cfg.kitPluginDir, kitOk: fs.existsSync(path.join(cfg.kitPluginDir, 'skills', 'sz-start', 'SKILL.md')) },
    phases: PHASES,
    channels: channels.map(c => ({ id: c.id, name: c.name, dir: c.dir, dry: c.dry })),
    profiles: cfg.profiles.map(p => ({ id: p.id, name: p.name, dir: p.dir || '(dossier Claude habituel)', enabled: p.enabled !== false, ...(pst[p.id] || {}), jobs: jobs.filter(j => j.profile === p.id && ['running', 'queued', 'waiting_render', 'waiting_user'].includes(j.state)).length })),
    jobs: jobs.filter(j => j.state !== 'cancelled').map(j => jobView(j, cfg)),
    renders: listRenders().filter(r => r.state !== 'cancelled' && (r.state !== 'done' || Date.now() - (r.endedAt || 0) < 6 * 3600e3)).map(renderView),
    queue: { ...loadQueue(), wait: Q.waitReason },
    machine: M.snapshot(),
    external: externalDone(channels, jobs),
  };
}

const server = http.createServer(async (req, res) => {
  try {
    const host = (req.headers.host || '').split(':')[0];
    if (!['127.0.0.1', 'localhost'].includes(host)) { res.writeHead(403); return res.end(); }
    const u = new URL(req.url, 'http://127.0.0.1');
    const p = u.pathname;
    if (req.method !== 'GET' && req.headers['x-studio'] !== '1') { res.writeHead(403); return res.end(); }

    if (req.method === 'GET') {
      if (p === '/api/ping') return send(res, 200, { ok: true, studio: 'sz', pid: process.pid });
      if (p === '/api/etat') return send(res, 200, state());
      if (p === '/fichier') {
        const job = loadJob(u.searchParams.get('job') || ''); const ch = listChannels().find(c => c.id === u.searchParams.get('c'));
        const base = job?.channelDir || ch?.dir; if (!base) { res.writeHead(404); return res.end(); }
        const f = path.resolve(base, u.searchParams.get('p') || '');
        if (!inside(base, f)) { res.writeHead(403); return res.end(); }
        return serveFile(req, res, f);
      }
      let m;
      if ((m = /^\/api\/videos\/([^/]+)\/journal$/.exec(p))) {
        let t = ''; try { t = fs.readFileSync(path.join(jobDir(m[1]), 'journal.log'), 'utf8'); } catch { }
        return send(res, 200, { text: t.split('\n').slice(-400).join('\n') });
      }
      const f = path.join(PUBLIC, p === '/' ? 'index.html' : p);
      if (!inside(PUBLIC, f)) { res.writeHead(403); return res.end(); }
      return serveFile(req, res, f);
    }

    if (req.method === 'PUT' && p === '/api/depot') {
      const name = slugify(path.basename(u.searchParams.get('nom') || 'fichier', path.extname(u.searchParams.get('nom') || ''))) + path.extname(u.searchParams.get('nom') || '').toLowerCase().replace(/[^.a-z0-9]/g, '');
      const token = crypto.randomBytes(8).toString('hex');
      const dest = path.join(STAGING, `${token}-${name}`);
      const ws = fs.createWriteStream(dest);
      req.pipe(ws);
      ws.on('finish', () => send(res, 200, { token, name, size: fs.statSync(dest).size }));
      ws.on('error', e => send(res, 500, { error: e.message }));
      return;
    }
    if (req.method !== 'POST') { res.writeHead(405); return res.end(); }
    const b = await body(req);
    let m;
    if (p === '/api/videos') { const job = J.createJob(b); return send(res, 200, { id: job.id }); }
    if ((m = /^\/api\/videos\/([^/]+)\/(\w+)$/.exec(p))) {
      const [, id, act] = m;
      if (act === 'valider') J.approve(id);
      else if (act === 'notes') J.sendNotes(id, b.text);
      else if (act === 'reessayer') J.retry(id);
      else if (act === 'annuler') J.cancel(id);
      else if (act === 'profil') J.moveToProfile(id, b.profileId);
      else if (act === 'rendusession') J.renderToSession(id);
      else if (act === 'dossier') { const job = loadJob(id); const d = [path.join(job.channelDir, 'episodes', job.slug), path.join(job.channelDir, job.inboxRel)].find(fs.existsSync); spawn('explorer.exe', [d], { detached: true, stdio: 'ignore' }).unref(); }
      else return send(res, 404, { error: 'action inconnue' });
      return send(res, 200, { ok: true });
    }
    if (p === '/api/ouvrir') {
      const f = path.resolve(String(b.path || ''));
      if (!listChannels().some(c => inside(c.dir, f)) || !fs.existsSync(f)) return send(res, 403, { error: 'chemin refusé' });
      spawn('explorer.exe', ['/select,', f], { detached: true, stdio: 'ignore', windowsVerbatimArguments: false }).unref();
      return send(res, 200, { ok: true });
    }
    if (p === '/api/reglages') {
      const cfg = loadConfig();
      const int = (v, lo, hi, d) => Number.isFinite(+v) ? Math.min(hi, Math.max(lo, Math.round(+v))) : d;
      if (b.maxBuild !== undefined) cfg.maxBuild = int(b.maxBuild, 1, 8, cfg.maxBuild);
      if (b.maxRenders !== undefined) cfg.maxRenders = int(b.maxRenders, 1, 2, cfg.maxRenders); // jamais plus de 2 : mesure sur cette machine
      if (b.gpuLimitMiB !== undefined) cfg.gpuLimitMiB = int(b.gpuLimitMiB, 2000, 11000, cfg.gpuLimitMiB);
      if (b.defaultBudgetUsd !== undefined) cfg.defaultBudgetUsd = Math.max(0, +b.defaultBudgetUsd || 0);
      if (b.autoSwitchProfile !== undefined) cfg.autoSwitchProfile = !!b.autoSwitchProfile;
      if (['auto', 'acceptEdits'].includes(b.permissionMode)) cfg.permissionMode = b.permissionMode;
      if (b.models) for (const k of Object.keys(PHASES)) { const v = b.models[k]; if (v && /^[\w.\[\]-]+$/.test(v.model) && ['low', 'medium', 'high', 'xhigh', 'max'].includes(v.effort)) cfg.models[k] = { model: v.model, effort: v.effort }; }
      if (typeof b.addChannel === 'string' && b.addChannel.trim()) {
        const d = path.resolve(b.addChannel.trim());
        if (!fs.existsSync(path.join(d, 'CHANNEL.md')) || !fs.existsSync(path.join(d, 'tools', 'render.mjs'))) return send(res, 400, { error: 'Ce dossier n’est pas une chaîne du kit (il faut CHANNEL.md et tools/render.mjs).' });
        cfg.extraChannels = [...new Set([...(cfg.extraChannels || []), d])];
      }
      saveConfig(cfg); return send(res, 200, { ok: true });
    }
    if (p === '/api/profils') {
      const cfg = loadConfig();
      const name = String(b.name || '').trim().slice(0, 40); const id = slugify(name);
      if (!id) return send(res, 400, { error: 'Donnez un nom au profil.' });
      if (cfg.profiles.some(x => x.id === id)) return send(res, 400, { error: 'Ce nom existe déjà.' });
      const dir = path.join(os.homedir(), '.claude-sz', id);
      fs.mkdirSync(dir, { recursive: true });
      cfg.profiles.push({ id, name, dir, enabled: true }); saveConfig(cfg);
      return send(res, 200, { ok: true, id });
    }
    if ((m = /^\/api\/profils\/([^/]+)\/(\w+)$/.exec(p))) {
      const cfg = loadConfig(); const prof = cfg.profiles.find(x => x.id === m[1]);
      if (!prof) return send(res, 404, { error: 'Profil introuvable.' });
      const exe = `"${claudeExe()}"`;
      if (m[2] === 'connexion') openTerminal(prof, ['echo.', 'echo  Profil : ' + prof.name, 'echo  Connectez-vous dans le navigateur qui va s ouvrir, puis fermez cette fenetre.', 'echo.', exe + ' auth login', 'echo.', 'echo  Termine. Vous pouvez fermer cette fenetre et cliquer sur Verifier dans le Studio.'], 'connexion-' + prof.id);
      else if (m[2] === 'epidemic') openTerminal(prof, [exe + ' mcp add --transport http --scope user epidemic-sound https://www.epidemicsound.com/a/mcp-service/mcp', 'echo.', 'echo  Dans Claude qui s ouvre : tapez /mcp , choisissez epidemic-sound et connectez-vous.', 'echo  Ensuite tapez /exit , fermez cette fenetre et cliquez sur Verifier dans le Studio.', 'echo.', 'pause', exe], 'epidemic-' + prof.id);
      else if (m[2] === 'verifier') { J.setProfileState(prof.id, { ...checkProfile(prof), limitedAt: 0 }); }
      else if (m[2] === 'activer') { prof.enabled = !!b.enabled; saveConfig(cfg); }
      else if (m[2] === 'supprimer') {
        if (prof.id === 'principal') return send(res, 400, { error: 'Le compte principal ne se supprime pas.' });
        if (listJobs().some(j => j.profile === prof.id && !['done', 'cancelled'].includes(j.state))) return send(res, 400, { error: 'Des vidéos en cours utilisent ce profil.' });
        cfg.profiles = cfg.profiles.filter(x => x.id !== prof.id); saveConfig(cfg); // le dossier du profil est laisse en place
      } else return send(res, 404, { error: 'action inconnue' });
      return send(res, 200, { ok: true });
    }
    if (p === '/api/machine/arreter') {
      const pid = +b.pid; const snap = M.snapshot();
      if (!snap.holders.some(h => h.pid === pid) && !snap.renderProcs.some(r => r.pid === pid)) return send(res, 400, { error: 'Ce processus n’est plus dans la liste.' });
      spawn('taskkill', ['/PID', String(pid), '/T', '/F'], { windowsHide: true });
      fs.appendFileSync(path.join(ROOT, 'studio.log'), `[${new Date().toLocaleString('fr-FR')}] arrêt demandé par l'utilisateur : processus ${pid}\n`);
      return send(res, 200, { ok: true });
    }
    if (p === '/api/file/reprendre') { Q.resumeQueue(); return send(res, 200, { ok: true }); }
    if (p === '/api/arreter-studio') { send(res, 200, { ok: true }); setTimeout(() => process.exit(0), 300); return; }
    send(res, 404, { error: 'inconnu' });
  } catch (e) { send(res, 400, { error: e.message || String(e) }); }
});

function loop() {
  try { J.tick(); } catch (e) { fs.appendFileSync(path.join(ROOT, 'studio.log'), `[${new Date().toLocaleString('fr-FR')}] vidéos : ${e.stack}\n`); }
  try { Q.tick(M.snapshot(), loadConfig()); } catch (e) { fs.appendFileSync(path.join(ROOT, 'studio.log'), `[${new Date().toLocaleString('fr-FR')}] file : ${e.stack}\n`); }
}
server.on('error', e => { console.error(e.code === 'EADDRINUSE' ? 'Studio SZ tourne déjà.' : e.message); process.exit(1); });
server.listen(cfg0.port, '127.0.0.1', () => {
  fs.writeFileSync(path.join(ROOT, 'studio.pid'), String(process.pid));
  console.log(`Studio SZ : http://127.0.0.1:${cfg0.port}`);
  M.refresh(); setInterval(M.refresh, 8000);
  setInterval(loop, 2000);
});
