// props/calendar.js: the tear-off pregnancy calendar (the film's carrier object), in three sizes.
// build(ctx, o) → { group, set({ n, from, flip, cross, glow, extraN, extraCross }), anchors: { face, normal, top, pageW, pageH, extraFace }, block }   (the group is NOT added to the scene)
//   o.kind  'board' (default): street notice board 2.9 m tall, 1.5 m wide (posts, plank panel with nails, worn painted rails, small tiled roof) carrying a 1.02 × 1.36 m block.
//                              Origin = ground, centre of the board; the face looks toward +Z. o.extra = number → a small blue block (60 %) hangs at the lower right (o.extraSide: 'left').
//           'wall': the block alone, 0.55 × 0.75 m. Origin = centre of the block's back (put it on a wall, face toward +Z); a soft contact shadow behind it (o.shadow: false = none).
//           'hand': the block alone, 0.26 × 0.34 m. Origin = centre of the back.
//   o.col   colour of the top band (red '#d8323a' Japan, blue '#2f5fc4' New York); o.n first number (default 10).
//   set({ n })                    the number on the page (n: null = a page with a red heart)
//   set({ n: 6, from: 5, flip })  flip 0…1: the top page (showing `from`) lifts on its hinge, tears off and flies away, the page below shows n. flip 0 = `from` at rest, 1 = n at rest.
//   set({ cross })                0…1 paints a red cross over the page (two brush strokes, one after the other)
//   set({ glow })                 0…1 lets the page shine a little (emissive)
//   set({ extraN, extraCross })   the small extra block of the board (default: o.extra, crossed out)
//   anchors (group-local, metres): face = centre of the page, normal = [0, 0, 1], top = hinge line centre, pageW / pageH = page size, extraFace = centre of the extra page.
// Everything is a pure function of the values passed to set() (no clock inside). Digits use the caption font core/Montserrat.ttf with rounded strokes.
// demo(ctx): ?m=props/calendar, t = 0 the board, 1 the wall and hand sizes (blue mid-flip, red heart, crossed), 2 the board close during a flip.
import * as THREE from 'three';
import * as M from '../kit/mat.js';

const { G } = M, PI = Math.PI, C = h => new THREE.Color(h);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = t => { t = clamp(t); return t * t * (3 - 2 * t); };
const SIZES = { board: { W: 1.02, H: 1.36, T: .1 }, wall: { W: .55, H: .75, T: .05 }, hand: { W: .26, H: .34, T: .024 } };
let fontP = null;
const font = () => fontP ??= (async () => { try { const f = new FontFace('SZCal', `url(${new URL('../core/Montserrat.ttf', import.meta.url).href})`, { weight: '100 900' }); await f.load(); document.fonts.add(f); } catch (e) { console.warn('calendar: font', e); } })();
const rnd = seed => { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const cvs = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const tex = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };

// the page: white paper, one huge number (about 70 % of the page), a thin red rule on top; n = null → a heart
function drawPage(c, n, seed = 1) {
  const g = c.getContext('2d'), w = c.width, h = c.height, R = rnd(seed * 31 + 7);
  g.fillStyle = '#f6f1e6'; g.fillRect(0, 0, w, h);
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(120,100,80,.16)'); gr.addColorStop(.12, 'rgba(120,100,80,0)'); gr.addColorStop(.85, 'rgba(120,100,80,0)'); gr.addColorStop(1, 'rgba(120,100,80,.12)');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${R() < .5 ? '90,70,50' : '255,255,255'},${.03 + R() * .05})`; g.fillRect(R() * w, R() * h, 1 + R() * 3, 1 + R() * 2); }
  g.fillStyle = '#d8323a'; g.fillRect(w * .08, h * .055, w * .84, h * .012); g.fillStyle = 'rgba(60,40,40,.35)'; g.fillRect(w * .08, h * .93, w * .84, h * .006);
  if (n === null || n === undefined) {
    const s = w * .32, cx = w / 2, cy = h * .47; g.fillStyle = '#d8323a'; g.beginPath(); g.moveTo(cx, cy + s * .95);
    g.bezierCurveTo(cx - s * 1.9, cy - s * .2, cx - s * .85, cy - s * 1.35, cx, cy - s * .45); g.bezierCurveTo(cx + s * .85, cy - s * 1.35, cx + s * 1.9, cy - s * .2, cx, cy + s * .95); g.fill();
    g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(cx - s * .55, cy - s * .45, s * .22, s * .13, -.6, 0, 7); g.fill(); return;
  }
  const txt = String(n); let size = h * .74; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round';
  const fit = () => { g.font = `900 ${size}px SZCal, "Segoe UI", Arial, sans-serif`; return g.measureText(txt); };
  let m = fit(); const maxW = w * .76, maxH = h * .56; let tw = m.width, th = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
  size *= Math.min(maxW / tw, maxH / th); m = fit();
  const y = h * .52 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2;
  g.fillStyle = g.strokeStyle = '#3a1519'; g.lineWidth = size * .045; g.strokeText(txt, w / 2, y); g.fillText(txt, w / 2, y);
  // dry ink: a few light specks inside the digits
  g.globalCompositeOperation = 'source-atop'; for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(255,235,225,${.03 + R() * .07})`; g.fillRect(R() * w, R() * h, 1 + R() * 5, 1 + R() * 2); } g.globalCompositeOperation = 'source-over';
}
// the painted cross (alpha canvas): two brush strokes drawn one after the other
function drawCross(c, u) {
  const g = c.getContext('2d'), w = c.width, h = c.height; g.clearRect(0, 0, w, h); if (u <= 0) return;
  const st = [[.15, .13, .86, .88], [.87, .12, .13, .89]];
  st.forEach((s, i) => { const k = clamp(u * 2 - i); if (k <= 0) return; const R = rnd(40 + i), x0 = s[0] * w, y0 = s[1] * h, x1 = x0 + (s[2] * w - x0) * k, y1 = y0 + (s[3] * h - y0) * k;
    g.lineCap = 'round'; g.strokeStyle = '#d42a2e'; g.lineWidth = w * .115; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2 + w * .03 * (i ? -1 : 1), (y0 + y1) / 2, x1, y1); g.stroke();
    g.strokeStyle = '#b81f26'; g.lineWidth = w * .012; for (let j = 0; j < 5; j++) { const o = (R() - .5) * w * .09; g.globalAlpha = .5; g.beginPath(); g.moveTo(x0 + o, y0 - o * .6); g.lineTo(x1 + o, y1 - o * .6); g.stroke(); }
    g.globalAlpha = 1; g.globalCompositeOperation = 'destination-out'; g.lineWidth = w * .006;
    for (let j = 0; j < 7; j++) { const o = (R() - .5) * w * .1, a = .25 + R() * .5; g.beginPath(); g.moveTo(x0 + (x1 - x0) * a + o, y0 + (y1 - y0) * a - o * .6); g.lineTo(x1 + o, y1 - o * .6); g.stroke(); }
    g.globalCompositeOperation = 'source-over'; });
}

// one tear-off block. Origin = centre of the back; returns { group, set, face, top, pw, ph }
function makeBlock(ctx, W, H, T, col, n0, seed = 1) {
  const g = new THREE.Group(), R = rnd(seed * 97 + 5);
  const bandH = H * .2, pw = W * .93, ph = H * .775, hingeY = H / 2 - bandH + H * .005, zF = T;
  // backing card
  const card = G.mesh(G.rbox(W * 1.035, H * 1.02, T * .14, T * .05), M.matte('#8d8377', .9), 0, -H * .004, T * .07); g.add(card);
  // the stack of pages: slabs with small offsets, the edges show the sheets
  const edgeT = tex((() => { const c = cvs(64, 256), x = c.getContext('2d'), Q = rnd(seed + 3); x.fillStyle = '#ece6da'; x.fillRect(0, 0, 64, 256);
    for (let i = 0; i < 256; i += 2) { x.fillStyle = `rgba(110,100,95,${.10 + Q() * .3})`; x.fillRect(0, i, 64, 1); } return c; })());
  const sideM = new THREE.MeshStandardMaterial({ map: edgeT, roughness: .9, envMapIntensity: .6 }), frontM = new THREE.MeshStandardMaterial({ color: C('#efeadf'), roughness: .9, envMapIntensity: .6 });
  const edgeT2 = edgeT.clone(); edgeT2.rotation = PI / 2; edgeT2.center.set(.5, .5); edgeT2.needsUpdate = true;
  const sideM2 = new THREE.MeshStandardMaterial({ map: edgeT2, roughness: .9, envMapIntensity: .6 });
  const NS = 5, z0 = T * .14, st = (zF - z0) / NS, stackH = H - bandH * .45;
  for (let i = 0; i < NS; i++) { const k = i === NS - 1 ? 0 : 1, sl = new THREE.Mesh(new THREE.BoxGeometry(W * (.955 + R() * .012 * k), stackH - (NS - 1 - i) * H * .004, st), [sideM, sideM, sideM2, sideM2, frontM, frontM]);
    sl.position.set((R() - .5) * W * .012 * k, -H / 2 + stackH / 2 + H * .012 + (R() - .5) * H * .006 * k, z0 + st * (i + .5)); sl.castShadow = sl.receiveShadow = true; g.add(sl); }
  // top band (painted card folded over the top) with a lighter lower lip, two holes and two metal rings
  const bandM = new THREE.MeshStandardMaterial({ color: C(col).multiplyScalar(.82), roughness: .42, envMapIntensity: .9 });
  const band = G.mesh(G.rbox(W * 1.0, bandH, T * .96 + W * .012, Math.min(.012, T * .12)), bandM, 0, H / 2 - bandH / 2, (T * .96 + W * .012) / 2 + T * .05); g.add(band);
  const lip = G.mesh(G.rbox(W * 1.0, bandH * .09, W * .008, .002), new THREE.MeshStandardMaterial({ color: C(col).lerp(C('#ffffff'), .55), roughness: .5 }), 0, H / 2 - bandH + bandH * .07, T + W * .016); g.add(lip);
  const ringR = bandH * .5, tubeR = Math.max(.0025, W * .016), steel = M.steel(.22), hole = new THREE.MeshStandardMaterial({ color: C('#1a1012'), roughness: .9 });
  for (const sx of [-1, 1]) { const x = sx * W * .24, yc = H / 2 - bandH * .08, zc = T * .5;
    const ring = G.mesh(new THREE.TorusGeometry(Math.max(ringR, T * .62), tubeR, 12, 40), steel, x, yc, zc, 0, PI / 2, 0); g.add(ring);
    const hd = G.mesh(new THREE.CylinderGeometry(tubeR * 2.1, tubeR * 2.1, .002, 20), hole, x, yc - Math.sqrt(Math.max(1e-6, Math.max(ringR, T * .62) ** 2 - (T * .56) ** 2)), T + W * .0125, PI / 2, 0, 0); g.add(hd);
    const ey = G.mesh(new THREE.TorusGeometry(tubeR * 2.3, tubeR * .5, 8, 20), steel, x, hd.position.y, T + W * .013); g.add(ey); }
  // pages: `under` lies on the stack and shows n; `top` shows n (rest) or `from` (while it flips); the cross lies on the top page
  const NX = 14, NY = 20, CW = 512, CH = Math.round(512 * ph / pw);
  const mk = alpha => { const c = cvs(CW, CH), t = tex(c), geo = new THREE.PlaneGeometry(pw, ph, NX, NY);
    const mat = alpha ? new THREE.MeshStandardMaterial({ map: t, alphaTest: .35, roughness: .55, side: THREE.DoubleSide, envMapIntensity: .7 })
      : new THREE.MeshStandardMaterial({ map: t, roughness: .88, side: THREE.DoubleSide, envMapIntensity: .6, emissive: C('#ffffff'), emissiveMap: t, emissiveIntensity: 0 });
    const m = new THREE.Mesh(geo, mat); m.castShadow = !alpha; m.receiveShadow = true; g.add(m); return { c, t, geo, mat, m }; };
  const under = mk(false), top = mk(false), cross = mk(true);
  // page shape: s = -.5….5 across, v = 0 (hinge) … 1 (bottom); u = flip; off = offset along z before the deformation
  const _e = new THREE.Euler(), _q = new THREE.Quaternion(), _v = new THREE.Vector3();
  function shape(P, u, off) {
    const a = ease(u / .5), b = ease((u - .42) / .58), row = [[0, 0]], N = NY * 4; let y = 0, z = 0;
    for (let i = 1; i <= N; i++) { const v = i / N, th = a * 2.25 * Math.pow(v, .7) + a * (1 - a) * 1.2 * v; y -= Math.cos(th) * ph / N; z += Math.sin(th) * ph / N; row.push([y, z]); }
    const sc = 1 - ease((u - .82) / .18); _q.setFromEuler(_e.set(-b * 1.3, b * .5, b * 1.1));
    for (let j = 0, k = 0; j <= NY; j++) for (let i = 0; i <= NX; i++, k++) { const s = i / NX - .5, v = j / NY, r = row[j * 4];
      const d = clamp(((s + .5) + v - 1.42) / .58), bow = Math.sin(PI * v) * W * .012 * (1 - a) + Math.cos(PI * s) * W * .004;
      let x = s * pw - W * .03 * d * d, yy = r[0] + W * .05 * d * d * (1 - a), zz = r[1] + off + bow + W * .15 * d * d * (1 - a * .5);
      if (b > 0) { _v.set(x, yy + ph * .5, zz).applyQuaternion(_q).multiplyScalar(sc); x = _v.x + b * W * .95; yy = _v.y - ph * .5 + b * b * H * 1.25; zz = _v.z + b * W * .9; }
      P.setXYZ(k, x, hingeY + yy, zF + W * .002 + zz); }
    P.needsUpdate = true;
  }
  const S = { n: n0, from: undefined, flip: 0, cross: 0, glow: 0 }, drawn = { under: NaN, top: NaN, cross: -1, flip: -1 };
  const key = v => v === null || v === undefined ? 'h' : String(v);
  function apply() {
    const fl = clamp(S.flip ?? 0), moving = fl > 0 && fl < 1, topN = (S.from !== undefined && fl < 1) ? S.from : S.n;
    if (drawn.under !== key(S.n)) { drawPage(under.c, S.n, seed); under.t.needsUpdate = true; drawn.under = key(S.n); }
    if (drawn.top !== key(topN)) { drawPage(top.c, topN, seed + 1); top.t.needsUpdate = true; drawn.top = key(topN); }
    const cr = Math.round(clamp(S.cross ?? 0) * 200) / 200; if (drawn.cross !== cr) { drawCross(cross.c, cr); cross.t.needsUpdate = true; drawn.cross = cr; }
    cross.m.visible = cr > 0;
    const u = moving ? fl : 0; if (drawn.flip !== u) { shape(top.geo.attributes.position, u, W * .004); top.geo.computeVertexNormals(); shape(cross.geo.attributes.position, u, W * .0065); cross.geo.computeVertexNormals(); drawn.flip = u; }
    for (const p of [under, top]) p.mat.emissiveIntensity = clamp(S.glow ?? 0) * .55;
  }
  shape(under.geo.attributes.position, 0, 0); under.geo.computeVertexNormals(); apply();
  return { group: g, set(o = {}) { for (const k of ['n', 'from', 'flip', 'cross', 'glow']) if (k in o) S[k] = o[k]; if (!('from' in o) && !('flip' in o) && 'n' in o) { S.from = undefined; S.flip = 0; } apply(); },
    face: [0, hingeY - ph / 2, zF + W * .02], top: [0, hingeY, zF], pw, ph };
}

// soft dark blob (contact shadow) on a plane
function blob(ctx, w, h, a = .5) {
  const c = cvs(128, 128), x = c.getContext('2d'), gr = x.createRadialGradient(64, 64, 4, 64, 64, 64); gr.addColorStop(0, `rgba(20,14,10,${a})`); gr.addColorStop(.6, `rgba(20,14,10,${a * .35})`); gr.addColorStop(1, 'rgba(20,14,10,0)');
  x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), ctx.keepAlpha(new THREE.MeshBasicMaterial({ map: tex(c), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }))); m.renderOrder = 2; return m;
}

export async function build(ctx, o = {}) {
  await font();
  const kind = o.kind || 'board', Z = SIZES[kind] || SIZES.board, col = o.col || '#d8323a', group = new THREE.Group(); group.name = 'calendar_' + kind;
  const blk = makeBlock(ctx, Z.W, Z.H, Z.T, col, 'n' in o ? o.n : 10, o.seed || 1);
  let extra = null, anchors;
  if (kind !== 'board') {
    group.add(blk.group);
    if (kind === 'wall') { const nail = G.mesh(new THREE.CylinderGeometry(.006, .006, .03, 10), M.iron(.4), 0, Z.H / 2 + .012, .012, PI / 2, 0, 0); group.add(nail);
      if (o.shadow !== false) { const s = blob(ctx, Z.W * 1.35, Z.H * 1.3, .3); s.position.set(Z.W * .05, -Z.H * .05, .003); group.add(s); } }
    anchors = { face: blk.face, normal: [0, 0, 1], top: blk.top, pageW: blk.pw, pageH: blk.ph };
  } else {
    // ── the street board ──
    const R = rnd(11), honey = M.wood({ col: '#c9935a', boards: 6, tile: 1.5, worn: .12, seed: 3 }), post = M.timber('#a8753f', { tile: 1.1, worn: .18, seed: 8 }),
      rail = M.wood({ col: '#8a6a4a', boards: 2, tile: .5, painted: .62, paintCol: '#a8402e', worn: .3, seed: 6 }), dark = M.timber('#5a4130', { tile: .9 }), iron = M.iron(.45);
    const add = (geo, mat, x, y, z, rx = 0, ry = 0, rz = 0) => { const m = G.mesh(G.boxUV(geo), mat, x, y, z, rx, ry, rz); group.add(m); return m; };
    const PW = 1.5, P0 = .9, P1 = 2.6, PT = .05, px = PW / 2 - .055;
    // posts with stone feet and a contact shadow
    for (const sx of [-1, 1]) { add(G.rbox(.11, 2.7, .11, .012), post, sx * px, 1.35, -.055);
      add(G.rbox(.2, .14, .2, .02), M.matte('#8b867c', .9), sx * px, .07, -.055); add(G.rbox(.13, .03, .13, .008), iron, sx * px, .16, -.055);
      const s = blob(ctx, .7, .6, .6); s.rotation.x = -PI / 2; s.position.set(sx * px, .004, -.02); group.add(s);
      // diagonal brace at the back
      add(G.rbox(.06, .95, .05, .008), dark, sx * px, .52, -.38, -.62, 0, 0); }
    { const s = blob(ctx, 1.9, .5, .38); s.rotation.x = -PI / 2; s.position.set(0, .003, -.03); group.add(s); }
    // plank panel: 7 planks with small gaps, each with its own tone, nails top and bottom
    const NP = 7, pwk = (PW - .13) / NP;
    for (let i = 0; i < NP; i++) { const x = -PW / 2 + .065 + pwk * (i + .5), m = honey.clone(); m.color = new THREE.Color().setScalar(.86 + R() * .26); m.map = honey.map.clone(); m.map.offset.set(R(), R()); m.map.needsUpdate = true;
      add(G.rbox(pwk - .006, P1 - P0 + (R() - .5) * .02, PT, .008), m, x, (P0 + P1) / 2, 0, 0, 0, (R() - .5) * .006);
      for (const y of [P0 + .09, P1 - .09, (P0 + P1) / 2 - .5]) for (const dx of [-.28, .28]) { const nl = G.mesh(new THREE.SphereGeometry(.0085, 10, 6), iron, x + dx * pwk, y + (R() - .5) * .012, PT / 2 + .001); nl.scale.z = .5; group.add(nl); } }
    // rails (worn paint) front and back, cross battens behind
    for (const y of [P0 + .03, P1 - .03]) { add(G.rbox(PW + .1, .085, .035, .01), rail, 0, y, PT / 2 + .012); add(G.rbox(PW + .02, .08, .05, .01), dark, 0, y, -PT / 2 - .028); }
    add(G.rbox(PW + .02, .07, .045, .01), dark, 0, 1.75, -PT / 2 - .026);
    for (const y of [P0 + .03, P1 - .03]) for (let i = 0; i < 6; i++) { const b = G.mesh(new THREE.CylinderGeometry(.011, .011, .012, 8), iron, -PW / 2 + .12 + i * (PW - .24) / 5, y, PT / 2 + .034, PI / 2, 0, 0); group.add(b); }
    // the small tiled roof: two slopes with round tile ribs, a ridge roll, bargeboards and brackets
    const tile = new THREE.MeshStandardMaterial({ color: C('#39424e'), roughness: .5, metalness: .15, envMapIntensity: 1 }), tileL = new THREE.MeshStandardMaterial({ color: C('#4a5563'), roughness: .45, metalness: .15, envMapIntensity: 1 });
    const RW = 1.86, RS = .36, RA = .46, ry = 2.9 - .06, geos = [], geosL = [];
    for (const s of [-1, 1]) { const cz = -.055 + s * Math.cos(RA) * RS / 2, cy = ry - Math.sin(RA) * RS / 2, rot = s * RA, mt = (gm, x, y, z, rx, ry2, rz) => { gm.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry2, rz)), new THREE.Vector3(1, 1, 1))); return gm; };
      geos.push(mt(G.rbox(RW, .035, RS + .03, .01), 0, cy, cz, rot, 0, 0));
      for (let i = 0; i < 14; i++) { const x = -RW / 2 + .07 + i * (RW - .14) / 13; (i % 2 ? geos : geosL).push(mt(new THREE.CylinderGeometry(.034, .034, RS + .05, 10).rotateX(PI / 2), x, cy + .03 * Math.cos(RA), cz + s * .03 * Math.sin(RA) * 0, rot, 0, 0));
        geosL.push(mt(new THREE.CylinderGeometry(.036, .036, .02, 12).rotateX(PI / 2), x, ry - Math.sin(RA) * (RS + .03) + .03, -.055 + s * Math.cos(RA) * (RS + .035), rot, 0, 0)); }
      add(G.rbox(RW - .1, .03, RS, .006), dark, 0, cy - .035, cz, rot, 0, 0); }
    geos.push(new THREE.CylinderGeometry(.055, .055, RW + .04, 14).rotateZ(PI / 2).translate(0, ry + .035, -.055));
    for (const sx of [-1, 1]) geosL.push(new THREE.CylinderGeometry(.075, .075, .03, 14).rotateZ(PI / 2).translate(sx * (RW / 2 + .03), ry + .035, -.055));
    const rf = G.mesh(G.merge(geos), tile), rf2 = G.mesh(G.merge(geosL), tileL); group.add(rf, rf2);
    add(G.rbox(PW + .16, .09, .09, .012), post, 0, 2.66, -.055);
    for (const sx of [-1, 1]) { add(G.rbox(.05, .05, .5, .008), dark, sx * (px - .02), 2.72, -.055); add(G.rbox(.05, .26, .05, .008), dark, sx * (px + .1), 2.6, -.055, 0, 0, sx * -.7); }
    // the calendar block on the panel, on two iron hooks
    const by = 1.86; blk.group.position.set(0, by, PT / 2 + .004); group.add(blk.group);
    anchors = { face: [blk.face[0], blk.face[1] + by, blk.face[2] + PT / 2 + .004], normal: [0, 0, 1], top: [0, blk.top[1] + by, blk.top[2] + PT / 2 + .004], pageW: blk.pw, pageH: blk.ph };
    if (o.extra !== undefined && o.extra !== false) {
      const k = .6, sx = o.extraSide === 'left' ? -1 : 1, EW = SIZES.board.W * k * .62, EH = SIZES.board.H * k * .62;
      extra = makeBlock(ctx, EW, EH, .034, '#2f5fc4', o.extra, 7); const ex = sx * .47, ey = .66; extra.group.position.set(ex, ey, PT / 2 + .05); extra.group.rotation.set(.05, 0, sx * -.07); group.add(extra.group);
      extra.set({ cross: 1 });
      const nail = G.mesh(new THREE.CylinderGeometry(.007, .007, .05, 10), iron, ex + sx * .012, ey + EH / 2 + .1, PT / 2 + .03, PI / 2, 0, 0); group.add(nail);
      const str = G.mesh(G.tube([[ex - EW * .24 + sx * .012, ey + EH / 2 + .02, PT / 2 + .07], [ex + sx * .012, ey + EH / 2 + .1, PT / 2 + .05], [ex + EW * .24 + sx * .012, ey + EH / 2 + .02, PT / 2 + .07]], .0035, 6, false, 0), M.rope()); group.add(str);
      anchors.extraFace = [ex + extra.face[0], ey + extra.face[1], PT / 2 + .05 + extra.face[2]];
    }
  }
  return { group, block: blk, anchors, kind, extra: extra ? extra.group : null,
    set(s = {}) { blk.set(s); if (extra) { const e = {}; if ('extraN' in s) e.n = s.extraN; if ('extraCross' in s) e.cross = s.extraCross; if (Object.keys(e).length) extra.set(e); } } };
}

export async function demo(ctx) {
  await (await import('../world/studio.js')).build(ctx, { size: 3 });
  const board = await build(ctx, { kind: 'board', n: 10, extra: 9 }); ctx.scene.add(board.group);
  const wallB = await build(ctx, { kind: 'wall', col: '#2f5fc4', n: 6 }), wallR = await build(ctx, { kind: 'wall', n: null }), hand = await build(ctx, { kind: 'hand', n: 9 });
  const back = G.mesh(G.boxUV(G.rbox(2.6, 1.5, .06, .01)), M.wood({ col: '#b9a07c', boards: 8, tile: 1.6 }), 4.2, 1.25, -.04); ctx.scene.add(back);
  wallB.group.position.set(3.45, 1.35, 0); wallR.group.position.set(4.25, 1.35, 0); hand.group.position.set(4.95, 1.3, .05); hand.group.rotation.set(-.15, -.2, .05);
  ctx.scene.add(wallB.group, wallR.group, hand.group); wallB.set({ n: 6, from: 5, flip: .38 }); hand.set({ cross: .75 });
  const V = [[[1.3, 1.5, 4.6], [0, 1.5, 0], 40], [[4.2, 1.5, 5.4], [4.2, 1.25, 0], 40], [[1.0, 2.0, 3.3], [0, 1.85, 0], 40]];
  return { dur: 3, update(t) { const i = Math.max(0, Math.min(2, Math.floor(t + 1e-6))); board.set(i === 2 ? { n: 10, from: 9, flip: .3 } : { n: 10 }); ctx.setCam(V[i][0], V[i][1], V[i][2]); ctx.setFocus(4, { max: 0 }); } };
}
