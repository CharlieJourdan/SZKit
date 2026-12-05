// Studio SZ : l'ecran. Il relit l'etat toutes les 2 secondes ; tout l'etat vit dans des fichiers cote Studio.
let S = null, lastHtml = {}, journalFor = null;
const $ = (q, el = document) => el.querySelector(q);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const api = async (url, data, method = 'POST') => {
  const r = await fetch(url, { method, headers: { 'X-Studio': '1', 'Content-Type': 'application/json' }, body: data === undefined ? undefined : JSON.stringify(data) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || 'Action refusée');
  return j;
};
const toast = (t, err) => { const el = $('#toast'); el.textContent = t; el.className = 'toast' + (err ? ' err' : ''); el.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => (el.hidden = true), err ? 6000 : 2600); };
const act = async (fn, okText) => { try { await fn(); if (okText) toast(okText); await poll(); } catch (e) { toast(e.message, true); } };
const dur = ms => { const m = Math.round(ms / 60000); return m < 1 ? 'moins d’1 min' : m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}`; };
const eta = s => s == null ? null : s < 90 ? `${Math.max(1, Math.round(s))} s` : dur(s * 1000);
const fileUrl = (j, p) => `/fichier?job=${encodeURIComponent(j.id)}&p=${encodeURIComponent(p)}`;
const isVideo = p => /\.(mp4|webm)$/i.test(p || '');
const MODEL = { 'claude-fable-5-2': 'Fable 5.2', 'claude-opus-5-5': 'Opus 5.5', 'claude-sonnet-5-5': 'Sonnet 5.5', 'claude-haiku-5-5': 'Haiku 5.5', fable: 'Fable (le plus récent)', opus: 'Opus (le plus récent)', sonnet: 'Sonnet (le plus récent)', haiku: 'Haiku (le plus récent)' };
const nice = s => String(s || '').replace(/^[\w.-]+/, m => MODEL[m] || m);
const STOP = { look: 'Cadre de style', animatic: 'Animatique', final: 'Film final', question: 'Question de la session' };
const STOP_HELP = {
  look: 'C’est le moment le moins cher pour changer les choses : décor, personnages, lumière, cadrage, plan caméra.',
  animatic: 'Le film entier sur votre voix, en qualité d’aperçu. Rythme, cadrages, ce qu’on comprend : c’est ici qu’on corrige avant le rendu final.',
  final: 'Le film en qualité finale avec le son. Si vous validez, la session prépare la vignette et le dossier de mise en ligne. Rien n’est mis en ligne.',
  question: 'La session ne peut pas continuer sans vous.',
};

function plain(j) {
  const r = S.renders.find(x => x.id === j.renderId);
  switch (j.state) {
    case 'queued': return { cls: 's-wait', text: j.turns ? 'Reprend dès qu’une place est libre' : 'En file d’attente' };
    case 'running': return { cls: 's-running', text: j.phaseName };
    case 'waiting_user': return { cls: 's-you', text: `À vous : ${STOP[j.stop.kind]}` };
    case 'waiting_render': return { cls: 's-running', text: r ? (r.state === 'queued' ? 'Rendu final : en attente de la file' : r.state === 'joining' ? 'Rendu final : assemblage' : `Rendu final : ${r.done}/${r.total} morceaux`) : 'Rendu final' };
    case 'limit': return { cls: 's-bad', text: 'Arrêt : limite d’usage du compte' };
    case 'auth': return { cls: 's-bad', text: 'Arrêt : compte à reconnecter' };
    case 'error': return { cls: 's-bad', text: j.errorKind === 'render' ? 'Arrêt : rendu raté' : 'Arrêt : erreur' };
    case 'done': return { cls: 's-done', text: 'Terminée' };
    default: return { cls: '', text: j.state };
  }
}
function thumb(j) {
  const p = j.state === 'waiting_user' && j.stop.previews[0] ? j.stop.previews[0] : j.lastPreview;
  if (!p) return '<span class="ph">pas encore d’aperçu</span>';
  return isVideo(p) ? `<video src="${fileUrl(j, p)}#t=0.5" muted preload="metadata"></video>` : `<img src="${fileUrl(j, p)}" alt="" loading="lazy">`;
}
function card(j) {
  const st = plain(j), r = S.renders.find(x => x.id === j.renderId);
  const bar = r ? `<div class="bar-track"><div class="bar-fill" style="width:${Math.round(100 * r.done / r.total)}%"></div></div><div class="small muted">${r.secPerFrame ? `${r.secPerFrame} s par image` : 'vitesse : mesure en cours'}${r.etaSec != null ? ` · reste environ ${eta(r.etaSec)}` : ''}</div>` : '';
  return `<a class="card ${j.state === 'waiting_user' ? 'you' : ''} ${['limit', 'auth', 'error'].includes(j.state) ? 'bad' : ''}" href="#/v/${j.id}">
    <div class="thumb">${thumb(j)}<span class="tag">${esc(j.channel)}</span>${j.dry ? '<span class="tag dry">essai</span>' : ''}</div>
    <div class="body"><h3>${esc(j.title)}</h3><div class="state ${st.cls}"><span class="dot"></span>${esc(st.text)}</div>${bar}
    <div class="meta"><span>⏱ ${dur(j.workMs)}</span>${j.profile ? `<span>${esc(j.profile)}</span>` : ''}<span>${esc(nice(j.state === 'running' ? j.model : j.nextModel))}</span></div></div></a>`;
}

function machineBox() {
  const m = S.machine, g = m.gpu, q = S.queue;
  const pct = g ? Math.round(100 * g.usedMiB / g.totalMiB) : 0, over = g && g.usedMiB >= S.config.gpuLimitMiB;
  const sus = m.holders.filter(h => h.suspect);
  return `<div class="box"><h2>Machine</h2>
    ${g ? `<div class="gauge"><span>Mémoire graphique</span><span><b>${(g.usedMiB / 1024).toFixed(1)}</b> / ${(g.totalMiB / 1024).toFixed(0)} Go</span></div>
    <div class="bar-track"><div class="bar-fill" style="width:${pct}%;background:${over ? 'var(--bad)' : 'var(--run)'}"></div></div>
    <div class="small muted" style="margin-top:6px">${over ? 'Trop pleine pour lancer un rendu : la file attend.' : `Un rendu démarre seulement sous ${(S.config.gpuLimitMiB / 1024).toFixed(1)} Go.`}</div>` : `<div class="muted">${esc(m.error || 'mesure en cours')}</div>`}
    <div style="margin-top:12px"><div class="row"><span>Rendus en cours sur la machine</span><b>${m.renderProcs.length} / ${S.config.maxRenders}</b></div>
    ${m.renderProcs.map(r => `<div class="row small"><span class="muted">${esc(r.what)} · ${esc(r.range)}</span><span class="muted">n° ${r.pid}</span></div>`).join('')}</div>
    ${sus.map(h => `<div class="warn"><b>${esc(h.name)}</b> garde ${(h.memMiB / 1024).toFixed(1)} Go de mémoire graphique sans travailler depuis ${h.idleMin} min.<div class="mono muted" style="margin:6px 0;word-break:break-all">${esc(h.cmd.slice(0, 150))}</div><button class="btn sm danger" data-kill="${h.pid}" data-name="${esc(h.name)}">Arrêter ce processus</button></div>`).join('')}
    ${m.holders.length ? `<details><summary class="small">Qui utilise la mémoire graphique</summary>${m.holders.map(h => `<div class="row small"><span>${esc(h.name)} <span class="muted">n° ${h.pid}</span></span><span>${(h.memMiB / 1024).toFixed(1)} Go${h.idleMin >= 2 ? ` · inactif ${h.idleMin} min` : ''}</span></div>`).join('')}</details>` : ''}
  </div>
  <div class="box"><h2>File de rendu</h2>
    ${q.paused ? `<div class="warn"><b>File en pause.</b> ${esc(q.reason)}<div class="actions"><button class="btn sm" data-resume-queue>Reprendre</button></div></div>` : ''}
    ${S.renders.filter(r => r.state !== 'done').map(r => `<div class="row" style="display:block"><div style="display:flex;justify-content:space-between"><b>${esc(r.slug)}${r.dry ? ' <span class="pill">essai</span>' : ''}</b><span>${r.state === 'queued' ? 'en attente' : r.state === 'joining' ? 'assemblage' : r.state === 'failed' ? '<span class="pill bad">raté</span>' : `${r.done} / ${r.total} morceaux`}</span></div>
      <div class="chunks">${r.chunks.map(c => `<i class="${c.s === 'pending' && c.a > 0 ? 'retry' : c.s}" title="${c.a > 1 ? c.a + ' essais' : ''}"></i>`).join('')}</div>
      <div class="small muted">${r.secPerFrame ? `${r.secPerFrame} s par image mesurées` : 'vitesse : pas encore mesurée'}${r.etaSec != null ? ` · reste environ ${eta(r.etaSec)}` : ''}${r.error ? `<br><span style="color:var(--bad)">${esc(r.error)}</span>` : ''}</div></div>`).join('') || '<div class="muted small">Aucun rendu en attente.</div>'}
    ${q.wait.real && S.renders.some(r => !r.dry && r.state !== 'done' && r.state !== 'failed') ? `<div class="small muted" style="margin-top:8px">En attente : ${esc(q.wait.real)}.</div>` : ''}
  </div>`;
}

function home() {
  const jobs = S.jobs, you = jobs.filter(j => j.state === 'waiting_user'), bad = jobs.filter(j => ['limit', 'auth', 'error'].includes(j.state));
  const run = jobs.filter(j => ['queued', 'running', 'waiting_render'].includes(j.state)), done = jobs.filter(j => j.state === 'done').sort((a, b) => b.doneAt - a.doneAt);
  const sec = (title, list, cls = '') => list.length ? `<section><h2 class="${cls}">${title} <span class="n">${list.length}</span></h2><div class="cards">${list.map(card).join('')}</div></section>` : '';
  const hist = [...done.map(j => ({ title: j.title, channel: j.channel, img: j.deliverables?.thumb ? fileUrl(j, j.deliverables.thumb) : null, link: `#/v/${j.id}`, paths: j.paths })),
    ...S.external.map(e => ({ title: e.slug, channel: e.channel, img: e.thumbRel ? `/fichier?c=${encodeURIComponent(e.channelId)}&p=${encodeURIComponent(e.thumbRel)}` : null, link: null, paths: { final: e.final, thumb: e.thumb, upload: e.upload }, ext: true }))];
  return `<div class="layout"><div>
    ${!jobs.length ? `<div class="empty" style="margin-bottom:30px"><h3 style="font-size:20px;color:var(--ink);margin-bottom:6px">Aucune vidéo en cours</h3>Cliquez sur « + Nouvelle vidéo » : choisissez la chaîne, déposez la voix et le texte, et le Studio lance la session.<br>Pour voir comment ça marche sans rien dépenser, choisissez la chaîne « Essai à blanc ».</div>` : ''}
    ${sec('À vous de jouer', you, 'you')}${sec('Arrêtées, à relancer', bad)}${sec('En cours', run)}
    <section><h2>Terminées <span class="n">${hist.length}</span></h2><div class="hist">${hist.map(h => `<div class="item">${h.img ? `<img src="${h.img}" alt="" loading="lazy">` : '<img alt="">'}
      <div><b>${h.link ? `<a href="${h.link}">${esc(h.title)}</a>` : esc(h.title)}</b> <span class="muted small">· ${esc(h.channel)}${h.ext ? ' · faite hors du Studio' : ''}</span>
      <div class="paths mono">${['final', 'thumb', 'upload'].filter(k => h.paths?.[k]).map(k => esc(h.paths[k])).join('<br>')}</div></div>
      <div>${h.paths?.final ? `<button class="btn sm" data-reveal="${esc(h.paths.final)}">Montrer le fichier</button>` : ''}</div></div>`).join('') || '<div class="muted small">Rien pour l’instant.</div>'}</div></section>
  </div><aside class="side">${machineBox()}</aside></div>`;
}

function stopBox(j) {
  if (j.state === 'waiting_user') {
    const k = j.stop.kind;
    return `<div class="stopbox"><h3>À vous : ${STOP[k]}</h3><div class="muted">${STOP_HELP[k]}</div>
      ${j.stop.message ? `<div class="say">${esc(j.stop.message)}</div>` : ''}
      <div class="previews">${j.stop.previews.map(p => `<figure>${isVideo(p) ? `<video src="${fileUrl(j, p)}" controls playsinline></video>` : `<a href="${fileUrl(j, p)}" target="_blank"><img src="${fileUrl(j, p)}" alt=""></a>`}<figcaption class="mono">${esc(p)}</figcaption></figure>`).join('') || '<span class="muted">Pas d’aperçu joint.</span>'}</div>
      <label for="notes"><b>${k === 'question' ? 'Votre réponse' : 'Vos notes'}</b> <span class="muted small">(texte libre, transmis mot pour mot à la session)</span></label>
      <textarea id="notes" placeholder="${k === 'question' ? 'Écrivez votre réponse…' : 'Exemple : à 2,4 s son bras cache le panneau, déplace-le à gauche. La pièce est trop sombre.'}"></textarea>
      <div class="actions">${k !== 'question' ? `<button class="btn primary" data-approve="${j.id}">Valider</button>` : ''}<button class="btn" data-notes="${j.id}">${k === 'question' ? 'Envoyer ma réponse' : 'Envoyer mes notes'}</button></div></div>`;
  }
  if (['limit', 'auth', 'error'].includes(j.state)) {
    const others = S.profiles.filter(p => p.enabled && p.id !== j.profileId);
    return `<div class="stopbox bad"><h3>${plain(j).text}</h3><div class="say">${esc(j.error)}</div>
      <div class="muted">${j.state === 'limit' ? 'Le travail fait est gardé. Vous pouvez attendre que la limite se libère puis relancer, ou continuer tout de suite sur un autre compte.' : j.state === 'auth' ? 'Ouvrez « Profils Claude », cliquez sur « Se connecter » pour ce compte, puis relancez ici.' : j.errorKind === 'render' ? 'Les morceaux déjà bons sont gardés : relancer ne refait que ce qui manque.' : 'Le travail fait est gardé dans le dossier de l’épisode. Relancer reprend la même session.'}</div>
      <div class="actions"><button class="btn primary" data-retry="${j.id}">${j.errorKind === 'render' ? 'Relancer le rendu' : 'Relancer'}</button>
      ${j.errorKind === 'render' ? `<button class="btn" data-rendersession="${j.id}">Demander à la session de corriger</button>` : ''}
      ${j.state === 'auth' ? '<button class="btn" data-open="profils">Ouvrir les profils</button>' : ''}
      ${others.map(p => `<button class="btn" data-move="${j.id}" data-profile="${p.id}">Continuer sur « ${esc(p.name)} »</button>`).join('')}</div></div>`;
  }
  if (j.state === 'done') {
    const d = j.deliverables || {};
    return `<div class="stopbox plain"><h3>Terminée</h3>${j.doneMessage ? `<div class="say">${esc(j.doneMessage)}</div>` : ''}
      <div class="previews">${d.final ? `<figure><video src="${fileUrl(j, d.final)}" controls playsinline></video><figcaption class="mono">${esc(j.paths.final)}</figcaption></figure>` : ''}${d.thumb ? `<figure><img src="${fileUrl(j, d.thumb)}" alt=""><figcaption class="mono">${esc(j.paths.thumb)}</figcaption></figure>` : ''}</div>
      ${d.upload ? `<div class="mono muted">${esc(j.paths.upload)}</div>` : ''}<div class="muted" style="margin-top:8px">Rien n’a été mis en ligne : c’est vous qui déposez le film dans YouTube Studio.</div>
      <div class="actions">${d.final ? `<button class="btn" data-reveal="${esc(j.paths.final)}">Montrer le film dans le dossier</button>` : ''}</div></div>`;
  }
  const r = S.renders.find(x => x.id === j.renderId);
  if (j.state === 'waiting_render' && r) return `<div class="stopbox plain"><h3>Rendu final en cours</h3>
    <div class="chunks">${r.chunks.map(c => `<i class="${c.s === 'pending' && c.a > 0 ? 'retry' : c.s}"></i>`).join('')}</div>
    <div>${r.done} / ${r.total} morceaux de ${S.config.chunkSeconds} s · ${r.secPerFrame ? `${r.secPerFrame} s par image mesurées` : 'vitesse pas encore mesurée'}${r.etaSec != null ? ` · reste environ ${eta(r.etaSec)}` : ''}</div>
    <div class="muted small" style="margin-top:6px">Chaque morceau est vérifié (images noires) avant d’être gardé. ${r.state === 'queued' && S.queue.wait[r.dry ? 'dry' : 'real'] ? 'En attente : ' + esc(S.queue.wait[r.dry ? 'dry' : 'real']) + '.' : ''}</div></div>`;
  return `<div class="stopbox plain"><h3>${esc(plain(j).text)}</h3><div class="muted">${j.state === 'running' ? 'La session travaille. Vous n’avez rien à faire : elle s’arrêtera au prochain point de validation.' : 'Démarre dès qu’une place de construction est libre.'}</div></div>`;
}
const stopSig = j => [j.state, j.stop?.at, j.error, j.doneAt, j.state === 'waiting_render' ? JSON.stringify(S.renders.find(x => x.id === j.renderId) || '') : '', S.profiles.length].join('|');

function detail(id) {
  const j = S.jobs.find(x => x.id === id);
  if (!j) return `<div class="detail"><div class="crumbs"><a href="#/">← Toutes les vidéos</a></div><div class="empty">Vidéo introuvable.</div></div>`;
  const order = ['story', 'look', 'visual', 'sound', 'publish'], at = j.state === 'done' ? 9 : order.indexOf(j.phase);
  return `<div class="detail"><div class="crumbs"><a href="#/">← Toutes les vidéos</a></div>
    <div class="dhead"><div><div class="muted">${esc(j.channel)}${j.dry ? ' · essai à blanc' : ''}</div><h1>${esc(j.title)}</h1></div>
      <div class="state ${plain(j).cls}" id="d-state"><span class="dot"></span>${esc(plain(j).text)}</div>
      <div style="margin-left:auto" class="actions"><button class="btn sm" data-folder="${j.id}">Ouvrir le dossier</button>${!['done'].includes(j.state) ? `<button class="btn sm danger" data-cancel="${j.id}">Annuler cette vidéo</button>` : ''}</div></div>
    <div class="steps" id="d-steps">${order.map((k, i) => `<div class="${i < at ? 'past' : i === at ? 'now' : ''}"><b>${esc(S.phases[k].nom)}</b>${esc(nice(S.config.models[k].model))} · ${esc(S.config.models[k].effort)}</div>`).join('')}</div>
    <div id="d-stop" data-sig=""></div>
    <div id="d-alerts"></div>
    <dl class="kv" id="d-kv"></dl>
    <details id="d-hist"></details>
    <details id="d-log-wrap"><summary>Journal de la session</summary><div class="log mono" id="d-log">…</div></details></div>`;
}
function detailLive(id) {
  const j = S.jobs.find(x => x.id === id); if (!j || !$('#d-stop')) return;
  const sig = stopSig(j), box = $('#d-stop');
  const typing = $('#notes') && $('#notes').value.trim() && j.state === 'waiting_user' && box.dataset.at === String(j.stop?.at);
  if (box.dataset.sig !== sig && !typing) { box.innerHTML = stopBox(j); box.dataset.sig = sig; box.dataset.at = String(j.stop?.at || ''); }
  $('#d-state').className = 'state ' + plain(j).cls; $('#d-state').innerHTML = `<span class="dot"></span>${esc(plain(j).text)}`;
  $('#d-alerts').innerHTML = j.alerts.map(a => `<div class="warn">${esc(a.text)}</div>`).join('');
  $('#d-kv').innerHTML = `<dt>Compte Claude</dt><dd>${esc(j.profile || 'pas encore choisi')}</dd><dt>Modèle de l’étape</dt><dd>${esc(nice(j.state === 'running' ? j.model : j.nextModel))} <span class="muted">(${esc(j.phaseName)})</span></dd>
    <dt>Caméra</dt><dd>${j.camera === 'coupes' ? 'Coupes franches, un plan par phrase' : 'Caméra continue (réglage du kit)'}</dd>
    <dt>Budget images</dt><dd>${j.spentUsd.toFixed(2)} $ comptés sur ${j.budgetUsd} $</dd><dt>Temps de travail</dt><dd>${dur(j.workMs)} en ${j.turns} tour(s) · créée ${new Date(j.createdAt).toLocaleString('fr-FR')}</dd>
    ${j.denials ? `<dt>Actions refusées</dt><dd>${j.denials} (voir le journal)</dd>` : ''}<dt>Dossier de l’épisode</dt><dd class="mono">${esc(j.episodeDir)}</dd>`;
  $('#d-hist').innerHTML = j.history.length ? `<summary>Vos réponses précédentes (${j.history.length})</summary>${j.history.map(h => `<div class="say"><b>${STOP[h.kind]}</b> · ${new Date(h.answeredAt).toLocaleString('fr-FR')}<br>${esc(h.answer)}</div>`).join('')}` : '';
  if ($('#d-log-wrap').open) fetch(`/api/videos/${id}/journal`).then(r => r.json()).then(d => { const el = $('#d-log'); const bottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 30; el.textContent = d.text || 'Rien encore.'; if (bottom) el.scrollTop = el.scrollHeight; });
}

function route() { const m = /^#\/v\/(.+)$/.exec(location.hash); return m ? { view: 'detail', id: decodeURIComponent(m[1]) } : { view: 'home' }; }
function render(force) {
  if (!S) return;
  const r = route(), app = $('#app');
  if (r.view === 'home') { const h = home(); if (force || lastHtml.view !== 'home' || lastHtml.html !== h) { app.innerHTML = h; lastHtml = { view: 'home', html: h }; } }
  else { if (force || lastHtml.view !== 'detail:' + r.id) { app.innerHTML = detail(r.id); lastHtml = { view: 'detail:' + r.id }; } detailLive(r.id); }
  const b = [];
  if (!S.claude) b.push('<div class="bar">Claude Code est introuvable sur cette machine (commande « claude »).</div>');
  if (!S.config.kitOk) b.push(`<div class="bar">Le kit Segment Zero est introuvable ici : <span class="mono">${esc(S.config.kitPluginDir)}</span></div>`);
  const main = S.profiles.find(p => p.enabled && p.loggedIn === true);
  if (S.claude && !main) b.push('<div class="bar info"><span>Aucun compte Claude n’est vérifié comme connecté. Les vraies vidéos ne démarreront pas tant que ce n’est pas fait (l’essai à blanc, lui, marche).</span><button class="btn sm" data-open="profils">Ouvrir les profils</button></div>');
  if ($('#banner').innerHTML !== b.join('')) $('#banner').innerHTML = b.join('');
}
async function poll() {
  try { S = await (await fetch('/api/etat')).json(); $('#pulse').classList.remove('off'); render(); }
  catch { $('#pulse').classList.add('off'); }
}

// ---------- fenetres ----------
const uploads = {};
function openModal(name) {
  const body = $('#modal-body');
  if (name === 'nouvelle') {
    uploads.voice = uploads.inspo = null;
    body.innerHTML = `<h1>Nouvelle vidéo</h1><div class="muted">Le Studio copie vos fichiers dans le dossier de la chaîne et lance la session. Elle suit le kit et s’arrête à vos trois validations.</div>
      <div class="field"><label>Chaîne</label><div class="choices">${S.channels.map((c, i) => `<label class="choice"><input type="radio" name="ch" value="${esc(c.id)}" ${i === 0 ? 'checked' : ''}><b>${esc(c.name)}</b><span>${c.dry ? 'Parcours complet avec de fausses images. Aucun coût.' : esc(c.id)}</span></label>`).join('')}</div></div>
      <div class="grid2"><div class="field"><label for="f-title">Titre</label><input type="text" id="f-title" placeholder="Le hérisson tchèque"></div>
      <div class="field"><label for="f-slug">Nom court du dossier</label><input type="text" id="f-slug" placeholder="rempli tout seul"><div class="hint">Lettres, chiffres et tirets.</div></div></div>
      <div class="field"><label>Voix (votre fichier ElevenLabs)</label><div class="drop" data-drop="voice">Cliquez ou déposez le fichier audio (mp3, wav)</div><input type="file" id="in-voice" accept="audio/*,.mp3,.wav,.m4a" hidden><div class="hint">Ce fichier est définitif : il n’est jamais modifié ni régénéré.</div></div>
      <div class="field"><label for="f-script">Texte du script</label><textarea id="f-script" placeholder="Collez ici le texte exact de la voix."></textarea></div>
      <div class="field"><label>Vidéo d’inspiration <span class="muted">(facultatif)</span></label><div class="drop" data-drop="inspo">Cliquez ou déposez une vidéo (mp4)</div><input type="file" id="in-inspo" accept="video/*,.mp4,.mov,.webm" hidden><div class="hint">Sert pour le rythme et le type de plans, jamais pour le contenu.</div></div>
      <div class="field"><label>Caméra</label><div class="choices">
        <label class="choice"><input type="radio" name="cam" value="continue" checked><b>Caméra continue</b><span>Le réglage recommandé du kit : un seul mouvement, sans coupe.</span></label>
        <label class="choice"><input type="radio" name="cam" value="coupes"><b>Coupes franches</b><span>Le chemin plus simple du kit : un plan par phrase.</span></label></div></div>
      <div class="field" style="max-width:240px"><label for="f-budget">Budget images de référence ($)</label><input type="number" id="f-budget" min="0" step="0.5" value="${S.config.defaultBudgetUsd}"><div class="hint">La dépense s’arrête à ce plafond. Rien d’autre n’est payant.</div></div>
      <div class="actions"><button class="btn primary" id="f-go">Lancer la vidéo</button><span class="muted small" id="f-msg"></span></div>`;
    $('#f-title').addEventListener('input', e => { if (!$('#f-slug').dataset.touched) $('#f-slug').value = e.target.value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40); });
    $('#f-slug').addEventListener('input', e => (e.target.dataset.touched = '1'));
    for (const k of ['voice', 'inspo']) {
      const drop = $(`[data-drop=${k}]`), input = $(`#in-${k}`);
      const take = async f => { if (!f) return; drop.textContent = `Envoi de ${f.name}…`; try { const r = await fetch('/api/depot?nom=' + encodeURIComponent(f.name), { method: 'PUT', headers: { 'X-Studio': '1' }, body: f }); const j = await r.json(); if (!r.ok) throw new Error(j.error); uploads[k] = j.token; drop.textContent = `✓ ${f.name} (${(f.size / 1048576).toFixed(1)} Mo)`; drop.classList.add('has'); } catch (e) { drop.textContent = 'Échec : ' + e.message; } };
      drop.onclick = () => input.click(); input.onchange = () => take(input.files[0]);
      drop.ondragover = e => { e.preventDefault(); drop.classList.add('over'); }; drop.ondragleave = () => drop.classList.remove('over');
      drop.ondrop = e => { e.preventDefault(); drop.classList.remove('over'); take(e.dataTransfer.files[0]); };
    }
    $('#f-go').onclick = async () => {
      const btn = $('#f-go'); btn.disabled = true;
      try {
        const r = await api('/api/videos', { channelId: $('input[name=ch]:checked')?.value, title: $('#f-title').value, slug: $('#f-slug').value, script: $('#f-script').value, voiceToken: uploads.voice, inspoToken: uploads.inspo, camera: $('input[name=cam]:checked').value, budgetUsd: +$('#f-budget').value });
        closeModal(); toast('Vidéo lancée'); await poll(); location.hash = '#/v/' + r.id;
      } catch (e) { $('#f-msg').textContent = e.message; $('#f-msg').style.color = 'var(--bad)'; btn.disabled = false; }
    };
  } else if (name === 'reglages') {
    const c = S.config, models = Object.keys(MODEL), efforts = ['low', 'medium', 'high', 'xhigh', 'max'], role = { construction: 'construction', mecanique: 'mécanique', relecture: 'relecture et jugement' };
    body.innerHTML = `<h1>Réglages</h1>
      <div class="field"><label>Modèle et effort par étape du kit</label><div class="hint" style="margin-bottom:6px">Par défaut : les réglages que le kit recommande pour l’offre Max / Ultra. Sur l’offre Pro, le kit conseille Opus partout (xhigh pour l’image).</div>
      <table><tr><th>Étape</th><th>Type de travail</th><th>Modèle</th><th>Effort</th></tr>${Object.entries(S.phases).map(([k, p]) => `<tr><td>${esc(p.nom)}</td><td class="muted">${role[p.role]}</td>
        <td><select data-m="${k}">${[...new Set([...models, c.models[k].model])].map(m => `<option value="${m}" ${m === c.models[k].model ? 'selected' : ''}>${MODEL[m] || m}</option>`).join('')}</select></td>
        <td><select data-e="${k}">${efforts.map(e => `<option ${e === c.models[k].effort ? 'selected' : ''}>${e}</option>`).join('')}</select></td></tr>`).join('')}</table></div>
      <div class="grid2"><div class="field"><label>Vidéos construites en même temps</label><input type="number" id="r-build" min="1" max="8" value="${c.maxBuild}"><div class="hint">Le kit rappelle que plusieurs sessions à la fois vident vite l’usage d’un compte.</div></div>
      <div class="field"><label>Rendus finaux en même temps</label><input type="number" id="r-renders" min="1" max="2" value="${c.maxRenders}"><div class="hint">2 au maximum : au-delà, la carte graphique a lâché sur cette machine.</div></div></div>
      <div class="grid2"><div class="field"><label>Budget images par défaut ($)</label><input type="number" id="r-budget" min="0" step="0.5" value="${c.defaultBudgetUsd}"></div>
      <div class="field"><label>Limite d’usage atteinte</label><select id="r-auto"><option value="0" ${!c.autoSwitchProfile ? 'selected' : ''}>Me demander</option><option value="1" ${c.autoSwitchProfile ? 'selected' : ''}>Continuer seul sur un autre compte libre</option></select></div></div>
      <div class="field"><label>Autorisations des sessions</label><select id="r-perm"><option value="auto" ${c.permissionMode === 'auto' ? 'selected' : ''}>Mode automatique de Claude Code (recommandé)</option><option value="acceptEdits" ${c.permissionMode === 'acceptEdits' ? 'selected' : ''}>Tout autoriser dans le dossier de la chaîne</option></select><div class="hint">Dans les deux cas le garde-fou du Studio reste actif : voix intouchable, budget plafonné, pas de mise en ligne, pas de suppression hors de l’épisode.</div></div>
      <div class="field"><label>Ajouter une chaîne</label><input type="text" id="r-chan" placeholder="C:\\chemin\\vers\\le\\dossier\\de\\la\\chaîne"><div class="hint">Les chaînes placées dans <span class="mono">${esc(c.workspacesRoot)}</span> sont trouvées toutes seules. Chaînes vues : ${S.channels.map(x => esc(x.name)).join(', ')}.</div></div>
      <div class="actions"><button class="btn primary" id="r-save">Enregistrer</button></div>`;
    $('#r-save').onclick = () => act(async () => {
      const m = {}; for (const k of Object.keys(S.phases)) m[k] = { model: $(`[data-m=${k}]`).value, effort: $(`[data-e=${k}]`).value };
      await api('/api/reglages', { models: m, maxBuild: +$('#r-build').value, maxRenders: +$('#r-renders').value, defaultBudgetUsd: +$('#r-budget').value, autoSwitchProfile: $('#r-auto').value === '1', permissionMode: $('#r-perm').value, addChannel: $('#r-chan').value });
      closeModal();
    }, 'Réglages enregistrés');
  } else if (name === 'profils') profilesModal();
  $('#modal').hidden = false;
}
function profilesModal() {
  const pill = p => p.loggedIn === true ? '<span class="pill ok">connecté</span>' : p.loggedIn === false ? '<span class="pill bad">non connecté</span>' : '<span class="pill">pas vérifié</span>';
  const epi = p => p.epidemic === 'ok' ? '<span class="pill ok">prêt</span>' : p.epidemic === 'a-connecter' ? '<span class="pill warn">à connecter</span>' : p.epidemic === 'absent' ? '<span class="pill bad">absent</span>' : '<span class="pill">?</span>';
  $('#modal-body').innerHTML = `<h1>Profils Claude</h1><div class="muted">Un profil = un compte Claude avec son propre dossier de configuration. Le Studio répartit les vidéos entre les profils actifs. Vous vous connectez vous-même dans la fenêtre qui s’ouvre : le Studio ne demande, ne lit et ne garde aucun mot de passe.</div>
    <table style="margin-top:14px"><tr><th>Profil</th><th>Compte</th><th>Epidemic Sound</th><th>Vidéos</th><th></th></tr>${S.profiles.map(p => `<tr><td><b>${esc(p.name)}</b><div class="mono muted" style="font-size:11px">${esc(p.dir)}</div>${p.limitedAt > Date.now() - 3600e3 ? '<span class="pill warn">limite d’usage atteinte</span>' : ''}</td>
      <td>${pill(p)}${p.plan ? `<div class="muted small">offre ${esc(p.plan)}</div>` : ''}</td><td>${epi(p)}</td><td>${p.jobs}</td>
      <td><div class="actions" style="margin:0"><button class="btn sm" data-p="${p.id}" data-pa="connexion">Se connecter</button><button class="btn sm" data-p="${p.id}" data-pa="epidemic">Connecter Epidemic</button><button class="btn sm" data-p="${p.id}" data-pa="verifier">Vérifier</button>
      <button class="btn sm" data-p="${p.id}" data-pa="activer" data-on="${p.enabled ? 0 : 1}">${p.enabled ? 'Mettre en pause' : 'Réactiver'}</button>${p.id !== 'principal' ? `<button class="btn sm danger" data-p="${p.id}" data-pa="supprimer">Retirer</button>` : ''}</div></td></tr>`).join('')}</table>
    <div class="field"><label>Ajouter un profil</label><div style="display:flex;gap:10px"><input type="text" id="p-name" placeholder="Nom du compte, par exemple : Compte B"><button class="btn" id="p-add">Ajouter</button></div>
    <div class="hint">Après l’ajout : « Se connecter », puis « Connecter Epidemic » (pour la musique et les sons), puis « Vérifier ». Le kit se charge tout seul dans chaque profil.</div></div>`;
  $('#p-add').onclick = () => act(async () => { await api('/api/profils', { name: $('#p-name').value }); await poll(); profilesModal(); }, 'Profil ajouté');
}
function closeModal() { $('#modal').hidden = true; $('#modal-body').innerHTML = ''; }

document.addEventListener('click', e => {
  const t = e.target.closest('[data-open],[data-close],[data-approve],[data-notes],[data-retry],[data-move],[data-cancel],[data-kill],[data-resume-queue],[data-reveal],[data-folder],[data-p],[data-rendersession]');
  if (e.target.id === 'modal') return closeModal();
  if (!t) return;
  const d = t.dataset;
  if (d.open) { e.preventDefault(); return openModal(d.open); }
  if ('close' in d) return closeModal();
  if (d.approve) return act(() => api(`/api/videos/${d.approve}/valider`, {}), 'Validé : la session continue');
  if (d.notes) return act(async () => { await api(`/api/videos/${d.notes}/notes`, { text: $('#notes').value }); $('#notes').value = ''; }, 'Notes envoyées à la session');
  if (d.retry) return act(() => api(`/api/videos/${d.retry}/reessayer`, {}), 'Relancée');
  if (d.rendersession) return act(() => api(`/api/videos/${d.rendersession}/rendusession`, {}), 'Envoyé à la session');
  if (d.move) return act(() => api(`/api/videos/${d.move}/profil`, { profileId: d.profile }), 'Vidéo déplacée');
  if (d.cancel) { if (confirm('Annuler cette vidéo ? La session et son rendu s’arrêtent. Aucun fichier n’est supprimé.')) act(async () => { await api(`/api/videos/${d.cancel}/annuler`, {}); location.hash = '#/'; }, 'Vidéo annulée'); return; }
  if (d.kill) { if (confirm(`Arrêter « ${d.name} » (n° ${d.kill}) ? Faites-le seulement si vous savez que ce processus ne sert plus.`)) act(() => api('/api/machine/arreter', { pid: +d.kill }), 'Arrêt demandé'); return; }
  if ('resumeQueue' in d) return act(() => api('/api/file/reprendre', {}), 'File relancée');
  if (d.reveal) return act(() => api('/api/ouvrir', { path: d.reveal }));
  if (d.folder) return act(() => api(`/api/videos/${d.folder}/dossier`, {}));
  if (d.p) {
    if (d.pa === 'supprimer' && !confirm('Retirer ce profil du Studio ? Son dossier reste sur le disque.')) return;
    return act(async () => { await api(`/api/profils/${d.p}/${d.pa}`, d.pa === 'activer' ? { enabled: d.on === '1' } : {}); await poll(); profilesModal(); }, d.pa === 'verifier' ? 'Vérifié' : d.pa === 'connexion' || d.pa === 'epidemic' ? 'Une fenêtre de terminal s’est ouverte' : undefined);
  }
});
window.addEventListener('hashchange', () => render(true));
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#modal').hidden) closeModal(); });
poll(); setInterval(poll, 2000);
