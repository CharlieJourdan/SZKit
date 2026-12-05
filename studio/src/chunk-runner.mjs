// Processus detache : rend UN morceau de 5 secondes avec tools/render.mjs du kit, puis le controle
// (nombre d'images, images noires). Il ecrit son resultat dans un fichier ; le morceau n'est garde que s'il est sain.
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { blackRanges, frameCount } from './media.mjs';

const spec = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const env = {};
for (const [k, v] of Object.entries(process.env)) if (!/^(CLAUDE|ANTHROPIC)/i.test(k)) env[k] = v;

const tmp = spec.file.replace(/\.mp4$/, '.encours.mp4');
const log = fs.createWriteStream(spec.log, { flags: 'a' });
const started = Date.now();
log.write(`\n=== ${new Date().toLocaleString('fr-FR')} essai ${spec.attempt} : ${spec.t0} -> ${spec.t1} s\n`);
fs.mkdirSync(path.dirname(spec.file), { recursive: true });
try { fs.rmSync(tmp, { force: true }); } catch { }

const args = [spec.script, spec.page, '--q', spec.q, '--crf', String(spec.crf), '--fps', String(spec.fps),
  '--t0', spec.t0.toFixed(6), '--t1', spec.t1.toFixed(6), '--out', path.relative(spec.cwd, tmp).split(path.sep).join('/')];
const child = spawn(process.execPath, args, { cwd: spec.cwd, env, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] });
fs.writeFileSync(spec.result.replace('.json', '.pid'), String(child.pid));
let text = '';
child.stdout.on('data', d => { text += d; log.write(d); });
child.stderr.on('data', d => { text += d; log.write(d); });

child.on('close', code => {
  const res = { i: spec.i, attempt: spec.attempt, code, startedAt: started, endedAt: Date.now(), ok: false, black: [], frames: 0, reason: '' };
  const expected = spec.f1 - spec.f0;
  const sm = text.match(/([\d.]+) s\/frame/);
  res.secPerFrame = sm ? +sm[1] : +(((Date.now() - started) / 1000) / Math.max(1, expected)).toFixed(3);
  if (code !== 0 || !/render ok/.test(text)) res.reason = 'le rendu a échoué (voir le journal du morceau)';
  else if (!fs.existsSync(tmp)) res.reason = 'aucun fichier produit';
  else {
    res.frames = frameCount(tmp);
    res.black = blackRanges(tmp).map(([a, b]) => [+(a + spec.t0).toFixed(3), +(b + spec.t0).toFixed(3)]);
    if (res.frames !== expected) res.reason = `${res.frames} images au lieu de ${expected}`;
    else if (res.black.length) res.reason = 'images noires';
    else res.ok = true;
  }
  if (res.ok) fs.renameSync(tmp, spec.file);
  else if (fs.existsSync(tmp) && res.reason === 'images noires') fs.renameSync(tmp, spec.file.replace(/\.mp4$/, `.noir${spec.attempt}.mp4`));
  log.write(`=== résultat : ${res.ok ? 'sain' : res.reason} · ${res.secPerFrame} s/image\n`);
  log.end();
  fs.writeFileSync(spec.result, JSON.stringify(res));
  setTimeout(() => process.exit(0), 200);
});
