// Lancer un tour de session Claude Code en terminal (sans fenetre), le reprendre, lire son resultat.
import fs from 'node:fs';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { ROOT, jobDir, loadConfig, readJson, writeJson, cleanEnv } from './store.mjs';

let exeCache;
export function claudeExe() {
  if (exeCache) return exeCache;
  const dirs = (process.env.PATH || '').split(path.delimiter).filter(Boolean);
  for (const d of dirs) {
    const native = path.join(d, 'node_modules', '@anthropic-ai', 'claude-code', 'bin', 'claude.exe');
    if (fs.existsSync(path.join(d, 'claude.cmd')) && fs.existsSync(native)) return (exeCache = native);
    if (fs.existsSync(path.join(d, 'claude.exe'))) return (exeCache = path.join(d, 'claude.exe'));
  }
  return null;
}
export function profileEnv(profile, extra = {}) {
  return cleanEnv({ ...(profile?.dir ? { CLAUDE_CONFIG_DIR: profile.dir } : {}), ...extra });
}
export function profileConfigDir(profile) {
  return profile?.dir || path.join(process.env.USERPROFILE || process.env.HOME, '.claude');
}

// Etat d'un profil : connecte ou non, kit present, Epidemic Sound present. Ne lit jamais de mot de passe ni de jeton.
export function checkProfile(profile) {
  const exe = claudeExe();
  if (!exe) return { ok: false, loggedIn: false, error: 'Claude Code est introuvable sur cette machine.' };
  const env = profileEnv(profile);
  const st = spawnSync(exe, ['auth', 'status', '--json'], { env, encoding: 'utf8', timeout: 30000, windowsHide: true });
  let j = {}; try { j = JSON.parse(st.stdout); } catch { }
  const out = { ok: true, loggedIn: !!j.loggedIn, plan: j.subscriptionType || null, method: j.authMethod || 'none', checkedAt: Date.now() };
  const mcp = spawnSync(exe, ['mcp', 'list'], { env, encoding: 'utf8', timeout: 60000, windowsHide: true, cwd: ROOT });
  const line = (mcp.stdout || '').split('\n').find(l => /epidemic/i.test(l)) || '';
  out.epidemic = !line ? 'absent' : /Connected/i.test(line) ? 'ok' : 'a-connecter';
  return out;
}

// Prepare et lance un tour. Le processus est detache : il survit a la fermeture du Studio.
export function startTurn(job, { prompt, promptAsArg = false, phase, profile, resume }) {
  const cfg = loadConfig();
  const dir = jobDir(job.id);
  const n = (job.turns?.length || 0) + 1;
  const turnsDir = path.join(dir, 'tours');
  fs.mkdirSync(turnsDir, { recursive: true });
  const m = cfg.models[phase] || cfg.models.visual;
  const settingsFile = path.join(dir, 'reglages-session.json');
  writeJson(settingsFile, {
    hooks: { PreToolUse: [{ matcher: '*', hooks: [{ type: 'command', command: `node "${path.join(ROOT, 'src', 'guard.mjs').replace(/\\/g, '/')}"` }] }] },
  });
  const args = ['-p'];
  if (promptAsArg) args.push(prompt);
  args.push(resume ? '--resume' : '--session-id', job.sessionId,
    '--output-format', 'stream-json', '--verbose',
    '--model', m.model, '--effort', m.effort,
    '--permission-mode', cfg.permissionMode, '--permission-prompts', 'none',
    '--settings', settingsFile, '--name', `SZ ${job.slug}`);
  if (cfg.permissionMode !== 'auto' && cfg.permissionMode !== 'bypassPermissions')
    args.push('--allowedTools', 'Bash', 'PowerShell', 'Read', 'Edit', 'Write', 'Skill', 'Agent', 'WebSearch', 'WebFetch', 'mcp__epidemic-sound');
  if (profile.dir) args.push('--plugin-dir', cfg.kitPluginDir);
  const promptFile = path.join(turnsDir, `${n}.prompt.txt`);
  fs.writeFileSync(promptFile, prompt);
  const spec = {
    n, dry: !!job.dry, exe: job.dry ? process.execPath : claudeExe(),
    args: job.dry ? [path.join(ROOT, 'src', 'essai', 'faux-claude.mjs'), ...args] : args,
    cwd: job.channelDir, stdinFile: promptAsArg ? null : promptFile,
    env: { ...(profile.dir ? { CLAUDE_CONFIG_DIR: profile.dir } : {}), SZ_STUDIO_JOB: path.join(dir, 'job.json') },
    out: path.join(turnsDir, `${n}.jsonl`), err: path.join(turnsDir, `${n}.err.txt`), exit: path.join(turnsDir, `${n}.fin.json`),
  };
  if (!spec.exe) throw new Error('Claude Code est introuvable (commande « claude »).');
  const specFile = path.join(turnsDir, `${n}.json`);
  writeJson(specFile, spec);
  const child = spawn(process.execPath, [path.join(ROOT, 'src', 'turn-runner.mjs'), specFile], { detached: true, stdio: 'ignore', windowsHide: true, env: cleanEnv() });
  child.unref();
  return { n, pid: child.pid, model: m.model, effort: m.effort, phase, profile: profile.id, startedAt: Date.now(), resume: !!resume };
}

// Lit ce qu'un tour a laisse : fini ou non, resultat, type d'arret (limite d'usage, connexion, erreur).
export function readTurn(job, n) {
  const turnsDir = path.join(jobDir(job.id), 'tours');
  const fin = readJson(path.join(turnsDir, `${n}.fin.json`));
  const out = { finished: !!fin, code: fin?.code ?? null, endedAt: fin?.endedAt ?? null };
  let lines = []; try { lines = fs.readFileSync(path.join(turnsDir, `${n}.jsonl`), 'utf8').split('\n').filter(Boolean); } catch { }
  let result = null, apiError = null, init = null;
  for (const l of lines) {
    let m; try { m = JSON.parse(l); } catch { continue; }
    if (m.type === 'system' && m.subtype === 'init') init = m;
    if (m.type === 'assistant' && m.error) apiError = { kind: m.error, text: (m.message?.content || []).map(c => c.text || '').join(' ') };
    if (m.type === 'result') result = m;
  }
  out.result = result; out.init = init;
  const text = [result?.result, ...(result?.errors || []), apiError?.text].filter(Boolean).join(' ');
  out.text = text;
  const failed = !result || result.is_error || (fin && fin.code !== 0);
  if (!failed) out.outcome = 'ok';
  else if (/authentication|not logged in|\/login|auth login|sign in again/i.test((apiError?.kind || '') + ' ' + text)) out.outcome = 'auth';
  else if (/rate.?limit|usage limit|hit your (session|weekly|usage)|limit reached|\b429\b|overloaded|credit balance/i.test((apiError?.kind || '') + ' ' + text)) out.outcome = 'limit';
  else if (/no conversation found|session.*not found/i.test(text)) out.outcome = 'no_session';
  else out.outcome = 'error';
  out.denials = result?.permission_denials?.length || 0;
  out.cost = result?.total_cost_usd ?? null;
  return out;
}

// Copie la conversation d'un profil vers un autre pour pouvoir la reprendre ailleurs avec toute sa memoire.
export function copyTranscript(sessionId, fromProfile, toProfile) {
  const src = path.join(profileConfigDir(fromProfile), 'projects');
  let found = null;
  try { for (const d of fs.readdirSync(src)) { const f = path.join(src, d, sessionId + '.jsonl'); if (fs.existsSync(f)) { found = { d, f }; break; } } } catch { }
  if (!found) return false;
  const dst = path.join(profileConfigDir(toProfile), 'projects', found.d);
  fs.mkdirSync(dst, { recursive: true });
  fs.copyFileSync(found.f, path.join(dst, sessionId + '.jsonl'));
  const side = path.join(src, found.d, sessionId);
  if (fs.existsSync(side)) fs.cpSync(side, path.join(dst, sessionId), { recursive: true });
  return true;
}

// Ouvre une vraie fenetre de terminal pour que l'utilisateur se connecte lui-meme. Les commandes passent par un petit
// fichier .cmd : aucun mot de passe ni jeton n'y figure, le Studio ne voit jamais ce que l'utilisateur tape.
export function openTerminal(profile, lines, name) {
  const dir = path.join(ROOT, 'terminal'); fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, name.replace(/[^a-z0-9-]/gi, '_') + '.cmd');
  fs.writeFileSync(file, ['@echo off', 'chcp 65001 >nul', 'title Studio SZ - ' + name, ...lines].join('\r\n') + '\r\n');
  spawn('cmd.exe', ['/c', 'start', '', 'cmd.exe', '/k', file], { detached: true, stdio: 'ignore', env: profileEnv(profile), cwd: ROOT }).unref();
}
