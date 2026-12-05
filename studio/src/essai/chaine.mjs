// La chaine d'essai a blanc : un faux dossier de chaine, a l'interieur du Studio, pour prouver tout le parcours
// sans temps graphique ni argent. Ses rendus sont de petites videos de mire faites par ffmpeg (processeur seulement).
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, ESSAI } from '../store.mjs';

export function ensureEssai() {
  fs.mkdirSync(path.join(ESSAI, 'tools'), { recursive: true });
  for (const d of ['inbox', 'episodes', 'qc']) fs.mkdirSync(path.join(ESSAI, d), { recursive: true });
  const ch = path.join(ESSAI, 'CHANNEL.md');
  if (!fs.existsSync(ch)) fs.writeFileSync(ch, '# Channel: Essai à blanc (aucun coût)\n\nFausse chaîne du Studio SZ. Rien ici ne vient du kit : les images et les rendus sont des mires.\n');
  fs.copyFileSync(path.join(ROOT, 'src', 'essai', 'faux-rendu.mjs'), path.join(ESSAI, 'tools', 'render.mjs'));
}
