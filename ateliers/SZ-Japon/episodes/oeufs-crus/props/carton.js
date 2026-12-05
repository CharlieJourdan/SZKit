// props/carton.js: the hero egg carton of the film (the twist object): a clear, slightly bluish PET 10-egg pack (2 x 5) in cartoon scale (1.35x a real pack).
// Local frame: origin = centre of the bottom, long axis X (34 cm), Z across (15 cm, the hinge on the -Z long side), Y up (about 10 cm closed). Units: metres.
// Exports: DIM, EGG(i) (local centre of egg i, closed pack), eggGeo(), petMat(ctx), build(ctx) -> { make(), simple() }, demo(ctx).
//   make() -> { group, lid, label (Mesh of the paper label face), labelCentre (local Vector3, closed lid), eggAt(i) (local Vector3), eggs[10] (Meshes, hide one with .visible),
//              set({ open 0..1 (1 = lid at 120 degrees), glow 0..1 (label softly emissive) }) }
//   simple() -> { shell, eggs, label } BufferGeometries (same size and origin, low detail, for instancing on the shelves) + { pet, egg, labelMat } materials (egg and label take instance colours).
// Egg i: column i % 5 along +X (x = (col - 2) * 6.4 cm), row floor(i / 5) along Z (row 0 on the hinge side, z = -3.4 cm; row 1 z = +3.4 cm).
// The label (15 x 7 cm, centred on the lid) is the only writing: a small line 「賞味期限」 (Yu Gothic / Meiryo; "DATE" if no Japanese glyphs render) and a big "12.18", a red circle mark at the left.
// The text baseline runs along +X and the top of the letters points to -Z, so it reads from above and from the +Z side. window.CARTON_LABEL reports the font used.
// demo: ?m=props/carton  t 0 = closed (on the shelf at the market pick), t 1 = open, t 2 = close view of the label (in the market light).
import * as THREE from 'three';
import * as M from '../kit/mat.js';
import * as LT from '../kit/letter.js';
const { G } = M;
const PI = Math.PI;

export const DIM = { L: .34, W: .15, H: .1, hingeZ: -.075, hingeY: .048, eggR: .0295, eggH: .077, eggY0: .006 };
const PX = .064, PZ = .068;
export const EGG = i => new THREE.Vector3(((i % 5) - 2) * PX, DIM.eggY0 + DIM.eggH / 2, (Math.floor(i / 5) - .5) * PZ);

// egg of revolution, blunt end up, centred on its middle (height h, max radius about R)
export function eggGeo(seg = 28, rings = 18, R = DIM.eggR, h = DIM.eggH) {
  const pts = []; for (let j = 0; j <= rings; j++) { const f = j / rings * PI, y = h / 2 * (1 - Math.cos(f)) - h / 2, r = Math.max(1e-4, R * Math.sin(f) * (1 - .12 * Math.cos(f))); pts.push(new THREE.Vector2(r, y)); }
  return new THREE.LatheGeometry(pts, seg);
}
const lathe = (prof, seg) => new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(Math.max(r, 1e-4), y)), seg);
// rounded rectangle shape centred on 0 (x = X, y = -Z after the rotation below)
const rr = (w, h, r, P = new THREE.Shape()) => { const x0 = -w / 2, x1 = w / 2, y0 = -h / 2, y1 = h / 2; P.moveTo(x0 + r, y0); P.lineTo(x1 - r, y0); P.quadraticCurveTo(x1, y0, x1, y0 + r); P.lineTo(x1, y1 - r);
  P.quadraticCurveTo(x1, y1, x1 - r, y1); P.lineTo(x0 + r, y1); P.quadraticCurveTo(x0, y1, x0, y1 - r); P.lineTo(x0, y0 + r); P.quadraticCurveTo(x0, y0, x0 + r, y0); return P; };
// flat plate in the XZ plane from shape: thickness d, bottom at y
const plate = (shape, d, y, seg = 16) => new THREE.ExtrudeGeometry(shape, { depth: d, bevelEnabled: false, curveSegments: seg }).rotateX(-PI / 2).translate(0, y, 0);
const CUP = [[0, .002], [.012, .0025], [.021, .007], [.0275, .017], [.030, .03], [.0305, .046]];
const DOME = [[.0305, .05], [.0305, .058], [.0298, .07], [.027, .082], [.021, .091], [.012, .0975], [0, .0995]];

// clear PET: transparent, reflections keep their strength (alpha grows with the specular light and at grazing angles), keeps the alpha of the target (character mask)
export function petMat(ctx, { col = '#cfe1ec', op = .14, key = 'cartonPET', fr = .42, sp = .55, env = 1.7 } = {}) {
  return M.memo(key, () => { const m = ctx.keepAlpha(new THREE.MeshPhysicalMaterial({ color: new THREE.Color(col), roughness: .1, metalness: 0, clearcoat: 1, clearcoatRoughness: .05, envMapIntensity: env,
      transparent: true, opacity: op, depthWrite: false, side: THREE.DoubleSide }));
    m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', `{ float kFr = 1. - abs(dot(normalize(normal), normalize(vViewPosition)));
      float kSp = dot(totalSpecular, vec3(.3, .59, .11)); diffuseColor.a = clamp(diffuseColor.a + ${fr.toFixed(3)} * pow(kFr, 3.) + kSp * ${sp.toFixed(3)}, 0., .9); }
      #include <opaque_fragment>`); };
    m.customProgramCacheKey = () => key; return m; });
}
// eggshell: off-white with fine warm speckle (colour multiplied by instance colours on the shelves)
const shellTex = () => M.memo('cartonEggTex', () => M.bake(256, (u, v) => { const n = M.pn(u, v, 9, 2), s = M.hash2(u * 977.1, v * 613.7) > .992 ? .9 : 1; const k = (.95 + n * .08) * s; return [k, k * .985, k * .965, n * .6, .55]; }, { strength: .8 }));
export const eggMat = (col = '#f1ece2', key = 'cartonEgg') => M.memo(key, () => { const t = shellTex(); return new THREE.MeshPhysicalMaterial({ color: new THREE.Color(col), map: t.map, normalMap: t.normalMap, normalScale: new THREE.Vector2(.25, .25), roughness: .52, metalness: 0, sheen: .3, sheenRoughness: .6, sheenColor: new THREE.Color('#fff4e6') }); });

// ── label canvases ────────────────────────────────────────────────────────────────────────────────────────────
const JP = '"Yu Gothic", "YuGothic", Meiryo, "Yu Gothic UI", sans-serif';
function fontInfo() {
  const g = document.createElement('canvas').getContext('2d'), w = f => { g.font = f; return g.measureText('mmWW賞味期限12.18').width; };
  const has = fam => Math.abs(w(`700 40px monospace`) - w(`700 40px "${fam}", monospace`)) > .5;
  const fam = has('Yu Gothic') ? 'Yu Gothic' : has('Meiryo') ? 'Meiryo' : null;
  // glyph check: the rendered pixels of 賞 must differ from a missing glyph (U+E000) and must not be empty
  const ink = ch => { const c = document.createElement('canvas'); c.width = c.height = 72; const q = c.getContext('2d'); q.fillStyle = '#000'; q.font = `700 64px "${fam || 'Yu Gothic'}", ${JP}`; q.textBaseline = 'top'; q.fillText(ch, 2, 2);
    const d = q.getImageData(0, 0, 72, 72).data; let n = 0, h = 0; for (let i = 3; i < d.length; i += 4) { if (d[i] > 100) { n++; h = (h * 31 + i) % 1000003; } } return [n, h]; };
  const [n1, h1] = ink('賞'), [n2, h2] = ink(''), tofu = n1 < 40 || (n1 === n2 && h1 === h2);
  return { fam, jp: !!fam && !tofu };
}
function paperBase(g, W, H, seed) {
  g.fillStyle = '#f4f1e8'; g.fillRect(0, 0, W, H); LT.mottle(g, 0, 0, W, H, { cell: W / 7, a: .07, seed }); LT.mottle(g, 0, 0, W, H, { cell: W / 40, a: .05, seed: seed + 3 });
  g.strokeStyle = 'rgba(150,140,120,.35)'; g.lineWidth = W * .004; LT.rrPath(g, W * .012, H * .025, W * .976, H * .95, H * .05); g.stroke();
}
function redMark(g, cx, cy, r) { g.save(); g.strokeStyle = '#c3302a'; g.fillStyle = '#c3302a'; g.lineWidth = r * .24; g.beginPath(); g.arc(cx, cy, r * .86, 0, 7); g.stroke(); g.beginPath(); g.arc(cx, cy, r * .42, 0, 7); g.fill(); g.restore(); }
function heroLabel(info) {
  const W = 1500, H = 700, cv = LT.canvas(W, H), g = cv.getContext('2d'); paperBase(g, W, H, 5);
  redMark(g, 175, 350, 112);
  const fam = info.fam ? `"${info.fam}", ${JP}` : '"Segoe UI", Arial, sans-serif', small = info.jp ? '賞味期限' : 'DATE';
  g.fillStyle = '#1e1b1b'; g.textBaseline = 'alphabetic'; g.textAlign = 'left';
  g.font = `700 118px ${fam}`; g.fillText(small, 335, 222);
  let s = 400; g.font = `700 ${s}px ${fam}`; const mw = g.measureText('12.18').width; if (mw > 1110) { s = Math.floor(s * 1110 / mw); g.font = `700 ${s}px ${fam}`; }
  g.fillText('12.18', 330, 628);
  window.CARTON_LABEL = { font: info.fam || 'Segoe UI', text: small, big: '12.18', size: s };
  return cv;
}
function blankLabel() { const W = 300, H = 140, cv = LT.canvas(W, H), g = cv.getContext('2d'); paperBase(g, W, H, 9); g.fillStyle = 'rgba(120,150,190,.55)'; g.fillRect(W * .26, H * .2, W * .66, H * .13); redMark(g, 38, 70, 24); return cv; }

export async function build(ctx) {
  await Promise.all(['700 40px "Yu Gothic"', '700 40px Meiryo', '700 40px "Segoe UI"'].map(f => document.fonts.load(f).catch(() => 0)));
  const info = fontInfo(), lt = LT.tex(heroLabel(info), { aniso: 16 }), bt = LT.tex(blankLabel(), { aniso: 8 });
  const pet = petMat(ctx), egg = eggMat(), paper = M.memo('cartonPaper', () => new THREE.MeshStandardMaterial({ color: '#f1eee6', roughness: .8 }));
  // shared geometry of the hero pack
  const holes = (r, s) => { for (let i = 0; i < 10; i++) { const p = EGG(i); s.holes.push(new THREE.Path().absarc(p.x, -p.z, r, 0, PI * 2, true)); } return s; };
  const ring = (w, h, r, w2, h2, r2) => { const s = rr(w, h, r); s.holes.push(rr(w2, h2, r2, new THREE.Path())); return s; };
  const tab = (z, y) => plate(rr(.045, .02, .006), .0018, y).translate(0, 0, z);
  const baseGeo = G.merge([plate(holes(.0305, rr(.34, .15, .012)), .0018, .0446, 24), plate(ring(.34, .15, .012, .335, .145, .0095), .0075, .038, 16), tab(.082, .0446),
    ...Array.from({ length: 10 }, (_, i) => { const p = EGG(i); return lathe(CUP, 24).translate(p.x, 0, p.z); }),
    new THREE.CylinderGeometry(.0024, .0024, .33, 8).rotateZ(PI / 2).translate(0, DIM.hingeY, DIM.hingeZ - .003)]);
  // lid geometry in the lid pivot frame (pivot = hinge line)
  const lidGeo = G.merge([plate(holes(.0305, rr(.34, .15, .012)), .0018, .0482, 24), plate(ring(.34, .15, .012, .335, .145, .0095), .0072, .0496, 16), tab(.082, .0482),
    ...Array.from({ length: 10 }, (_, i) => { const p = EGG(i); return lathe(DOME, 24).translate(p.x, 0, p.z); })]).translate(0, -DIM.hingeY, -DIM.hingeZ);
  const eg = eggGeo();
  const labBody = G.rbox(.15, .0009, .07, .0004, 1), labFace = new THREE.PlaneGeometry(.15, .07).rotateX(-PI / 2);
  const LY = .0995 + .00045;

  function make() {
    const group = new THREE.Group(); group.name = 'carton';
    const base = new THREE.Mesh(baseGeo, pet); base.renderOrder = 2; group.add(base);
    const lid = new THREE.Group(); lid.position.set(0, DIM.hingeY, DIM.hingeZ); group.add(lid);
    const lm = new THREE.Mesh(lidGeo, pet); lm.renderOrder = 3; lid.add(lm);
    const lmat = new THREE.MeshStandardMaterial({ map: lt, roughness: .72, metalness: 0, emissive: new THREE.Color(1, .98, .94), emissiveMap: lt, emissiveIntensity: 0 });
    const body = new THREE.Mesh(labBody, paper); body.position.set(0, LY - DIM.hingeY, -DIM.hingeZ); body.castShadow = body.receiveShadow = true; lid.add(body);
    const label = new THREE.Mesh(labFace, lmat); label.position.set(0, LY + .00047 - DIM.hingeY, -DIM.hingeZ); label.receiveShadow = true; label.name = 'cartonLabel'; lid.add(label);
    const eggs = Array.from({ length: 10 }, (_, i) => { const m = new THREE.Mesh(eg, egg), p = EGG(i); m.position.copy(p); m.rotation.y = i * 1.37; m.castShadow = m.receiveShadow = true; group.add(m); return m; });
    const api = { group, lid, label, labelMat: lmat, labelCentre: new THREE.Vector3(0, LY + .0005, 0), eggs, eggAt: i => EGG(i),
      set({ open, glow } = {}) { if (open !== undefined) lid.rotation.x = -Math.max(0, Math.min(1, open)) * PI * 2 / 3; if (glow !== undefined) lmat.emissiveIntensity = Math.max(0, glow) * .85; } };
    return api;
  }
  // low-detail pack for the shelves (instancing): one transparent shell, ten eggs, a blank label; same origin and size as make()
  function simple() { return M.memo('cartonSimple', () => {
    const cups = [], domes = [], eggs = [], seg = 14, eggLo = eggGeo(14, 10);
    for (let i = 0; i < 10; i++) { const p = EGG(i); cups.push(lathe(CUP.filter((_, k) => k % 2 === 0 || k === CUP.length - 1), seg).translate(p.x, 0, p.z)); domes.push(lathe(DOME.filter((_, k) => k !== 2), seg).translate(p.x, 0, p.z)); eggs.push(eggLo.clone().translate(p.x, p.y, p.z)); }
    const shell = G.merge([G.rbox(.34, .0034, .15, .0015, 1).translate(0, .047, 0), ...cups, ...domes]);
    const lab = new THREE.BoxGeometry(.15, .0012, .07).translate(0, .1, 0);
    const labelMat = new THREE.MeshStandardMaterial({ map: bt, roughness: .75, metalness: 0 });
    return { shell, eggs: G.merge(eggs), label: lab, pet: petMat(ctx, { key: 'cartonPETshelf', op: .13 }), egg: eggMat('#ffffff', 'cartonEggShelf'), labelMat }; }); }
  return { make, simple, font: info };
}

// demo: three views in the market light. t 0: closed pack on the shelf (it replaces the market pick), t 1: open pack on a box, t 2: label close view.
export async function demo(ctx) {
  const MK = await import('../sets/market.js'), mk = await MK.build(ctx), C = await build(ctx); mk.state(); mk.hide(true);
  const A = C.make(), B = C.make(), at = mk.at, an = mk.anchors;
  A.group.position.copy(at(...an.pickBase)); A.group.rotation.set(...(an.pickRot || [an.pickTilt, 0, 0])); ctx.scene.add(A.group);
  const box = new THREE.Mesh(G.boxUV(G.rbox(.5, .86, .4, .012)), M.memo('market_card', () => new THREE.MeshStandardMaterial({ color: '#b08a5c', roughness: .9 }))); box.position.copy(at(.9, .43, -.55)); box.castShadow = box.receiveShadow = true; ctx.scene.add(box);
  B.group.position.copy(at(.9, .86, -.55)); B.group.rotation.y = .35; ctx.scene.add(B.group); B.set({ open: 1 });
  const D = C.make(); D.group.position.copy(at(-.2, .86, -.55)); D.group.rotation.y = 0; ctx.scene.add(D.group); D.group.visible = false;
  const p = an.pickBase, V = [
    { pos: at(p[0] - .38, p[1] + .32, p[2] - .55), look: at(p[0] + .02, p[1] + .05, p[2]), fov: 44 },
    { pos: at(1.11, 1.36, .03), look: at(.9, .91, -.58), fov: 44 },
    { pos: at(.9, 1.62, .02), look: at(.9, .87, -.53), fov: 56 }];
  const v = Math.max(0, Math.min(2, Math.floor(+(ctx.Q.get('v') || 0))));
  return { dur: 3 - v, update(t) { const i = Math.min(2, v + Math.floor(t + 1e-6)), w = V[i]; ctx.setCam(w.pos.toArray(), w.look.toArray(), w.fov); ctx.setFocus(4, { max: 0 });
    mk.set({ t, lit: 5 }); B.set({ open: i === 1 ? 1 : 0, glow: i === 2 ? .35 : 0 }); } };
}
