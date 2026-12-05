// takes/abroad.js (v2): take "abroad" of "oeufs-crus", shots 20-21 (T(152) -> T(173)): "dans beaucoup de pays, manger des œufs crus, c'est un signe de pauvreté et surtout
// un risque de salmonelle". A plain home kitchen somewhere else (sets/kitchen.js, not edited), made poorer and gloomier here: its own light state 'kitchen_poor' (dim cool window
// light, weak shaft), one bare hanging bulb with a small warm pool on a bare table, and a man who is NOT the traveller (HOMME: a copy of the salaryman def, worn wool jumper with
// a patch, stubble, tired eyes, ash-blond hair) in front of a cracked raw egg on a chipped plate.
// build(ctx, K) -> { camAt(t) world, update(ts, tc), show(on), subjects(t), cuts }   K = { F (food factories) }. All times are word times (L.T).
// Kitchen-local frame (sets/kitchen.js): room x -3.5..3.5 (open side at -X, window in the +X wall), z -1.7..1.7 (counter on -Z), floor y = 0.
// The bare table is a group TG at kitchen (.35, 0, .15) turned .25 rad: the man sits at its +x end (table-local) and faces -x; his left is table-local +z.
import * as THREE from 'three';
import * as L from '../core/layout.js';
import { ss, seg, focusTrack, focus, place } from '../core/cam.js';
import * as R6 from '../cast/figure.js';
import * as A from '../cast/acting.js';
import { CAST_OEUFS as C } from '../cast/costumes_oeufs.js';
import * as M from '../kit/mat.js';
import * as LT from '../kit/letter.js';
import { shots } from './shots.js';

const T = L.T, PI = Math.PI, TAU = PI * 2, G = M.G, lerp = (a, b, u) => a + (b - a) * u, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const bump = (x, a, b) => x <= a || x >= b ? 0 : Math.sin(PI * (x - a) / (b - a));
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0);
const backOut = (x, s = 2.2) => { x = cl(x); if (x <= 0) return 0; const c = s + 1; return 1 + c * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2); };
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const OUT = '#1d1722', INK = '#2a2025';

// ── light state: this take's own copy of the kitchen state (registered here; core/layout.js is not edited): low, cool window light, less sky light, a duller grade ──
L.STATES.kitchen_poor = { ...L.STATES.kitchen, sun: new THREE.Vector3(.6, .75, .1).normalize(), col: [.72, .83, 1.0], I: 2.5, env: .42, fog: ['#aab3bf', 0.0],
  post: { ...L.POST_KITCHEN, bloom: .4, sat: .88, contrast: .62, expo: .84, vig: .42, shTint: [.86, .93, 1.13], hiTint: [1.0, .99, .95] },
  puppet: { key: [.84, .87, .93], amb: [.64, .69, .82] }, label: 'poor kitchen somewhere else: dim cool window light, one warm bare bulb' };

// ── the man: a copy of SALARYMAN (closest def) with no suit: worn grey-green wool jumper with an ochre patch, stubble, eye bags, tousled ash-blond hair ──
const JM = { j: '#68715c', jl: '#8b947c', jd: '#454b3d', patch: '#b28a4a', patchd: '#6c5226', hair: '#9b8c68', hairL: '#c2b68e' };
function hommeCostume(B) {
  B.band(0, 1, JM.j);
  for (let p = -PI; p < PI; p += .15) B.vline(p + .04, .1, .86, .004, 'rgba(28,32,24,.26)');                             // knit ribs
  B.band(0, .1, JM.jd); for (let p = -PI; p < PI; p += .09) B.vline(p, 0, .1, .005, 'rgba(170,180,150,.28)'); B.hline(.1, .006, 'rgba(20,24,18,.5)');   // ribbed hem
  B.band(.86, 1, JM.jd); B.hline(.86, .006, 'rgba(20,24,18,.5)');                                                        // stretched round collar
  B.poly([[.05, .36], [.42, .34], [.45, .6], [.08, .63]], JM.patch, OUT, .007);                                         // big ochre patch on his left chest
  for (const [a, b] of [[[.09, .4], [.38, .385]], [[.4, .4], [.41, .56]], [[.39, .575], [.12, .595]], [[.105, .58], [.09, .42]]]) for (let i = 0; i < 5; i++) { const u0 = i / 5 + .04, u1 = i / 5 + .13;
    B.curve([[lerp(a[0], b[0], u0), lerp(a[1], b[1], u0)], [lerp(a[0], b[0], u1), lerp(a[1], b[1], u1)]], .006, '#efe4c8'); }   // white stitches
  for (let i = 0; i < 4; i++) { B.curve([[-.62 + i * .035, .3], [-.5 + i * .035, .42]], .005, '#cfc6a8'); B.curve([[-.5 + i * .035, .3], [-.62 + i * .035, .42]], .005, 'rgba(30,34,26,.6)'); }   // a darn on the other side
  B.spot(-.3, .7, c => { c.beginPath(); c.ellipse(0, 0, .016, .022, .3, 0, TAU); c.fillStyle = '#2a2d24'; c.fill(); });   // a small moth hole
}
const STUB = Array.from({ length: 90 }, (_, i) => [(hash(i * 3.1) - .5) * 1.5, -.28 - hash(i * 7.7 + 2) * .62]).filter(([x, y]) => x * x + y * y < .8 && !(Math.abs(x) < .24 && y > -.66 && y < -.44));
const HAIR_TOP = c => { c.beginPath(); c.moveTo(-1.07, .0); c.bezierCurveTo(-1.22, .72, -.6, 1.2, -.05, 1.16); c.lineTo(.08, 1.3); c.lineTo(.2, 1.14); c.bezierCurveTo(.66, 1.12, 1.2, .7, 1.06, .0);
  c.lineTo(.92, .3); c.lineTo(.74, .44); c.lineTo(.56, .64); c.lineTo(.3, .52); c.lineTo(.05, .7); c.lineTo(-.22, .55); c.lineTo(-.5, .66); c.lineTo(-.74, .44); c.lineTo(-.92, .26); c.closePath(); };
const HOMME = {
  ...C.salaryman, name: 'homme', base: JM.j, hairCol: JM.hair, brow: '#6f6448', browMin: 1, mouthY: -.58, eyeY: -.08, skin: '#fcfbf7',
  hair(Hd) { Hd.side(-1, -.26, .5, .17, JM.hair); Hd.side(1, -.26, .5, .17, JM.hair); },
  hairTop(Hd) { Hd.frame(c => { c.lineJoin = 'round'; c.save(); c.beginPath(); c.rect(-5, -5, 10, 10); c.arc(0, 0, 1, 0, TAU, true); c.clip('evenodd'); HAIR_TOP(c); c.lineWidth = 2.2 * Hd.wOut / Hd.R; c.strokeStyle = OUT; c.stroke(); c.restore();
    HAIR_TOP(c); c.fillStyle = JM.hair; c.fill(); c.save(); HAIR_TOP(c); c.clip(); c.strokeStyle = JM.hairL; c.lineWidth = .04; c.lineCap = 'round'; c.globalAlpha = .7;
    for (const [x0, y0, x1, y1] of [[-.5, .95, .1, 1.08], [-.1, .8, .5, .92], [.3, 1.0, .7, .9]]) { c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2, Math.max(y0, y1) + .06, x1, y1); c.stroke(); } c.restore(); }); },
  face(c) {                                                                                                             // tired eyes (bags) and stubble
    const ex = .29, ey = -.08; c.save(); c.lineCap = 'round';
    for (const sg of [-1, 1]) { c.beginPath(); c.arc(sg * ex, ey + .06, .2, PI + .55, TAU - .55); c.lineWidth = .04; c.strokeStyle = 'rgba(112,96,150,.6)'; c.stroke();
      c.beginPath(); c.arc(sg * ex, ey + .0, .26, PI + .8, TAU - .8); c.lineWidth = .025; c.strokeStyle = 'rgba(112,96,150,.4)'; c.stroke(); }
    c.fillStyle = 'rgba(58,52,48,.5)'; for (const [x, y] of STUB) { c.beginPath(); c.arc(x, y, .016, 0, TAU); c.fill(); } c.restore(); },
  costume: hommeCostume,
  mitten: { col: '#f6f3ec', cuff: JM.jd, knit: '#ffffff' }, glove: undefined,
};
const EXM = {
  tired: { open: .42, browA: 1, browTilt: -.35, browY: 0, smile: -.35, mw: .11 },
  worry: { wide: .9, browA: 1, browY: .1, browTilt: -.75, smile: -.6, mw: .13 },
  wince: { open: .5, lookY: -.5, browA: 1, browTilt: -.7, browY: .05, smile: -.5, mopen: .25, teeth: 2, mw: .17 },
  sad: { open: .5, lookY: -.4, browA: 1, browTilt: -.85, browY: .06, smile: -.8, mw: .12 },
  sick: { open: .3, browA: 1, browTilt: -.9, browY: .05, smile: -.85, mw: .1, puff: 1, sweat: 1 },
};

// ── painted germ card (flat 2D, ink outline, little arms): the look of the painted panels of props/bubble.js ──
function germTex(seed) {
  const N = 320, cv = LT.canvas(N, N), q = cv.getContext('2d'), r = 86, cx = N / 2, cy = N / 2 + 6; q.lineJoin = 'round'; q.lineCap = 'round';
  const ink = w => { q.lineWidth = w; q.strokeStyle = INK; q.stroke(); };
  for (const sg of [-1, 1]) { const x0 = cx + sg * r * .9, y0 = cy + 6, x1 = cx + sg * (r + 46), y1 = cy - 34 + (seed % 2 ? 60 : 0) * (sg > 0 ? 1 : 0);                       // arms: ink under green
    for (const [w, col] of [[22, INK], [11, '#4f9436']]) { q.beginPath(); q.moveTo(x0, y0); q.quadraticCurveTo((x0 + x1) / 2, y0 + 16, x1, y1); q.lineWidth = w; q.strokeStyle = col; q.stroke(); }
    for (let k = -1; k <= 1; k++) for (const [w, col] of [[13, INK], [5, '#4f9436']]) { q.beginPath(); q.moveTo(x1, y1); q.lineTo(x1 + sg * 13 + (sg > 0 ? 0 : 0), y1 - 12 + k * 13); q.lineWidth = w; q.strokeStyle = col; q.stroke(); } }
  q.beginPath(); for (let i = 0; i <= 72; i++) { const a = i / 72 * TAU, rr = r * (1 + .15 * Math.max(0, Math.sin(a * 7 + seed))); q.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } q.closePath();
  q.fillStyle = seed % 2 ? '#6fb04a' : '#58a03c'; q.fill(); ink(12);
  q.save(); q.clip(); for (let i = 0; i < 260; i++) { q.fillStyle = `rgba(${i % 2 ? '20,60,10' : '220,250,160'},${.05 + .06 * hash(i + seed * 9)})`; q.beginPath(); q.arc(cx + (hash(i * 1.7 + seed) - .5) * 2.4 * r, cy + (hash(i * 2.9 + seed) - .5) * 2.4 * r, 3 + 7 * hash(i * .7), 0, TAU); q.fill(); }
  q.fillStyle = 'rgba(30,70,20,.22)'; q.beginPath(); q.arc(cx + r * .3, cy + r * .45, r * .8, 0, TAU); q.fill(); q.restore();
  q.fillStyle = 'rgba(210,245,150,.7)'; q.beginPath(); q.ellipse(cx - r * .38, cy - r * .5, r * .2, r * .13, -.5, 0, TAU); q.fill();
  for (const ex of [-.36, .32]) { q.beginPath(); q.ellipse(cx + ex * r, cy - r * .1, r * .24, r * .28, 0, 0, TAU); q.fillStyle = '#fbf8ee'; q.fill(); ink(7); q.beginPath(); q.arc(cx + ex * r + r * .06, cy - r * .05, r * .11, 0, TAU); q.fillStyle = INK; q.fill(); }
  q.beginPath(); q.moveTo(cx - r * .62, cy - r * .56); q.lineTo(cx - r * .14, cy - r * .36); q.moveTo(cx + r * .6, cy - r * .56); q.lineTo(cx + r * .1, cy - r * .36); ink(10);   // angry brows
  q.beginPath(); q.moveTo(cx - r * .34, cy + r * .42); q.quadraticCurveTo(cx, cy + r * (seed % 2 ? .7 : .2), cx + r * .34, cy + r * .42); ink(9);
  if (seed % 2) { q.fillStyle = '#fbf8ee'; q.beginPath(); q.moveTo(cx - r * .14, cy + r * .5); q.lineTo(cx - r * .05, cy + r * .66); q.lineTo(cx + .04 * r, cy + r * .54); q.closePath(); q.fill(); ink(4); }
  return LT.tex(cv, { aniso: 8 });
}
// patched cloth (placemat): brown sacking with a stitched blue patch and a frayed edge
function clothTex() {
  const W = 512, H = 384, cv = LT.canvas(W, H), q = cv.getContext('2d'); q.fillStyle = '#93744d'; q.fillRect(0, 0, W, H);
  for (let i = 0; i < W; i += 7) { q.fillStyle = `rgba(60,42,24,${.14 + .12 * hash(i)})`; q.fillRect(i, 0, 3, H); } for (let j = 0; j < H; j += 7) { q.fillStyle = `rgba(236,214,170,${.08 + .1 * hash(j + 5)})`; q.fillRect(0, j, W, 3); }
  for (let i = 0; i < 40; i++) { q.fillStyle = `rgba(40,28,18,${.05 + .1 * hash(i * 3)})`; q.beginPath(); q.arc(hash(i) * W, hash(i * 5.3) * H, 10 + 40 * hash(i * 2.2), 0, TAU); q.fill(); }
  q.fillStyle = '#5f7f96'; q.strokeStyle = INK; q.lineWidth = 5; q.beginPath(); q.roundRect(318, 222, 150, 118, 8); q.fill(); q.stroke(); q.setLineDash([13, 10]); q.lineWidth = 5; q.strokeStyle = '#efe4c8'; q.beginPath(); q.roundRect(331, 235, 124, 92, 6); q.stroke();
  q.strokeStyle = '#c96b4a'; q.beginPath(); q.moveTo(40, 60); q.lineTo(150, 84); q.stroke(); q.setLineDash([]); q.lineWidth = 8; q.strokeStyle = 'rgba(40,28,18,.55)'; q.strokeRect(4, 4, W - 8, H - 8);
  return LT.tex(cv, { aniso: 8 });
}

export async function build(ctx, K) {
  const KM = await import('../sets/kitchen.js'), KT = await KM.build(ctx, { shaft: .12 }); ctx.envs.kitchen_poor = ctx.envs.kitchen;
  const at = (x, y, z) => KT.at(x, y, z), kk = (x, y, z, tx, ty, tz, fov) => [...at(x, y, z).toArray(), ...at(tx, ty, tz).toArray(), fov];
  // the set stays as it is on disk; in this film only this take uses it, so two of its live materials are dulled here: the bright "outside" behind the window and the glowing curtains
  { const out = KT.group.getObjectByName('outside'); if (out) out.material.color.setRGB(1.05, 1.25, 1.6);
    KT.group.traverse(m => { if (m.isMesh && m.material && m.material.emissive && m.material.vertexColors && m.material.side === THREE.DoubleSide) { m.material.emissiveIntensity = .05; m.material.color.set('#a8924a'); } }); }

  // ── materials (kit) ──
  const woodD = M.wood({ col: '#6b4c31', boards: 5, tile: .8, worn: .75, seed: 21, n: 512, gap: .012 }), woodC = M.timber('#5e452f', { tile: .7, worn: .6, seed: 9 });
  const steel = M.steel(.42), brassD = M.brass(.42), leather = M.matte('#9a5a32', .7), leatherD = M.matte('#3f2518', .8), ironM = M.iron(.6), clay = M.matte('#a88f6c', .9);
  const plateM = new THREE.MeshPhysicalMaterial({ color: '#d8d0ba', roughness: .42, metalness: 0, clearcoat: .5, clearcoatRoughness: .3 }), rimBlue = M.matte('#5d7fae', .5);
  const potM = new THREE.MeshStandardMaterial({ color: '#8c8e8a', metalness: .85, roughness: .52, envMapIntensity: 1.1 }), sootM = M.matte('#26221f', .9);
  const mesh = (geo, mat, parent, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; parent.add(m); return m; };
  const bx = (mat, parent, x0, x1, y0, y1, z0, z1, r = .006) => mesh(G.boxUV(G.rbox(x1 - x0, y1 - y0, z1 - z0, r).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)), mat, parent);

  // ── XG: everything this take adds to the room (kitchen-local coordinates) ──
  const XG = new THREE.Group(); XG.name = 'abroad'; XG.position.copy(at(0, 0, 0)); ctx.scene.add(XG);
  const TG = new THREE.Group(); TG.position.set(.35, 0, .15); TG.rotation.y = .25; XG.add(TG); const TY = .74;
  // bare table (.74 x .84 m), worn planks
  bx(woodD, TG, -.42, .32, TY - .035, TY, -.42, .42, .01); for (const x of [-.37, .27]) for (const z of [-.37, .37]) bx(woodC, TG, x - .025, x + .025, 0, TY - .035, z - .025, z + .025, .006);
  bx(woodC, TG, -.36, .26, TY - .11, TY - .035, -.37, -.35); bx(woodC, TG, -.36, .26, TY - .11, TY - .035, .35, .37); bx(woodC, TG, -.37, -.35, TY - .11, TY - .035, -.36, .36); bx(woodC, TG, .25, .27, TY - .11, TY - .035, -.36, .36);
  // his stool (seat top .45)
  mesh(new THREE.CylinderGeometry(.17, .16, .035, 24), woodC, TG, .6, .4325, 0); for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + .4, l = mesh(new THREE.CylinderGeometry(.018, .022, .43, 10), woodC, TG, .6 + Math.cos(a) * .13, .215, Math.sin(a) * .13); l.rotation.set(Math.sin(a) * .12, 0, -Math.cos(a) * .12); }
  // patched cloth under the plate
  { const g = new THREE.BoxGeometry(.3, .004, .4), m = new THREE.MeshStandardMaterial({ map: clothTex(), roughness: .95, metalness: 0 }); const c = mesh(g, m, TG, .05, TY + .002, .0); c.rotation.y = .06; }
  // chipped plate: a lathe with a gap in the rim (the chip, bare clay), a blue rim line, a hairline crack
  const PC = V(.05, TY + .004, 0), GAP = .36, PH0 = 3.7;
  { const P = new THREE.Group(); P.position.copy(PC); TG.add(P); const v2 = a => a.map(([r, y]) => new THREE.Vector2(r, y));
    const full = v2([[.0001, 0], [.075, 0], [.142, .016], [.152, .022], [.148, .027], [.078, .009], [.0001, .009]]), cut = v2([[.0001, 0], [.075, 0], [.122, .0112], [.121, .019], [.078, .009], [.0001, .009]]);
    const a = new THREE.LatheGeometry(full, 56, PH0, TAU - GAP); a.computeVertexNormals(); mesh(a, plateM, P); const b = new THREE.LatheGeometry(cut, 8, PH0 + TAU - GAP, GAP); b.computeVertexNormals(); mesh(b, plateM, P);
    const edge = []; for (let i = 0; i <= 6; i++) { const ph = PH0 + TAU - GAP + GAP * i / 6, r = .123 + .008 * Math.abs(Math.sin(i * 2.1)); edge.push([r * Math.sin(ph), .016, r * Math.cos(ph)]); } mesh(G.tube(edge, .0042, 6), clay, P);
    mesh(new THREE.TorusGeometry(.136, .0022, 6, 60, TAU - GAP - .08).rotateX(PI / 2).rotateY(PH0 + TAU - GAP - .04 - PI / 2), rimBlue, P, 0, .0185, 0);
    mesh(G.tube([[-.02, .0096, .03], [-.05, .0098, .05], [-.06, .012, .085], [-.095, .0165, .1], [-.105, .02, .125]], .0011, 5), sootM, P); }
  // the cracked raw egg on it (props/food.js, 1.4x) and its two half shells on the table
  const egg = K.F.rawEgg(); TG.add(egg.group); egg.group.position.set(PC.x, PC.y + .0098, PC.z); egg.set({ flat: 1 });
  const shell = K.F.eggCrack(); TG.add(shell.group); shell.group.position.set(-.2, TY + .034, -.25); shell.group.rotation.set(.0, .7, PI); shell.set({ open: 1 });
  // fork (20 cm): tip at the origin, handle along +Y
  const fork = new THREE.Group(); fork.scale.setScalar(1.5); XG.add(fork);
  { for (const x of [-.011, 0, .011]) mesh(new THREE.BoxGeometry(.0042, .05, .003).translate(x, .025, 0), steel, fork); mesh(new THREE.BoxGeometry(.03, .022, .003).translate(0, .06, 0), steel, fork);
    mesh(new THREE.BoxGeometry(.009, .035, .003).translate(0, .088, 0), steel, fork); mesh(G.rbox(.016, .1, .005, .002).translate(0, .15, 0), steel, fork); }
  // purse: a flat worn leather pouch with a brass kiss-lock (origin = centre, mouth toward +Y, thin along Z), and ONE coin (cartoon size, 7 cm)
  const coinM = new THREE.MeshStandardMaterial({ color: '#e6bd4e', metalness: .85, roughness: .32, emissive: '#5a400c', emissiveIntensity: .5 });
  const purse = new THREE.Group(); purse.scale.setScalar(1.3); XG.add(purse);
  { mesh(new THREE.SphereGeometry(1, 24, 16).scale(.082, .062, .024), leather, purse, 0, -.012, 0);
    mesh(new THREE.TorusGeometry(.066, .009, 8, 24, PI).scale(1, .5, 1), coinM, purse, 0, .026, 0); for (const s of [-1, 1]) mesh(new THREE.SphereGeometry(.0095, 12, 8), brassD, purse, s * .007, .062, 0); }
  const coin = new THREE.Group(); coin.scale.setScalar(1.45); XG.add(coin);
  { mesh(new THREE.CylinderGeometry(.035, .035, .005, 32), coinM, coin); mesh(new THREE.TorusGeometry(.031, .0028, 6, 32).rotateX(PI / 2), coinM, coin, 0, .0025, 0); mesh(new THREE.TorusGeometry(.031, .0028, 6, 32).rotateX(PI / 2), coinM, coin, 0, -.0025, 0);
    mesh(new THREE.CylinderGeometry(.008, .008, .0062, 14), leatherD, coin); }
  // bare bulb on a wire above the table (swings a little), with its small warm pool of light
  const BP = V(-.05, 1.98, 0), hang = new THREE.Group(); TG.add(hang); hang.position.set(BP.x, 2.6, BP.z); const HL = 2.6 - BP.y;
  mesh(new THREE.CylinderGeometry(.004, .004, HL - .09, 6).translate(0, -(HL - .09) / 2, 0), ironM, hang); mesh(new THREE.CylinderGeometry(.03, .02, .012, 12).translate(0, -.006, 0), ironM, hang);
  mesh(new THREE.CylinderGeometry(.017, .019, .05, 12).translate(0, -HL + .065, 0), ironM, hang);
  const bulbM = new THREE.MeshStandardMaterial({ color: '#fff2c8', emissive: '#ffb648', emissiveIntensity: 5, roughness: .3 }), bulb = mesh(new THREE.SphereGeometry(.036, 20, 14).scale(1, 1.2, 1).translate(0, -HL, 0), bulbM, hang); bulb.castShadow = false;
  // two spots from the bulb (a point light would glint on the glossy floor): the pool on the table, and a weaker one on the man
  const lamp = new THREE.SpotLight(0xffa64d, 26, 4, .5, .65, 2); lamp.position.set(0, -HL - .02, 0); hang.add(lamp); lamp.target.position.set(0, -HL - 1.3, 0); hang.add(lamp.target);
  const lamp2 = new THREE.SpotLight(0xffa64d, 9, 3, .34, .8, 2); lamp2.position.set(0, -HL - .02, 0); hang.add(lamp2); lamp2.target.position.set(.65, -1.4, 0); hang.add(lamp2.target);
  // a dented pot on the worktop and an empty chair
  { const pts = [[.0001, 0], [.108, 0], [.118, .012], [.12, .135], [.125, .14], [.117, .14], [.113, .014], [.0001, .014]].map(([r, y]) => new THREE.Vector2(r, y)), g = new THREE.LatheGeometry(pts, 40); const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), ph = Math.atan2(z, x); let d = 0; for (const [a, yy, k] of [[.6, .08, .02], [2.4, .05, .014], [-1.3, .1, .016]]) { const da = Math.atan2(Math.sin(ph - a), Math.cos(ph - a)); d += k * Math.exp(-(da * da) / .1 - ((y - yy) ** 2) / .0016); }
      const r = Math.hypot(x, z); if (r > .02) p.setXYZ(i, x * (1 - d / r), y, z * (1 - d / r)); } g.computeVertexNormals();
    const pot = new THREE.Group(); pot.position.set(1.66, .94, -1.27); pot.rotation.y = .5; XG.add(pot); mesh(g, potM, pot); mesh(new THREE.CylinderGeometry(.112, .11, .012, 32), sootM, pot, 0, .004, 0);
    for (const s of [-1, 1]) mesh(new THREE.TorusGeometry(.03, .006, 8, 14, PI).rotateX(-PI / 2).rotateY(s > 0 ? -PI / 2 : PI / 2), ironM, pot, s * .122, .112, 0);
    const lid = mesh(new THREE.LatheGeometry([[.0001, .018], [.06, .014], [.122, 0], [.124, .004], [.06, .02], [.0001, .024]].map(([r, y]) => new THREE.Vector2(r, y)), 32), potM, pot, .03, .142, .01); lid.rotation.z = .12; mesh(new THREE.SphereGeometry(.014, 12, 8), sootM, lid, 0, .034, 0);
    const ch = new THREE.Group(); ch.position.set(-1.5, 0, -.2); ch.rotation.y = .12; XG.add(ch);                        // faces the table (+X)
    bx(woodC, ch, -.2, .2, .43, .46, -.2, .2, .008); for (const x of [-.18, .18]) for (const z of [-.18, .18]) bx(woodC, ch, x - .018, x + .018, 0, x < 0 ? .86 : .43, z - .018, z + .018, .005);
    bx(woodC, ch, -.19, -.17, .78, .85, -.18, .18, .005); bx(woodC, ch, -.19, -.17, .6, .66, -.18, .18, .005); }
  XG.updateMatrixWorld(true);
  const TW = (x, y, z) => TG.localToWorld(V(x, y, z));                                                                  // table-local -> world
  // germs: 4 painted cards over the plate
  const GERMS = [[-.19, .2, .15, 0], [.02, .31, .13, 1], [.2, .23, .16, 2], [.07, .1, .115, 3]].map(([dx, dy, s, i]) => { const tx = germTex(i + 1), m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1),
      new THREE.MeshStandardMaterial({ map: tx, emissiveMap: tx, emissive: 0xffffff, emissiveIntensity: .42, roughness: .85, metalness: 0, alphaTest: .5, side: THREE.DoubleSide })); m.castShadow = true; ctx.scene.add(m); return { m, dx, dy, s, i }; });

  // ── the man ──
  const man = R6.make(ctx, HOMME); man.mesh.material.uniforms.tint.value.setRGB(.88, .9, .95);
  const YAW = PI - .25, MP = TW(.6, 0, 0), Fm = V(Math.cos(YAW), 0, Math.sin(YAW));
  const eMan = R6.exprTrack([[0, EXM.tired], [T(153), EXM.worry, .2], [T(155) + .1, EXM.wince, .12], [T(156) + .1, EXM.worry, .2], [T(158) + .1, EXM.wince, .12], [T(159) + .1, EXM.worry, .2],
    [T(162), EXM.tired, .25], [T(166) + .2, EXM.sad, .2], [T(170), EXM.worry, .15], [T(170) + .35, EXM.sick, .2]], 13);

  // ── acting, pure functions of t ──
  const EGGW = TW(PC.x, PC.y + .02, PC.z);
  const pk = t => Math.max(bump(t, T(155) - .16, T(155) + .2), bump(t, T(158) - .16, T(158) + .2), bump(t, T(160) - .14, T(160) + .18));            // three hesitant pokes
  function forkAt(t) {                                                                                                  // -> { tip, d (tip -> handle) }
    const d0 = TW(.45, .62, -.3).sub(TW(0, 0, 0)).normalize(), tip0 = EGGW.clone().addScaledVector(d0, .1 * (1 - pk(t)) + .004).add(V(0, .006 * Math.sin(t * 9) * (1 - pk(t)), 0));
    const u = ss(seg(t, T(161) + .05, T(162) + .1)), d1 = TW(1, 0, -.15).sub(TW(0, 0, 0)).normalize(), tip1 = TW(.0, TY + .012, -.27);
    return { tip: tip0.lerp(tip1, u), d: d0.lerp(d1, u).normalize(), down: u };
  }
  const tPick = T(161) + .1, tUp0 = T(162) + .08, tUp1 = T(165) + .1, tDrop = T(166), tLow0 = T(168), tLow1 = T(169) + .1, fall = .26;
  const purseRest = TW(.06, TY + .027, .27), purseHi = TW(.16, 1.1, .3), purseLow = TW(.2, TY + .03, .3), coinLand = TW(.13, TY + .005, .27);
  const qFlat = new THREE.Quaternion().setFromEuler(new THREE.Euler(-PI / 2, .25 + .5, 0, 'YXZ')), qUp = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, .25 + PI / 2 - .5, 0)),
    qDown = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, .25 + PI / 2 - .5, PI * .97)), qSide = new THREE.Quaternion().setFromEuler(new THREE.Euler(-PI / 2, .25 - .4, 0, 'YXZ'));
  function purseAt(t) {
    const up = ss(seg(t, tUp0, tUp1 - .3)), flip = ss(seg(t, T(164), tUp1)), low = ss(seg(t, tLow0, tLow1)), shake = bump(t, tDrop - .05, tDrop + .75) * Math.sin((t - tDrop) * 26);
    const p = purseRest.clone().lerp(purseHi, up); p.y += .03 * bump(up, 0, 1) + .022 * shake; p.lerp(purseLow, low);
    let q = qFlat.clone().slerp(qUp, ss(seg(t, tUp0, tUp0 + .35))); q.slerp(qDown, flip); q.slerp(qSide, low); return { p, q };
  }
  function coinAt(t) {                                                                                                  // inside the purse until w166, falls, one bounce, spins flat
    if (t < tDrop) return null; const a = t - tDrop, y0 = purseHi.y - .07, y1 = coinLand.y; let y, tilt, spin;
    if (a < fall) { const u = a / fall; y = lerp(y0, y1, u * u); tilt = PI / 2 * (1 - .55 * u); spin = a * 22; }
    else { const b = a - fall, hop = .05 * bump(b, 0, .2) + .014 * bump(b, .2, .32), dec = Math.exp(-b * 5.5); y = y1 + hop + .012 * dec; tilt = .5 * dec * Math.abs(Math.cos(b * 16)); spin = fall * 22 + 9 * (1 - Math.exp(-b * 3)); }
    return { p: V(lerp(purseHi.x, coinLand.x, cl(a / fall)), y, lerp(purseHi.z, coinLand.z, cl(a / fall))), tilt, spin };
  }
  const green = t => ss(seg(t, T(170), T(171) + .15));

  // ── camera: two shots (kitchen-local keys). 20: wide from the -Z side of the open end; 21: medium close from the +Z wall side ──
  const SH = shots([
    { t: T(152), name: '20 wide: the room, the man at his bare table', a: kk(-2.8, 1.55, -.7, .5, .82, .05, 57), b: kk(-2.32, 1.5, -.6, .55, .82, .04, 55.5) },
    { t: T(162), name: '21 medium close, other side: purse and coin, then the green face', a: kk(-2.74, 1.56, 1.52, .7, .82, .12, 46), b: kk(-2.2, 1.46, .8, .74, .88, .1, 52) },
  ], T(173));
  const camAt = SH.camAt;
  const headOf = () => (man.J && man.J.Hc ? man.J.Hc.toArray() : MP.clone().add(V(0, 1.4, 0)).toArray());
  const FT = focusTrack([[T(152), headOf, { pull: 0 }], [T(157), EGGW.toArray(), { pull: .5 }], [T(162), coinLand.toArray(), { pull: 0 }], [T(169) + .1, headOf, { pull: .5 }]]);

  let shown = true;
  function update(ts, tc) {
    const t = tc;
    KT.state('kitchen_poor'); KT.shadowAt(); KT.set({ shaft: .12 });
    const C0 = camAt(ts); place(ctx, C0); const cam = ctx.camera, e = cam.matrixWorld.elements, cr = V(e[0], e[1], e[2]), cu = V(e[4], e[5], e[6]), cp = V(C0[0], C0[1], C0[2]);
    hang.rotation.set(.018 * Math.sin(t * 1.3), 0, .022 * Math.sin(t * 1.7 + 1)); { const fl = 1 + .04 * Math.sin(t * 23) * Math.sin(t * 7.1); lamp.intensity = 26 * fl; lamp2.intensity = 9 * fl; }
    egg.set({ flat: 1, wob: 2.4 * pk(t) * Math.sin(t * 30) + .5 * Math.sin(t * 2) });

    // props in his hands
    const Fk = forkAt(t), P = purseAt(t), Cn = coinAt(t), g = green(t);
    fork.position.copy(XG.worldToLocal(Fk.tip.clone())); fork.quaternion.setFromUnitVectors(UP, Fk.d); if (Fk.down > .5) fork.rotateY(PI / 2 * ss(seg(Fk.down, .5, 1)));
    purse.position.copy(XG.worldToLocal(P.p.clone())); purse.quaternion.copy(P.q);
    coin.visible = shown && !!Cn; if (Cn) { coin.position.copy(XG.worldToLocal(Cn.p.clone())); coin.rotation.set(Cn.tilt, Cn.spin, 0, 'YXZ'); }

    // the man: seated, leaning over the plate; right hand = fork, then the belly; left hand = table edge, then the purse
    const S = R6.sit(man.G, MP.toArray(), YAW, .45), sick = ss(seg(t, T(170) + .1, T(171) + .2));
    S.lean = .12 + .05 * pk(t) + .1 * sick - .05 * bump(t, tUp0, tLow1); S.bob = .004 * Math.sin(t * 1.9) - .012 * sick; S.roll = .02 * Math.sin(t * 5) * sick;
    const gFork = { grip: Fk.tip.clone().addScaledVector(Fk.d, .22).toArray(), kind: 'grip' }, restR = { grip: TW(.24, TY + .03, -.2).toArray(), kind: 'open' }, belly = { chest: [.17, .02, -.4], kind: 'open' };
    let hR = t < T(162) + .1 ? gFork : { mix: [gFork, restR, ss(seg(t, T(162) + .1, T(162) + .45))] }; if (t >= T(170)) hR = { mix: [restR, belly, ss(seg(t, T(170), T(170) + .4))] };
    const restL = { grip: TW(.22, TY + .03, .2).toArray(), kind: 'open' }, gPurse = { grip: P.p.clone().add(V(0, .0, 0)).toArray(), kind: 'grip' };
    let hL = t < tPick ? restL : { mix: [restL, gPurse, ss(seg(t, tPick, tUp0))] }; if (t >= tLow1) hL = { mix: [gPurse, restL, ss(seg(t, tLow1, tLow1 + .35))] };
    S.hands = { L: hL, R: hR };
    let look = EGGW.clone().add(V(0, .05, 0));
    if (t >= T(162)) look = P.p.clone(); if (t >= tDrop + .1) look = (Cn ? Cn.p : coinLand).clone(); if (t >= T(168)) look = coinLand.clone().lerp(EGGW, ss(seg(t, T(169), T(170)))); if (t >= T(171)) look = EGGW.clone().lerp(cp, .35 * ss(seg(t, T(171), T(172))));
    S.head = { tilt: .1 * sick * Math.sin(t * 3.1) + .05 * bump(t, tDrop, tDrop + 1) };
    HOMME.skin = g > .001 ? R6.mixC('#fcfbf7', '#a7cf74', g) : '#fcfbf7';
    man.draw({ ...S, ...eMan(t), lookAt: look.toArray() }, { t });

    // germs over the plate: pop one by one from w170, wobble, wave their little arms; cards face the camera
    const base = EGGW.clone().addScaledVector(cp.clone().sub(EGGW).normalize(), .1);
    for (const G_ of GERMS) { const k = backOut((t - (T(170) + .12 + G_.i * .13)) / .3, 2.6), m = G_.m; m.visible = shown && k > .001; if (!m.visible) continue;
      m.position.copy(base).addScaledVector(cr, G_.dx + .012 * Math.sin(t * 5 + G_.i * 2)).addScaledVector(cu, G_.dy + .018 * Math.sin(t * 6.5 + G_.i * 1.7));
      m.quaternion.copy(cam.quaternion); m.rotateZ(.22 * Math.sin(t * 8.5 + G_.i * 2.1)); m.scale.setScalar(G_.s * 1.9 * k * (1 + .05 * Math.sin(t * 12 + G_.i))); }

    focus(ctx, FT, tc, camAt(tc));
  }

  return {
    camAt, update, cuts: SH.cuts, shots: SH.list, KT,
    show(on) { shown = on; KT.group.visible = on; XG.visible = on; man.mesh.visible = on; man.prox.visible = on; for (const g of GERMS) g.m.visible = false; },
    subjects(t) { return [{ name: 'homme', head: man.J.Hc, feet: MP, face: man.J.F, key: t >= T(152) && t < T(173), plant: { L: null, R: null } }]; },
  };
}
