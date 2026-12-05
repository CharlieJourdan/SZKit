// Processus detache : fait tourner UN tour de session, ecrit sa sortie dans des fichiers, note la fin.
// Il vit sans le Studio : si le tableau de bord est ferme, le tour va quand meme au bout.
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';

const spec = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const journal = path.join(path.dirname(path.dirname(spec.out)), 'journal.log');
const log = s => { try { fs.appendFileSync(journal, `[${new Date().toLocaleString('fr-FR')}] ${s}\n`); } catch { } };

const env = {};
for (const [k, v] of Object.entries(process.env)) if (!/^(CLAUDE|ANTHROPIC)/i.test(k)) env[k] = v;
Object.assign(env, spec.env || {});

const out = fs.createWriteStream(spec.out);
const err = fs.createWriteStream(spec.err);
log(`tour ${spec.n} : démarrage`);
const child = spawn(spec.exe, spec.args, { cwd: spec.cwd, env, windowsHide: true, stdio: ['pipe', 'pipe', 'pipe'] });
fs.writeFileSync(spec.exit.replace('.fin.json', '.pid'), String(child.pid));
if (spec.stdinFile) child.stdin.end(fs.readFileSync(spec.stdinFile)); else child.stdin.end();

let buf = '';
child.stdout.on('data', d => {
  out.write(d);
  buf += d.toString('utf8');
  let i;
  while ((i = buf.indexOf('\n')) >= 0) {
    const line = buf.slice(0, i); buf = buf.slice(i + 1);
    try {
      const m = JSON.parse(line);
      if (m.type === 'assistant') for (const c of m.message?.content || []) {
        if (c.type === 'text' && c.text.trim()) log('Claude : ' + c.text.trim().replace(/\s+/g, ' ').slice(0, 600));
        if (c.type === 'tool_use') log('  outil ' + c.name + ' ' + JSON.stringify(c.input?.command || c.input?.file_path || c.input?.skill || c.input?.description || '').slice(0, 220));
      }
      if (m.type === 'result') log(`tour ${spec.n} : fin (${m.is_error ? 'erreur' : 'ok'}, ${m.num_turns} échanges)`);
    } catch { }
  }
});
child.stderr.pipe(err);
const finish = code => {
  out.end(); err.end();
  fs.writeFileSync(spec.exit, JSON.stringify({ code, endedAt: Date.now() }));
  log(`tour ${spec.n} : processus terminé (code ${code})`);
  setTimeout(() => process.exit(0), 200);
};
child.on('error', e => { log('impossible de lancer la session : ' + e.message); finish(-1); });
child.on('close', code => finish(code));
