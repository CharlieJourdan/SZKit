// props/bubble.js: a thought bubble, a question mark and a two-sided stamp sign, as PAINTED CARDBOARD / WOOD objects in the world (kit/letter.js paint and wear), not flat UI.
// Units: metres. Every object faces +Z in its local frame (the film turns the group toward the camera). Everything is a pure function of the set() arguments.
// Exports: build(ctx) -> { bubble(), qmark(), stamp() }, demo(ctx).
//   bubble() -> { group, set({ k, page, cross, t }) }: origin = the head (centre); a cloud-shaped off-white card 1.15 x 0.8 x 0.025 m with a dark ink rim, centre 0.95 m above and 0.25 m to the
//     side (+X) of the origin, three shrinking thought dots leading down-left to the head. k 0..1 pop-in with overshoot (dots first, then the cloud). page 0 = a raw egg in a chipped old plate,
//     one coin beside it, a patched cloth (poverty); page 1 = the same egg covered with five green germs with faces; fractional page = cross-fade. cross 0..1 paints a bold red X stroke by stroke
//     (first stroke 0..0.5, second 0.5..1). t = idle bobbing.
//   qmark() -> { group, set({ k, t }) }: chunky 3D question mark 0.45 m high, mustard-yellow paint with a dark outline; origin at its base; k = pop-in, t = idle wobble.
//   stamp() -> { group, set({ k, side, strike, t }) }: painted wooden sign 0.62 x 0.24 m on a short stick (origin = bottom of the stick, sign top at 0.54 m). side 0 = red board "PÉRIMÉ" in bold white
//     capitals, strike 0..1 draws a thick dark-red bar diagonally through the word (from the lower left); side 1 = green board "CRU" with a white check mark; fractional side turns the board about
//     its vertical axis (.5 = edge-on). k = pop-in.
// demo: ?m=props/bubble  t 0 / 1 / 2 = three states next to a rig figure, in the market light.
import * as THREE from 'three';
import * as M from '../kit/mat.js';
import * as LT from '../kit/letter.js';
const { G } = M;
const PI = Math.PI, cl = x => Math.min(1, Math.max(0, x));
const backOut = (x, s = 2.2) => { x = cl(x); if (x <= 0) return 0; const c = s + 1; return 1 + c * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2); };
const INK = '#2a2025';

// ── materials ──
const inkMat = () => M.memo('bubble_ink', () => new THREE.MeshStandardMaterial({ color: INK, roughness: .55, metalness: 0 }));
const edgeMat = () => M.memo('bubble_edge', () => { const t = M.bake(256, (u, v) => { const s = .5 + .5 * Math.sin(v * PI * 2 * 40), n = M.pn(u, v, 6, 3); const k = .78 + n * .16 + s * .08; return [.80 * k, .72 * k, .58 * k, s * .4, .92]; }, { strength: 1.2, rep: [20, 20] });
  return new THREE.MeshStandardMaterial({ map: t.map, normalMap: t.normalMap, roughness: .92, metalness: 0 }); });
const mustard = () => M.memo('bubble_mustard', () => { const t = M.bake(256, (u, v) => { const n = M.pn(u, v, 5, 7), f = M.pn(u, v, 19, 2), chip = M.sst(.73, .76, M.pn(u, v, 9, 11) * .7 + f * .4);
    const base = [.84, .63, .17], wood = [.55, .42, .27], c = M.mixc(M.mul(base, .9 + n * .16), wood, chip); return [c[0], c[1], c[2], .6 - chip * .25 + n * .05, .5 + chip * .3]; }, { strength: 1.6, rough: true, rep: [3, 3] });
  return new THREE.MeshStandardMaterial({ map: t.map, normalMap: t.normalMap, roughnessMap: t.roughnessMap, roughness: 1, metalness: 0 }); });
const woodM = () => M.memo('bubble_wood', () => M.wood({ col: '#9c7044', boards: 2, tile: .5, worn: .25, seed: 7, n: 512, gap: .004 }));
const redPaint = () => M.memo('bubble_redX', () => new THREE.MeshStandardMaterial({ color: '#c41f1a', roughness: .42, metalness: 0 }));
const barPaint = () => M.memo('bubble_bar', () => new THREE.MeshStandardMaterial({ color: '#6a1310', roughness: .4, metalness: 0 }));

// ── shapes ──
// cloud outline = outer envelope of nine circles on an ellipse (rays from the centre), 1.15 x 0.8 m
function cloudPts(inset = 0, n = 240) {
  const A = .42, B = .235, NC = 9, C = []; for (let i = 0; i < NC; i++) { const a = i / NC * 2 * PI + .25, r = .152 * (1 + .1 * Math.sin(i * 2.3 + .4)); C.push([Math.cos(a) * A, Math.sin(a) * B, r]); }
  const pts = []; for (let k = 0; k < n; k++) { const th = k / n * 2 * PI, dx = Math.cos(th), dy = Math.sin(th); let tm = 1 / Math.sqrt(dx * dx / (A * A) + dy * dy / (B * B));
    for (const [cx, cy, r] of C) { const b = dx * cx + dy * cy, c = cx * cx + cy * cy - r * r, d = b * b - c; if (d >= 0) tm = Math.max(tm, b + Math.sqrt(d)); }
    pts.push(new THREE.Vector2(dx * (tm - inset), dy * (tm - inset))); }
  return pts;
}
const shapeOf = pts => new THREE.Shape(pts);
const circle = r => new THREE.Shape().absarc(0, 0, r, 0, PI * 2, false);
// layered card: dark ink body behind (outline), a slightly smaller cardboard body in front, an optional painted face on top. Returns { group, face }
function card(shapeO, shapeI, d, faceMat, uvBox) {
  const g = new THREE.Group(), ink = new THREE.Mesh(new THREE.ExtrudeGeometry(shapeO, { depth: d * .8, bevelEnabled: true, bevelThickness: .003, bevelSize: .002, bevelSegments: 2, curveSegments: 48 }).translate(0, 0, -d * .4 - .002), inkMat());
  const body = new THREE.Mesh(new THREE.ExtrudeGeometry(shapeI, { depth: d, bevelEnabled: true, bevelThickness: .003, bevelSize: .002, bevelSegments: 2, curveSegments: 48 }).translate(0, 0, -d / 2), edgeMat());
  g.add(ink, body); let face = null;
  if (faceMat) { const fg = new THREE.ShapeGeometry(shapeI, 48), uv = fg.attributes.uv, P = fg.attributes.position, [x0, y0, w, h] = uvBox; for (let i = 0; i < uv.count; i++) uv.setXY(i, (P.getX(i) - x0) / w, (P.getY(i) - y0) / h);
    face = new THREE.Mesh(fg, faceMat); face.position.z = d / 2 + .0035; g.add(face); }
  g.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); return { group: g, face };
}

// ── bubble pictures (1 px = 1 mm over the cloud's bounding box) ──
function inkPath(g, w) { g.lineJoin = 'round'; g.lineCap = 'round'; g.lineWidth = w; g.strokeStyle = INK; g.stroke(); }
function picture(germs, W, H, box) {
  const cv = LT.canvas(W, H), g = cv.getContext('2d'); LT.paper(g, 0, 0, W, H, { col: '#f1ead8', seed: 3, mott: .14, dirt: .16 });
  // cloud edge: a painted inner line following the outline
  const P = cloudPts(.03), X = x => (x - box[0]) / box[2] * W, Y = y => H - (y - box[1]) / box[3] * H;
  g.beginPath(); P.forEach((p, i) => i ? g.lineTo(X(p.x), Y(p.y)) : g.moveTo(X(p.x), Y(p.y))); g.closePath(); g.lineWidth = 5; g.strokeStyle = 'rgba(42,32,37,.35)'; g.stroke();
  const cx = W / 2, cy = H / 2 + 20;
  LT.paint(g, W, H, q => { q.translate(cx, cy); q.scale(1.27, 1.27); q.translate(-cx, -cy);   // the picture fills the cloud
    // patched cloth: brown sacking with a stitched patch
    q.save(); q.translate(cx - 10, cy + 70); q.rotate(-.05); q.fillStyle = '#9a7a52'; LT.rrPath(q, -330, -150, 660, 300, 26); q.fill(); inkPath(q, 7);
    q.fillStyle = 'rgba(70,50,30,.18)'; for (let i = -320; i < 330; i += 14) q.fillRect(i, -146, 5, 292);
    q.fillStyle = '#6f8a9c'; LT.rrPath(q, 150, 40, 130, 95, 8); q.fill(); inkPath(q, 5); q.setLineDash([12, 9]); q.lineWidth = 4; q.strokeStyle = '#efe4c8'; LT.rrPath(q, 162, 52, 106, 71, 6); q.stroke(); q.setLineDash([]); q.restore();
    // chipped old plate (an ellipse in perspective) with a blue rim line, a chip and a crack
    q.save(); q.translate(cx - 40, cy + 40); q.beginPath(); q.ellipse(0, 0, 255, 132, 0, 0, 2 * PI); q.fillStyle = '#e9e4d6'; q.fill(); inkPath(q, 7);
    q.beginPath(); q.ellipse(0, -6, 168, 82, 0, 0, 2 * PI); q.fillStyle = '#dcd5c3'; q.fill(); q.lineWidth = 4; q.strokeStyle = 'rgba(42,32,37,.45)'; q.stroke();
    q.beginPath(); q.ellipse(0, 0, 232, 118, 0, 0, 2 * PI); q.lineWidth = 6; q.strokeStyle = '#5d7fae'; q.stroke();
    q.globalCompositeOperation = 'destination-out'; q.beginPath(); q.moveTo(150, -110); q.lineTo(185, -88); q.lineTo(162, -70); q.lineTo(140, -84); q.closePath(); q.fill(); q.globalCompositeOperation = 'source-over';
    q.beginPath(); q.moveTo(150, -110); q.lineTo(185, -88); q.lineTo(162, -70); q.lineTo(140, -84); q.lineWidth = 5; q.strokeStyle = INK; q.stroke();
    q.beginPath(); q.moveTo(-200, 60); q.lineTo(-170, 40); q.lineTo(-176, 20); q.lineTo(-145, 2); q.lineWidth = 4; q.stroke();
    // raw egg: wobbly glossy white, orange yolk with a highlight
    q.beginPath(); for (let i = 0; i <= 48; i++) { const a = i / 48 * 2 * PI, r = 1 + .14 * Math.sin(a * 3 + .5) + .07 * Math.sin(a * 5 + 1); q.lineTo(Math.cos(a) * 128 * r, -10 + Math.sin(a) * 66 * r); } q.closePath(); q.fillStyle = 'rgba(250,250,244,.96)'; q.fill(); inkPath(q, 5);
    q.beginPath(); q.ellipse(-6, -18, 54, 42, 0, 0, 2 * PI); q.fillStyle = '#f08a12'; q.fill(); inkPath(q, 6); q.beginPath(); q.ellipse(-22, -32, 17, 11, -.4, 0, 2 * PI); q.fillStyle = 'rgba(255,236,190,.85)'; q.fill();
    q.restore();
    // one small coin with a hole, beside the plate
    q.save(); q.translate(cx + 290, cy + 120); q.beginPath(); q.ellipse(0, 0, 40, 24, 0, 0, 2 * PI); q.fillStyle = '#c99a3c'; q.fill(); inkPath(q, 5); q.beginPath(); q.ellipse(0, 0, 11, 7, 0, 0, 2 * PI); q.fillStyle = '#9a7a52'; q.fill(); inkPath(q, 3);
    q.beginPath(); q.ellipse(-12, -8, 14, 5, -.3, 0, 2 * PI); q.fillStyle = 'rgba(255,240,190,.6)'; q.fill(); q.restore();
    if (germs) { const GP = [[-120, -40, 44, 0], [10, -95, 38, 1], [110, -30, 46, 2], [-30, 20, 36, 3], [190, -100, 34, 4]];
      for (const [gx, gy, r, s] of GP) { q.save(); q.translate(cx - 40 + gx, cy + 40 + gy); q.rotate((s - 2) * .2); q.beginPath();
        for (let i = 0; i <= 60; i++) { const a = i / 60 * 2 * PI, rr = r * (1 + .16 * Math.max(0, Math.sin(a * 7 + s))); q.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } q.closePath(); q.fillStyle = s % 2 ? '#6fb04a' : '#58a03c'; q.fill(); inkPath(q, 5);
        q.fillStyle = 'rgba(200,240,140,.6)'; q.beginPath(); q.arc(-r * .35, -r * .45, r * .18, 0, 7); q.fill();
        for (const ex of [-.34, .3]) { q.beginPath(); q.ellipse(ex * r, -r * .12, r * .22, r * .26, 0, 0, 7); q.fillStyle = '#fbf8ee'; q.fill(); inkPath(q, 3); q.beginPath(); q.arc(ex * r + r * .05, -r * .08, r * .1, 0, 7); q.fillStyle = INK; q.fill(); }
        q.beginPath(); q.moveTo(-r * .45, -r * .42); q.lineTo(-r * .12, -r * .3); q.moveTo(r * .42, -r * .42); q.lineTo(r * .1, -r * .3); inkPath(q, 4);   // angry brows
        q.beginPath(); q.moveTo(-r * .32, r * .32); q.quadraticCurveTo(0, r * (s % 2 ? .55 : .2), r * .32, r * .32); inkPath(q, 4); q.restore(); } }
  }, { seed: germs ? 41 : 40, wear: .22, chips: 60, clip: q => { const Pc = cloudPts(.05); q.beginPath(); Pc.forEach((p, i) => i ? q.lineTo(X(p.x), Y(p.y)) : q.moveTo(X(p.x), Y(p.y))); q.closePath(); } });
  return LT.tex(cv, { aniso: 8 });
}
// stamp boards: planks under a coat of paint with chips, bold white capitals
function stampFace(word, col, check) {
  const W = 1240, H = 480, cv = LT.canvas(W, H), g = cv.getContext('2d'); LT.planks(g, 0, 0, W, H, { col: '#8a6a44', n: 3, dir: 'h', seed: check ? 5 : 3 });
  LT.paint(g, W, H, q => { q.fillStyle = col; q.fillRect(0, 0, W, H); q.lineWidth = 14; q.strokeStyle = 'rgba(255,248,236,.85)'; LT.rrPath(q, 26, 26, W - 52, H - 52, 30); q.stroke(); }, { seed: check ? 9 : 8, wear: .45 });
  const fam = '"Arial Black", "Segoe UI Black", Arial, sans-serif', tw = check ? 640 : 1060, x = check ? 520 : W / 2;
  LT.type(g, word, x, H / 2 + 8, { font: 'Arial Black', weight: 900, size: check ? 250 : 236, maxW: tw, fill: '#f6f0e2', fill2: '#e4dccb', line: '#2a1511', lw: .035, block: { col: 'rgba(40,16,12,.85)', n: 5, dx: .008, dy: .012 }, drop: .35, sheen: .18, wear: .35, seed: 4 });
  if (check) { g.save(); g.lineCap = 'round'; g.lineJoin = 'round'; const path = () => { g.beginPath(); g.moveTo(900, 250); g.lineTo(985, 335); g.lineTo(1135, 140); };
    g.lineWidth = 92; g.strokeStyle = '#2a1511'; path(); g.stroke(); g.lineWidth = 64; g.strokeStyle = '#f6f0e2'; path(); g.stroke(); g.restore(); }
  void fam; return LT.tex(cv, { aniso: 8 });
}

export async function build(ctx) {
  await Promise.all(['900 100px "Arial Black"', '900 100px "Segoe UI Black"'].map(f => document.fonts.load(f).catch(() => 0)));
  const outer = cloudPts(0), box = (() => { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const p of outer) { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); } return [x0, y0, x1 - x0, y1 - y0]; })();
  const PW = Math.round(box[2] * 1000), PH = Math.round(box[3] * 1000), pages = [picture(false, PW, PH, box), picture(true, PW, PH, box)];
  const sO = shapeOf(outer), sI = shapeOf(cloudPts(.016)), cloudCX = .25, cloudCY = .95;
  const DOTS = [[.02, .34, .03], [.055, .43, .043], [.097, .538, .058]];
  // red X stroke: a dry-brush slab of unit length along +X from x = 0 (scaled to its length while it is painted)
  const strokeGeo = (() => { const s = new THREE.Shape(), n = 24, w = .085; s.moveTo(0, -w / 2); for (let i = 1; i <= n; i++) { const u = i / n; s.lineTo(u, -w / 2 * (1 - .12 * u) + Math.sin(u * 37) * .003); }
    for (let i = n; i >= 0; i--) { const u = i / n; s.lineTo(u, w / 2 * (1 - .12 * u) + Math.sin(u * 29 + 1) * .003); } s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: .004, bevelEnabled: true, bevelThickness: .0015, bevelSize: .0012, bevelSegments: 1 }); })();

  function bubble() {
    const group = new THREE.Group(), bob = new THREE.Group(); group.add(bob); group.name = 'bubble';
    const U = { map2: { value: pages[1] }, uPage: { value: 0 } };
    const fm = new THREE.MeshStandardMaterial({ map: pages[0], roughness: .78, metalness: 0 });
    fm.onBeforeCompile = sh => { Object.assign(sh.uniforms, U); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D map2; uniform float uPage;')
      .replace('#include <map_fragment>', '#ifdef USE_MAP\n vec4 sampledDiffuseColor = mix(texture2D(map, vMapUv), texture2D(map2, vMapUv), uPage); diffuseColor *= sampledDiffuseColor;\n#endif')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * .26;'); };
    fm.customProgramCacheKey = () => 'bubblePages';
    const cloud = new THREE.Group(); cloud.position.set(cloudCX, cloudCY, 0); bob.add(cloud);
    const c = card(sO, sI, .025, fm, box); cloud.add(c.group);
    const dotM = M.memo('bubble_dot', () => new THREE.MeshStandardMaterial({ color: '#efe6d2', roughness: .8 })), dots = DOTS.map(([x, y, r]) => { const d = card(circle(r), circle(r - .009), .022, dotM, [-r, -r, 2 * r, 2 * r]); d.group.position.set(x, y, 0); bob.add(d.group); return d.group; });
    // the red X (two strokes) over the picture
    const S = [[-.3, .2, .3, -.22], [.3, .2, -.3, -.22]].map(([x0, y0, x1, y1], i) => { const pv = new THREE.Group(), m = new THREE.Mesh(strokeGeo, redPaint()); m.castShadow = true; pv.add(m);
      pv.position.set(x0 - .02, y0 + .02, .0175 + .003 + i * .004); pv.rotation.z = Math.atan2(y1 - y0, x1 - x0); pv.userData.len = Math.hypot(x1 - x0, y1 - y0) + .04; cloud.add(pv); return pv; });
    const api = { group, set({ k = 1, page = 0, cross = 0, t = 0 } = {}) {
      dots.forEach((d, i) => { const s = backOut((k - i * .1) / .3); d.scale.setScalar(Math.max(1e-4, s)); d.visible = s > .001; });
      const sc = backOut((k - .3) / .6); cloud.scale.setScalar(Math.max(1e-4, sc)); cloud.visible = sc > .001;
      U.uPage.value = cl(page);
      S.forEach((pv, i) => { const u = cl(cross * 2 - i); pv.scale.x = Math.max(1e-4, u * pv.userData.len); pv.visible = u > .001; });
      bob.position.y = Math.sin(t * 1.7) * .012; bob.rotation.z = Math.sin(t * 1.1 + .5) * .018; cloud.rotation.z = Math.sin(t * 1.3) * .012; } };
    api.set({ k: 1 }); return api;
  }

  // question mark: centreline (CatmullRom) offset to a closed outline with a round end, plus the dot; origin at the base
  const qShape = (() => { const C = new THREE.CatmullRomCurve3([[0, .14], [0, .19], [.012, .228], [.06, .258], [.095, .292], [.104, .338], [.086, .385], [.042, .41], [-.016, .41], [-.064, .388], [-.092, .352]].map(([x, y]) => new THREE.Vector3(x, y, 0)));
    const N = 64, w = .044, L = [], Rr = []; for (let i = 0; i <= N; i++) { const p = C.getPoint(i / N), t = C.getTangent(i / N), n = new THREE.Vector2(-t.y, t.x); L.push(new THREE.Vector2(p.x + n.x * w, p.y + n.y * w)); Rr.push(new THREE.Vector2(p.x - n.x * w, p.y - n.y * w)); }
    const end = C.getPoint(1), te = C.getTangent(1), a0 = Math.atan2(-te.x, te.y), s = new THREE.Shape(); s.moveTo(Rr[0].x, Rr[0].y); for (let i = 1; i <= N; i++) s.lineTo(Rr[i].x, Rr[i].y);
    for (let i = 1; i < 16; i++) { const a = a0 + i / 16 * PI; s.lineTo(end.x + Math.cos(a) * w, end.y + Math.sin(a) * w); }
    for (let i = N; i >= 0; i--) s.lineTo(L[i].x, L[i].y); s.closePath(); return s; })();
  const qDot = new THREE.Shape().absarc(0, .048, .045, 0, PI * 2, false);
  const qGeo = (sh, d, bt, bs) => new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: true, bevelThickness: bt, bevelSize: bs, bevelSegments: 3, curveSegments: 32 }).translate(0, 0, -d / 2);
  function qmark() {
    const group = new THREE.Group(), w = new THREE.Group(); group.add(w); group.name = 'qmark';
    for (const sh of [qShape, qDot]) { const a = new THREE.Mesh(qGeo(sh, .06, .012, .007), mustard()), b = new THREE.Mesh(qGeo(sh, .048, .012, .019), inkMat()); a.castShadow = b.castShadow = true; a.receiveShadow = b.receiveShadow = true; w.add(a, b); }
    const api = { group, set({ k = 1, t = 0 } = {}) { const s = backOut(k); w.scale.setScalar(Math.max(1e-4, s)); w.visible = s > .001; w.rotation.z = Math.sin(t * 2.3) * .07; w.rotation.y = Math.sin(t * 1.4) * .16; w.position.y = Math.abs(Math.sin(t * 2.3)) * .01; } };
    api.set({ k: 1 }); return api;
  }

  const fronts = [stampFace('PÉRIMÉ', '#b42a22', false), stampFace('CRU', '#3d8a40', true)];
  function stamp() {
    const group = new THREE.Group(), pop = new THREE.Group(), turn = new THREE.Group(); group.add(pop); pop.add(turn); group.name = 'stamp';
    const BW = .62, BH = .24, BD = .022, yC = .3 + BH / 2, bv = Math.min(.012, BD * .3);
    const b = LT.board({ w: BW, h: BH, d: BD, map: fronts[0], edge: woodM(), r: .022 }); b.position.y = yC; turn.add(b);
    const sh = LT.outline('rect', BW, BH, { r: .022 }), bg = new THREE.ShapeGeometry(sh, 28), uv = bg.attributes.uv, P = bg.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, P.getX(i) / BW + .5, P.getY(i) / BH + .5);
    bg.rotateY(PI); const back = new THREE.Mesh(bg, new THREE.MeshStandardMaterial({ map: fronts[1], roughness: .62, metalness: 0, envMapIntensity: .4 })); back.position.set(0, yC, -(BD / 2 + bv + .002)); back.receiveShadow = true; turn.add(back);
    const stick = new THREE.Mesh(G.lathe([[0, 0], [.013, 0], [.015, .01], [.015, .31], [0, .31]], 16), woodM()); stick.castShadow = stick.receiveShadow = true; turn.add(stick);
    const fer = new THREE.Mesh(new THREE.CylinderGeometry(.019, .019, .035, 16).translate(0, .29, 0), M.brass(.35)); fer.castShadow = true; turn.add(fer);
    // strike bar on the red side: grows from the lower left
    const pv = new THREE.Group(), bar = new THREE.Mesh(G.rbox(1, .05, .008, .003, 1).translate(.5, 0, 0), barPaint()); bar.castShadow = true; pv.add(bar);
    const x0 = -.27, y0 = yC - .085, x1 = .27, y1 = yC + .085; pv.position.set(x0, y0, BD / 2 + bv + .007); pv.rotation.z = Math.atan2(y1 - y0, x1 - x0); pv.userData.len = Math.hypot(x1 - x0, y1 - y0); turn.add(pv);
    const api = { group, set({ k = 1, side = 0, strike = 0, t = 0 } = {}) { const s = backOut(k); pop.scale.setScalar(Math.max(1e-4, s)); pop.visible = s > .001;
      const sd = cl(side), e = sd * sd * (3 - 2 * sd); turn.rotation.y = e * PI; turn.rotation.z = Math.sin(t * 1.7) * .03;
      const u = cl(strike); pv.scale.x = Math.max(1e-4, u * pv.userData.len); pv.visible = u > .001; } };
    api.set({}); return api;
  }
  return { bubble, qmark, stamp };
}

// demo: the three objects in several states next to a rig figure, in the market aisle light. t 0: page 0, side 0 · t 1: page 1, one stroke, strike on, ? popping · t 2: X done, green side
export async function demo(ctx) {
  const MK = await import('../sets/market.js'), mk = await MK.build(ctx), B = await build(ctx); mk.state();
  const R6 = await import('../cast/figure.js'), { CAST } = await import('../cast/costumes.js'), fig = R6.make(ctx, CAST.engineer);
  const at = mk.at, hero = mk.anchors.hero, head = at(hero[0], 1.55, hero[2]), cam = at(-2.45, 1.5, -1.5), look = at(.45, 1.6, .05);
  const bu = B.bubble(), qm = B.qmark(), st = B.stamp(); ctx.scene.add(bu.group, qm.group, st.group);
  const face = (g, p) => { g.position.copy(p); g.rotation.set(0, Math.atan2(cam.x - p.x, cam.z - p.z), 0); };
  face(bu.group, head); face(qm.group, at(.95, 1.3, -.25)); face(st.group, at(.75, .55, -.5));
  const S = [{ k: 1, page: 0, cross: 0, side: 0, strike: 0, qk: 1 }, { k: 1, page: 1, cross: .5, side: 0, strike: 1, qk: .62 }, { k: 1, page: 1, cross: 1, side: 1, strike: 1, qk: 1 }];
  return { dur: 3, update(t) { const s = S[Math.min(2, Math.floor(t + 1e-6))]; ctx.setCam(cam.toArray(), look.toArray(), 60); ctx.setFocus(4, { max: 0 }); mk.set({ t, lit: 5 });
    bu.set({ k: s.k, page: s.page, cross: s.cross, t }); qm.set({ k: s.qk, t }); st.set({ k: 1, side: s.side, strike: s.strike, t });
    fig.draw({ ...R6.stand(fig.G, at(...hero).toArray(), -2.4, t), E: R6.expr('calm') }, { t }); } };
}
