#!/usr/bin/env node
// npm start : lance le Studio en tache de fond (il survit a la fermeture de cette fenetre) et ouvre le navigateur.
// npm run stop : arrete le Studio. Les sessions et les rendus en cours continuent ; ils seront retrouves au prochain demarrage.
import { spawn, spawnSync } from 'node:child_process';
import path from 'node:path';
import http from 'node:http';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
let port = 4517; try { port = JSON.parse(fs.readFileSync(path.join(ROOT, 'config.json'), 'utf8')).port || port; } catch { }
const url = `http://127.0.0.1:${port}`;
const call = (p, method = 'GET') => new Promise(ok => { const q = http.request(url + p, { method, headers: { 'X-Studio': '1' }, timeout: 1500 }, r => { let b = ''; r.on('data', d => (b += d)); r.on('end', () => { try { ok(JSON.parse(b)); } catch { ok(null); } }); }); q.on('error', () => ok(null)); q.on('timeout', () => { q.destroy(); ok(null); }); q.end(); });
const ping = async () => (await call('/api/ping'))?.studio === 'sz';

if (process.argv.includes('--stop')) {
  if (await ping()) { await call('/api/arreter-studio', 'POST'); for (let i = 0; i < 20 && await ping(); i++) await new Promise(f => setTimeout(f, 200)); console.log('Studio SZ arrêté. Les sessions et les rendus en cours continuent.'); }
  else console.log("Studio SZ n'était pas lancé.");
} else {
if (!(await ping())) {
  const daemon = path.join(ROOT, 'src', 'daemon.mjs');
  // Lancement hors de la fenetre et hors de l'application qui a ouvert ce terminal (Windows : via WMI),
  // pour que rien ne s'arrete quand on ferme le terminal, le navigateur ou une autre application.
  const cmdLine = `"${process.execPath}" "${daemon}"`;
  const ps = `$s = New-CimInstance -ClassName Win32_ProcessStartup -ClientOnly -Property @{ ShowWindow = [uint16]0 }; ` +
    `$r = Invoke-CimMethod -ClassName Win32_Process -MethodName Create -Arguments @{ CommandLine = '${cmdLine.replace(/'/g, "''")}'; CurrentDirectory = '${ROOT.replace(/'/g, "''")}'; ProcessStartupInformation = $s }; exit $r.ReturnValue`;
  const r = process.platform === 'win32' ? spawnSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', ps], { windowsHide: true }) : { status: 1 };
  if (r.status !== 0) spawn(process.execPath, [daemon], { cwd: ROOT, detached: true, stdio: 'ignore', windowsHide: true }).unref();
  let ok = false;
  for (let i = 0; i < 40 && !(ok = await ping()); i++) await new Promise(f => setTimeout(f, 250));
  if (!ok) { console.error("Le Studio n'a pas démarré. Essayez « npm run direct » pour voir l'erreur."); process.exitCode = 1; }
  else console.log('Studio SZ démarré.');
} else console.log('Studio SZ tourne déjà.');
console.log(`Ouvert dans le navigateur : ${url}\nVous pouvez fermer cette fenêtre : le Studio continue. Pour l'arrêter : npm run stop`);
if (!process.exitCode && !process.argv.includes('--sans-navigateur')) spawn('cmd.exe', ['/c', 'start', '', url], { detached: true, stdio: 'ignore' }).unref();
}
