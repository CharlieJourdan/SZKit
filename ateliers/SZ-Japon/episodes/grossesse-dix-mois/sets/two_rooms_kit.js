// sets/two_rooms_kit.js: parts kit of sets/two_rooms.js (the house cut open: a Tokyo room above a New York room).
// kit()            geometry collector: every part gets a vertex colour and is merged into one mesh per material (few draw calls). K.sub(x, y, z, ry, s) = the same collector in a moved frame.
// mats(ctx, ML)    the set's materials (all with vertex colours: one material, many tones)
// textures         tatamiTex, parquetTex (baked, UV in metres), tokyoView(evening), nyView(dawn) (painted window backdrops, 1024 × 704), scrollTex, tagTex, posterTex, pizzaTex, rugTex
// props            shoji, zabuton, lowTable, teaSet, andon, tansu, bonsai, daruma, ikebana, pendant, hibachi, sofa, floorLamp, radiator, bookshelf, sideTable, mug, pizzaBox, plant, bookStack, frame
// No lettering anywhere (the only numbers of the set are on props/calendar.js). All randomness is seeded.
import * as THREE from 'three';
import * as M from '../kit/mat.js';
import * as LT from '../kit/letter.js';
const { G, rng, sst, rgb, mixc, vnoise } = M;
export const PI = Math.PI, TAU = PI * 2, WHITE = new THREE.Color(1, 1, 1);
export const C = h => h && h.isColor ? h : new THREE.Color(h);
export const tn = (h, k) => C(h).clone().multiplyScalar(k);

// ── collector ───────────────────────────────────────────────────────────────────────────────────────────────────────────
export function kit(by = new Map(), xf = null) {
  const add = (mat, geo, col) => { if (xf) geo.applyMatrix4(xf); const n = geo.attributes.position.count, a = new Float32Array(n * 3), c = col ? C(col) : WHITE;
    for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; } geo.setAttribute('color', new THREE.BufferAttribute(a, 3));
    if (!by.has(mat)) by.set(mat, []); by.get(mat).push(geo); return geo; };
  return { add,
    // rounded box from-to, UV in metres
    b(mat, x0, x1, y0, y1, z0, z1, col, r = .008, swap = false) { return add(mat, G.boxUV(G.rbox(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0), Math.max(r, .0015), 1).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), { swap }), col); },
    cyl(mat, r0, r1, h, x, y, z, col, ax = 'y', seg = 16) { const ge = new THREE.CylinderGeometry(r0, r1, h, seg); if (ax === 'x') ge.rotateZ(PI / 2); else if (ax === 'z') ge.rotateX(PI / 2); return add(mat, ge.translate(x, y, z), col); },
    lathe(mat, prof, x, y, z, col, seg = 24) { return add(mat, G.lathe(prof, seg).translate(x, y, z), col); },
    sph(mat, r, x, y, z, col, sx = 1, sy = 1, sz = 1, seg = 16) { return add(mat, new THREE.SphereGeometry(r, seg, Math.max(8, seg * .7 | 0)).scale(sx, sy, sz).translate(x, y, z), col); },
    tube(mat, pts, r, col, seg = 8) { return add(mat, G.tube(pts, r, seg), col); },
    sub(x = 0, y = 0, z = 0, ry = 0, s = 1) { const m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), new THREE.Vector3(s, s, s)); return kit(by, xf ? xf.clone().multiply(m) : m); },
    into(group, name = 'tr') { for (const [mat, list] of by) { const m = new THREE.Mesh(G.merge(list), mat); m.castShadow = m.receiveShadow = true; m.name = name + '_' + (mat.name || 'part'); group.add(m); } by.clear(); return group; } };
}

// ── textures ────────────────────────────────────────────────────────────────────────────────────────────────────────────
// tatami: woven rush, fine lines along U (5 mm pitch at tile .5 m), slow colour streaks
export const tatamiTex = () => M.memo('tr_tatami', () => { const a = rgb('#cdbf84'), b = rgb('#b3ab6c'), g = rgb('#a9b077');
  return M.bake(512, (u, v) => { const w = Math.sin(v * TAU * 100) * .5 + .5, s = vnoise(u * 3, v * 90), big = vnoise(u * 5 + 3, v * 4 + 1), c = mixc(mixc(b, a, w * .7 + s * .3), g, big * .3);
    return [c[0] * (.93 + s * .1), c[1] * (.93 + s * .1), c[2] * (.93 + s * .1), w * .7 + s * .2, .88]; }, { strength: 1.5, rep: [2, 2] }); });
// parquet: herringbone of 7 × 28 cm oak blocks (texture = 8 × 8 cells, rotated 45° on the floor so the zigzag runs along the walls), varnished
export const parquetTex = () => M.memo('tr_parquet', () => { const N = 4, P = 8, tones = ['#c07a3c', '#ad6a2e', '#cf8c4a', '#9c5c2c', '#c48440'].map(rgb), R = rng(41), tk = []; for (let i = 0; i < 64; i++) tk.push(R());
  const md = a => ((a % P) + P) % P;
  const t = M.bake(1024, (u, v) => { const x = u * P, y = v * P, i = Math.floor(x), j = Math.floor(y), m = md(i - j); let bi, bj, fl, fw;
    if (m < N) { bi = md(i - m); bj = md(j); fl = (x - (i - m)) / N; fw = y - j; } else { const k = 2 * N - 1 - m; bi = md(i); bj = md(j - k) + 8; fl = (y - (j - k)) / N; fw = x - i; }
    const id = (bi * 5 + bj * 11) % 64, tone = tones[Math.floor(tk[id] * tones.length) % tones.length], gr = vnoise(fl * 3 + id * 7.3, fw * 14 + id) * .6 + vnoise(fl * 9 + id, fw * 40) * .4;
    const e = Math.min(fw, 1 - fw, fl * N, (1 - fl) * N), jn = sst(.02, .07, e), k = (.80 + tk[(id * 7) % 64] * .25) * (.86 + gr * .24) * (.42 + .58 * jn);
    return [tone[0] * k, tone[1] * k, tone[2] * k, jn * .6 + gr * .25, .34 + .5 * (1 - jn) + gr * .1]; }, { strength: 1.3, rough: true, rep: [1 / .56, 1 / .56] });
  for (const k of ['map', 'normalMap', 'roughnessMap']) if (t[k]) t[k].rotation = PI / 4; return t; });

const blob = (g, x, y, r, col) => { g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
const grad = (g, W, H, stops) => { const gr = g.createLinearGradient(0, 0, 0, H); stops.forEach(([p, c]) => gr.addColorStop(p, c)); g.fillStyle = gr; g.fillRect(0, 0, W, H); };
// the red-and-white lattice tower: legs that splay at the foot, cross bracing, two decks, a spire
function tower(g, cx, yb, h, lit) { const hw = t => h * .19 * Math.pow(1 - t, 2.1) + h * .008, RED = lit ? '#ff7a4a' : '#e2432c', WH = lit ? '#ffe9c4' : '#fbf4ee', n = 44; g.lineCap = 'round';
  for (let i = 0; i < n; i++) { const t0 = i / n, t1 = (i + 1) / n, y0 = yb - t0 * h, y1 = yb - t1 * h, a = hw(t0), b = hw(t1); g.strokeStyle = Math.floor(t0 * 7) % 2 ? WH : RED;
    if (t0 > .66) { g.lineWidth = Math.max(1.6, h * .012 * (1.4 - t0)); g.beginPath(); g.moveTo(cx, y0); g.lineTo(cx, y1); g.stroke(); continue; }
    g.lineWidth = h * .017; g.beginPath(); g.moveTo(cx - a, y0); g.lineTo(cx - b, y1); g.moveTo(cx + a, y0); g.lineTo(cx + b, y1); g.stroke();
    g.lineWidth = h * .008; g.beginPath(); g.moveTo(cx - a, y0); g.lineTo(cx + b, y1); g.moveTo(cx + a, y0); g.lineTo(cx - b, y1); g.moveTo(cx - b, y1); g.lineTo(cx + b, y1); g.stroke(); }
  for (const [t, k, hh] of [[.3, 1.55, .04], [.56, 1.9, .028]]) { const w = hw(t) * k; g.fillStyle = lit ? '#fff0c8' : '#f4eee6'; g.fillRect(cx - w, yb - t * h - h * hh, w * 2, h * hh); g.fillStyle = lit ? '#e8a24a' : '#b9b2ac'; g.fillRect(cx - w, yb - t * h - h * hh * .35, w * 2, h * hh * .35); }
  if (lit) for (let i = 0; i < 26; i++) blob(g, cx + (i % 2 ? 1 : -1) * hw(i / 40), yb - i / 40 * h, 2.2, '#fff6c8'); }
// Tokyo through the upper window: sky, clouds, the tower, tiled roofs, cherry blossom. evening = the same view at dusk (set({ day }) fades to it)
export function tokyoView(evening = false) { const W = 1024, H = 704, c = LT.canvas(W, H), g = c.getContext('2d'), R = rng(evening ? 12 : 11);
  grad(g, W, H, evening ? [[0, '#3a3a86'], [.45, '#c0608c'], [.72, '#ffa25e'], [1, '#ffd08a']] : [[0, '#6fa8e6'], [.42, '#a9cdf2'], [.68, '#ffd9dc'], [1, '#ffe9d8']]);
  for (const [x, y, s] of [[250, 250, 1.3], [760, 190, 1.1], [600, 330, .8], [120, 380, .7]]) for (let i = 0; i < 9; i++) blob(g, x + (R() - .5) * 190 * s, y + (R() - .5) * 46 * s, (26 + R() * 30) * s, evening ? `rgba(255,${170 + R() * 40 | 0},${150 + R() * 40 | 0},.75)` : `rgba(255,${244 + R() * 10 | 0},${244 + R() * 10 | 0},.9)`);
  for (let i = 0; i < 9; i++) { const x = i * 130 - 30 + R() * 40, h = 40 + R() * 70; g.fillStyle = evening ? '#5a4a7a' : '#b9c3dc'; g.fillRect(x, 470 - h, 70 + R() * 50, h + 60); }
  tower(g, 480, 470, 300, evening);
  // tiled roofs: hip shapes with ridge and rib lines
  for (const [x, y, w, h] of [[-40, 470, 420, 110], [330, 486, 380, 100], [660, 466, 420, 120], [120, 560, 520, 150], [560, 570, 520, 140]]) { const k = evening ? .55 : 1, sh = v => `rgb(${v * k * .92 | 0},${v * k | 0},${v * k * 1.16 | 0})`;
    g.fillStyle = sh(118); g.beginPath(); g.moveTo(x, y + h); g.lineTo(x + w * .16, y); g.lineTo(x + w * .84, y); g.lineTo(x + w, y + h); g.closePath(); g.fill();
    g.strokeStyle = sh(84); g.lineWidth = 2; for (let i = 1; i < 16; i++) { const u = i / 16; g.beginPath(); g.moveTo(x + w * (.16 + .68 * u), y); g.lineTo(x + w * u, y + h); g.stroke(); }
    g.strokeStyle = sh(66); g.lineWidth = 7; g.beginPath(); g.moveTo(x + w * .14, y); g.lineTo(x + w * .86, y); g.stroke(); g.fillStyle = sh(150); g.fillRect(x + w * .14, y - 5, w * .72, 3); }
  // cherry blossom: dark branches, then clouds of petals in three pinks
  const tree = (x0, y0, dir) => { g.strokeStyle = evening ? '#2a1c26' : '#4a3230'; g.lineCap = 'round'; const tips = [];
    for (let b = 0; b < 6; b++) { let x = x0, y = y0, a = -PI / 2 + dir * (.25 + b * .2) + (R() - .5) * .3; for (let s = 0; s < 7; s++) { const nx = x + Math.cos(a) * 32, ny = y + Math.sin(a) * 30; g.lineWidth = 9 - s; g.beginPath(); g.moveTo(x, y); g.lineTo(nx, ny); g.stroke(); x = nx; y = ny; a += (R() - .5) * .5; tips.push([x, y]); } }
    const P = evening ? ['#c8789a', '#e89ab6', '#9a5a84'] : ['#f6b6d0', '#ffdbe8', '#e88ab2'];
    for (const [x, y] of tips) for (let i = 0; i < 16; i++) blob(g, x + (R() - .5) * 70, y + (R() - .5) * 60, 7 + R() * 13, P[i % 3]); };
  tree(120, 560, -.5); tree(905, 570, .45); tree(690, 640, .15); tree(300, 660, -.1);
  return LT.tex(c); }
// New York through the lower window: night sky, stars, a spire tower, blocks with lit windows. dawn = the same blocks at first light (set({ day }) fades to it)
export function nyView(dawn = false) { const W = 1024, H = 704, c = LT.canvas(W, H), g = c.getContext('2d'), R = rng(23), S = rng(5);
  grad(g, W, H, dawn ? [[0, '#5a78c8'], [.5, '#c9a6d0'], [.8, '#ffc79a'], [1, '#ffe2b0']] : [[0, '#070d33'], [.5, '#172463'], [.85, '#34428f'], [1, '#4a4a94']]);
  if (!dawn) { for (let i = 0; i < 150; i++) blob(g, S() * W, S() * 400, .7 + S() * 1.3, `rgba(255,255,255,${.4 + S() * .6})`); blob(g, 250, 190, 30, '#f4f0d8'); blob(g, 263, 182, 27, '#0b123c'); }
  const lit = dawn ? .06 : .36;
  const block = (x, w, top, tone) => { g.fillStyle = tone; g.fillRect(x, top, w, H - top); if (R() < .5) { g.fillRect(x + w * .3, top - 16, w * .4, 16); g.fillRect(x + w * .47, top - 44, 4, 30); }
    for (let yy = top + 10; yy < H - 8; yy += 15) for (let xx = x + 7; xx < x + w - 9; xx += 12) if (R() < lit) { g.fillStyle = R() < .8 ? '#ffd76a' : '#bfe0ff'; g.fillRect(xx, yy, 6, 8); } else if (dawn && R() < .3) { g.fillStyle = 'rgba(255,226,190,.35)'; g.fillRect(xx, yy, 6, 8); } };
  const far = dawn ? '#6a6aa6' : '#18225c', mid = dawn ? '#4a4878' : '#101844', near = dawn ? '#34304e' : '#0a0f2c';
  for (let x = -20; x < W; ) { const w = 50 + R() * 60; block(x, w, 250 + R() * 150, far); x += w + R() * 14; }
  // the spire tower (stepped crown and needle)
  { const x = 544, top = 150; g.save(); g.translate(0, 105); g.fillStyle = mid; g.fillRect(x - 46, 330, 92, H); g.fillRect(x - 34, 250, 68, 90); g.fillRect(x - 22, 200, 44, 60); g.fillRect(x - 10, top + 20, 20, 40); g.fillRect(x - 2, top - 40, 4, 64);
    for (let yy = 262; yy < H; yy += 15) for (let xx = x - 28; xx < x + 26; xx += 11) if (R() < lit + .1) { g.fillStyle = '#ffd76a'; g.fillRect(xx, yy, 5, 8); } if (!dawn) blob(g, x, top - 40, 4, '#ff5a4a'); g.restore(); }
  for (let x = -30; x < W; ) { const w = 70 + R() * 80; if (Math.abs(x + w / 2 - 544) > 110) block(x, w, 330 + R() * 130, mid); x += w + R() * 30; }
  for (let x = -10; x < W; ) { const w = 90 + R() * 90; block(x, w, 470 + R() * 110, near); x += w + R() * 10; }
  return LT.tex(c); }
// hanging scroll: an ink mountain, a red sun and a branch on cream paper with brocade bands (no text)
export function scrollTex() { const W = 256, H = 860, c = LT.canvas(W, H), g = c.getContext('2d'), R = rng(7);
  g.fillStyle = '#7d8a6a'; g.fillRect(0, 0, W, H); g.fillStyle = '#c9a85e'; g.fillRect(0, 96, W, 22); g.fillRect(0, H - 150, W, 22); g.fillStyle = '#efe6cf'; g.fillRect(26, 118, W - 52, H - 268);
  for (let i = 0; i < 40; i++) blob(g, R() * W, R() * H, 2 + R() * 3, 'rgba(255,255,255,.06)');
  blob(g, 170, 230, 30, '#cf3b2e');
  const mt = (y0, a, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(26, y0 + 120); for (let x = 26; x <= W - 26; x += 6) g.lineTo(x, y0 - a * Math.exp(-Math.pow((x - 128) / 60, 2)) + Math.sin(x * .13) * 5); g.lineTo(W - 26, y0 + 120); g.closePath(); g.fill(); };
  mt(470, 150, 'rgba(60,66,76,.45)'); mt(540, 90, 'rgba(40,44,52,.7)');
  g.strokeStyle = '#2c2622'; g.lineCap = 'round'; g.lineWidth = 5; g.beginPath(); g.moveTo(40, 690); g.quadraticCurveTo(120, 640, 200, 600); g.stroke(); g.lineWidth = 3; g.beginPath(); g.moveTo(120, 650); g.quadraticCurveTo(150, 600, 140, 570); g.stroke();
  for (let i = 0; i < 14; i++) blob(g, 60 + R() * 150, 580 + R() * 100, 5 + R() * 4, i % 2 ? '#e88aa8' : '#f6c0d0');
  return LT.tex(c); }
// paper tag with a red brush ring (the due date)
export function tagTex(seed = 1) { const W = 352, H = 192, c = LT.canvas(W, H), g = c.getContext('2d'), R = rng(seed * 13 + 2); LT.paper(g, 0, 0, W, H, { col: '#f4ecd6', seed: seed + 3 });
  g.strokeStyle = 'rgba(60,50,40,.28)'; g.lineWidth = 2; for (let i = 1; i < 7; i++) { g.beginPath(); g.moveTo(i * W / 7, 18); g.lineTo(i * W / 7, H - 18); g.stroke(); } g.beginPath(); g.moveTo(14, H / 2); g.lineTo(W - 14, H / 2); g.stroke();
  for (let i = 0; i < 14; i++) if (i !== 10) blob(g, (i % 7 + .5) * W / 7, i < 7 ? H * .28 : H * .74, 5, 'rgba(70,60,50,.45)');
  const cx = 3.5 * W / 7, cy = H * .74; g.strokeStyle = '#d02a2a'; g.lineCap = 'round';
  for (let k = 0; k < 2; k++) { g.lineWidth = 9 - k * 4; g.beginPath(); for (let a = 0; a <= 6.6; a += .15) { const r = 30 + Math.sin(a * 1.3 + k) * 3 + (R() - .5) * 1.5; g.lineTo(cx + Math.cos(a - 1) * r * 1.12, cy + Math.sin(a - 1) * r * .92); } g.stroke(); }
  return LT.tex(c); }
// abstract poster: flat colour shapes (no text)
export function posterTex(seed = 1) { const W = 384, H = 512, c = LT.canvas(W, H), g = c.getContext('2d'), R = rng(seed * 91 + 7), P = [['#e9dcc0', '#d8652e', '#2f4a7a', '#e2b23a', '#30343e'], ['#d9e2e6', '#c8413a', '#e6a23c', '#2c3e66', '#f2ead8']][seed % 2];
  g.fillStyle = P[0]; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 7; i++) { g.fillStyle = P[1 + i % 4]; g.beginPath(); const x = 60 + R() * 260, y = 70 + R() * 370, r = 34 + R() * 70; if (i % 3 === 0) g.rect(x - r, y - r * .6, r * 2, r * 1.2); else if (i % 3 === 1) g.arc(x, y, r, 0, 7); else { g.moveTo(x, y - r); g.lineTo(x + r, y + r); g.lineTo(x - r, y + r); g.closePath(); } g.fill(); }
  g.strokeStyle = P[4]; g.lineWidth = 6; g.beginPath(); g.moveTo(40, 420); g.bezierCurveTo(140, 300, 240, 480, 350, 330); g.stroke(); return LT.tex(c); }
// pizza box lid: kraft board with a printed red pizza roundel (no text)
export function pizzaTex() { const W = 256, c = LT.canvas(W, W), g = c.getContext('2d'); LT.paper(g, 0, 0, W, W, { col: '#c9a878', seed: 9 }); g.strokeStyle = '#b8342a'; g.lineWidth = 7; g.beginPath(); g.arc(128, 128, 78, 0, 7); g.stroke();
  g.lineWidth = 4; for (let i = 0; i < 4; i++) { const a = i * PI / 4; g.beginPath(); g.moveTo(128 - Math.cos(a) * 78, 128 - Math.sin(a) * 78); g.lineTo(128 + Math.cos(a) * 78, 128 + Math.sin(a) * 78); g.stroke(); }
  const R = rng(4); for (let i = 0; i < 12; i++) { const a = R() * 7, r = 20 + R() * 46; blob(g, 128 + Math.cos(a) * r, 128 + Math.sin(a) * r, 8, '#b8342a'); } g.strokeStyle = 'rgba(90,60,30,.5)'; g.lineWidth = 3; g.strokeRect(10, 10, W - 20, W - 20); return LT.tex(c); }
// rug: border bands and a diamond field in muted red, navy, ochre and cream
export function rugTex() { const W = 640, H = 512, c = LT.canvas(W, H), g = c.getContext('2d'), R = rng(31); g.fillStyle = '#8a4348'; g.fillRect(0, 0, W, H);
  [['#d9ceb4', 18], ['#34405e', 30], ['#b79a62', 52], ['#34405e', 62]].forEach(([col, d]) => { g.strokeStyle = col; g.lineWidth = 8; g.strokeRect(d, d, W - 2 * d, H - 2 * d); });
  for (let j = 0; j < 5; j++) for (let i = 0; i < 7; i++) { const x = 104 + i * 72, y = 96 + j * 80, s = (i + j) % 2 ? 26 : 34; g.fillStyle = ['#34405e', '#d9ceb4', '#b79a62'][(i * 2 + j) % 3]; g.beginPath(); g.moveTo(x, y - s); g.lineTo(x + s * .8, y); g.lineTo(x, y + s); g.lineTo(x - s * .8, y); g.closePath(); g.fill(); blob(g, x, y, 5, '#8a4348'); }
  for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${R() < .5 ? '255,240,220' : '30,20,20'},.07)`; g.fillRect(R() * W, R() * H, 2, 5); } return LT.tex(c); }

// ── materials ───────────────────────────────────────────────────────────────────────────────────────────────────────────
export function mats(ctx, ML) {
  const std = (name, o) => { const m = new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0, ...o }); m.name = name; return m; };
  const vc = (name, m) => { const c = m.clone(); c.vertexColors = true; c.name = name; return c; };
  const tt = tatamiTex(), pq = parquetTex();
  return {
    flat: std('flat', { roughness: .86, envMapIntensity: .8 }), gloss: std('gloss', { roughness: .3, envMapIntensity: 1.1 }), cloth: std('cloth', { roughness: .96, envMapIntensity: .6 }),
    metal: std('metal', { roughness: .36, metalness: .9, envMapIntensity: 1.2 }), leaf: std('leaf', { roughness: .7, envMapIntensity: .8 }),
    wood: vc('wood', M.wood({ col: '#c8a57a', boards: 8, tile: 1.2, worn: .1, seed: 4, n: 512, gap: .012 })), timber: vc('timber', M.timber('#b08a62', { tile: 1.1, worn: .15, seed: 5 })),
    plaster: ML ? vc('plaster', ML.plaster({ col: '#f3efea', tile: 2.4 })) : std('plaster', { roughness: .92 }),
    concrete: ML ? vc('concrete', ML.concrete({ col: '#a9a39a', tile: 3, joints: false })) : std('concrete', { roughness: .92, color: C('#a9a39a') }),
    brickTex: ML ? vc('brickTex', ML.brick({ col: '#96513e', mortar: '#b5a999', tile: 1.5 })) : std('brickTex', { roughness: .92, color: C('#96513e') }),
    brick: std('brick', { roughness: .9, envMapIntensity: .6 }),
    tatami: std('tatami', { map: tt.map, normalMap: tt.normalMap, roughness: .88, envMapIntensity: .7 }),
    parquet: std('parquet', { map: pq.map, normalMap: pq.normalMap, roughnessMap: pq.roughnessMap, roughness: 1, envMapIntensity: .9 }),
    // paper that lets light through: shoji, the paper lamps, the lamp shade (emissive, so they bloom a little)
    shoji: std('shoji', { roughness: .95, emissive: C('#ffe4dc'), emissiveIntensity: .42 }), lantern: std('lantern', { roughness: .95, emissive: C('#ffc890'), emissiveIntensity: 1.5 }),
    shade: std('shade', { roughness: .9, emissive: C('#ffa550'), emissiveIntensity: 1.9 }),
    glass: ML && ML.glass_clear ? (() => { const m = ML.glass_clear(ctx, { opacity: .1 }).clone(); m.envMapIntensity = .12; m.name = 'glass'; return m; })() : null,
  };
}

// ── props (Tokyo room) ─ every prop is built in its own frame: origin on the floor at its centre unless noted ─────────────
const WD = { red: '#8e5a40', dark: '#6b4632', pale: '#d9bb90', black: '#2e2622' };
// shoji in the XY plane, face toward +Z: frame, paper, kumiko lattice (nx × ny), a wooden kick board (kick = its height)
export function shoji(K, MT, x0, x1, y0, y1, z, { nx = 3, ny = 5, kick = .3, col = '#a97c56' } = {}) { const f = .035, d = .03, a = x0 + f, b = x1 - f, c = y0 + (kick ? kick : f), e = y1 - f;
  K.b(MT.timber, x0, x0 + f, y0, y1, z - d / 2, z + d / 2, col, .004); K.b(MT.timber, x1 - f, x1, y0, y1, z - d / 2, z + d / 2, col, .004); K.b(MT.timber, a, b, y1 - f, y1, z - d / 2, z + d / 2, col, .004); K.b(MT.timber, a, b, y0, y0 + f, z - d / 2, z + d / 2, col, .004);
  if (kick) { K.b(MT.wood, a, b, y0 + f, c - .02, z - .008, z + .008, tn(col, .92), .003); K.b(MT.timber, a, b, c - .025, c, z - d / 2, z + d / 2, col, .004); }
  K.b(MT.shoji, a, b, c, e, z - .004, z + .002, '#f6e6e0', .0015);
  for (let i = 1; i < nx; i++) { const x = a + (b - a) * i / nx; K.b(MT.timber, x - .006, x + .006, c, e, z, z + .012, tn(col, 1.05), .002); }
  for (let j = 1; j < ny; j++) { const y = c + (e - c) * j / ny; K.b(MT.timber, a, b, y - .006, y + .006, z, z + .012, tn(col, 1.05), .002); } }
export function zabuton(K, MT, col, s = .52, h = .085) { K.b(MT.cloth, -s / 2, s / 2, .004, h, -s / 2, s / 2, col, .04); K.sph(MT.cloth, .022, 0, h - .008, 0, tn(col, .7), 1, .5, 1, 10);
  for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) K.sph(MT.cloth, .018, a * (s / 2 - .02), h * .5, b * (s / 2 - .02), tn(col, 1.25), 1, 1, 1, 8); K.b(MT.cloth, -s / 2 + .05, s / 2 - .05, h - .004, h + .003, -.004, .004, tn(col, .8), .002); }
export function lowTable(K, MT, w = .84, d = .56, h = .33) { const c = WD.red; K.b(MT.wood, -w / 2, w / 2, h - .04, h, -d / 2, d / 2, c, .012); K.b(MT.wood, -w / 2 + .07, w / 2 - .07, h - .1, h - .04, -d / 2 + .07, d / 2 - .07, tn(c, .82), .006);
  for (const a of [-1, 1]) for (const b of [-1, 1]) K.b(MT.timber, a * (w / 2 - .09) - .035, a * (w / 2 - .09) + .035, 0, h - .04, b * (d / 2 - .09) - .035, b * (d / 2 - .09) + .035, tn(c, .9), .012); }
// tea set on a lacquer tray: cast-iron pot with spout and bail handle, three cups; origin = the table top
export function teaSet(K, MT) { K.b(MT.gloss, -.2, .2, 0, .016, -.14, .14, '#7a2a24', .008); K.b(MT.gloss, -.185, .185, .012, .02, -.125, .125, '#5a1c18', .004);
  const p = '#3d5a50'; K.lathe(MT.gloss, [[0, 0], [.05, 0], [.074, .02], [.08, .05], [.068, .082], [.04, .096], [0, .098]], -.06, .018, 0, p, 28); K.sph(MT.gloss, .012, -.06, .124, 0, tn(p, .7), 1, 1, 1, 10); K.lathe(MT.gloss, [[0, .096], [.036, .096], [.03, .108], [0, .114]], -.06, .018, 0, tn(p, .8), 20);
  K.tube(MT.gloss, [[.01, .06, 0], [.045, .075, 0], [.068, .108, 0]], .011, p, 8); K.tube(MT.metal, [[-.12, .09, 0], [-.115, .15, 0], [-.06, .185, 0], [-.005, .15, 0], [0, .09, 0]], .005, '#3a3026', 6);
  for (const [x, z, cc] of [[.1, .06, '#e9e2d0'], [.13, -.05, '#dfd6c0'], [.03, -.09, '#e9e2d0']]) { K.lathe(MT.gloss, [[0, 0], [.02, 0], [.03, .012], [.032, .05], [.028, .05], [.026, .016], [0, .012]], x, .018, z, cc, 18); K.cyl(MT.gloss, .026, .026, .003, x, .058, z, '#7c8a3a', 'y', 14); } }
// andon: a paper floor lamp in a wooden frame
export function andon(K, MT, h = .62, w = .24) { const c = WD.dark, a = w / 2; for (const x of [-1, 1]) for (const z of [-1, 1]) K.b(MT.timber, x * a - .013, x * a + .013, 0, h, z * a - .013, z * a + .013, c, .004);
  for (const y of [.1, h - .03]) { K.b(MT.timber, -a, a, y, y + .022, -a - .011, -a + .011, c, .003); K.b(MT.timber, -a, a, y, y + .022, a - .011, a + .011, c, .003); K.b(MT.timber, -a - .011, -a + .011, y, y + .022, -a, a, c, .003); K.b(MT.timber, a - .011, a + .011, y, y + .022, -a, a, c, .003); }
  K.b(MT.lantern, -a + .008, a - .008, .12, h - .03, -a + .008, a - .008, '#fff0d8', .004); K.b(MT.timber, -a - .02, a + .02, h, h + .02, -a - .02, a + .02, c, .006);
  for (const y of [.28, .44]) { K.b(MT.timber, -a, a, y, y + .008, a - .003, a + .006, c, .002); K.b(MT.timber, a - .003, a + .006, y, y + .008, -a, a, c, .002); K.b(MT.timber, -a - .006, -a + .003, y, y + .008, -a, a, c, .002); } }
// tansu: a small chest of drawers with iron pulls and corner plates; origin = floor, back centre, front toward +Z
export function tansu(K, MT, w = .82, h = .72, d = .38) { const c = '#8a5a3c'; K.b(MT.wood, -w / 2, w / 2, .03, h, 0, d, c, .008); K.b(MT.wood, -w / 2 + .02, w / 2 - .02, 0, .03, .02, d - .02, tn(c, .6), .004); K.b(MT.wood, -w / 2 - .012, w / 2 + .012, h, h + .022, -.005, d + .012, tn(c, 1.1), .006);
  const rows = [[.05, .26, 1], [.28, .48, 2], [.5, h - .02, 2]]; for (const [y0, y1, n] of rows) for (let i = 0; i < n; i++) { const x0 = -w / 2 + .025 + i * (w - .05) / n, x1 = x0 + (w - .05) / n - .012, xm = (x0 + x1) / 2, ym = (y0 + y1) / 2;
      K.b(MT.wood, x0, x1, y0, y1, d, d + .014, tn(c, 1.06 - i * .08), .005); K.tube(MT.metal, [[xm - .05, ym + .012, d + .016], [xm - .04, ym - .014, d + .03], [xm + .04, ym - .014, d + .03], [xm + .05, ym + .012, d + .016]], .005, '#2c2a2c', 6);
      for (const s of [-1, 1]) K.b(MT.metal, xm + s * (x1 - x0) / 2 - (s > 0 ? .03 : 0), xm + s * (x1 - x0) / 2 + (s < 0 ? .03 : 0), y1 - .03, y1, d + .012, d + .018, '#34322f', .002); } }
// bonsai in a glazed tray: a bent trunk and clumps of needles; origin = the surface it stands on
export function bonsai(K, MT, seed = 3) { const R = rng(seed * 17 + 1); K.b(MT.gloss, -.13, .13, .012, .07, -.085, .085, '#3f5d7a', .012); K.b(MT.gloss, -.1, .1, 0, .014, -.06, .06, '#30485e', .004); K.b(MT.flat, -.115, .115, .064, .074, -.07, .07, '#4a3a2a', .004);
  K.tube(MT.flat, [[-.02, .07, 0], [-.03, .15, .01], [.03, .22, 0], [.02, .3, -.01], [.07, .36, 0]], .017, '#5a4332', 8); K.tube(MT.flat, [[.0, .2, 0], [-.07, .25, .02], [-.12, .27, .02]], .01, '#5a4332', 6);
  for (const [x, y, z, r] of [[.07, .39, 0, .085], [-.12, .29, .02, .065], [.0, .34, -.02, .06], [.13, .33, .02, .05]]) for (let i = 0; i < 5; i++) K.sph(MT.leaf, r * (.55 + R() * .3), x + (R() - .5) * r, y + (R() - .5) * r * .5, z + (R() - .5) * r, ['#4f7d3c', '#3d6a34', '#6a9648'][i % 3], 1, .62, 1, 10); }
// daruma doll: a red weighted doll with a cream face (two dots for eyes, no lettering)
export function daruma(K, MT, s = 1) { const k = K.sub(0, 0, 0, 0, s); k.lathe(MT.gloss, [[0, 0], [.05, 0], [.072, .03], [.078, .075], [.066, .12], [.036, .15], [0, .155]], 0, 0, 0, '#c2302a', 28); k.sph(MT.flat, .05, 0, .094, .046, '#f1e4c8', 1, .9, .6, 14);
  for (const x of [-.02, .02]) k.sph(MT.gloss, .01, x, .102, .074, '#1e1a18', 1, 1, .5, 8); k.b(MT.gloss, -.03, .03, .034, .044, .068, .076, '#e2b23a', .003); }
// ikebana: a shallow bowl, one flowering branch, two leaves and a low flower; origin = the surface
export function ikebana(K, MT) { K.lathe(MT.gloss, [[0, 0], [.07, 0], [.13, .03], [.135, .04], [.125, .04], [.066, .012], [0, .012]], 0, 0, 0, '#2f3d4a', 28); K.cyl(MT.metal, .03, .03, .02, .02, .022, 0, '#4a4a4a', 'y', 12);
  const br = [[.02, .02, 0], [.0, .22, .01], [-.08, .4, .0], [-.06, .58, .02], [-.16, .72, .0]]; K.tube(MT.flat, br, .008, '#4a3628', 6); K.tube(MT.flat, [[-.05, .34, .005], [.06, .46, .0], [.1, .56, .01]], .006, '#4a3628', 6);
  const R = rng(19); for (const [x, y, z] of [[-.08, .4, 0], [-.06, .58, .02], [-.16, .72, 0], [.06, .46, 0], [.1, .56, .01], [-.11, .66, .01], [0, .5, .01]]) for (let i = 0; i < 4; i++) K.sph(MT.flat, .017 + R() * .012, x + (R() - .5) * .07, y + (R() - .5) * .06, z + (R() - .5) * .05, i % 2 ? '#f7c3d6' : '#ee92b4', 1, 1, 1, 8);
  for (const [a, l] of [[.5, .3], [-.45, .24]]) { const g = new THREE.SphereGeometry(1, 10, 8).scale(.03, l / 2, .008).translate(0, l / 2, 0).rotateZ(-a).translate(.03, .02, 0); K.add(MT.leaf, g, '#4c7a3a'); }
  K.tube(MT.leaf, [[.04, .02, .02], [.07, .12, .04], [.09, .17, .05]], .004, '#4c7a3a', 5); K.sph(MT.flat, .028, .09, .18, .05, '#f3ead8', 1, .7, 1, 10); K.sph(MT.flat, .011, .09, .192, .05, '#e2b23a', 1, 1, 1, 8); }
// round paper pendant lantern on a cord; origin = the ceiling point
export function pendant(K, MT, drop = .5, r = .2) { const y = -drop - r * .8; K.cyl(MT.flat, .004, .004, drop, 0, -drop / 2, 0, '#2c2622', 'y', 6); K.cyl(MT.timber, .03, .03, .012, 0, -.006, 0, WD.dark, 'y', 12);
  K.sph(MT.lantern, r, 0, y, 0, '#fff2dc', 1, .8, 1, 24); for (let i = -3; i <= 3; i++) { const yy = i * r * .2, rr = Math.sqrt(Math.max(0, 1 - Math.pow(yy / (r * .8), 2))) * r + .002; K.add(MT.flat, new THREE.TorusGeometry(rr, .0035, 5, 28).rotateX(PI / 2).translate(0, y + yy, 0), '#b99a70'); }
  for (const s of [-1, 1]) K.cyl(MT.timber, r * .32, r * .32, .016, 0, y + s * r * .78, 0, WD.dark, 'y', 16); }
// hibachi: a round glazed brazier with a rim, ash and two iron chopsticks
export function hibachi(K, MT) { K.lathe(MT.gloss, [[0, 0], [.13, 0], [.19, .06], [.2, .2], [.185, .25], [.2, .262], [.17, .262], [.165, .23], [0, .22]], 0, 0, 0, '#e4e0d4', 32); K.add(MT.gloss, new THREE.TorusGeometry(.193, .012, 8, 32).rotateX(PI / 2).translate(0, .13, 0), '#3d5f8a');
  K.cyl(MT.flat, .165, .165, .01, 0, .235, 0, '#a9a49a', 'y', 24); for (const s of [-1, 1]) K.cyl(MT.metal, .003, .003, .2, .05 + s * .012, .3, .03, '#3a3632', 'y', 5); for (const [x, z] of [[-.04, 0], [.0, -.05], [-.07, .05]]) K.sph(MT.flat, .022, x, .246, z, '#2a2624', 1, .7, 1, 8); }

// ── props (New York room) ────────────────────────────────────────────────────────────────────────────────────────────────
// sofa: origin = floor, back centre, seat toward +Z. Two seat cushions, two back cushions, rolled arms, feet, two throw pillows
export function sofa(K, MT, w = 1.62, col = '#3b5194') { const d = .86, a = w / 2, c1 = tn(col, 1), c2 = tn(col, 1.14), c3 = tn(col, .82);
  K.b(MT.cloth, -a + .1, a - .1, .1, .3, .08, d - .02, c3, .04); K.b(MT.cloth, -a + .04, a - .04, .1, .84, 0, .2, c1, .07);
  for (const s of [-1, 1]) { K.b(MT.cloth, s * a - (s > 0 ? .2 : 0), s * a + (s < 0 ? .2 : 0), .1, .6, .0, d, c1, .09); K.cyl(MT.cloth, .1, .1, d - .06, s * (a - .1), .58, d / 2, c2, 'z', 18);
    K.b(MT.cloth, s * (w / 4 - .05) - (w / 4 - .13), s * (w / 4 - .05) + (w / 4 - .13), .28, .44, .16, d - .01, c2, .06); K.b(MT.cloth, s * (w / 4 - .05) - (w / 4 - .14), s * (w / 4 - .05) + (w / 4 - .14), .42, .86, .14, .32, s > 0 ? c1 : c2, .08); }
  for (const x of [-a + .1, a - .1]) for (const z of [.08, d - .08]) K.lathe(MT.wood, [[0, 0], [.022, 0], [.034, .1], [0, .1]], x, 0, z, '#5a3a28', 10);
  const pil = (x, ry, c) => { const k = K.sub(x, .56, .38, ry); k.add(MT.cloth, G.rbox(.4, .38, .13, .06, 2).rotateX(-.35), c); };
  pil(-a + .36, .35, '#d9a53a'); pil(a - .4, -.3, '#c0553a'); }
// floor lamp: weighted base, brass pole with a joint, a glowing fabric shade; returns the height of the shade centre. Origin = floor under the pole
export function floorLamp(K, MT, h = 1.98) { const br = '#d8b464'; K.lathe(MT.metal, [[0, 0], [.15, 0], [.155, .012], [.06, .03], [.02, .05], [0, .05]], 0, 0, 0, br, 28); K.cyl(MT.metal, .012, .012, h - .3, 0, (h - .3) / 2 + .03, 0, br, 'y', 10);
  K.sph(MT.metal, .022, 0, h * .55, 0, br, 1, 1, 1, 10); K.sph(MT.metal, .02, 0, h - .27, 0, br, 1, 1, 1, 10);
  K.add(MT.shade, new THREE.CylinderGeometry(.15, .23, .3, 32, 1, true).translate(0, h - .15, 0), '#ffe9c8'); K.add(MT.shade, new THREE.CylinderGeometry(.148, .228, .3, 32, 1, true).scale(-1, 1, 1).translate(0, h - .15, 0), '#fff2d8');
  for (const [y, r] of [[h, .152], [h - .3, .232]]) K.add(MT.metal, new THREE.TorusGeometry(r, .005, 6, 32).rotateX(PI / 2).translate(0, y, 0), br);
  K.cyl(MT.metal, .003, .003, .16, .06, h - .38, 0, br, 'y', 5); K.sph(MT.metal, .009, .06, h - .46, 0, br, 1, 1, 1, 8); return h - .15; }
// cast-iron radiator: n sections, feet, valve and a pipe into the floor; origin = floor, centre, front toward +Z
export function radiator(K, MT, n = 9) { const c = '#b8bbc0', p = .082, x0 = -(n - 1) * p / 2;
  for (let i = 0; i < n; i++) { const x = x0 + i * p; K.b(MT.gloss, x - .034, x + .034, .09, .7, -.07, .07, i % 2 ? c : tn(c, .93), .03); K.b(MT.gloss, x - .02, x + .02, .13, .66, -.074, .074, tn(c, 1.06), .018); }
  for (const y of [.15, .64]) K.cyl(MT.gloss, .03, .03, (n - 1) * p, 0, y, 0, tn(c, .85), 'x', 12);
  for (const x of [x0, -x0]) { K.b(MT.gloss, x - .03, x + .03, 0, .1, -.06, .06, tn(c, .8), .012); }
  const vx = -x0 + .07; K.cyl(MT.metal, .016, .016, .1, vx - .02, .15, 0, '#b08a4a', 'x', 10); K.cyl(MT.metal, .03, .026, .05, vx + .03, .19, 0, '#2c2c30', 'y', 12); K.cyl(MT.metal, .014, .014, .16, vx + .03, .08, 0, '#8a6a44', 'y', 10); K.cyl(MT.metal, .03, .03, .01, vx + .03, .005, 0, '#8a6a44', 'y', 12); }
// bookshelf: origin = floor, back centre, front toward +Z; shelves full of books without titles (coloured spines with bands), some leaning, some lying
export function bookshelf(K, MT, w = .74, h = 1.62, d = .29, seed = 5) { const c = '#7a5236', R = rng(seed * 53 + 9), a = w / 2, COL = ['#a8483c', '#3f5f8e', '#d9b25a', '#4f7a5c', '#e6dcc6', '#6a4a7a', '#c97a3c', '#2f3a52', '#b9b3a6'];
  K.b(MT.wood, -a, -a + .028, 0, h, 0, d, c, .006); K.b(MT.wood, a - .028, a, 0, h, 0, d, c, .006); K.b(MT.wood, -a, a, 0, h, 0, .014, tn(c, .7), .003); K.b(MT.wood, -a - .012, a + .012, h, h + .028, -.004, d + .012, tn(c, 1.1), .008); K.b(MT.wood, -a + .028, a - .028, 0, .07, .01, d - .015, tn(c, .75), .004);
  const ys = [.07, .46, .84, 1.22]; for (const y of ys) { K.b(MT.wood, -a + .02, a - .02, y, y + .024, .01, d - .004, tn(c, 1.05), .004); let x = -a + .04; const lay = R() < .4;
    while (x < a - .1) { const bw = .024 + R() * .03, bh = .2 + R() * .1, bd = .17 + R() * .06, col = COL[Math.floor(R() * COL.length)];
      if (lay && x > a - .34) { for (let i = 0; i < 3; i++) { const l = .2 + R() * .04; K.b(MT.flat, a - .05 - l, a - .05, y + .024 + i * .036, y + .058 + i * .036, d - .22, d - .03, COL[Math.floor(R() * COL.length)], .005); } break; }
      if (R() < .12) { x += .03 + R() * .04; continue; }
      const lean = R() < .1 ? .16 : 0, k = K.sub(x + bw / 2, y + .024, d - .03 - bd / 2); const g = G.rbox(bw, bh, bd, .004, 1).translate(0, bh / 2, 0); if (lean) g.rotateZ(-lean); k.add(MT.flat, g, col);
      if (!lean) { k.b(MT.flat, -bw / 2 - .0006, bw / 2 + .0006, bh * .72, bh * .8, bd / 2 - .02, bd / 2 + .0012, tn(col, 1.5), .0015); k.b(MT.flat, -bw / 2 + .003, bw / 2 - .003, bh - .004, bh + .0005, -bd / 2 + .004, bd / 2 - .004, '#efe7d6', .001); }
      x += bw + .002 + lean * .2; } } }
export function mug(K, MT, col = '#f1ede4', band = '#3f5f9e') { K.lathe(MT.gloss, [[0, 0], [.036, 0], [.04, .008], [.04, .092], [.035, .092], [.034, .014], [0, .012]], 0, 0, 0, col, 24); K.cyl(MT.gloss, .0408, .0408, .022, 0, .05, 0, band, 'y', 24);
  K.add(MT.gloss, new THREE.TorusGeometry(.026, .007, 8, 16, PI).rotateZ(-PI / 2).translate(.04, .05, 0), col); K.cyl(MT.gloss, .034, .034, .003, 0, .08, 0, '#4a2e1e', 'y', 20); }
export function pizzaBox(K, MT, lidMat, s = .33) { K.b(MT.flat, -s / 2, s / 2, 0, .042, -s / 2, s / 2, '#c2a074', .004); K.b(MT.flat, -s / 2 - .002, s / 2 + .002, .03, .046, -s / 2 - .002, s / 2 + .002, '#cdae82', .003);
  K.add(lidMat, new THREE.PlaneGeometry(s - .01, s - .01).rotateX(-PI / 2).translate(0, .0468, 0)); }
// side table: round top, shelf, three turned legs; origin = floor centre; returns the top height
export function sideTable(K, MT, r = .27, h = .5) { const c = '#8a5c3a'; K.cyl(MT.wood, r, r, .028, 0, h - .014, 0, c, 'y', 32); K.cyl(MT.wood, r - .03, r - .04, .02, 0, h - .036, 0, tn(c, .8), 'y', 32); K.cyl(MT.wood, r * .7, r * .7, .018, 0, .16, 0, tn(c, .9), 'y', 24);
  for (let i = 0; i < 3; i++) { const a = i * TAU / 3 + .5; K.lathe(MT.wood, [[0, 0], [.014, 0], [.02, .16], [.026, h - .06], [.03, h - .03], [0, h - .03]], Math.cos(a) * (r - .07), 0, Math.sin(a) * (r - .07), tn(c, .9), 10); } return h; }
// potted plant: terracotta pot with a saucer, upright sword leaves in two greens (kind 'sword') or broad drooping leaves on stems (kind 'broad')
export function plant(K, MT, { h = .7, r = .13, kind = 'sword', seed = 1, pot = '#b9603c' } = {}) { const R = rng(seed * 71 + 3), ph = r * 1.5;
  K.lathe(MT.flat, [[0, 0], [r * .7, 0], [r * .98, ph * .86], [r * 1.08, ph * .88], [r * 1.08, ph], [r * .9, ph], [r * .88, ph * .9], [0, ph * .88]], 0, .012, 0, pot, 24); K.cyl(MT.flat, r * .95, r * .8, .014, 0, .007, 0, tn(pot, .8), 'y', 20); K.cyl(MT.flat, r * .88, r * .88, .01, 0, ph * .9, 0, '#3a2c22', 'y', 16);
  const n = kind === 'sword' ? 9 : 7; for (let i = 0; i < n; i++) { const a = i / n * TAU + R(), l = h * (.55 + R() * .45), tilt = kind === 'sword' ? .1 + R() * .28 : .5 + R() * .5, col = ['#4f8040', '#3c6a36', '#6e9a4a'][i % 3];
    if (kind === 'sword') { K.add(MT.leaf, new THREE.SphereGeometry(1, 8, 8).scale(.036, l / 2, .008).translate(0, l / 2, 0).rotateZ(-tilt).rotateY(a).translate(Math.cos(a) * .03, ph * .9, -Math.sin(a) * .03), col); }
    else { const tip = [Math.cos(a) * Math.sin(tilt) * l, ph + Math.cos(tilt) * l, -Math.sin(a) * Math.sin(tilt) * l]; K.tube(MT.leaf, [[0, ph * .9, 0], [tip[0] * .4, ph + (tip[1] - ph) * .7, tip[2] * .4], tip], .006, '#4a6a34', 5);
      K.add(MT.leaf, new THREE.SphereGeometry(1, 10, 8).scale(.085, .012, .12).rotateZ(-.5).rotateY(a).translate(tip[0] * 1.08, tip[1] - .02, tip[2] * 1.08), col); } } }
export function bookStack(K, MT, n = 5, seed = 2) { const R = rng(seed * 29 + 5), COL = ['#a8483c', '#3f5f8e', '#d9b25a', '#4f7a5c', '#6a4a7a', '#e6dcc6']; let y = 0; for (let i = 0; i < n; i++) { const w = .2 + R() * .06, d = .26 + R() * .05, t = .028 + R() * .022, k = K.sub((R() - .5) * .03, y, (R() - .5) * .03, (R() - .5) * .5);
    k.b(MT.flat, -w / 2, w / 2, 0, t, -d / 2, d / 2, COL[Math.floor(R() * COL.length)], .004); k.b(MT.flat, -w / 2 + .004, w / 2 + .001, .004, t - .004, -d / 2 + .004, d / 2 - .004, '#efe7d6', .002); y += t; } return y; }
// framed picture on a wall, face toward +Z; origin = centre of the back
export function frame(K, MT, picMat, w, h, col = '#2e2a28') { const f = .028; K.b(MT.wood, -w / 2, w / 2, -h / 2, h / 2, 0, .012, tn(col, .8), .003); for (const s of [-1, 1]) { K.b(MT.wood, s * (w / 2 - f / 2) - f / 2, s * (w / 2 - f / 2) + f / 2, -h / 2, h / 2, 0, .03, col, .005); K.b(MT.wood, -w / 2, w / 2, s * (h / 2 - f / 2) - f / 2, s * (h / 2 - f / 2) + f / 2, 0, .03, col, .005); }
  K.add(picMat, new THREE.PlaneGeometry(w - f * 2, h - f * 2).translate(0, 0, .0135)); }
