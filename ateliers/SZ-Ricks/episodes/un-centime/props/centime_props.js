// props/centime_props.js (episode un-centime): the small props of the film and every phone / monitor screen (all text in French, an invented bank "Banque Tournesol", euros, no real logos).
// SCREENS (each returns a draw function fn(c, W, H) for cent_phone.js phone.screen(fn) or a rooms.js monitor; all are pure functions of their arguments):
//   UI.notif(items, k)        lock screen with stacked bank notifications; items = [[amount, text], …] (newest first), k 0-1 = slide-in of the newest
//   UI.apps(b)                home grid of four generic app tiles; b = [k0..k3], 0-1 = how far the "no entry" badge has landed on each
//   UI.bank(o)                the transfer form: o.amount (typed chars 0-6 of "0,01 €"), o.note (text typed so far), o.slot 0-1 (the missing "Bloquer" slot blinks), o.press 0-1 (send pressed), o.to
//   UI.call(k, t)             incoming call "Banque Tournesol · Service antifraude" (k = shake, t = time for the ring pulse)
//   UI.flag(k) / UI.calm()    Valérie's monitor: the account with its list of 0,01 € transfers; k 0-1 stamps "SIGNALÉ" on it
// PROPS: hanger(ctx), dog(ctx), flipClock(ctx), blender(ctx), tv(ctx), leaves(ctx, labels), hands(ctx, pos), washToy(ctx) — see each function.
import * as THREE from 'three';
import * as M from '../kit/mat.js';
const { G } = M, PI = Math.PI, C = h => new THREE.Color(h);
const F = (w, px) => `${w} ${px}px UCFont, Montserrat, Arial, sans-serif`;
const rr = (c, x, y, w, h, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
const wrap = (c, text, x, y, maxW, lh) => { const words = text.split(' '); let line = '', n = 0; for (const w of words) { const t = line ? line + ' ' + w : w; if (c.measureText(t).width > maxW && line) { c.fillText(line, x, y + n * lh); line = w; n++; } else line = t; } if (line) c.fillText(line, x, y + n * lh); return n + 1; };
const sunflower = (c, x, y, r) => { c.fillStyle = '#e0a22c'; for (let i = 0; i < 10; i++) { c.save(); c.translate(x, y); c.rotate(i * .628); c.beginPath(); c.ellipse(0, -r * .8, r * .26, r * .5, 0, 0, 7); c.fill(); c.restore(); } c.fillStyle = '#7a4a22'; c.beginPath(); c.arc(x, y, r * .5, 0, 7); c.fill(); };
const status = (c, W, col = '#1b2a3a', time = '08:00') => { c.fillStyle = col; c.font = F(700, 22); c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(time, 24, 26); c.fillRect(W - 62, 17, 34, 16); c.fillRect(W - 26, 21, 4, 8); for (let i = 0; i < 4; i++) c.fillRect(W - 110 + i * 9, 32 - i * 5 - 4, 6, 4 + i * 5); };
const noEntry = (c, x, y, r) => { c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, r * 1.12, 0, 7); c.fill(); c.fillStyle = '#d9322a'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.fillStyle = '#fff'; rr(c, x - r * .62, y - r * .17, r * 1.24, r * .34, r * .08); c.fill(); };
const back = x => { const s = 1.70158; const u = x - 1; return 1 + (s + 1) * u * u * u + s * u * u; }, cl = x => Math.max(0, Math.min(1, x));

export const UI = {
  notif: (items, k = 1, o = {}) => (c, W, H) => { const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, o.a || '#f3b79a'); g.addColorStop(1, o.b || '#c96f86'); c.fillStyle = g; c.fillRect(0, 0, W, H); status(c, W, '#fff', o.time || '08:00');
    c.fillStyle = 'rgba(255,255,255,.92)'; c.font = F(300, 92); c.textAlign = 'center'; c.fillText(o.time || '08:00', W / 2, 150); c.textAlign = 'left';
    let y = 232 - (1 - back(cl(k))) * 60; items.slice(0, 4).forEach(([amt, txt, app], i) => { const a = i === 0 ? cl(k * 1.5) : 1, h = 150; c.globalAlpha = a; c.fillStyle = 'rgba(255,255,255,.94)'; rr(c, 14, y, W - 28, h, 22); c.fill();
      sunflower(c, 46, y + 34, 20); c.fillStyle = '#5b6672'; c.font = F(700, 17); c.fillText(app || 'BANQUE TOURNESOL', 74, y + 28); if (amt) { c.fillStyle = '#1f9a55'; c.font = F(800, 30); c.fillText('+' + amt, 74, y + 60); } c.fillStyle = '#1b2a3a'; c.font = F(700, 25); wrap(c, '« ' + txt + ' »', 28, y + (amt ? 98 : 76), W - 56, 30); c.globalAlpha = 1; y += h + 10; }); },
  apps: (b = [0, 0, 0, 0]) => (c, W, H) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2c3c63'); g.addColorStop(1, '#6b4a7a'); c.fillStyle = g; c.fillRect(0, 0, W, H); status(c, W, '#fff', '21:14');
    const T = [['#3fcf6a', 'bubble', 'Messages'], ['#f6d92c', 'smile', 'Snaps'], ['#e2558a', 'cam', 'Photos'], ['#28b463', 'note', 'Musique']];
    T.forEach(([col, ic, name], i) => { const x = 36 + (i % 2) * 156, y = 150 + Math.floor(i / 2) * 250, s = 132; c.fillStyle = col; rr(c, x, y, s, s, 30); c.fill(); c.fillStyle = '#fff'; c.strokeStyle = '#fff'; c.lineWidth = 9; const cx = x + s / 2, cy = y + s / 2;
      if (ic === 'bubble') { rr(c, cx - 38, cy - 32, 76, 54, 22); c.fill(); c.beginPath(); c.moveTo(cx - 20, cy + 16); c.lineTo(cx - 30, cy + 40); c.lineTo(cx, cy + 20); c.fill(); }
      if (ic === 'smile') { c.beginPath(); c.arc(cx, cy, 36, 0, 7); c.fill(); c.fillStyle = col; c.beginPath(); c.arc(cx - 13, cy - 8, 5, 0, 7); c.arc(cx + 13, cy - 8, 5, 0, 7); c.fill(); c.strokeStyle = col; c.lineWidth = 5; c.beginPath(); c.arc(cx, cy + 4, 18, .3, PI - .3); c.stroke(); }
      if (ic === 'cam') { c.lineWidth = 8; rr(c, cx - 36, cy - 36, 72, 72, 20); c.stroke(); c.beginPath(); c.arc(cx, cy, 17, 0, 7); c.stroke(); c.beginPath(); c.arc(cx + 22, cy - 22, 4, 0, 7); c.fill(); }
      if (ic === 'note') { c.beginPath(); c.ellipse(cx - 16, cy + 24, 14, 10, -.3, 0, 7); c.ellipse(cx + 22, cy + 14, 14, 10, -.3, 0, 7); c.fill(); c.fillRect(cx - 6, cy - 34, 8, 58); c.fillRect(cx + 32, cy - 42, 8, 58); c.beginPath(); c.moveTo(cx - 6, cy - 34); c.lineTo(cx + 40, cy - 44); c.lineTo(cx + 40, cy - 28); c.lineTo(cx - 6, cy - 18); c.fill(); }
      c.fillStyle = '#fff'; c.font = F(700, 23); c.textAlign = 'center'; c.fillText(name, cx, y + s + 28); c.textAlign = 'left';
      const k = cl(b[i]); if (k > 0) { const r = 42 * (2.2 - 1.2 * back(k)); c.globalAlpha = cl(k * 3); noEntry(c, x + s - 16, y + 18, r); c.globalAlpha = 1; } }); },
  bank: (o = {}) => (c, W, H) => { c.fillStyle = '#f4f6f4'; c.fillRect(0, 0, W, H); c.fillStyle = '#1f7580'; c.fillRect(0, 0, W, 132); status(c, W, '#fff', o.time || '21:14'); sunflower(c, 44, 92, 22); c.fillStyle = '#fff'; c.font = F(800, 30); c.fillText('Nouveau virement', 80, 92);
    c.fillStyle = '#6b7780'; c.font = F(700, 20); c.fillText('À', 26, 172); c.fillStyle = '#fff'; rr(c, 20, 188, W - 40, 62, 14); c.fill(); c.fillStyle = '#e8705a'; c.beginPath(); c.arc(52, 219, 19, 0, 7); c.fill(); c.fillStyle = '#1b2a3a'; c.font = F(700, 27); c.fillText(o.to || 'Mon ex', 84, 220);
    c.fillStyle = '#6b7780'; c.font = F(700, 20); c.fillText('Montant', 26, 284); c.fillStyle = '#fff'; rr(c, 20, 300, W - 40, 86, 14); c.fill(); c.fillStyle = '#1b2a3a'; c.font = F(800, 54); c.fillText('0,01 €'.slice(0, Math.round(o.amount ?? 6)), 36, 345);
    c.fillStyle = '#6b7780'; c.font = F(700, 20); c.fillText('Message', 26, 420); c.fillStyle = '#fff'; rr(c, 20, 436, W - 40, 128, 14); c.fill(); c.fillStyle = '#1b2a3a'; c.font = F(700, 26); wrap(c, (o.note || '') + (o.caret ? '|' : ''), 34, 470, W - 68, 32);
    // the row of actions: where another app would have "Bloquer" there is only an empty dotted slot
    const y = 590; c.fillStyle = '#e3e8e6'; rr(c, 20, y, 150, 56, 14); c.fill(); c.fillStyle = '#6b7780'; c.font = F(700, 21); c.textAlign = 'center'; c.fillText('Annuler', 95, y + 29);
    const s = o.slot || 0; c.setLineDash([9, 7]); c.lineWidth = 3 + 3 * s; c.strokeStyle = s > 0 ? `rgba(217,50,42,${.35 + .65 * s})` : '#b9c2c0'; rr(c, 186, y, 154, 56, 14); c.stroke(); c.setLineDash([]); if (s > .05) { c.globalAlpha = s; c.fillStyle = '#d9322a'; c.font = F(800, 21); c.fillText('Bloquer ?', 263, y + 29); c.globalAlpha = 1; }
    const p = o.press || 0; c.fillStyle = p > .5 ? '#16606a' : '#1f9a55'; rr(c, 20 + 4 * p, 666 + 3 * p, W - 40 - 8 * p, 70 - 6 * p, 18); c.fill(); c.fillStyle = '#fff'; c.font = F(800, 30); c.fillText(o.sent ? 'Envoyé ✓' : 'Envoyer', W / 2, 702); c.textAlign = 'left'; },
  call: (k = 0, t = 0) => (c, W, H) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1d2733'); g.addColorStop(1, '#0d141c'); c.fillStyle = g; c.fillRect(0, 0, W, H); status(c, W, '#fff', '10:32');
    const pu = .5 + .5 * Math.sin(t * 9); c.strokeStyle = `rgba(217,50,42,${.25 + .4 * pu})`; c.lineWidth = 6; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(W / 2, 250, 78 + i * 26 + pu * 10, 0, 7); c.stroke(); }
    c.fillStyle = '#fff'; c.beginPath(); c.arc(W / 2, 250, 72, 0, 7); c.fill(); sunflower(c, W / 2, 250, 46); c.textAlign = 'center'; c.fillStyle = '#9fb0bf'; c.font = F(700, 24); c.fillText('Appel entrant', W / 2, 392); c.fillStyle = '#fff'; c.font = F(800, 34); c.fillText('Banque Tournesol', W / 2, 440);
    c.fillStyle = '#ff6a5e'; c.font = F(900, 40); c.fillText('ANTIFRAUDE', W / 2, 498); c.fillStyle = '#d9322a'; c.beginPath(); c.arc(92, 650, 44, 0, 7); c.fill(); c.fillStyle = '#1f9a55'; c.beginPath(); c.arc(W - 92, 650, 44 + 5 * pu, 0, 7); c.fill(); c.fillStyle = '#fff'; c.font = F(800, 20); c.fillText('Refuser', 92, 722); c.fillText('Répondre', W - 92, 722); c.textAlign = 'left'; },
  flag: (k = 0, n = 9) => (c, W, H) => { c.fillStyle = '#eef2f4'; c.fillRect(0, 0, W, H); c.fillStyle = '#1f7580'; c.fillRect(0, 0, W, 54); sunflower(c, 30, 27, 15); c.fillStyle = '#fff'; c.font = F(800, 24); c.textBaseline = 'middle'; c.fillText('Antifraude · compte n° 0142', 56, 28);
    c.font = F(700, 19); for (let i = 0; i < n; i++) { const y = 74 + i * 35; c.fillStyle = i % 2 ? '#e2e8eb' : '#f7f9fa'; c.fillRect(16, y, W - 32, 31); c.fillStyle = '#5b6672'; c.fillText(String(180 - i).padStart(3, '0') + ' j', 26, y + 16); c.fillStyle = '#1b2a3a'; c.fillText('Virement  ·  0,01 €', 100, y + 16); c.fillStyle = '#d9822a'; c.fillRect(W - 150, y + 8, 110 - (i * 37) % 60, 14); }
    if (k > 0) { const s = 2.4 - 1.4 * back(cl(k)); c.save(); c.translate(W / 2, H / 2 + 14); c.rotate(-.16); c.scale(s, s); c.globalAlpha = cl(k * 3); c.strokeStyle = '#d9322a'; c.lineWidth = 10; rr(c, -190, -58, 380, 116, 14); c.stroke(); c.fillStyle = 'rgba(255,255,255,.82)'; rr(c, -184, -52, 368, 104, 10); c.fill(); c.fillStyle = '#d9322a'; c.font = F(900, 82); c.textAlign = 'center'; c.fillText('SIGNALÉ', 0, 6); c.restore(); c.textAlign = 'left'; } },
  calm: (seed = 1) => (c, W, H) => { c.fillStyle = '#eef2f4'; c.fillRect(0, 0, W, H); c.fillStyle = '#1f7580'; c.fillRect(0, 0, W, 54); c.fillStyle = '#c9d3da'; for (let j = 0; j < 8; j++) c.fillRect(20, 76 + j * 38, W - 60 - (j * 53 + seed * 31) % 220, 20); },
};

// wooden coat hanger hanging on a hook: origin = the hook point, the hanger swings around it (set(a) = swing angle in rad around the wall normal Z)
export function hanger(ctx) { const g = new THREE.Group(), p = new THREE.Group(), wood = M.memo('uc_hwood', () => new THREE.MeshStandardMaterial({ color: C('#c99257'), roughness: .5 })), st = M.steel(.3);
  const parts = [G.tube([[0, 0, 0], [.018, -.012, 0], [.012, -.04, 0], [0, -.05, 0], [0, -.085, 0]], .0045, 8), G.tube([[-.23, -.2, 0], [-.12, -.12, 0], [0, -.085, 0], [.12, -.12, 0], [.23, -.2, 0]], .013, 10), G.tube([[-.23, -.2, 0], [.23, -.2, 0]], .009, 8)];
  const a = new THREE.Mesh(parts[0], st), b = new THREE.Mesh(G.merge([parts[1], parts[2]].map(x => x.index ? x.toNonIndexed() : x)), wood); for (const m of [a, b]) { m.castShadow = true; p.add(m); } g.add(p); g.position.y = -10; ctx.scene.add(g);
  return { obj: g, set(ang) { p.rotation.z = ang; } }; }

// flat cut-out dog in the style of the puppets (ink outline, flat colours): a card that turns to the camera. set({ pos, cam, sigh 0-1, wag (time) })
export function dog(ctx) { const mk = sigh => { const n = 512, cv = document.createElement('canvas'); cv.width = cv.height = n; const c = cv.getContext('2d'); c.lineJoin = c.lineCap = 'round'; const ink = '#1d1722', fur = '#e9c58f', furD = '#b98952';
    const blob = (path, fill) => { c.beginPath(); path(); c.closePath(); c.fillStyle = fill; c.fill(); c.lineWidth = 15; c.strokeStyle = ink; c.stroke(); }, hy = sigh ? 70 : 0;
    blob(() => { c.moveTo(118, 300); c.quadraticCurveTo(52, 270, 62, 196); c.quadraticCurveTo(84, 232, 126, 258); }, furD);                                                   // tail
    blob(() => c.ellipse(240, 372, 148, 96 - (sigh ? 10 : 0), 0, 0, 7), fur);                                                                                          // lying body
    for (const x of [300, 372]) blob(() => { c.moveTo(x, 420); c.quadraticCurveTo(x + 6, 470, x + 62, 470); c.quadraticCurveTo(x + 86, 452, x + 40, 420); }, fur);              // front paws
    blob(() => c.ellipse(356, 220 + hy, 92, 82, 0, 0, 7), fur);                                                                                                        // head
    blob(() => { c.moveTo(286, 170 + hy); c.quadraticCurveTo(232, 190 + hy, 250, 290 + hy); c.quadraticCurveTo(290, 270 + hy, 300, 196 + hy); }, furD);                          // ears
    blob(() => { c.moveTo(418, 164 + hy); c.quadraticCurveTo(476, 178 + hy, 468, 280 + hy); c.quadraticCurveTo(426, 262 + hy, 408, 190 + hy); }, furD);
    blob(() => c.ellipse(372, 262 + hy, 52, 38, 0, 0, 7), '#f6e3c2'); c.fillStyle = ink; c.beginPath(); c.ellipse(372, 244 + hy, 18, 13, 0, 0, 7); c.fill();                                // muzzle, nose
    c.lineWidth = 9; c.strokeStyle = ink; c.beginPath(); if (sigh) { c.moveTo(322, 200 + hy); c.quadraticCurveTo(334, 210 + hy, 346, 200 + hy); c.moveTo(386, 200 + hy); c.quadraticCurveTo(398, 210 + hy, 410, 200 + hy); }
    else { c.arc(334, 204, 6, 0, 7); c.moveTo(404, 204); c.arc(398, 204, 6, 0, 7); } c.stroke(); c.beginPath(); c.moveTo(312, 176 + hy); c.lineTo(346, 184 + hy - (sigh ? 8 : 0)); c.moveTo(420, 176 + hy); c.lineTo(388, 184 + hy - (sigh ? 8 : 0)); c.stroke();   // eyes, sad brows
    c.beginPath(); c.arc(372, 288 + hy, 16, PI + .5, -.5); c.stroke(); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  const tx = [mk(0), mk(1)], m0 = new THREE.MeshBasicMaterial({ map: tx[0], transparent: true, alphaTest: .5, side: THREE.DoubleSide }), mesh = new THREE.Mesh(new THREE.PlaneGeometry(.78, .78).translate(0, .32, 0), m0); mesh.position.y = -10; ctx.scene.add(mesh);
  return { obj: mesh, set({ pos, cam, sigh = 0, t = 0 }) { mesh.position.copy(pos); mesh.rotation.y = Math.atan2(cam[0] - pos.x, cam[2] - pos.z); m0.map = tx[sigh > .5 ? 1 : 0]; const b = 1 + .025 * Math.sin(t * 2.2); mesh.scale.set(1 / b, b, 1); } }; }

// flip clock on the counter: a cream box with two dark flaps and big digits (canvas). set('7:59' | '8:00', k) where k 0-1 = the flap falling
export function flipClock(ctx) { const g = new THREE.Group(), body = new THREE.Mesh(G.rbox(.34, .2, .13, .03, 3), new THREE.MeshPhysicalMaterial({ color: C('#e9573f'), roughness: .35, clearcoat: .8 })); body.position.y = .1; body.castShadow = true; g.add(body);
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 256; const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; let last = '';
  const face = new THREE.Mesh(new THREE.PlaneGeometry(.29, .145), new THREE.MeshBasicMaterial({ map: tex })); face.position.set(0, .105, .0655); g.add(face); for (const x of [-.11, .11]) { const f = new THREE.Mesh(new THREE.CylinderGeometry(.012, .016, .02, 10), new THREE.MeshStandardMaterial({ color: '#2a2a2e' })); f.position.set(x, .005, 0); g.add(f); }
  g.position.y = -10; ctx.scene.add(g);
  return { obj: g, set(txt, k = 1) { const key = txt + '|' + Math.round(k * 12); if (key === last) return; last = key; const c = cv.getContext('2d'); c.fillStyle = '#17181c'; c.fillRect(0, 0, 512, 256); c.fillStyle = '#26282e'; rr(c, 14, 14, 484, 228, 22); c.fill();
      c.fillStyle = '#f6f1e2'; c.font = F(900, 190); c.textAlign = 'center'; c.textBaseline = 'middle'; c.save(); c.translate(256, 136); c.scale(1, .25 + .75 * k); c.fillText(txt, 0, 0); c.restore(); c.fillStyle = '#0c0d10'; c.fillRect(14, 126, 484, 5); tex.needsUpdate = true; } }; }

// blender on the counter: base, glass jar with a green smoothie, lid. set(on 0-1, t): it shakes and the content swirls
export function blender(ctx) { const g = new THREE.Group(), j = new THREE.Group(), base = new THREE.Mesh(G.lathe([[0, 0], [.1, 0], [.105, .02], [.085, .13], [.07, .15], [0, .15]], 24), new THREE.MeshPhysicalMaterial({ color: C('#e0a22c'), roughness: .3, clearcoat: 1 })); base.castShadow = true; g.add(base);
  const knob = new THREE.Mesh(new THREE.CylinderGeometry(.022, .022, .02, 14).rotateX(PI / 2), new THREE.MeshStandardMaterial({ color: '#17181c' })); knob.position.set(0, .07, .092); g.add(knob);
  const jar = new THREE.Mesh(G.lathe([[.06, 0], [.07, .02], [.092, .3], [.096, .31]], 24), new THREE.MeshPhysicalMaterial({ color: C('#e6f4f2'), roughness: .06, transparent: true, opacity: .34, side: THREE.DoubleSide })); j.add(jar);
  const juice = new THREE.Mesh(G.lathe([[0, .012], [.058, .012], [.066, .03], [.083, .22], [0, .22]], 24), new THREE.MeshStandardMaterial({ color: C('#7fc24a'), roughness: .4 })); j.add(juice);
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(.1, .098, .03, 24), new THREE.MeshStandardMaterial({ color: '#17181c', roughness: .5 })); lid.position.y = .325; lid.castShadow = true; j.add(lid); j.position.y = .15; g.add(j); g.position.y = -10; ctx.scene.add(g);
  return { obj: g, set(on, t) { j.rotation.z = on * .05 * Math.sin(t * 70); j.rotation.x = on * .04 * Math.sin(t * 83 + 1); j.position.x = on * .004 * Math.sin(t * 97); juice.scale.set(1, 1 + on * .28 * (.6 + .4 * Math.sin(t * 31)), 1); juice.rotation.y = t * 30 * on; } }; }

// small retro TV: wooden box, glowing screen whose colours change (canvas), two antennas. set(t)
export function tv(ctx) { const g = new THREE.Group(), box = new THREE.Mesh(G.rbox(.5, .38, .3, .03, 3), new THREE.MeshStandardMaterial({ color: C('#7a4a2a'), roughness: .6 })); box.position.y = .19; box.castShadow = true; g.add(box);
  const sm = new THREE.MeshBasicMaterial({ color: '#9fd0ff' }), scr = new THREE.Mesh(new THREE.PlaneGeometry(.36, .27), sm); scr.position.set(-.04, .2, .152); g.add(scr);
  for (const s of [-1, 1]) { const a = new THREE.Mesh(new THREE.CylinderGeometry(.004, .004, .3, 6), M.steel(.3)); a.position.set(s * .08, .5, 0); a.rotation.z = -s * .45; g.add(a); } g.position.y = -10; ctx.scene.add(g);
  return { obj: g, screen: scr, set(t) { const k = Math.floor(t * 5), h = (Math.sin(k * 12.9898) * 43758.5453) % 1; sm.color.setHSL(.55 + .25 * h, .55, .62 + .1 * Math.sin(t * 17)); } }; }

// calendar leaves: small paper sheets with a red header and a big label. leaves(ctx, ['1', '5', …]) → [{ obj }]; the film moves and turns each one
export function leaves(ctx, labels) { return labels.map(lb => { const cv = document.createElement('canvas'); cv.width = 256; cv.height = 300; const c = cv.getContext('2d'); c.fillStyle = '#fbf7ec'; c.fillRect(0, 0, 256, 300); c.fillStyle = '#d9322a'; c.fillRect(0, 0, 256, 70);
    c.fillStyle = '#fff'; c.font = F(800, 40); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('JOUR', 128, 37); c.fillStyle = '#1b2a3a'; c.font = F(900, lb.length > 2 ? 110 : 160); c.fillText(lb, 128, 190);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const m = new THREE.Mesh(new THREE.PlaneGeometry(.2, .234), new THREE.MeshStandardMaterial({ map: t, roughness: .8, side: THREE.DoubleSide })); m.castShadow = true; m.position.y = -10; ctx.scene.add(m); return { obj: m }; }); }

// animated hands for a wall clock whose face lies in the XY plane and looks toward -Z: hands(ctx, centre) → { set(minutes) }
export function hands(ctx, pos) { const hm = new THREE.MeshBasicMaterial({ color: '#17181c', side: THREE.DoubleSide }), mk = (len, w) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, len).translate(0, len / 2 - .012, 0), hm), p = new THREE.Group(); p.add(m); p.position.copy(pos); p.rotation.y = PI; ctx.scene.add(p); return p; };
  const mn = mk(.125, .011), hr = mk(.085, .015); hr.position.z -= .002; return { set(min) { mn.rotation.z = min * PI / 30; hr.rotation.z = min * PI / 360; } }; }   // seen from -Z the hands turn clockwise for a growing angle

// desk toy: a tiny washing machine with a window where coins tumble. set(angle)
export function washToy(ctx) { const g = new THREE.Group(), body = new THREE.Mesh(G.rbox(.2, .25, .18, .02, 3), new THREE.MeshPhysicalMaterial({ color: C('#f4f1e8'), roughness: .3, clearcoat: 1 })); body.position.y = .125; body.castShadow = true; g.add(body);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(.068, .012, 10, 28), M.steel(.25)); ring.position.set(0, .11, .092); g.add(ring); const drum = new THREE.Group(); drum.position.set(0, .11, .09); g.add(drum);
  const dk = new THREE.Mesh(new THREE.CircleGeometry(.066, 28), new THREE.MeshBasicMaterial({ color: '#27455a' })); drum.add(dk); const cu = new THREE.MeshStandardMaterial({ color: C('#d8823f'), metalness: .6, roughness: .35, emissive: C('#7a3a10'), emissiveIntensity: .5 });
  for (let i = 0; i < 6; i++) { const a = i * 1.05, r = .02 + .028 * (i % 3) / 2, m = new THREE.Mesh(new THREE.CylinderGeometry(.013, .013, .004, 14).rotateX(PI / 2), cu); m.position.set(Math.cos(a) * r, Math.sin(a) * r, .004); drum.add(m); }
  const pn = new THREE.Mesh(new THREE.BoxGeometry(.16, .03, .004), new THREE.MeshStandardMaterial({ color: '#1f7580' })); pn.position.set(0, .215, .092); g.add(pn); g.position.y = -10; ctx.scene.add(g);
  return { obj: g, set(a) { drum.rotation.z = a; } }; }
