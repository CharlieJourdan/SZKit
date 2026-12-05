#!/usr/bin/env node
// FAUSSE session Claude pour l'essai a blanc. Elle recoit la meme ligne de commande et les memes messages que la vraie,
// repond dans le meme format (stream-json), ecrit le meme fichier signal, et fabrique de petits apercus de mire.
// Mots a mettre dans le script pour provoquer un cas : [limite] limite d'usage au premier tour · [noir] un morceau noir
// au premier essai · [panne] un morceau qui plante une fois · [muet] un tour qui finit sans signal · [question] une question.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const argv = process.argv.slice(2);
const flag = n => { const i = argv.indexOf(n); return i >= 0 ? argv[i + 1] : null; };
const sessionId = flag('--session-id') || flag('--resume');
let prompt = argv[0] === '-p' && argv[1] && !argv[1].startsWith('--') ? argv[1] : '';
if (!prompt) prompt = fs.readFileSync(0, 'utf8');
const job = JSON.parse(fs.readFileSync(process.env.SZ_STUDIO_JOB, 'utf8'));
const slug = job.slug, inbox = job.inboxRel.split(path.sep).join('/');
const epi = `episodes/${slug}`, qc = `qc/${slug}`;
const script = fs.readFileSync(path.join(inbox, job.scriptName), 'utf8');
const emit = o => process.stdout.write(JSON.stringify({ session_id: sessionId, ...o }) + '\n');
const say = text => emit({ type: 'assistant', message: { content: [{ type: 'text', text }] } });
const sleep = ms => new Promise(ok => setTimeout(ok, ms));
const status = line => fs.appendFileSync(`${epi}/STATUS.md`, `- ${new Date().toISOString().slice(0, 10)} ${line}\n`);
const signal = s => fs.writeFileSync(`${inbox}/studio/signal.json`, JSON.stringify(s, null, 2));
const end = (text, isError = false) => { emit({ type: 'result', subtype: 'success', is_error: isError, result: text, num_turns: isError ? 1 : 4, total_cost_usd: 0, permission_denials: [] }); process.exit(isError ? 1 : 0); };

function picture(file, label, color) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const text = `drawtext=fontfile='C\\:/Windows/Fonts/arialbd.ttf':text='${label}':fontsize=34:fontcolor=white:x=(w-tw)/2:y=h/2-20`;
  let r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'lavfi', '-i', `color=c=${color}:s=540x960:d=1`, '-vf', text, '-frames:v', '1', file]);
  if (r.status !== 0) spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'lavfi', '-i', `color=c=${color}:s=540x960:d=1`, '-frames:v', '1', file]);
}
function clip(file, label, color, dur = 4) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const text = `drawtext=fontfile='C\\:/Windows/Fonts/arialbd.ttf':text='${label} %{pts\\:hms}':fontsize=30:fontcolor=white:x=(w-tw)/2:y=h/2-20`;
  const base = ['-y', '-loglevel', 'error', '-f', 'lavfi', '-i', `color=c=${color}:s=540x960:r=30:d=${dur}`, '-f', 'lavfi', '-i', `sine=frequency=330:duration=${dur}`];
  const tail = ['-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-shortest', '-movflags', '+faststart', file];
  let r = spawnSync('ffmpeg', [...base, '-vf', text, ...tail]);
  if (r.status !== 0) spawnSync('ffmpeg', [...base, ...tail]);
}

emit({ type: 'system', subtype: 'init', model: flag('--model'), cwd: process.cwd(), skills: ['segment-zero-style:sz-start'], mcp_servers: [] });
fs.mkdirSync(`${epi}/out`, { recursive: true });
const memFile = `${epi}/essai.json`;
const mem = fs.existsSync(memFile) ? JSON.parse(fs.readFileSync(memFile, 'utf8')) : { v: { look: 0, animatic: 0, final: 0 }, last: null };
const save = () => fs.writeFileSync(memFile, JSON.stringify(mem));
const once = name => { const f = `${epi}/.${name}`; if (fs.existsSync(f)) return false; fs.writeFileSync(f, ''); return true; };

async function showLook() {
  const v = ++mem.v.look; say(`Essai : je fabrique le cadre de style v${v}.`); await sleep(1500);
  const a = `${qc}/look_r${v}/look_sheet.jpg`, b = `${qc}/look_r${v}/focus_sheet.jpg`;
  picture(a, `CADRE DE STYLE v${v}`, v % 2 ? '0x2f4858' : '0x7a3b2e'); picture(b, `PLAN CAMERA v${v}`, '0x33658a');
  status(`Look frame: shown (${a}) · essai à blanc`);
  signal({ status: 'stop', stop: 'look', phase: 'visual', previews: [a, b], message: `Essai à blanc : voici le cadre de style (version ${v}) et le plan caméra. Ce sont des mires, pas de vraies images.` });
}
async function showAnimatic() {
  const v = ++mem.v.animatic; say(`Essai : je fabrique l'animatique v${v}.`); await sleep(1500);
  const a = `${epi}/out/animatic.mp4`; clip(a, `ANIMATIQUE v${v}`, v % 2 ? '0x4a5d23' : '0x5d2a42');
  status(`Animatic: shown (${a}) · essai à blanc`);
  signal({ status: 'stop', stop: 'animatic', phase: 'visual', previews: [a], message: `Essai à blanc : voici l'animatique du film entier (version ${v}).` });
}
function askRender() {
  if (/\[noir\]/i.test(script) && once('noir')) fs.writeFileSync('tools/noir-une-fois.flag', '');
  if (/\[panne\]/i.test(script) && once('panne')) fs.writeFileSync('tools/panne-une-fois.flag', '');
  fs.writeFileSync(`${epi}/index.html`, '<!-- page factice de l\'essai -->');
  mem.render = (mem.render || 0) + 1;
  status(`Final render asked to the queue (final-v${mem.render})`);
  signal({ status: 'render', phase: 'publish', message: 'Rendu final de l\'image (essai).', render: { id: `final-v${mem.render}`, page: `${epi}/index.html`, q: 's=2&mb=6&mbmax=32&sh=.7&sm=4096', crf: 14, fps: 30, t0: 0, t1: 12.4, out: `${epi}/out/picture.mp4` } });
}
async function showFinal() {
  const v = ++mem.v.final; say('Essai : contrôles finaux.'); await sleep(1200);
  fs.copyFileSync(`${epi}/out/picture.mp4`, `${epi}/out/final.mp4`);
  status(`Final checks done · essai à blanc v${v}`);
  signal({ status: 'stop', stop: 'final', phase: 'publish', previews: [`${epi}/out/final.mp4`], message: `Essai à blanc : voici le film final (version ${v}), assemblé par la file de rendu.` });
}

if (/^\/segment-zero-style:sz-start/.test(prompt)) {
  if (/\[limite\]/i.test(script) && once('limite')) {
    emit({ type: 'assistant', error: 'rate_limit', message: { content: [{ type: 'text', text: "You've hit your session limit · resets 3pm" }] } });
    end("You've hit your session limit · resets 3pm", true);
  }
  say('Essai : lecture de BRIEF.md, design et chronologie des mots.'); await sleep(2000);
  fs.writeFileSync(`${epi}/STATUS.md`, `# ${slug} status\n`);
  status('Voice: FINAL file from the user. Gate A: approved by delegation · essai à blanc');
  signal({ status: 'phase', phase: 'look', message: 'Texte et chronologie prêts.' });
  mem.last = 'story';
} else if (/^Continue with the next step/.test(prompt)) {
  if (/\[muet\]/i.test(script) && once('muet')) { say('Essai : je finis sans signal.'); save(); end('fini sans signal'); }
  await showLook(); mem.last = 'look';
} else if (/ended without/.test(prompt)) {
  await showLook(); mem.last = 'look';
} else if (/Notes from the owner on the look/.test(prompt)) { say('Essai : notes reçues mot pour mot : ' + prompt.split('----------')[1]?.trim()); await showLook(); }
else if (/approved the look/.test(prompt)) {
  status('Look frame: approved by the user');
  if (/\[question\]/i.test(script) && once('question')) signal({ status: 'blocked', phase: 'visual', previews: [], message: 'Essai à blanc : la session pose une question. Répondez ce que vous voulez.' });
  else await showAnimatic();
  mem.last = 'animatic';
} else if (/Answer from the owner/.test(prompt)) { say('Essai : réponse reçue : ' + prompt.split('----------')[1]?.trim()); await showAnimatic(); }
else if (/Notes from the owner on the animatic/.test(prompt)) { say('Essai : notes reçues mot pour mot : ' + prompt.split('----------')[1]?.trim()); await showAnimatic(); }
else if (/approved the animatic/.test(prompt)) { status('Animatic: approved by the user'); await sleep(1000); askRender(); mem.last = 'render'; }
else if (/render queue finished/.test(prompt)) { say('Essai : la file a rendu le film : ' + prompt.slice(0, 260)); await showFinal(); mem.last = 'final'; }
else if (/render queue could not finish/.test(prompt)) { say('Essai : rendu raté, je redemande.'); askRender(); }
else if (/Notes from the owner on the final/.test(prompt)) { say('Essai : notes reçues mot pour mot : ' + prompt.split('----------')[1]?.trim()); await sleep(800); askRender(); mem.last = 'render'; }
else if (/approved the final/.test(prompt)) {
  status('Gate C: approved by the user');
  picture(`${epi}/out/thumb.jpg`, 'VIGNETTE', '0x8a2be2');
  fs.writeFileSync(`${epi}/UPLOAD.md`, `# UPLOAD ${slug}\n\nEssai à blanc : rien à mettre en ligne.\n`);
  signal({ status: 'done', phase: 'publish', message: 'Essai à blanc terminé : film, vignette et UPLOAD.md sont prêts.', deliverables: { final: `${epi}/out/final.mp4`, thumb: `${epi}/out/thumb.jpg`, upload: `${epi}/UPLOAD.md` } });
} else {
  // reprise apres une coupure : refaire l'etape en cours
  say('Essai : reprise après une coupure.');
  if (mem.last === 'animatic') await showAnimatic(); else if (mem.last === 'render') askRender(); else if (mem.last === 'final') await showFinal();
  else if (mem.last === 'look') await showLook(); else { fs.existsSync(`${epi}/STATUS.md`) || fs.writeFileSync(`${epi}/STATUS.md`, `# ${slug} status\n`); signal({ status: 'phase', phase: 'look', message: 'Reprise.' }); mem.last = 'story'; }
}
save();
end('Tour terminé (essai à blanc).');
