// Garde-fou : Claude Code l'appelle avant chaque outil d'une session du Studio (hook PreToolUse).
// Sortie 0 = laisser faire. Sortie 2 + message = refuser, le message est donne a la session.
// Regles : voix intouchable, budget images plafonne, rendus en qualite finale par la file seulement,
// aucune mise en ligne, aucune suppression hors du dossier de l'episode.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const PRICES = { '1K': 0.0336, '2K': 0.0504, '4K': 0.113 };
const PRICES_BY_MODEL = { 'gemini-3.1-flash-image': { '1K': 0.067, '2K': 0.101, '4K': 0.151 }, 'gemini-3-pro-image': { '1K': 0.134, '2K': 0.134, '4K': 0.24 } };

export function decide(job, tool, input, ledger = { spent: 0 }) {
  const slug = job.slug, inbox = job.inboxRel.replace(/\\/g, '/');
  const norm = s => String(s || '').replace(/\\/g, '/');
  const chan = norm(job.channelDir).toLowerCase();
  const rel = p => { let q = norm(p); if (q.toLowerCase().startsWith(chan + '/')) q = q.slice(chan.length + 1); return q.replace(/^\.\//, ''); };
  const allowedRoots = [`episodes/${slug}`, `qc/${slug}`, `${inbox}/studio`];
  const underAllowed = p => allowedRoots.some(r => rel(p).toLowerCase() === r.toLowerCase() || rel(p).toLowerCase().startsWith(r.toLowerCase() + '/'));

  if (/generatevoiceover|generate_speech|design_voice|generate_image|generate_video|edit_image/i.test(tool))
    return { deny: `Refusé par Studio SZ : outil payant ou de voix (${tool}). La voix est celle de l'utilisateur et seules les images de référence par tools/nb.mjs sont payées, dans la limite du budget.` };

  if (['Write', 'Edit', 'NotebookEdit'].includes(tool)) {
    const p = rel(input.file_path || input.notebook_path || '');
    if (p.toLowerCase().startsWith(inbox.toLowerCase() + '/') && !p.toLowerCase().startsWith(inbox.toLowerCase() + '/studio/'))
      return { deny: `Refusé par Studio SZ : ${p} est un fichier donné par l'utilisateur (voix, texte, vidéo d'inspiration). Travaille sur une copie dans episodes/${slug}.` };
    return {};
  }
  if (tool !== 'Bash' && tool !== 'PowerShell') return {};
  const cmd = String(input.command || '');
  const c = norm(cmd);

  // 1. rendus en qualite finale : par la file seulement
  if (/render\.mjs/.test(c) && /--out\b/.test(c)) {
    const m = c.match(/(?:^|[?&"'\s=])s=(\d*\.?\d+)/);
    if (m && parseFloat(m[1]) >= 1.5)
      return { deny: `Refusé par Studio SZ : un rendu vidéo en qualité finale (s=${m[1]}) passe par la file de rendu. Écris le signal "render" dans ${inbox}/studio/signal.json et termine ton tour (voir BRIEF.md).` };
  }
  // 2. mise en ligne
  if (/youtube[^\n]{0,80}upload|upload[^\n]{0,80}youtube|googleapis\.com\/upload|videos\.insert|upload-api|youtube-upload/i.test(c))
    return { deny: "Refusé par Studio SZ : aucune mise en ligne. Le travail s'arrête au dossier de mise en ligne (UPLOAD.md)." };
  // 3. la voix et les fichiers de l'utilisateur
  const voice = `${inbox}/${job.voiceName}`.toLowerCase();
  if (c.toLowerCase().includes(inbox.toLowerCase() + '/') && !/studio\//.test(c.slice(c.toLowerCase().indexOf(inbox.toLowerCase())))) {
    const writes = new RegExp(`(>{1,2}\\s*["']?[^\\s"']*${escape(inbox)}/(?!studio/))|\\b(rm|del|erase|remove-item|ri|move-item|mv|move|set-content|out-file|add-content|clear-content|rename-item|ren)\\b[^\\n|;&]*${escape(inbox)}/(?!studio/)`, 'i');
    if (writes.test(c)) return { deny: `Refusé par Studio SZ : les fichiers de ${inbox} (voix, texte, vidéo d'inspiration) ne sont ni modifiés, ni déplacés, ni supprimés. Copie-les dans episodes/${slug} et travaille sur la copie.` };
    if (c.toLowerCase().includes(voice) && /\bffmpeg\b/i.test(c) && new RegExp(`${escape(voice)}["']?\\s*$`, 'i').test(c.trim()))
      return { deny: `Refusé par Studio SZ : la voix ${voice} ne doit jamais être réécrite. Écris la sortie dans episodes/${slug}.` };
  }
  // 4. suppressions : seulement dans le dossier de l'episode
  const delRe = /(?:^|[\s;&|(])(rm|rmdir|rd|del|erase|remove-item|git\s+clean|git\s+reset\s+--hard|robocopy[^\n]*\/mir)\b([^\n;&|]*)/gi;
  let dm;
  while ((dm = delRe.exec(c))) {
    const verb = dm[1].toLowerCase();
    if (/^git|^robocopy/.test(verb)) return { deny: `Refusé par Studio SZ : « ${verb} » peut effacer hors du dossier de l'épisode.` };
    const targets = (dm[2].match(/"[^"]+"|'[^']+'|[^\s]+/g) || []).map(t => t.replace(/^["']|["']$/g, '')).filter(t => !/^[-/][a-z?]*$/i.test(t) && !/^-/.test(t));
    for (const t of targets) {
      if (/^\$|^%/.test(t)) return { deny: `Refusé par Studio SZ : suppression avec une variable (${t}). Donne le chemin complet, dans episodes/${slug} ou qc/${slug}.` };
      const tmp = /^(\/tmp\/|[a-z]:\/users\/[^/]+\/appdata\/local\/temp\/)/i.test(t);
      if (tmp) continue;
      if (t.includes('..') || !underAllowed(t))
        return { deny: `Refusé par Studio SZ : suppression de « ${t} » hors du dossier de cet épisode. Seuls episodes/${slug}, qc/${slug} et ${inbox}/studio peuvent être nettoyés (chemins écrits depuis la racine de la chaîne).` };
    }
  }
  // 5. budget des images de reference
  const nb = (c.match(/nb\.mjs/g) || []).length;
  if (nb && !/--estimate/.test(c)) {
    if (/\b(for|while|foreach|xargs|seq)\b|%\s*\{|\|\s*%/.test(c))
      return { deny: 'Refusé par Studio SZ : un seul appel à tools/nb.mjs par commande, sans boucle, pour que la dépense soit comptée.' };
    let cost = 0;
    for (const part of c.split(/nb\.mjs/).slice(1)) {
      const size = (part.match(/--size\s+["']?(\dK)/i) || [])[1]?.toUpperCase() || '2K';
      const model = (part.match(/--model\s+["']?([\w.-]+)/) || [])[1];
      cost += (PRICES_BY_MODEL[model] || PRICES)[size] ?? 0.24;
    }
    const cap = Number(job.budgetUsd) || 0;
    if (ledger.spent + cost > cap + 1e-9)
      return { deny: `Refusé par Studio SZ : cet appel (${cost.toFixed(2)} $) ferait dépasser le budget images de ${cap} $ (déjà dépensé : ${ledger.spent.toFixed(2)} $). Continue sans nouvelle image, ou écris un signal "blocked" pour demander plus à l'utilisateur.` };
    return { spend: cost };
  }
  return {};
}
function escape(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }

// ---- execution comme hook ----
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  let raw = '';
  process.stdin.on('data', d => (raw += d));
  process.stdin.on('end', () => {
    try {
      const jobPath = process.env.SZ_STUDIO_JOB;
      if (!jobPath) process.exit(0);
      const job = JSON.parse(fs.readFileSync(jobPath, 'utf8'));
      const ev = JSON.parse(raw || '{}');
      const ledgerFile = path.join(path.dirname(jobPath), 'images.json');
      let ledger = { spent: 0, calls: [] }; try { ledger = JSON.parse(fs.readFileSync(ledgerFile, 'utf8')); } catch { }
      const d = decide(job, ev.tool_name || '', ev.tool_input || {}, ledger);
      if (d.deny) {
        try { fs.appendFileSync(path.join(path.dirname(jobPath), 'journal.log'), `[${new Date().toLocaleString('fr-FR')}] GARDE-FOU : ${d.deny}\n`); } catch { }
        process.stderr.write(d.deny); process.exit(2);
      }
      if (d.spend) {
        ledger.spent = +(ledger.spent + d.spend).toFixed(4);
        ledger.calls.push({ at: Date.now(), usd: d.spend });
        fs.writeFileSync(ledgerFile, JSON.stringify(ledger, null, 2));
      }
      process.exit(0);
    } catch (e) { process.stderr.write('garde-fou Studio SZ : ' + e.message); process.exit(0); }
  });
}
