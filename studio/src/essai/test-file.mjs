// Tests des regles, sans rien lancer : decoupage en morceaux, decisions de la file de rendu, garde-fou.
// npm test
import assert from 'node:assert/strict';
import { planChunks, decide } from '../render-queue.mjs';
import { decide as guard } from '../guard.mjs';

let n = 0; const ok = (name, fn) => { fn(); n++; console.log('  ok  ' + name); };
const cfg = { maxRenders: 2, gpuLimitMiB: 11000, chunkSeconds: 5 };
const R = (id, states, extra = {}) => ({ id, state: 'running', createdAt: +id.slice(1), dry: false, chunks: states.map((s, i) => ({ i, state: s })), ...extra });
const base = { lane: 'real', cfg, now: 1e6, lastStartAt: 0, paused: false, gpuUsedMiB: 4000, machineRenders: 0 };

console.log('Découpage');
ok('63,95 s à 30 images/s = 13 morceaux, le dernier plus court, aucune image perdue', () => {
  const c = planChunks(0, 63.95, 30, 5);
  assert.equal(c.length, 13); assert.equal(c[12].f1 - c[12].f0, 119);
  assert.equal(c.reduce((s, x) => s + x.f1 - x.f0, 0), Math.round(63.95 * 30));
  for (let i = 1; i < c.length; i++) assert.equal(c[i].f0, c[i - 1].f1);
});
ok('un extrait de 5 s (accroche) = 1 morceau', () => assert.equal(planChunks(0, 5, 30, 5).length, 1));

console.log('File de rendu');
ok('rien en attente → rien à lancer', () => assert.equal(decide({ ...base, renders: [R('r1', ['ok', 'ok'])] }).start, null));
ok('machine libre → lance le premier morceau en attente', () => assert.deepEqual(decide({ ...base, renders: [R('r1', ['ok', 'pending', 'pending'])] }).start, { renderId: 'r1', i: 1 }));
ok('2 rendus déjà en cours ailleurs sur la machine → attend', () => { const d = decide({ ...base, machineRenders: 2, renders: [R('r1', ['pending'])] }); assert.equal(d.start, null); assert.match(d.reason, /maximum 2/); });
ok('3 rendus étrangers (cas réel du 5 décembre) → attend', () => assert.equal(decide({ ...base, machineRenders: 3, renders: [R('r1', ['pending'])] }).start, null));
ok('2 morceaux du Studio en cours → pas de troisième', () => assert.equal(decide({ ...base, machineRenders: 2, renders: [R('r1', ['running', 'pending']), R('r2', ['running', 'pending'])] }).start, null));
ok('mémoire graphique à 11 000 Mo ou plus → attend', () => { const d = decide({ ...base, gpuUsedMiB: 11000, renders: [R('r1', ['pending'])] }); assert.equal(d.start, null); assert.match(d.reason, /mémoire graphique/); });
ok('mémoire graphique illisible → attend (jamais à l’aveugle)', () => assert.equal(decide({ ...base, gpuUsedMiB: null, renders: [R('r1', ['pending'])] }).start, null));
ok('file en pause → attend', () => assert.equal(decide({ ...base, paused: true, renders: [R('r1', ['pending'])] }).start, null));
ok('juste après un lancement → attend la mesure (25 s)', () => assert.equal(decide({ ...base, lastStartAt: 1e6 - 5000, renders: [R('r1', ['pending'])] }).start, null));
ok('partage : le film qui n’a rien en cours passe avant', () => assert.equal(decide({ ...base, machineRenders: 1, renders: [R('r1', ['running', 'pending']), R('r2', ['pending'])] }).start.renderId, 'r2'));
ok('un film seul peut avoir 2 morceaux en cours', () => assert.deepEqual(decide({ ...base, machineRenders: 1, renders: [R('r1', ['running', 'pending'])] }).start, { renderId: 'r1', i: 1 }));
ok('un film raté ou fini n’est pas relancé', () => assert.equal(decide({ ...base, renders: [R('r1', ['pending'], { state: 'failed' }), R('r2', ['pending'], { state: 'done' })] }).start, null));
ok('l’essai à blanc a sa propre voie et ne compte pas les vrais rendus', () => assert.ok(decide({ ...base, lane: 'dry', machineRenders: 3, gpuUsedMiB: null, renders: [R('r1', ['pending'], { dry: true })] }).start));
ok('…mais elle respecte aussi le maximum de 2', () => assert.equal(decide({ ...base, lane: 'dry', renders: [R('r1', ['running', 'running', 'pending'], { dry: true })] }).start, null));

console.log('Garde-fou');
const job = { slug: 'herisson', inboxRel: 'inbox\\7-herisson', voiceName: 'voix.mp3', channelDir: 'C:\\X\\SZ-Ricks', budgetUsd: 3 };
const bash = (command, ledger) => guard(job, 'Bash', { command }, ledger || { spent: 0 });
ok('rendu final direct refusé', () => assert.ok(bash('node tools/render.mjs episodes/herisson/index.html --q "s=2&mb=6&mbmax=32&sh=.7" --crf 14 --out episodes/herisson/out/picture.mp4').deny));
ok('rendu s=1.5 avec --out refusé', () => assert.ok(bash('node tools/render.mjs episodes/herisson/index.html --q "s=1.5&mb=4" --out episodes/herisson/out/x.mp4').deny));
ok('animatique s=1 autorisée', () => assert.equal(bash('node tools/render.mjs episodes/herisson/index.html --q "s=1" --out episodes/herisson/out/animatic.mp4').deny, undefined));
ok('images fixes en s=2 autorisées', () => assert.equal(bash('node tools/render.mjs episodes/herisson/index.html --q "s=2" --stills "0.5,2.5" --dir qc/herisson/r1').deny, undefined));
ok('contrôle caméra autorisé', () => assert.equal(bash('node tools/render.mjs episodes/herisson/index.html --q "s=.5" --camcheck').deny, undefined));
ok('écraser la voix refusé (Write)', () => assert.ok(guard(job, 'Write', { file_path: 'C:\\X\\SZ-Ricks\\inbox\\7-herisson\\voix.mp3' }).deny));
ok('écrire le signal autorisé', () => assert.equal(guard(job, 'Write', { file_path: 'inbox/7-herisson/studio/signal.json' }).deny, undefined));
ok('ffmpeg qui réécrit la voix refusé', () => assert.ok(bash('ffmpeg -y -i episodes/herisson/audio/vo.wav -af atempo=1.1 inbox/7-herisson/voix.mp3').deny));
ok('supprimer la voix refusé', () => assert.ok(bash('rm inbox/7-herisson/voix.mp3').deny));
ok('copier la voix dans l’épisode autorisé', () => assert.equal(bash('cp inbox/7-herisson/voix.mp3 episodes/herisson/audio/vo/take_v1.mp3').deny, undefined));
ok('lire la voix avec ffmpeg autorisé', () => assert.equal(bash('ffmpeg -i inbox/7-herisson/voix.mp3 -ar 16000 episodes/herisson/audio/vo16k.wav').deny, undefined));
ok('générateur de voix refusé', () => assert.ok(guard(job, 'mcp__epidemic-sound__GenerateVoiceover', {}).deny));
ok('recherche de sons Epidemic autorisée', () => assert.equal(guard(job, 'mcp__epidemic-sound__SearchSoundEffects', {}).deny, undefined));
ok('supprimer dans son épisode autorisé', () => assert.equal(bash('rm -rf episodes/herisson/out/tmp qc/herisson/r1').deny, undefined));
ok('supprimer un autre épisode refusé', () => assert.ok(bash('rm -rf episodes/pneus-pluie/out').deny));
ok('supprimer le moteur refusé', () => assert.ok(bash('rm -rf engine').deny));
ok('supprimer avec .. refusé', () => assert.ok(bash('rm -rf episodes/herisson/../un-centime').deny));
ok('Remove-Item hors épisode refusé', () => assert.ok(guard(job, 'PowerShell', { command: 'Remove-Item -Recurse -Force C:\\X\\SZ-Ricks\\tools' }).deny));
ok('git clean refusé', () => assert.ok(bash('git clean -fdx').deny));
ok('ffprobe avec format= n’est pas pris pour une suppression', () => assert.equal(bash('ffprobe -v error -show_entries format=duration -of csv=p=0 episodes/herisson/out/a.mp4').deny, undefined));
ok('mise en ligne YouTube refusée', () => assert.ok(bash('node tools/youtube-upload.mjs episodes/herisson/out/final.mp4').deny));
ok('image de référence dans le budget : comptée', () => assert.equal(bash('node tools/nb.mjs --prompt p.txt --out episodes/herisson/refs/K0.png').spend, 0.0504));
ok('image 1K comptée au prix 1K', () => assert.equal(bash('node tools/nb.mjs --prompt p.txt --size 1K --out episodes/herisson/refs/K0.png').spend, 0.0336));
ok('estimation gratuite', () => assert.equal(bash('node tools/nb.mjs --estimate 6').spend, undefined));
ok('image qui ferait dépasser le plafond refusée', () => assert.ok(bash('node tools/nb.mjs --prompt p.txt --out episodes/herisson/refs/K9.png', { spent: 2.97 }).deny));
ok('boucle d’images refusée (dépense incomptable)', () => assert.ok(bash('for f in a b c; do node tools/nb.mjs --prompt $f.txt --out episodes/herisson/refs/$f.png; done').deny));
ok('budget 0 : toute image refusée', () => assert.ok(guard({ ...job, budgetUsd: 0 }, 'Bash', { command: 'node tools/nb.mjs --prompt p.txt --out x.png' }, { spent: 0 }).deny));
console.log(`\n${n} contrôles passés.`);
