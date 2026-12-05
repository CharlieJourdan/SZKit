// Controles video communs : images noires et nombre d'images.
import { spawnSync } from 'node:child_process';

export function blackRanges(file) {
  const r = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', file, '-vf', 'blackdetect=d=0.1:pix_th=0.10', '-an', '-f', 'null', '-'], { encoding: 'utf8', windowsHide: true, maxBuffer: 1 << 26 });
  const out = [];
  for (const m of (r.stderr || '').matchAll(/black_start:([\d.]+)\s+black_end:([\d.]+)/g)) out.push([+m[1], +m[2]]);
  return out;
}
export function frameCount(file) {
  const r = spawnSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-count_packets', '-show_entries', 'stream=nb_read_packets', '-of', 'csv=p=0', file], { encoding: 'utf8', windowsHide: true });
  return parseInt(r.stdout, 10) || 0;
}
