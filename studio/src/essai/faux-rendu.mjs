#!/usr/bin/env node
// FAUX rendu pour l'essai a blanc du Studio SZ. Meme ligne de commande que tools/render.mjs du kit
// (--q --crf --fps --t0 --t1 --out) et memes dernieres lignes de sortie, mais il fabrique une mire avec ffmpeg :
// aucun navigateur, aucune carte graphique. Ce fichier n'est pas un fichier du kit.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const argv = process.argv.slice(2), opt = {};
for (let i = 1; i < argv.length; i++) if (argv[i].startsWith('--')) opt[argv[i].slice(2)] = argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[++i] : true;
const fps = +(opt.fps || 30), t0 = +(opt.t0 || 0), t1 = +(opt.t1 || 5), N = Math.round((t1 - t0) * fps);
const out = opt.out || 'out/render.mp4';
fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
const start = Date.now();

const flag = path.join(process.cwd(), 'tools', 'noir-une-fois.flag');
const crash = path.join(process.cwd(), 'tools', 'panne-une-fois.flag');
if (fs.existsSync(crash)) { fs.rmSync(crash); console.error('Page errors:\nfausse panne pour l\'essai'); process.exit(1); }
let src = `testsrc2=s=270x480:r=${fps}`;
if (fs.existsSync(flag)) { fs.rmSync(flag); src = `color=c=black:s=270x480:r=${fps}`; }   // imite un contexte graphique perdu : "render ok" mais image noire

await new Promise(ok => setTimeout(ok, N * 30));   // imite la duree d'un rendu
const r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'lavfi', '-i', src, '-frames:v', String(N), '-c:v', 'libx264', '-preset', 'medium', '-crf', String(opt.crf || 16), '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out], { stdio: 'inherit' });
if (r.status !== 0) process.exit(1);
console.log(`wrote ${out}: ${N} frames, ${((Date.now() - start) / 1000 / Math.max(1, N)).toFixed(3)} s/frame`);
console.log('render ok');
