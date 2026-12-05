// sets/kitchen_dress.js (episode un-centime): the dressing of his kitchen on top of sets/kitchen.js, after the model sheet refs/M01_cuisine.jpg and the anchor refs/K0a.jpg.
// Local units and axes are the kitchen's (window in the +X wall, counter along -Z, table by +Z, camera on the -X side). Nothing here touches light or post.
// build(ctx, K) -> { group, backdrop, lamp(on 0-1), steamAt }: K = the api of sets/kitchen.js. Zones: window wall (city backdrop with cumulus, sill plants, radiator, calendar),
// counter (coffee machine, toaster, mugs on hooks, plants and ivy on the cabinets, fridge magnets and notes), +Z wall (coats on hooks, frames, clock), ceiling (pendant lamp),
// floor (dog basket, bin), foreground (a chair back and a small table edge near the camera), life (kettle steam).
import * as THREE from 'three';
import * as M from '../kit/mat.js';
import { ORIGIN, DIM } from './kitchen.js';
import { plume } from '../kit/steam.js';
const { G } = M, PI = Math.PI, C = h => new THREE.Color(h);
const std = (hex, rough = .8, o = {}) => M.memo('kd_' + hex + rough + JSON.stringify(o), () => new THREE.MeshStandardMaterial({ color: C(hex), roughness: rough, metalness: 0, ...o }));
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

// the view through the window: saturated blue sky, big white cumulus with flat bases, brick blocks with chimneys (drawn once on a canvas)
export function cityTex() {
  const W = 1024, H = 900, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d');
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1f5fd0'); g.addColorStop(.6, '#4f93e8'); g.addColorStop(1, '#9cc6f2'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  const cloud = (x, y, s, seed) => { c.save(); c.beginPath(); c.rect(x - 4 * s, y - 4 * s, 8 * s, 4 * s); c.clip();
    for (const [col, dy] of [['#b9b4dc', .16], ['#fffdf6', 0]]) { c.fillStyle = col; c.beginPath(); for (let i = 0; i < 7; i++) { const a = (i - 3) / 3, r = s * (1.0 - .45 * Math.abs(a)) * (.8 + .4 * hash(seed + i)); c.moveTo(x + a * 2.1 * s + r, y - r * .7 + dy * s); c.arc(x + a * 2.1 * s, y - r * .7 + dy * s, r, 0, 7); } c.fill(); } c.restore(); };
  cloud(230, 250, 110, 1); cloud(700, 170, 130, 5); cloud(520, 420, 90, 9); cloud(110, 480, 70, 13); cloud(900, 430, 80, 17);
  const block = (x, w, top, col, seed) => { c.fillStyle = col; c.fillRect(x, top, w, H - top); c.fillStyle = 'rgba(60,25,20,.28)'; for (let yy = top + 6; yy < H; yy += 9) { c.fillRect(x, yy, w, 1.5); for (let xx = x + ((yy / 9 | 0) % 2) * 11; xx < x + w; xx += 22) c.fillRect(xx, yy - 7.5, 1.5, 7.5); } c.fillStyle = 'rgba(40,20,30,.25)'; c.fillRect(x, top, w * .12, H - top); c.fillStyle = '#4a2f2c'; c.fillRect(x - 6, top - 10, w + 12, 12);
    for (let i = 0; i < 3; i++) { const cx = x + w * (.2 + .3 * i); c.fillStyle = '#7a4034'; c.fillRect(cx, top - 44 - 14 * hash(seed + i), 26, 44); c.fillStyle = '#3a2422'; c.fillRect(cx - 3, top - 50 - 14 * hash(seed + i), 32, 8); }
    for (let yy = top + 26; yy < H - 30; yy += 74) for (let xx = x + 22; xx < x + w - 40; xx += 62) { c.fillStyle = '#f1e7d2'; c.fillRect(xx - 4, yy - 4, 38, 52); c.fillStyle = hash(xx * .13 + yy) > .6 ? '#f6d98a' : '#34425e'; c.fillRect(xx, yy, 30, 44); c.fillStyle = '#f1e7d2'; c.fillRect(xx + 13, yy, 3, 44); } };
  block(-40, 300, 600, '#9a5a48', 1); block(270, 260, 540, '#a8664f', 4); block(540, 250, 640, '#8f5142', 7); block(800, 260, 580, '#a05c47', 11);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
// a small flat picture (frame content, calendar page, note) as a canvas texture
export function cardTex(w, h, draw) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }

export async function build(ctx, K) {
  const g = new THREE.Group(); g.name = 'kitchen_dress'; g.position.copy(ORIGIN); ctx.scene.add(g);
  const by = new Map(), add = (mat, geo) => { if (!by.has(mat)) by.set(mat, []); by.get(mat).push(geo.index ? geo.toNonIndexed() : geo); return geo; };
  const box = (mat, x0, x1, y0, y1, z0, z1, r = .006) => add(mat, G.rbox(x1 - x0, y1 - y0, z1 - z0, Math.max(r, .002), 1).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2));
  const cyl = (mat, r0, r1, h, x, y, z, ax = 'y', seg = 18) => { const ge = new THREE.CylinderGeometry(r0, r1, h, seg); if (ax === 'x') ge.rotateZ(PI / 2); else if (ax === 'z') ge.rotateX(PI / 2); return add(mat, ge.translate(x, y, z)); };
  const lathe = (mat, prof, x, y, z, seg = 20) => add(mat, G.lathe(prof, seg).translate(x, y, z));
  const sph = (mat, r, x, y, z, sx = 1, sy = 1, sz = 1) => add(mat, new THREE.SphereGeometry(r, 10, 8).scale(sx, sy, sz).translate(x, y, z));
  const D = DIM, terra = std('#b5593a', .85), soil = std('#3a2a20', .95), leafA = std('#3f8a3c', .8), leafB = std('#2c6b33', .8), leafC = std('#6aa84a', .8), white = std('#f2efe8', .45), steel = M.steel(.3), black = std('#17181c', .5),
    wood = M.memo('kd_wood', () => M.wood({ col: '#8a5230', boards: 8, tile: .9, worn: 0, seed: 5, n: 256 })), woodD = std('#5a3520', .7), cream = std('#f1e6cc', .6), brass = M.brass(.35);

  // the catalog curtain is a pure signal yellow; the look target has soft, sun-bleached colours, so the episode tones it to a mustard cream
  { const cm = M.memo('kitchen_curtain', () => null); if (cm) { cm.color.set('#e2bf62'); cm.emissive.set('#b98a2c'); cm.emissiveIntensity = .22; } }
  // ── the window view ──
  const out = K.group.getObjectByName('outside'), tex = cityTex();
  if (out) { out.material = new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color(1.5, 1.48, 1.45) }); out.position.set(D.x1 + 1.4, 1.75, .55); out.scale.set(3.4 / 5, 3.0 / 4.4, 1);
    const far = new THREE.Mesh(new THREE.PlaneGeometry(14, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color(.5, .95, 1.75) })); far.rotation.y = -PI / 2; far.position.set(D.x1 + 2.2, 2.2, .55); g.add(far); }

  // ── plants: a pot with a mound of leaf blobs (deterministic) ──
  const plant = (x, y, z, s, kind = 0, seed = 1) => { lathe(terra, [[0, 0], [.045 * s, 0], [.06 * s, .085 * s], [.066 * s, .09 * s], [.05 * s, .09 * s], [0, .085 * s]], x, y, z, 14); cyl(soil, .05 * s, .05 * s, .006, x, y + .086 * s, z);
    const mats = [leafA, leafB, leafC], n = kind === 1 ? 9 : 14;
    for (let i = 0; i < n; i++) { const a = hash(seed * 7 + i) * 6.28, r = (.02 + .07 * hash(seed + i * 3)) * s, h = (kind === 1 ? .1 + .22 * hash(seed * 3 + i) : .1 + .1 * hash(seed * 3 + i)) * s;
      sph(mats[(i + seed) % 3], .045 * s, x + Math.cos(a) * r, y + .09 * s + h, z + Math.sin(a) * r, kind === 1 ? .45 : 1, kind === 1 ? 1.9 : .8, kind === 1 ? .45 : 1); } };
  // sill (inside the reveal), fridge top, upper cabinets
  plant(3.47, .95, .16, .95, 0, 1); plant(3.47, .95, .42, .8, 1, 2); plant(3.47, .95, .72, 1.0, 0, 3); plant(3.47, .95, .96, .75, 1, 4);
  plant(3.0, 1.72, -1.42, 1.5, 0, 5); plant(3.28, 1.72, -1.36, 1.25, 1, 6); plant(.55, 2.14, -1.52, 1.6, 0, 7); plant(-1.2, 2.14, -1.54, 1.2, 1, 8);
  // ivy hanging from the cabinet-top plant: three strands with leaves
  for (let k = 0; k < 3; k++) { const x0 = .5 + k * .09, pts = []; for (let i = 0; i <= 8; i++) pts.push([x0 + Math.sin(i * .9 + k) * .035, 2.22 - i * (.07 + .012 * k), -1.37 + (i ? .012 : -.1)]);
    add(leafB, G.tube(pts, .006, 6)); for (let i = 1; i <= 8; i++) sph(i % 2 ? leafA : leafC, .034, pts[i][0] + (i % 2 ? .03 : -.03), pts[i][1], pts[i][2] + .012, 1, .9, .35); }
  // jars and a crate on the cabinet tops
  lathe(std('#c9d4d6', .2, { transparent: false }), [[0, 0], [.07, 0], [.075, .02], [.075, .2], [.06, .23], [0, .23]], -2.2, 2.14, -1.5); cyl(woodD, .062, .062, .02, -2.2, 2.38, -1.5);
  lathe(white, [[0, 0], [.06, 0], [.066, .16], [.05, .18], [0, .18]], -1.9, 2.14, -1.52); box(wood, -.6, -.1, 2.14, 2.34, -1.66, -1.42, .008);

  // ── radiator under the window ──
  for (let i = 0; i < 12; i++) box(white, 3.4, 3.47, .16, .76, .08 + i * .08, .14 + i * .08, .02); box(white, 3.43, 3.46, .1, .16, .06, 1.04, .01); cyl(steel, .012, .012, .12, 3.44, .06, .1); cyl(steel, .012, .012, .12, 3.44, .06, 1.0);
  box(std('#e9d9a6', .9), 3.37, 3.4, .5, .8, .3, .62, .008);   // tea towel on the radiator

  // ── a high shelf above the window: jars, books, a trailing plant ──
  box(wood, 3.3, 3.5, 2.37, 2.4, -.25, 1.35, .006); for (const z of [-.15, .55, 1.25]) box(woodD, 3.44, 3.5, 2.27, 2.37, z - .012, z + .012, .004);
  plant(3.4, 2.4, 1.12, 1.3, 0, 9); plant(3.4, 2.4, -.08, 1.1, 1, 10); lathe(std('#14858e', .3), [[0, 0], [.05, 0], [.055, .12], [.04, .14], [0, .14]], 3.4, 2.4, .2); lathe(std('#e2a52a', .3), [[0, 0], [.045, 0], [.05, .09], [0, .1]], 3.4, 2.4, .36);
  for (let i = 0; i < 5; i++) box(std(['#c9443a', '#3f7a6a', '#e9d9a6', '#55617a', '#d98a3c'][i], .8), 3.33, 3.47, 2.4, 2.53 + .02 * (i % 2), .56 + i * .045, .595 + i * .045, .004);
  for (let k = 0; k < 2; k++) { const z0 = 1.16 + k * .08, pts = []; for (let i = 0; i <= 5; i++) pts.push([3.31 - (i ? .01 : -.06), 2.46 - i * .075, z0 + Math.sin(i + k) * .03]); add(leafB, G.tube(pts, .005, 6)); for (let i = 1; i <= 5; i++) sph(i % 2 ? leafA : leafC, .03, pts[i][0] - .01, pts[i][1], pts[i][2] + (i % 2 ? .025 : -.025), .35, .9, 1); }
  // ── back wall between the fridge and the window: a calendar and a towel hook ──
  const calM = new THREE.MeshStandardMaterial({ roughness: .9, map: cardTex(256, 320, (c, w, h) => { c.fillStyle = '#fbf7ee'; c.fillRect(0, 0, w, h); c.fillStyle = '#d2473a'; c.fillRect(0, 0, w, 70); c.fillStyle = '#cfc8b8';
    for (let r = 0; r < 5; r++) for (let q = 0; q < 7; q++) c.fillRect(22 + q * 31, 96 + r * 42, 22, 26); c.fillStyle = '#d2473a'; c.fillRect(22 + 3 * 31, 96 + 2 * 42, 22, 26); }) });
  { const m = new THREE.Mesh(new THREE.PlaneGeometry(.3, .38), calM); m.rotation.y = -PI / 2; m.position.set(3.488, 1.62, -.5); m.castShadow = m.receiveShadow = true; g.add(m); }
  box(woodD, 3.47, 3.5, 1.82, 1.85, -.66, -.34, .004);

  // ── fridge: magnets, notes and photos on its side (x = 2.80, facing the camera) and front (z = -1.06) ──
  const NOTE = ['#f6d94c', '#f08a8a', '#8fd0e8', '#b9e08a', '#f4f1e8', '#f2a94e', '#c9a6e6'];
  for (let i = 0; i < 13; i++) { const y = .5 + hash(i * 3.1) * 1.1, z = -1.62 + hash(i * 5.7) * .48, w = .05 + hash(i) * .06, h = .06 + hash(i * 2.3) * .07;
    if (i % 3 === 0) cyl(std(NOTE[(i + 2) % 7], .4), .022, .022, .012, 2.792, y, z, 'x', 14); else box(std(NOTE[i % 7], .9), 2.790, 2.799, y, y + h, z, z + w, .002); }
  for (let i = 0; i < 9; i++) { const y = .4 + hash(i * 4.3 + 9) * 1.2, x = 2.9 + hash(i * 6.1 + 2) * .46, w = .05 + hash(i + 5) * .06, h = .06 + hash(i * 2.9 + 1) * .07;
    if (i % 3 === 1) cyl(std(NOTE[(i + 4) % 7], .4), .022, .022, .012, x, y, -1.052, 'z', 14); else box(std(NOTE[(i + 1) % 7], .9), x, x + w, y, y + h, -1.06, -1.051, .002); }

  // ── counter: coffee machine, toaster with bread, mugs (two standing, five on hooks), a cutting board, a dish rack by the sink ──
  { const x = -.55, z = -1.46; box(black, x - .1, x + .1, .9, .94, z - .13, z + .13, .01); box(black, x - .1, x + .1, .94, 1.26, z - .13, z - .03, .012); box(black, x - .1, x + .1, 1.2, 1.26, z - .13, z + .12, .012); box(steel, x - .085, x + .085, 1.15, 1.2, z - .02, z + .1, .008);
    lathe(std('#2a2320', .12, { transparent: true, opacity: .82 }), [[0, 0], [.062, 0], [.07, .02], [.07, .11], [.05, .135], [.052, .14]], x, .945, z + .04); add(black, new THREE.TorusGeometry(.04, .008, 6, 14, PI).rotateZ(-PI / 2).translate(x + .07, 1.02, z + .04)); }
  { const x = .12, z = -1.44; box(steel, x - .14, x + .14, .915, 1.08, z - .085, z + .085, .03); box(black, x - .14, x + .14, .9, .92, z - .08, z + .08, .008); for (const s of [-1, 1]) { box(black, x - .1, x + .1, 1.076, 1.082, z + s * .035 - .014, z + s * .035 + .014, .002); box(std('#d8a45c', .9), x - .07, x + .07, 1.02, 1.13, z + s * .035 - .01, z + s * .035 + .01, .01); }
    box(black, x + .14, x + .155, .98, 1.03, z - .015, z + .015, .004); }
  const MUG = ['#e2a52a', '#14858e', '#c3151c', '#f4f1e8', '#6b8fd0', '#e98a5a'];
  const mug = (x, y, z, col, hang) => { const m = std(col, .35); if (hang) { add(m, G.lathe([[0, 0], [.036, 0], [.04, .008], [.04, .085], [.034, .085], [.034, .012], [0, .012]], 16).rotateX(.25).translate(x, y - .1, z)); add(m, new THREE.TorusGeometry(.024, .006, 6, 12).rotateY(PI / 2).translate(x, y - .03, z + .02)); cyl(brass, .004, .004, .03, x, y - .005, z + .02); }
    else { lathe(m, [[0, 0], [.036, 0], [.04, .008], [.04, .085], [.034, .085], [.034, .012], [0, .012]], x, y, z, 16); add(m, new THREE.TorusGeometry(.024, .006, 6, 12).translate(x + .045, y + .045, z)); } };
  for (let i = 0; i < 5; i++) mug(-2.3 + i * .2, 1.42, -1.48, MUG[i], true); box(woodD, -2.42, -1.38, 1.4, 1.42, -1.47, -1.44, .003);
  mug(-.95, .9, -1.3, MUG[5], false); mug(-1.12, .9, -1.4, MUG[3], false);
  box(wood, -1.5, -1.22, .9, .918, -1.5, -1.3, .006); box(std('#d8a45c', .9), -1.44, -1.32, .918, .96, -1.46, -1.36, .012);
  for (let i = 0; i < 5; i++) add(steel, new THREE.TorusGeometry(.08, .004, 5, 14, PI).rotateY(PI / 2).translate(2.66 - i * .001, .905, -1.52 + i * .05)); for (let i = 0; i < 3; i++) add(white, G.lathe([[0, 0], [.06, 0], [.11, .012], [.112, .016], [.06, .006], [0, .006]], 20).rotateX(PI / 2 - .2).translate(2.68, .99, -1.5 + i * .05));

  // ── +Z wall (right of the frame): coats on a hook rail, three frames, a wall clock ──
  box(woodD, -.9, .1, 1.72, 1.79, 1.67, 1.7, .006); for (const x of [-.75, -.4, -.05]) add(brass, G.tube([[x, 1.75, 1.67], [x, 1.74, 1.62], [x, 1.78, 1.6]], .008, 6));
  const coat = (x, col, colD) => { box(std(col, .9), x - .17, x + .17, .95, 1.74, 1.56, 1.67, .05); box(std(colD, .9), x - .2, x - .13, 1.0, 1.68, 1.54, 1.63, .03); box(std(colD, .9), x + .13, x + .2, 1.0, 1.68, 1.54, 1.63, .03); sph(std(col, .9), .1, x, 1.76, 1.6, 1.3, .5, .6); };
  coat(-.75, '#3d4a5c', '#2c3646'); coat(-.4, '#b59a52', '#8f783c');
  const frame = (x, y, w, h, cols) => { box(woodD, x - w / 2 - .02, x + w / 2 + .02, y - h / 2 - .02, y + h / 2 + .02, 1.675, 1.7, .006);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ roughness: .8, map: cardTex(128, 160, (c, W, H) => { c.fillStyle = cols[0]; c.fillRect(0, 0, W, H); c.fillStyle = cols[1]; c.beginPath(); c.arc(W * .5, H * .62, W * .34, 0, 7); c.fill(); c.fillStyle = cols[2]; c.fillRect(0, H * .72, W, H * .28); }) })); m.rotation.y = PI; m.position.set(x, y, 1.674); g.add(m); };
  frame(-1.75, 1.7, .26, .34, ['#f1e3c0', '#e2733c', '#3f7a6a']); frame(-1.38, 1.82, .2, .2, ['#bfe0ea', '#f4f1e8', '#4d8a4a']); frame(-1.38, 1.52, .2, .26, ['#f4d7a0', '#c9443a', '#55617a']);
  { const x = .95, y = 1.98; cyl(woodD, .17, .17, .03, x, y, 1.685, 'z', 28); cyl(cream, .15, .15, .034, x, y, 1.684, 'z', 28); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; box(black, x + Math.sin(a) * .125 - .005, x + Math.sin(a) * .125 + .005, y + Math.cos(a) * .125 - .012, y + Math.cos(a) * .125 + .012, 1.664, 1.668, .002); }
    }   // the hands are animated by the film (props/centime_props.js hands)

  // ── ceiling: a green enamel pendant lamp over the middle of the room ──
  const LX = .9, LZ = .15; cyl(black, .004, .004, .5, LX, 2.35, LZ); lathe(std('#27503f', .35), [[.03, .12], [.045, .11], [.2, 0], [.21, 0], [.2, .01], [.05, .13], [.03, .14]], LX, 1.98, LZ, 28);
  const bulbM = new THREE.MeshStandardMaterial({ color: C('#fff1c8'), emissive: C('#ffd27a'), emissiveIntensity: 0, roughness: .4 }); { const b = new THREE.Mesh(new THREE.SphereGeometry(.045, 14, 10), bulbM); b.position.set(LX, 2.03, LZ); g.add(b); }

  // ── floor: dog basket with a cushion, a steel bin ──
  { const x = .35, z = 1.3; lathe(std('#a8743c', .9), [[.26, 0], [.3, .02], [.31, .13], [.29, .15], [.26, .13], [.25, .04], [0, .04]], x, 0, z, 24); sph(std('#d9cbb0', .95), .22, x, .07, z, 1, .28, 1); }
  { const x = -1.15, z = 1.42; lathe(steel, [[0, 0], [.14, 0], [.15, .02], [.15, .42], [.13, .45], [0, .46]], x, 0, z, 20); cyl(black, .152, .152, .02, x, .43, z); }

  // ── foreground, close to the lens and out of focus: a chair back and the edge of a small side table with a bowl ──
  { const P = [], b = (x0, x1, y0, y1, z0, z1, r = .008) => P.push(G.rbox(x1 - x0, y1 - y0, z1 - z0, r, 1).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2));
    b(-.21, .21, .43, .462, -.2, .21, .012); for (const s of [-1, 1]) { b(s * .18 - .018, s * .18 + .018, 0, .43, .15, .186); b(s * .18 - .018, s * .18 + .018, 0, .96, -.2, -.164); } b(-.18, .18, .88, .96, -.2, -.17); for (const x of [-.1, 0, .1]) b(x - .014, x + .014, .46, .88, -.195, -.175);
    const m4 = new THREE.Matrix4().makeRotationY(PI / 2 + .3).setPosition(-2.1, 0, .18); for (const ge of P) add(wood, G.boxUV(ge.applyMatrix4(m4))); }
  cyl(wood, .34, .34, .035, -2.35, .72, -.1, 'y', 32); cyl(woodD, .03, .04, .7, -2.35, .35, -.1); lathe(std('#f4f1e8', .3), [[0, 0], [.05, 0], [.09, .05], [.095, .06], [.085, .06], [.045, .012], [0, .012]], -2.2, .738, -.02, 20);

  // ceiling beams across the room (the bare ceiling was the largest empty surface of the frame)
  { const bm = std('#cbbd9f', .85); for (let x = -5.2; x < 3.4; x += 1.05) box(bm, x - .07, x + .07, D.h - .11, D.h + .01, D.z0, D.z1, .01); }
  // ── wallpaper: fine vertical stripes with a small motif on the window wall and the table wall (the bare cream walls read flat and empty next to the look target) ──
  { const n = 512, cv = document.createElement('canvas'); cv.width = cv.height = n; const c = cv.getContext('2d'); c.fillStyle = '#d9c8a8'; c.fillRect(0, 0, n, n);
    for (let i = 0; i < 6; i++) { const x = i * n / 6; c.fillStyle = i % 2 ? '#d2bf9b' : '#decfb2'; c.fillRect(x, 0, n / 6, n); c.fillStyle = '#b79f77'; c.fillRect(x, 0, 3, n); c.fillStyle = '#eadfc6'; c.fillRect(x + 3, 0, 2, n);
      for (let j = 0; j < 4; j++) { const y = (j + (i % 2) * .5) * n / 4 + 30; c.fillStyle = '#b4905f'; c.beginPath(); c.arc(x + n / 12, y, 7, 0, 7); c.fill(); c.fillStyle = '#7fa08a'; for (const a of [0, 1.57, 3.14, 4.71]) { c.beginPath(); c.arc(x + n / 12 + Math.cos(a) * 13, y + Math.sin(a) * 13, 4, 0, 7); c.fill(); } } }
    const wt = new THREE.CanvasTexture(cv); wt.colorSpace = THREE.SRGBColorSpace; wt.wrapS = wt.wrapT = THREE.RepeatWrapping; wt.anisotropy = 8;
    const wm = new THREE.MeshStandardMaterial({ map: wt, roughness: .93 }), S = .62;
    const paper = (w, h, x, y, z, ry) => { const ge = new THREE.PlaneGeometry(w, h), uv = ge.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * w + (ry ? z : x)) / S, (uv.getY(i) * h + y - h / 2) / S);
      const m = new THREE.Mesh(ge, wm); m.rotation.y = ry ? -PI / 2 : PI; m.position.set(x, y, z); m.receiveShadow = true; g.add(m); };
    const X = D.x1 - .004, y0 = .1, y1 = D.h - .07;
    paper(9.5, y1 - y0, -1.25, (y0 + y1) / 2, D.z1 - .004, 0);                                     // the table wall (+Z), all the way to the camera side
    paper(1.7, y1 - y0, X, (y0 + y1) / 2, -.85, 1); paper(.6, y1 - y0, X, (y0 + y1) / 2, 1.4, 1);    // window wall: left and right of the window
    paper(1.1, .95 - y0 - .06, X, (y0 + .89) / 2, .55, 1); paper(1.1, y1 - 2.21, X, (2.21 + y1) / 2, .55, 1); }

  for (const [mat, list] of by) { const m = new THREE.Mesh(G.merge(list), mat); m.castShadow = m.receiveShadow = true; g.add(m); }

  // ── life: a thin steam wisp from the kettle spout ──
  const sp = [ORIGIN.x + 1.5, ORIGIN.y + 1.13, ORIGIN.z - 1.19];
  const steam = plume(ctx, { pos: sp, dir: [.02, .22, .03], n: 14, life: 2.6, r0: .02, r1: .16, spread: .03, wind: [-.01, 0, .02], dens: .28, back: .8, seed: 4 });
  return { group: g, backdrop: out, far: g.children.find(m => m.geometry && m.geometry.parameters && m.geometry.parameters.width === 14), hook: [-.05, 1.74, 1.61], clock: [.95, 1.98, 1.655], basket: [.35, 0, 1.3], steam, lamp(k) { bulbM.emissiveIntensity = 3 * k; } };
}
