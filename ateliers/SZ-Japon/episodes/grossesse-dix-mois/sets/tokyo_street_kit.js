// sets/tokyo_street_kit.js: parts kit of sets/tokyo_street.js (a Japanese shopping street). Geometry helpers that write into material buckets (few draw calls), and the street's props.
// Buckets: makeBuckets(ctx) → B { woodD, woodM, woodG, timber, plaster, roof, flat, gloss, metal, glass, stone, leaf, cloth, lanC, lanR, screen, blossom, card, petal } + B.flush(group).
//   bucket.add(geometry, matrix4, colour) collects world-space geometry with a vertex colour; flush builds one mesh per bucket.
// Helpers (F = a Matrix4 frame, local metres): T, at, box, cyl, sph, tube, beam, lathe, quad, tileSlope (a roof slope of round tile ribs and stepped courses).
// Props: lantern, noren, vending, crate, bench, pot, plantCluster, bucketFlowers, bicycle, acUnit, pole, cable, cat, sugidama, signBoard (lettered, kit/letter.js), easel, barberPole, nobori, manholeTex.
// Lettering: short Japanese shop words in Yu Gothic (installed on Windows), drawn with kit/letter.js type(). All randomness is seeded.
import * as THREE from 'three';
import * as M from '../kit/mat.js';
import * as LT from '../kit/letter.js';
import { rng } from '../core/util.js';

export const { G } = M, PI = Math.PI, TAU = PI * 2;
export const C = h => new THREE.Color(h), JP = 'Yu Gothic';
const WHITE = new THREE.Color(1, 1, 1);
export const T = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));
export const at = (F, ...a) => F.clone().multiply(T(...a));
export const wpt = (F, x, y, z) => { const v = new THREE.Vector3(x, y, z).applyMatrix4(F); return [v.x, v.y, v.z]; };
export const tint = (c, k) => c.clone().multiplyScalar(k);
export const mixC = (a, b, t) => a.clone().lerp(b, t);

export class Bk {
  constructor(mat, { world = 0, cast = true } = {}) { this.mat = mat; this.world = world; this.cast = cast; this.P = []; this.N = []; this.U = []; this.K = []; }
  add(geo, m4, c = WHITE) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone(); if (m4) g.applyMatrix4(m4);
    const p = g.attributes.position.array, n = g.attributes.normal.array, uv = g.attributes.uv?.array, vc = g.attributes.color?.array, k = this.world;
    for (let i = 0, m = p.length / 3; i < m; i++) {
      const x = p[i * 3], y = p[i * 3 + 1], z = p[i * 3 + 2], nx = n[i * 3], ny = n[i * 3 + 1], nz = n[i * 3 + 2];
      this.P.push(x, y, z); this.N.push(nx, ny, nz);
      if (vc) this.K.push(vc[i * 3] * c.r, vc[i * 3 + 1] * c.g, vc[i * 3 + 2] * c.b); else this.K.push(c.r, c.g, c.b);
      if (k) { const ax = Math.abs(nx), ay = Math.abs(ny), az = Math.abs(nz);
        if (ax >= ay && ax >= az) this.U.push(z / k, y / k); else if (ay >= az) this.U.push(x / k, z / k); else this.U.push(x / k, y / k); }
      else this.U.push(uv ? uv[i * 2] : 0, uv ? uv[i * 2 + 1] : 0);
    }
    g.dispose(); geo.dispose();
  }
  mesh() { if (!this.P.length) return null; const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.N, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.U, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.K, 3));
    const m = new THREE.Mesh(g, this.mat); m.castShadow = this.cast; m.receiveShadow = true; this.P = this.N = this.U = this.K = null; return m; }
}

export async function makeBuckets(ctx) {
  let ML = null;
  for (const p of ['../../../engine/materials/lib.js', '../materials/lib.js']) { try { ML = await import(p); break; } catch (e) { ML = null; } }
  const vc = m => { const c = m.clone(); c.vertexColors = true; return c; };
  const std = o => new THREE.MeshStandardMaterial({ vertexColors: true, ...o });
  const blossomT = LT.tex((() => { const c = LT.canvas(256, 256), g = c.getContext('2d'), R = rng(77); g.fillStyle = '#f4b3ce'; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 520; i++) { const x = R() * 256, y = R() * 256, r = 4 + R() * 7, k = R(); g.fillStyle = k < .55 ? `rgba(255,238,245,${.55 + R() * .4})` : k < .8 ? `rgba(250,196,220,.8)` : `rgba(226,120,168,${.3 + R() * .3})`;
      for (const [dx, dy] of [[0, 0], [256, 0], [0, 256], [-256, 0], [0, -256]]) { g.beginPath(); g.arc(x + dx, y + dy, r, 0, 7); g.fill(); } } return c; })(), { repeat: true });
  const cardT = LT.tex((() => { const c = LT.canvas(128, 128), g = c.getContext('2d'), R = rng(5);
    for (let i = 0; i < 9; i++) { const x = 22 + R() * 84, y = 22 + R() * 84, r = 9 + R() * 6, a0 = R() * 7; for (let p = 0; p < 5; p++) { const a = a0 + p * TAU / 5; g.fillStyle = R() < .5 ? '#ffe3ee' : '#f7b9d4'; g.beginPath(); g.ellipse(x + Math.cos(a) * r * .55, y + Math.sin(a) * r * .55, r * .52, r * .36, a, 0, 7); g.fill(); }
      g.fillStyle = '#d6588f'; g.beginPath(); g.arc(x, y, r * .2, 0, 7); g.fill(); }
    // fill the transparent pixels with the average colour so the mip edges do not turn dark
    const id = g.getImageData(0, 0, 128, 128), d = id.data; for (let i = 0; i < d.length; i += 4) if (d[i + 3] < 8) { d[i] = 247; d[i + 1] = 190; d[i + 2] = 214; } g.putImageData(id, 0, 0); return c; })());
  const B = {
    woodD: new Bk(vc(M.wood({ col: '#96704f', boards: 9, tile: 1.5, worn: .4, seed: 2 })), { world: 1 }),
    woodM: new Bk(vc(M.wood({ col: '#b68a5e', boards: 9, tile: 1.5, worn: .3, seed: 4 })), { world: 1 }),
    woodG: new Bk(vc(M.wood({ col: '#ab987e', boards: 8, tile: 1.5, worn: .7, seed: 6 })), { world: 1 }),
    timber: new Bk(vc(M.timber('#7b5a40', { tile: 1.1, worn: .3, seed: 5 })), { world: 1 }),
    plaster: new Bk(vc(ML ? ML.plaster({ col: '#e9e2d2', tile: 3 }) : M.matte('#e9e2d2', .9)), { world: 1 }),
    stone: new Bk(vc(ML ? ML.concrete({ col: '#aaa49a', tile: 3, joints: false }) : M.matte('#aaa49a', .9)), { world: 1 }),
    roof: new Bk(std({ roughness: .5, metalness: .12, envMapIntensity: .9, side: THREE.DoubleSide })),
    flat: new Bk(std({ roughness: .78, envMapIntensity: .6 })),
    gloss: new Bk(std({ roughness: .28, envMapIntensity: 1.1 })),
    metal: new Bk(std({ roughness: .38, metalness: .85, envMapIntensity: 1.1 })),
    glass: new Bk(std({ roughness: .07, metalness: .25, envMapIntensity: 1.7 })),
    leaf: new Bk(std({ roughness: .8, envMapIntensity: .6, side: THREE.DoubleSide })),
    cloth: new Bk(std({ roughness: .95, envMapIntensity: .45, side: THREE.DoubleSide })),
    lanC: new Bk(std({ roughness: .9, emissive: C('#ffc98a'), emissiveIntensity: .62, envMapIntensity: .5 })),
    lanR: new Bk(std({ roughness: .9, emissive: C('#ff4a30'), emissiveIntensity: .5, envMapIntensity: .5 })),
    screen: new Bk(std({ roughness: .5, emissive: C('#ffffff'), emissiveIntensity: .35 })),
    blossom: new Bk(std({ map: blossomT, roughness: 1, envMapIntensity: 1, emissive: C('#f29cc0'), emissiveIntensity: .16 })),
    paper: new Bk(std({ roughness: .9, emissive: C('#ffcf96'), emissiveIntensity: .3, envMapIntensity: .5 })),
    card: new Bk(std({ map: cardT, alphaTest: .5, roughness: 1, side: THREE.DoubleSide, envMapIntensity: .9, emissive: C('#f29cc0'), emissiveIntensity: .14 })),
    petal: new Bk(std({ roughness: .9, side: THREE.DoubleSide }), { cast: false }),
  };
  B.ML = ML;
  B.flush = group => { const out = {}; for (const k of Object.keys(B)) if (B[k] instanceof Bk) { const m = B[k].mesh(); if (m) { m.name = 'ts_' + k; if (k === 'card') m.receiveShadow = false; group.add(m); out[k] = m; } } return out; };
  return B;
}

// ── primitives into buckets ──
export const box = (bk, F, x0, x1, y0, y1, z0, z1, c, r = 0, seg = 1) => { const w = Math.abs(x1 - x0), h = Math.abs(y1 - y0), d = Math.abs(z1 - z0);
  bk.add(r > 0 ? G.rbox(w, h, d, r, seg) : new THREE.BoxGeometry(w, h, d), at(F, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), c); };
export const cyl = (bk, F, x, y, z, rT, rB, h, c, { seg = 12, rx = 0, ry = 0, rz = 0, open = false } = {}) => bk.add(new THREE.CylinderGeometry(rT, rB, h, seg, 1, open), at(F, x, y, z, rx, ry, rz), c);
export const sph = (bk, F, x, y, z, r, c, { sx = 1, sy = 1, sz = 1, seg = 12, rx = 0, ry = 0, rz = 0 } = {}) => bk.add(new THREE.SphereGeometry(r, seg, Math.max(6, seg * .7 | 0)), at(F, x, y, z, rx, ry, rz).multiply(new THREE.Matrix4().makeScale(sx, sy, sz)), c);
export const tube = (bk, F, pts, r, c, seg = 6, tension = .5) => bk.add(G.tube(pts, r, seg, false, tension), F, c);
const _up = new THREE.Vector3(0, 1, 0);
export const beam = (bk, F, a, b, w, c, d = w, round = false) => { const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b), dir = vb.clone().sub(va), len = dir.length(); if (len < 1e-5) return;
  const q = new THREE.Quaternion().setFromUnitVectors(_up, dir.normalize()), m = new THREE.Matrix4().compose(va.add(vb).multiplyScalar(.5), q, new THREE.Vector3(1, 1, 1));
  bk.add(round ? new THREE.CylinderGeometry(w / 2, w / 2, len, 8) : new THREE.BoxGeometry(w, len, d), F.clone().multiply(m), c); };
export const lathe = (bk, F, x, y, z, prof, c, seg = 16) => bk.add(G.lathe(prof, seg), at(F, x, y, z), c);
export const quad = (bk, F, x, y, z, w, h, rx, ry, rz, c) => bk.add(new THREE.PlaneGeometry(w, h), at(F, x, y, z, rx, ry, rz), c);

// A roof slope of Japanese tiles: round ribs across (pitch px) with flat pans between, stepped courses (length pl) up the slope, round eave discs.
// Local frame F: x across (x0…x1), eave = [y, z] (low edge), top = [y, z] (ridge or wall). c = base colour (each tile gets its own tone).
export function tileSlope(bk, F, x0, x1, eave, top, c, seed = 1, { px = .27, pl = .33, discs = true, slab = null, slabC = WHITE } = {}) {
  const R = rng(seed * 131 + 9), dy = top[0] - eave[0], dz = top[1] - eave[1], Ls = Math.hypot(dy, dz), sy = dy / Ls, sz = dz / Ls;
  let ny = Math.abs(sz), nz = -Math.sign(sz || 1) * sy; if (ny < 0) { ny = -ny; nz = -nz; }
  const W = x1 - x0, nt = Math.max(2, Math.round(W / px)), tp = W / nt, nc = Math.max(2, Math.round(Ls / pl)), cl = Ls / nc, SEG = 6;
  const cols = nt * SEG + 1, rows = nc * 2, P = [], K = [], idx = [];
  const tone = []; for (let i = 0; i < nt * nc; i++) tone.push(.8 + R() * .42);
  for (let j = 0; j < rows; j++) { const ci = j >> 1, f = j & 1, s = (ci + f) * cl, lift = f ? .004 : .034;
    for (let i = 0; i < cols; i++) { const u = i / SEG, fu = u - Math.floor(u), rib = Math.pow(Math.max(0, Math.cos((fu - .5) * PI * 1.9)), .55) * .052, h = lift + rib;
      const ti = Math.min(nt - 1, Math.floor(u - 1e-6 + (fu > .999 ? 0 : 0))), k = tone[ci * nt + ti] * (.86 + rib * 4.2);
      P.push(x0 + u * tp, eave[0] + sy * s + ny * h, eave[1] + sz * s + nz * h); K.push(c.r * k, c.g * k, c.b * (k + .02)); } }
  for (let j = 0; j < rows - 1; j++) for (let i = 0; i < cols - 1; i++) { const a = j * cols + i, b = a + 1, d = a + cols, e = d + 1; idx.push(a, b, d, b, e, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); g.setIndex(idx);
  g.computeVertexNormals(); const nn = g.attributes.normal; if (nn.getY(Math.floor(cols / 2)) * 1 < 0) { for (let i = 0; i < idx.length; i += 3) { const t = idx[i]; idx[i] = idx[i + 1]; idx[i + 1] = t; } g.setIndex(idx); g.computeVertexNormals(); }
  bk.add(g, F, WHITE);
  if (discs) for (let i = 0; i < nt; i++) { const x = x0 + (i + .5) * tp, k = .95 + R() * .3, rot = 0;
    bk.add(new THREE.CylinderGeometry(.06, .06, .03, 10).rotateX(PI / 2), at(F, x, eave[0] + ny * .045, eave[1] + nz * .045 - sz * .012, rot, 0, 0), tint(c, k * 1.12)); }
  if (slab) { const mid = [(eave[0] + top[0]) / 2 - ny * .05, (eave[1] + top[1]) / 2 - nz * .05], rot = Math.atan2(dy, dz);
    slab.add(new THREE.BoxGeometry(W, .08, Ls + .04), at(F, (x0 + x1) / 2, mid[0], mid[1], -rot, 0, 0), slabC); }
}

// ── props ──
// paper lantern (chochin): ribbed barrel with black caps, hanging on a cord of length `cord`; (x, y, z) = centre of the body
export function lantern(B, F, x, y, z, { r = .17, h = .44, red = false, cord = .25, tone = 1 } = {}) {
  const N = 26, prof = [], col = [], body = red ? C('#e8452c') : C('#f3e2b6');
  for (let i = 0; i <= N; i++) { const t = i / N, rr = r * (.6 + .4 * Math.pow(Math.sin(PI * t), .55)) + Math.cos(t * TAU * 11) * r * .022; prof.push([rr, (t - .5) * h]); }
  const g = G.lathe(prof, 20), p = g.attributes.position, ck = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { const t = p.getY(i) / h + .5, k = (.62 + .5 * Math.sin(PI * t)) * tone * (1 + Math.cos(t * TAU * 11) * .06); ck[i * 3] = body.r * k; ck[i * 3 + 1] = body.g * k; ck[i * 3 + 2] = body.b * k; }
  g.setAttribute('color', new THREE.BufferAttribute(ck, 3)); (red ? B.lanR : B.lanC).add(g, at(F, x, y, z));
  const dk = C('#191514');
  cyl(B.flat, F, x, y + h / 2 + .012, z, r * .58, r * .62, .04, dk, { seg: 16 }); cyl(B.flat, F, x, y - h / 2 - .012, z, r * .6, r * .55, .04, dk, { seg: 16 });
  if (cord > 0) cyl(B.flat, F, x, y + h / 2 + .03 + cord / 2, z, .006, .006, cord, dk, { seg: 5 });
  cyl(B.flat, F, x, y - h / 2 - .07, z, .004, .012, .09, C('#b8322a'), { seg: 6 });
}
// noren: a rod and split cloth panels (cols = one colour or a list), hanging from yTop, `len` long, at local z
export function noren(B, F, x0, x1, yTop, len, cols, z = .1, seed = 1, crest = true) {
  const R = rng(seed * 53 + 1), n = Math.max(2, Math.round((x1 - x0) / .46)), w = (x1 - x0) / n;
  cyl(B.timber, F, (x0 + x1) / 2, yTop + .02, z, .016, .016, x1 - x0 + .16, C('#8a6a4a').multiplyScalar(1.4), { rz: PI / 2, seg: 8 });
  for (let i = 0; i < n; i++) { const c = Array.isArray(cols) ? cols[i % cols.length] : cols, g = new THREE.PlaneGeometry(w - .014, len, 4, 6), p = g.attributes.position, ph = R() * 6, ck = new Float32Array(p.count * 3), k0 = .9 + R() * .2;
    for (let j = 0; j < p.count; j++) { const v = .5 - p.getY(j) / len, u = p.getX(j) / w; p.setZ(j, Math.sin(u * 5 + ph) * .022 * v + Math.sin(ph * 3 + v * 4) * .012 * v);
      const k = k0 * (v < .1 ? .7 : 1) * (.93 + Math.sin(u * 5 + ph) * .09); ck[j * 3] = c.r * k; ck[j * 3 + 1] = c.g * k; ck[j * 3 + 2] = c.b * k; }
    g.setAttribute('color', new THREE.BufferAttribute(ck, 3)); g.computeVertexNormals(); B.cloth.add(g, at(F, x0 + (i + .5) * w, yTop - len / 2, z));
    if (crest && n % 2 === 1 && i === (n >> 1)) B.cloth.add(new THREE.RingGeometry(w * .2, w * .3, 20), at(F, x0 + (i + .5) * w, yTop - len * .5, z + .03), C('#f1ead8')); }
}
// drink vending machine (0.74 × 1.83 × 0.68 m), front toward local +z; origin = ground centre
export function vending(B, F0, x, z, ry = 0, col = '#c3222b') {
  const F = at(F0, x, 0, z, 0, ry, 0), c = C(col), w = .74, h = 1.83, d = .68, R = rng(31);
  box(B.gloss, F, -w / 2, w / 2, .06, h, -d / 2, d / 2, c, .025, 2); box(B.flat, F, -w / 2 + .03, w / 2 - .03, 0, .07, -d / 2 + .03, d / 2 - .03, C('#26262a'));
  box(B.gloss, F, -w / 2 - .004, w / 2 + .004, h - .09, h + .004, -d / 2 - .004, d / 2 + .004, tint(c, .7), .015);
  // lit display window with three shelves of cans and bottles
  box(B.screen, F, -.31, .31, .93, 1.7, d / 2 - .01, d / 2 + .004, C('#f4f6f2')); box(B.metal, F, -.33, .33, .9, .93, d / 2, d / 2 + .012, C('#c9ccd0')); box(B.metal, F, -.33, .33, 1.7, 1.72, d / 2, d / 2 + .012, C('#c9ccd0'));
  const cans = ['#2e9a52', '#e6c229', '#e8782a', '#2f66c8', '#f1f1ee', '#7a4a2c', '#d8323a', '#57b9c9', '#8a3fa0'].map(C);
  for (let r = 0; r < 3; r++) { const y = 1.0 + r * .245; box(B.flat, F, -.31, .31, y - .012, y, d / 2, d / 2 + .03, C('#d8d8d4'));
    for (let i = 0; i < 8; i++) { const cx = -.27 + i * .077, cc = cans[(i + r * 3 + (R() * 3 | 0)) % cans.length], tall = r === 2 || R() < .3;
      cyl(B.gloss, F, cx, y + (tall ? .075 : .058), d / 2 + .018, tall ? .012 : .026, .026, tall ? .15 : .115, cc, { seg: 10 });
      box(B.screen, F, cx - .022, cx + .022, y - .05, y - .022, d / 2 + .003, d / 2 + .012, i % 3 ? C('#f6f0e0') : C('#ffb0a0')); } }
  // coin panel, slots, delivery bin, feet
  box(B.metal, F, .13, .31, .56, .86, d / 2, d / 2 + .014, C('#b9bcc0'), .006); box(B.flat, F, .2, .25, .78, .79, d / 2 + .014, d / 2 + .017, C('#15151a')); box(B.flat, F, .16, .29, .68, .705, d / 2 + .014, d / 2 + .017, C('#15151a'));
  cyl(B.metal, F, .18, .61, d / 2 + .018, .018, .018, .012, C('#d8d8dc'), { rx: PI / 2 }); box(B.screen, F, -.3, .08, .6, .84, d / 2, d / 2 + .006, C('#ffe9c0'));
  box(B.flat, F, -.3, .08, .7, .74, d / 2 + .006, d / 2 + .009, c);
  box(B.flat, F, -.29, .29, .17, .42, d / 2 - .002, d / 2 + .006, C('#1a1a1f')); box(B.glass, F, -.27, .27, .2, .39, d / 2 + .006, d / 2 + .012, C('#2a3038'));
  box(B.gloss, F, -w / 2 + .02, w / 2 - .02, .46, .5, d / 2, d / 2 + .01, C('#f2efe6'));
  // side stripe and recycling bin beside it
  box(B.gloss, F, -w / 2 - .003, -w / 2, 1.1, 1.3, -.22, .22, C('#f2efe6')); box(B.gloss, F, w / 2, w / 2 + .003, 1.1, 1.3, -.22, .22, C('#f2efe6'));
  box(B.gloss, F, w / 2 + .05, w / 2 + .4, 0, .78, -.1, .28, C('#3d6fb5'), .02, 2); cyl(B.flat, F, w / 2 + .14, .6, .285, .045, .045, .01, C('#15151a'), { rx: PI / 2 }); cyl(B.flat, F, w / 2 + .31, .6, .285, .045, .045, .01, C('#15151a'), { rx: PI / 2 });
}
// plastic crate (open top) with bottle tops; origin = ground centre
export function crate(B, F0, x, y, z, ry, col, { w = .46, h = .29, d = .34, bottles = true, seed = 1 } = {}) {
  const F = at(F0, x, y, z, 0, ry, 0), c = C(col), t = .018, R = rng(seed);
  box(B.gloss, F, -w / 2, w / 2, 0, .03, -d / 2, d / 2, tint(c, .8));
  for (const s of [-1, 1]) { box(B.gloss, F, -w / 2, w / 2, 0, h, s * d / 2 - t * (s > 0 ? 1 : 0), s * d / 2 + t * (s > 0 ? 0 : 1), c, .006); box(B.gloss, F, s * w / 2 - t * (s > 0 ? 1 : 0), s * w / 2 + t * (s > 0 ? 0 : 1), 0, h, -d / 2, d / 2, tint(c, .92), .006);
    box(B.flat, F, -.07, .07, h - .085, h - .045, s * (d / 2 + .001), s * (d / 2 + .002), C('#191512')); box(B.flat, F, -w * .4, w * .4, .05, .1, s * (d / 2 + .001), s * (d / 2 + .002), tint(c, .6));
    box(B.flat, F, s * (w / 2 + .001), s * (w / 2 + .002), h - .085, h - .045, -.06, .06, C('#191512')); }
  box(B.flat, F, -w / 2 + t, w / 2 - t, h - .06, h - .05, -d / 2 + t, d / 2 - t, C('#1c1612'));
  if (bottles) for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) if (R() < .85) { const bx = -w / 2 + .075 + i * (w - .15) / 3, bz = -d / 2 + .07 + j * (d - .14) / 2;
    cyl(B.gloss, F, bx, h - .02, bz, .014, .03, .09, C('#4a2c14'), { seg: 8 }); cyl(B.metal, F, bx, h + .03, bz, .016, .016, .012, R() < .5 ? C('#d8b23a') : C('#c9c9cc'), { seg: 8 }); }
}
// tea-house bench with red felt, a tray, an iron kettle and cups; along local x, origin = ground centre
export function bench(B, F0, x, z, ry = 0, len = 1.45) {
  const F = at(F0, x, 0, z, 0, ry, 0), wc = C('#ffffff'), red = C('#b3262c');
  for (let i = 0; i < 3; i++) box(B.woodM, F, -len / 2, len / 2, .39, .43, -.2 + i * .14, -.2 + i * .14 + .125, tint(wc, .95 + i * .07), .008);
  for (const sx of [-1, 1]) { for (const sz of [-1, 1]) box(B.timber, F, sx * (len / 2 - .12) - .03, sx * (len / 2 - .12) + .03, 0, .39, sz * .15 - .03, sz * .15 + .03, tint(wc, 1.25), .006); box(B.timber, F, sx * (len / 2 - .12) - .02, sx * (len / 2 - .12) + .02, .14, .19, -.15, .15, tint(wc, 1.2)); }
  box(B.timber, F, -len / 2 + .12, len / 2 - .12, .15, .19, -.02, .02, tint(wc, 1.2));
  box(B.cloth, F, -len / 2 + .1, len / 2 - .18, .43, .442, -.215, .215, red); box(B.cloth, F, -len / 2 + .1, len / 2 - .18, .3, .442, .212, .22, tint(red, .9)); box(B.cloth, F, -len / 2 + .1, len / 2 - .18, .33, .442, -.22, -.212, tint(red, .85));
  // tray, kettle (tetsubin), two cups
  const tx = len / 2 - .52; box(B.gloss, F, tx - .2, tx + .2, .442, .46, -.13, .13, C('#2a1512'), .008);
  const k = C('#2b2c30'); lathe(B.metal, F, tx - .06, .46, 0, [[.05, 0], [.085, .012], [.098, .05], [.092, .09], [.06, .118], [.03, .124], [.001, .126]], k, 16); sph(B.metal, F, tx - .06, .592, 0, .014, k, { seg: 8 });
  tube(B.metal, F, [[tx - .06 + .085, .5, 0], [tx + .085, .54, 0], [tx + .11, .585, 0]], .012, k, 6); bkTorus(B.metal, F, tx - .06, .56, 0, .085, .006, k, PI / 2);
  for (const dx of [.1, .155]) { lathe(B.gloss, F, tx + dx, .46, dx > .12 ? .07 : -.06, [[.018, 0], [.03, .01], [.034, .05], [.03, .05], [.026, .014], [.001, .012]], C('#e9ece6'), 12); }
}
const bkTorus = (bk, F, x, y, z, r, t, c, rx = 0, ry = 0, rz = 0, arc = TAU, seg = 20) => bk.add(new THREE.TorusGeometry(r, t, 6, seg, arc), at(F, x, y, z, rx, ry, rz), c);
export { bkTorus as torus };

// potted plant; kinds: terra | blue | white | green | sq (wooden box); plants: blade | flower | bush | pine | fern | none
const GREENS = ['#3f7a34', '#55943a', '#2f6a3a', '#6aa544', '#3d8450'].map(C), FLOW = ['#f08db5', '#f6f1ea', '#f2c230', '#e3423a', '#c77bd8', '#ff9a62'].map(C);
export function pot(B, F0, x, z, { r = .14, h = .22, kind = 'terra', plant = 'blade', seed = 1, y = 0, fc = null } = {}) {
  const F = at(F0, x, y, z, 0, seed * 1.7, 0), R = rng(seed * 71 + 3), pc = { terra: C('#b4613c'), blue: C('#2c4f92'), white: C('#e4e0d6'), green: C('#4b7a6a'), sq: C('#ffffff') }[kind] || C('#b4613c');
  const bk = kind === 'terra' ? B.flat : kind === 'sq' ? B.woodM : B.gloss;
  if (kind === 'sq') { box(bk, F, -r, r, 0, h, -r, r, pc, .01); box(B.flat, F, -r * .88, r * .88, h - .02, h - .012, -r * .88, r * .88, C('#2a1f18')); }
  else { lathe(bk, F, 0, 0, 0, [[r * .6, 0], [r * .66, .012], [r * .97, h * .9], [r * 1.07, h * .91], [r * 1.07, h], [r * .92, h], [r * .9, h * .86], [.001, h * .86]], tint(pc, .9 + R() * .2), 16); cyl(B.flat, F, 0, h * .88, 0, r * .9, r * .9, .01, C('#2a1f18')); cyl(B.flat, F, 0, .006, 0, r * .8, r * .82, .012, tint(pc, .7)); }
  const g0 = GREENS[(R() * GREENS.length) | 0];
  if (plant === 'blade' || plant === 'fern') { const n = 9 + (R() * 7 | 0), H = (plant === 'fern' ? .26 : .34) + R() * .22 + r;
    for (let i = 0; i < n; i++) { const a = i / n * TAU + R(), out = .25 + R() * (plant === 'fern' ? 1.0 : .55), L = H * (.7 + R() * .4), w = .03 + R() * .025 + r * .12, g = new THREE.PlaneGeometry(w, L, 1, 5), p = g.attributes.position, ck = new Float32Array(p.count * 3), gc = tint(g0, .8 + R() * .5);
      for (let j = 0; j < p.count; j++) { const v = p.getY(j) / L + .5; p.setX(j, p.getX(j) * (1 - v * v * .85)); p.setZ(j, v * v * out * L * .7); p.setY(j, v * L * (1 - v * out * .25)); const k = .7 + v * .5; ck[j * 3] = gc.r * k; ck[j * 3 + 1] = gc.g * k; ck[j * 3 + 2] = gc.b * k; }
      g.setAttribute('color', new THREE.BufferAttribute(ck, 3)); g.computeVertexNormals(); B.leaf.add(g, at(F, Math.sin(a) * r * .3, h * .86, Math.cos(a) * r * .3, 0, a, 0)); } }
  else if (plant === 'bush' || plant === 'flower') { const n = 10 + (R() * 5 | 0), rr = r * (1.0 + R() * .5);
    for (let i = 0; i < n; i++) { const a = R() * TAU, d = Math.sqrt(R()) * rr * .72, up = R(); B.leaf.add(new THREE.IcosahedronGeometry(rr * (.3 + R() * .16), 2), at(F, Math.sin(a) * d, h + rr * (.2 + up * .75) - d * .25, Math.cos(a) * d, R(), R() * 3, 0, 1, .8, 1), tint(GREENS[(R() * GREENS.length) | 0], .7 + up * .5)); }
    if (plant === 'flower') { const c = fc || FLOW[(R() * FLOW.length) | 0], nf = 7 + (R() * 7 | 0); for (let i = 0; i < nf; i++) { const a = R() * TAU, d = R() * rr * .85, yy = h + rr * (.75 + R() * .55);
      sph(B.flat, F, Math.sin(a) * d, yy, Math.cos(a) * d, .032 + R() * .018, tint(c, .9 + R() * .25), { sy: .6, seg: 8 }); sph(B.flat, F, Math.sin(a) * d, yy + .014, Math.cos(a) * d, .012, C('#f0c040'), { seg: 6 }); } } }
  else if (plant === 'pine') { const br = C('#5a4030'), H = .5 + R() * .25; tube(B.flat, F, [[0, h * .85, 0], [.05, h + H * .35, .02], [-.04, h + H * .7, 0], [.03, h + H, -.02]], .022, br, 6);
    for (const [px, py, pz, ps] of [[.14, .45, .05, .15], [-.15, .7, 0, .17], [.05, 1.02, -.02, .15], [-.02, .3, -.12, .11]]) { tube(B.flat, F, [[0, h + H * py * .9, 0], [px * .7, h + H * py, pz * .7]], .012, br, 5);
      B.leaf.add(new THREE.IcosahedronGeometry(ps, 2), at(F, px, h + H * py + .03, pz, 0, R() * 3, 0, 1, .45, 1), tint(C('#2c5f38'), .85 + R() * .3)); } }
}
// a cluster of pots along local x (a "garden" at the foot of a wall)
export function plantCluster(B, F, x, z, n, seed, { sx = .9, sz = .3 } = {}) {
  const R = rng(seed * 17 + 2), kinds = ['terra', 'terra', 'blue', 'white', 'terra', 'green', 'sq'], plants = ['blade', 'flower', 'bush', 'fern', 'flower', 'blade', 'pine'];
  for (let i = 0; i < n; i++) { const r = .1 + R() * .1; pot(B, F, x + (i / Math.max(1, n - 1) - .5) * 2 * sx + (R() - .5) * .12, z + (R() - .5) * 2 * sz, { r, h: r * (1.3 + R() * .7), kind: kinds[(R() * kinds.length) | 0], plant: i === 0 && n > 4 ? 'pine' : plants[(R() * (plants.length - 1)) | 0], seed: seed * 10 + i }); }
}
// bucket with a bunch of flowers (flower shop)
export function bucketFlowers(B, F0, x, y, z, { r = .13, h = .28, col = null, fc = null, seed = 1 } = {}) {
  const F = at(F0, x, y, z), R = rng(seed * 29 + 4), c = fc || FLOW[(R() * FLOW.length) | 0];
  lathe(col ? B.gloss : B.metal, F, 0, 0, 0, [[r * .72, 0], [r, h], [r * 1.04, h], [r * .93, h - .01], [r * .68, .012], [.001, .012]], col ? C(col) : C('#b9bec4'), 14);
  B.leaf.add(new THREE.ConeGeometry(r * 1.05, h * 1.1, 9, 1, true), at(F, 0, h + h * .45, 0, PI, 0, 0), tint(GREENS[(R() * 5) | 0], .9));
  const n = 12 + (R() * 8 | 0); for (let i = 0; i < n; i++) { const a = R() * TAU, d = Math.sqrt(R()) * r * 1.15, yy = h * 1.95 + (R() - .3) * .12 - d * .35; sph(B.flat, F, Math.sin(a) * d, yy, Math.cos(a) * d, .036 + R() * .022, tint(c, .85 + R() * .3), { sy: .7, seg: 8 }); }
}
// city bicycle with a front basket; along local x (front = +x), origin = ground under the bottom bracket; lean = roll (rad)
export function bicycle(B, F0, x, z, ry = 0, lean = .12, col = '#b8322a') {
  const F = at(F0, x, 0, z, 0, ry, 0).multiply(T(0, 0, 0, lean, 0, 0)), c = C(col), tyre = C('#17171a'), mt = C('#c8cbd0'), rW = .33;
  for (const wx of [-.53, .53]) { bkTorus(B.flat, F, wx, rW, 0, rW - .018, .019, tyre, 0, 0, 0, TAU, 28); bkTorus(B.metal, F, wx, rW, 0, rW - .045, .008, mt, 0, 0, 0, TAU, 28); cyl(B.metal, F, wx, rW, 0, .022, .022, .07, mt, { rx: PI / 2, seg: 8 });
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; beam(B.metal, F, [wx, rW, (i % 2 ? .02 : -.02)], [wx + Math.cos(a) * (rW - .05), rW + Math.sin(a) * (rW - .05), 0], .004, mt); }
    bkTorus(B.gloss, F, wx, rW, 0, rW + .022, .016, c, 0, 0, wx > 0 ? .5 : .15, PI * .78, 16); }
  const fr = (a, b, w = .028) => beam(B.gloss, F, a, b, w, c, w, true), ms = (a, b, w = .016) => beam(B.metal, F, a, b, w, mt, w, true);
  fr([-.03, .29, 0], [-.14, .8, 0]); fr([-.03, .29, 0], [.36, .66, 0], .034); fr([-.1, .62, 0], [.37, .78, 0]); fr([.35, .6, 0], [.4, .9, 0], .034);
  for (const s of [-1, 1]) { fr([-.03, .29, s * .03], [-.53, rW, s * .05], .018); fr([-.12, .72, s * .02], [-.53, rW, s * .05], .016); ms([.4, .86, s * .03], [.53, rW, s * .045], .02); ms([-.53, rW, s * .055], [-.6, .64, s * .07], .008); }
  ms([-.14, .8, 0], [-.16, .9, 0], .022); sph(B.flat, F, -.17, .925, 0, .1, C('#2c211b'), { sx: 1.25, sy: .32, sz: .8 });
  ms([.4, .9, 0], [.38, 1.04, 0], .022); tube(B.metal, F, [[.26, 1.0, -.27], [.36, 1.05, -.2], [.39, 1.04, 0], [.36, 1.05, .2], [.26, 1.0, .27]], .011, mt, 6);
  for (const s of [-1, 1]) cyl(B.flat, F, .245, .995, s * .275, .016, .016, .1, C('#1a1a1c'), { rz: PI / 2 - .35 * 1, seg: 8 });
  // front basket (wire), rear rack, chain guard, pedals, stand, lamp
  const bx = .66, by = .78, bw = .3, bh = .22, bd = .34, wr = C('#9da2a8');
  for (let i = 0; i <= 5; i++) { const zz = -bd / 2 + i * bd / 5; ms([bx - bw / 2, by, zz], [bx - bw / 2 - .02, by + bh, zz * 1.1], .006); ms([bx + bw / 2, by, zz], [bx + bw / 2 + .03, by + bh, zz * 1.1], .006); ms([bx - bw / 2, by, zz], [bx + bw / 2, by, zz], .005); }
  for (let i = 0; i <= 4; i++) { const xx = bx - bw / 2 + i * bw / 4; for (const s of [-1, 1]) ms([xx, by, s * bd / 2], [xx + (i - 2) * .012, by + bh, s * bd / 2 * 1.1], .006); }
  for (const k of [0, .5, 1]) { const yy = by + bh * k, e = 1 + k * .1, x0 = bx - bw / 2 - .02 * k, x1 = bx + bw / 2 + .03 * k; for (const s of [-1, 1]) { ms([x0, yy, s * bd / 2 * e], [x1, yy, s * bd / 2 * e], k === 1 ? .012 : .006); } ms([x0, yy, -bd / 2 * e], [x0, yy, bd / 2 * e], k === 1 ? .012 : .006); ms([x1, yy, -bd / 2 * e], [x1, yy, bd / 2 * e], k === 1 ? .012 : .006); }
  ms([.53, rW, .045], [bx, by, .1], .008); ms([.53, rW, -.045], [bx, by, -.1], .008);
  for (const s of [-1, 1]) ms([-.72, .66, s * .07], [-.32, .66, s * .07], .01); for (let i = 0; i < 4; i++) ms([-.7 + i * .12, .66, -.07], [-.7 + i * .12, .66, .07], .008);
  box(B.gloss, F, -.42, .08, .26, .36, .05, .062, c, .01); cyl(B.metal, F, -.03, .29, .07, .085, .085, .006, mt, { rx: PI / 2, seg: 16 });
  ms([-.03, .29, -.09], [-.03, .29, .1], .014); ms([-.03, .29, .1], [.1, .2, .1], .012); box(B.flat, F, .06, .15, .185, .205, .08, .17, C('#1a1a1c')); ms([-.03, .29, -.09], [-.16, .38, -.09], .012); box(B.flat, F, -.21, -.12, .375, .395, -.17, -.08, C('#1a1a1c'));
  ms([-.4, .3, -.06], [-.5, .02, -.2], .012); cyl(B.metal, F, .5, .62, 0, .035, .045, .05, mt, { rz: PI / 2, seg: 10 }); cyl(B.screen, F, .527, .62, 0, .03, .03, .006, C('#fff6d8'), { rz: PI / 2, seg: 10 });
}
// air-conditioner outdoor unit on the ground or a bracket; front (fan) toward local +z
export function acUnit(B, F0, x, y, z, ry = 0) {
  const F = at(F0, x, y, z, 0, ry, 0), c = C('#d6d4cb');
  box(B.gloss, F, -.39, .39, .04, .58, -.15, .15, c, .02, 2); for (const sx of [-1, 1]) box(B.flat, F, sx * .3 - .05, sx * .3 + .05, 0, .04, -.16, .16, C('#3a3a3e'));
  cyl(B.flat, F, -.1, .31, .151, .21, .21, .008, C('#2a2c30'), { rx: PI / 2, seg: 24 }); bkTorus(B.gloss, F, -.1, .31, .156, .215, .012, c, 0, 0, 0, TAU, 24); bkTorus(B.gloss, F, -.1, .31, .158, .12, .006, c, 0, 0, 0, TAU, 20);
  for (let i = 0; i < 4; i++) { const a = i * PI / 4; box(B.gloss, at(F, -.1, .31, .158, 0, 0, a), -.21, .21, -.005, .005, -.004, .004, c); }
  for (let i = 0; i < 6; i++) box(B.flat, F, .2, .36, .12 + i * .07, .135 + i * .07, .15, .153, C('#8f8e88'));
  tube(B.gloss, F, [[.39, .2, 0], [.47, .22, -.05], [.5, .5, -.12], [.5, 1.2, -.18]], .022, C('#e2dccb'), 6);
}
// utility pole: tapered concrete pole with a striped guard, step bolts, two crossarms with insulators, transformers, a cable box and a street lamp toward local +x (the street side).
// Returns world attach points { hi: [3 points], lo: [3 points], com: point, lamp: point }.
export function pole(B, F0, x, z, { h = 9.2, ry = 0, trans = 2, lamp = true, seed = 1 } = {}) {
  const F = at(F0, x, 0, z, 0, ry, 0), R = rng(seed), cc = C('#ffffff').multiplyScalar(.82), mt = C('#8d9298'), dk = C('#2a2b2f');
  cyl(B.stone, F, 0, h / 2, 0, .1, .15, h, cc, { seg: 14 }); cyl(B.stone, F, 0, h + .02, 0, .06, .1, .05, tint(cc, .8), { seg: 12 });
  for (let i = 0; i < 6; i++) cyl(B.flat, F, 0, .25 + i * .2, 0, .153, .156, .2, i % 2 ? C('#e6b820') : C('#1b1b1e'), { seg: 14 });
  for (let i = 0; i < 12; i++) { const s = i % 2 ? 1 : -1, y = 2.3 + i * .45; cyl(B.metal, F, 0, y, s * .16, .01, .01, .16, mt, { rx: PI / 2, seg: 6 }); }
  const out = { hi: [], lo: [] };
  for (const [k, y, L] of [['hi', h - .35, 1.7], ['lo', h - 1.25, 1.3]]) { box(B.metal, F, -.045, .045, y - .04, y + .04, -L / 2, L / 2, mt); beam(B.metal, F, [0, y - .5, 0], [0, y - .04, L * .32], .03, mt); beam(B.metal, F, [0, y - .5, 0], [0, y - .04, -L * .32], .03, mt);
    for (const zz of [-L / 2 + .08, 0.22, L / 2 - .08]) { lathe(B.gloss, F, 0, y + .04, zz, [[.02, 0], [.05, .02], [.03, .05], [.055, .07], [.03, .1], [.045, .12], [.02, .15], [.001, .16]], C('#e9e6dc'), 10); out[k].push(wpt(F, 0, y + .2, zz)); } }
  for (let i = 0; i < trans; i++) { const sz = i ? -1 : 1, y = h - 2.75 - i * .1, tz = sz * .42, tc = C('#8f959b');
    cyl(B.gloss, F, 0, y, tz, .23, .23, .66, tc, { seg: 18 }); cyl(B.gloss, F, 0, y + .35, tz, .2, .235, .05, tint(tc, .9), { seg: 18 }); cyl(B.gloss, F, 0, y - .35, tz, .235, .2, .05, tint(tc, .8), { seg: 18 });
    for (let j = 0; j < 3; j++) bkTorus(B.gloss, F, 0, y - .2 + j * .2, tz, .235, .012, tint(tc, .8), PI / 2, 0, 0, TAU, 18);
    for (const dx of [-.08, .08]) lathe(B.gloss, F, dx, y + .37, tz, [[.02, 0], [.04, .03], [.022, .06], [.038, .09], [.015, .13], [.001, .14]], C('#e9e6dc'), 8);
    box(B.metal, F, -.06, .06, y - .2, y - .12, 0, tz, mt); tube(B.flat, F, [[.08, y + .5, tz], [.15, y + 1.1, tz * .6], [0, h - 1.2, sz * .3]], .011, dk, 5); }
  box(B.gloss, F, -.14, .14, 3.4, 3.95, .14, .3, C('#b9bdb8'), .015); tube(B.flat, F, [[0, 3.95, .22], [.03, 4.6, .17], [0, 5.6, .15]], .016, dk, 5);
  cyl(B.flat, F, 0, 5.75, .19, .07, .07, .5, dk, { rx: PI / 2, seg: 10 }); out.com = wpt(F, 0, 5.72, .1);
  box(B.flat, F, -.1, .1, 1.5, 1.85, .145, .16, C('#e8e2c8')); box(B.flat, F, -.08, .08, 1.9, 2.02, .147, .16, C('#2f66b0'));
  if (lamp) { tube(B.metal, F, [[.1, 5.0, 0], [.6, 5.5, 0], [1.25, 5.6, 0]], .028, mt, 8); box(B.gloss, F, 1.05, 1.62, 5.5, 5.6, -.11, .11, C('#c9ccd0'), .03, 2); box(B.screen, F, 1.1, 1.57, 5.485, 5.5, -.08, .08, C('#f6f2e2')); out.lamp = wpt(F, 1.3, 5.5, 0); }
  return out;
}
// a sagging cable between two world points
export function cable(B, a, b, sag = .5, r = .011, c = null, bk = null) {
  const pts = [], n = 10; for (let i = 0; i <= n; i++) { const t = i / n; pts.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t]); }
  (bk || B.flat).add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), 20, r, 5), null, c || C('#1b1b1f')); return pts;
}
// a loafing cat; origin = under the belly, head toward local +x
export function cat(B, F0, x, y, z, ry = 0, col = '#d9853a') {
  const F = at(F0, x, y, z, 0, ry, 0), c = C(col), w = C('#f1ebe0');
  sph(B.flat, F, 0, .1, 0, .12, c, { sx: 1.75, sy: .9, sz: 1.05, seg: 14 }); sph(B.flat, F, .1, .075, 0, .09, w, { sx: 1.1, sy: .8, sz: .95, seg: 12 });
  sph(B.flat, F, .2, .2, 0, .078, c, { seg: 14 }); sph(B.flat, F, .245, .18, 0, .04, w, { seg: 10 });
  for (const s of [-1, 1]) { B.flat.add(new THREE.ConeGeometry(.03, .06, 4), at(F, .19, .275, s * .045, 0, .4, s * -.2), c); sph(B.flat, F, .262, .212, s * .03, .01, C('#1c1a12'), { seg: 6 }); sph(B.flat, F, .16, .03, s * .07, .035, w, { sx: 1.6, sy: .7, seg: 8 }); }
  tube(B.flat, F, [[-.19, .08, 0], [-.27, .05, .08], [-.2, .03, .17], [-.06, .03, .17]], .02, c, 6);
}
// sugidama: the cedar ball of a sake shop, hanging under an eave
export function sugidama(B, F, x, y, z, r = .2) { const R = rng(9); const g = new THREE.IcosahedronGeometry(r, 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = 1 + (R() - .5) * .08; p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k); } g.computeVertexNormals();
  B.flat.add(g, at(F, x, y, z), C('#7a5a34')); cyl(B.flat, F, x, y + r + .12, z, .006, .006, .24, C('#2a2018'), { seg: 5 }); }

// ── lettered things (own meshes with canvas textures) ──
const chars = t => [...t];
// wooden shop sign. style: 'wood' (dark ink on planks), 'dark' (gold on dark lacquer), 'white' (ink on white board), 'green'. vertical = characters stacked.
export function signBoard({ w = .5, h = 1.1, text = '茶', style = 'wood', vertical = null, seed = 1, both = false, d = .04 }) {
  const cs = chars(text), vert = vertical ?? h > w, px = 420, cw = Math.round(px * (vert ? 1 : w / h)), chh = Math.round(px * (vert ? h / w : 1)), c = LT.canvas(cw, chh), g = c.getContext('2d');
  const st = { wood: ['#9a7248', '#1d1410'], dark: ['#2e2019', '#e2b659'], white: ['#ece5d2', '#1c1814'], green: ['#2f5a44', '#f0ead6'], red: ['#a8322a', '#f4ecd8'] }[style] || ['#9a7248', '#1d1410'];
  LT.planks(g, 0, 0, cw, chh, { col: st[0], n: vert ? 1 : 2, dir: vert ? 'v' : 'h', seed, gap: 2, knots: style === 'wood' ? .5 : .1, grainA: style === 'wood' ? .2 : .08 });
  g.strokeStyle = LT.rgba(st[1], .7); g.lineWidth = cw * .018; g.strokeRect(cw * .05, cw * .05, cw - cw * .1, chh - cw * .1);
  const n = cs.length, cell = vert ? (chh * .86) / n : (cw * .86) / n, size = Math.min(cell * .92, (vert ? cw : chh) * .74);
  cs.forEach((ch, i) => { const x = vert ? cw / 2 : cw * .07 + cell * (i + .5), y = vert ? chh * .07 + cell * (i + .5) : chh / 2;
    LT.type(g, ch, x, y, { font: JP, weight: 700, size, fill: st[1], line: st[1], lw: .025, drop: .3, sheen: style === 'dark' ? .2 : 0, wear: .12, seed: seed + i }); });
  LT.grime(g, 0, 0, cw, chh, { a: .28, seed: seed + 2, streaks: 6, stains: 2 });
  return LT.board({ w, h, d, r: .012, map: LT.tex(c), edge: M.timber(style === 'wood' ? '#6e5038' : '#3a2a20'), both, frame: style === 'white' || style === 'green' ? { w: .03, d: .016, mat: M.timber('#4a3526') } : null });
}
// cloth with lettering (noren with a word, banner): returns a mesh (plane w × h, segments for waving), origin = top centre
export function clothSign({ w = 1.6, h = .7, text = 'そば', col = '#27386b', ink = '#f3eedf', slits = 3, vertical = false, seed = 1, band = null }) {
  const pw = 512, ph = Math.round(512 * h / w), c = LT.canvas(pw, ph), g = c.getContext('2d'), R = rng(seed);
  LT.paper(g, 0, 0, pw, ph, { col, seed, mott: .22, weave: .5, dirt: .12 });
  if (band) { g.fillStyle = band; g.fillRect(0, 0, pw, ph * .1); g.fillRect(0, ph * .9, pw, ph * .1); }
  const cs = chars(text), n = cs.length, cell = vertical ? ph * .76 / n : pw * .8 / Math.max(n, slits), size = vertical ? Math.min(cell * .9, pw * .7) : Math.min(ph * .56, cell * .88);
  cs.forEach((ch, i) => { const x = vertical ? pw / 2 : pw / 2 + (i - (n - 1) / 2) * (pw / slits), y = vertical ? ph * .13 + cell * (i + .5) : ph * .52;
    LT.type(g, ch, x, y, { font: JP, weight: 700, size, fill: ink, line: ink, lw: .02, drop: 0, sheen: 0, wear: .06, seed: seed + i }); });
  g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(0, 0, pw, ph * .05);
  if (slits > 1 && !vertical) { g.globalCompositeOperation = 'destination-out'; for (let i = 1; i < slits; i++) g.fillRect(pw * i / slits - 2.5, ph * .22, 5, ph); g.globalCompositeOperation = 'source-over'; }
  const geo = new THREE.PlaneGeometry(w, h, vertical ? 6 : 16, vertical ? 22 : 8); geo.translate(0, -h / 2, 0);
  if (!vertical) { const p = geo.attributes.position; for (let j = 0; j < p.count; j++) { const v = -p.getY(j) / h, u = p.getX(j) / w; p.setZ(j, (Math.sin(u * 17 + seed) * .025 + Math.sin(u * 7 + seed * 2) * .02) * v); } geo.computeVertexNormals(); }
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: LT.tex(c), alphaTest: .5, roughness: .95, side: THREE.DoubleSide, envMapIntensity: .45 })); m.castShadow = m.receiveShadow = true; return m;
}
// blackboard easel (A-frame) with chalk lettering; returns a Group, origin = ground centre, the board faces +z
export function easel({ text = 'パン', seed = 1 } = {}) {
  const g = new THREE.Group(), w = .56, h = .86, c = LT.canvas(360, 540), x = c.getContext('2d'), R = rng(seed * 7 + 1);
  x.fillStyle = '#26332c'; x.fillRect(0, 0, 360, 540); LT.mottle(x, 0, 0, 360, 540, { cell: 60, a: .25, seed });
  for (let i = 0; i < 40; i++) { x.strokeStyle = `rgba(255,255,255,${.02 + R() * .04})`; x.lineWidth = 6 + R() * 18; x.beginPath(); x.moveTo(R() * 360, R() * 540); x.lineTo(R() * 360, R() * 540); x.stroke(); }
  const cs = chars(text); cs.forEach((ch, i) => LT.type(x, ch, 180 + (i - (cs.length - 1) / 2) * 110, 130, { font: JP, weight: 700, size: 112, fill: '#f4f1e6', line: '#f4f1e6', lw: .01, drop: 0, sheen: 0, wear: .35, seed: seed + i }));
  x.strokeStyle = '#f2d86a'; x.lineWidth = 5; x.lineCap = 'round'; x.beginPath(); x.moveTo(60, 215); x.quadraticCurveTo(180, 235, 300, 212); x.stroke();
  // a chalk loaf of bread and price strokes
  x.strokeStyle = '#f0c9a0'; x.lineWidth = 6; x.beginPath(); x.ellipse(180, 330, 95, 52, 0, 0, 7); x.stroke(); for (let i = -1; i <= 1; i++) { x.beginPath(); x.moveTo(165 + i * 48, 298); x.lineTo(195 + i * 48, 352); x.stroke(); }
  x.strokeStyle = '#f4f1e6'; x.lineWidth = 4; for (let i = 0; i < 3; i++) { x.beginPath(); x.moveTo(70, 430 + i * 32); x.lineTo(180 + R() * 60, 430 + i * 32); x.stroke(); x.beginPath(); x.arc(270, 430 + i * 32, 9, 0, 7); x.stroke(); x.beginPath(); x.arc(296, 430 + i * 32, 9, 0, 7); x.stroke(); }
  const wd = M.timber('#a47c50'), fr = M.timber('#8a6540');
  for (const s of [-1, 1]) { const side = new THREE.Group(); side.rotation.x = s * -.24; side.position.set(0, 0, s * .2);
    const bd = LT.board({ w, h, d: .02, r: .008, map: s > 0 ? LT.tex(c) : LT.tex(c), edge: fr, frame: { w: .035, d: .014, mat: wd } }); bd.position.y = .27 + h / 2; if (s < 0) bd.rotation.y = PI; side.add(bd);
    for (const sx of [-1, 1]) side.add(G.mesh(G.boxUV(G.rbox(.04, .3, .025, .005)), wd, sx * (w / 2 - .03), .14, 0)); g.add(side); }
  g.add(G.mesh(new THREE.BoxGeometry(.02, .012, .36), M.iron(.5), w / 2 - .06, .3, 0)); return g;
}
// barber pole: returns { group, set(t) } (the stripes turn; a pure function of t); origin = centre of the tube
export function barberPole() {
  const g = new THREE.Group(), t = LT.tex((() => { const c = LT.canvas(128, 256), x = c.getContext('2d'); x.fillStyle = '#f2f0ea'; x.fillRect(0, 0, 128, 256);
    for (let i = -4; i < 8; i++) { x.fillStyle = i % 2 ? '#c8282e' : '#2a4fa8'; x.beginPath(); x.moveTo(0, i * 64); x.lineTo(128, i * 64 - 128); x.lineTo(128, i * 64 - 128 + 22); x.lineTo(0, i * 64 + 22); x.fill(); } return c; })(), { repeat: true });
  const tubeM = new THREE.MeshStandardMaterial({ map: t, roughness: .15, envMapIntensity: 1.4, emissive: C('#ffffff'), emissiveMap: t, emissiveIntensity: .25 });
  g.add(G.mesh(new THREE.CylinderGeometry(.075, .075, .5, 24, 1, true), tubeM)); const st = M.steel(.3);
  for (const s of [-1, 1]) { g.add(G.mesh(new THREE.CylinderGeometry(.085, .085, .07, 24), st, 0, s * .285, 0)); g.add(G.mesh(new THREE.SphereGeometry(.07, 16, 10, 0, TAU, 0, PI / 2), st, 0, s * .32, 0, s < 0 ? PI : 0)); }
  g.add(G.mesh(new THREE.BoxGeometry(.04, .04, .18), st, 0, .285, -.12), G.mesh(new THREE.BoxGeometry(.04, .04, .18), st, 0, -.285, -.12));
  return { group: g, set(tt) { t.offset.x = (tt * .22) % 1; } };
}
// nobori: a tall narrow banner on a pole with a concrete foot; returns { group, set(t) } (it flutters; a pure function of t); origin = ground at the pole
export function nobori({ text = '茶', col = '#e9578a', ink = '#fbf6ea', h = 1.9, w = .55, seed = 1 } = {}) {
  const g = new THREE.Group(), cl = clothSign({ w, h, text, col, ink, vertical: true, seed, band: '#f6f0e2' }), st = M.matte('#d9d6cc', .5);
  g.add(G.mesh(new THREE.CylinderGeometry(.014, .014, 2.7, 8), st, 0, 1.35, 0), G.mesh(new THREE.CylinderGeometry(.009, .009, w + .06, 6), st, w / 2, 2.62, 0, 0, 0, PI / 2), G.mesh(G.rbox(.3, .12, .3, .02), M.matte('#9a958b', .9), 0, .06, 0));
  cl.position.set(w / 2 + .02, 2.6, 0); g.add(cl); const p = cl.geometry.attributes.position, base = p.array.slice();
  return { group: g, set(t) { for (let i = 0; i < p.count; i++) { const x = base[i * 3], y = base[i * 3 + 1], u = (x + w / 2) / w, v = -y / h, k = u * (.25 + v * .75);
      p.setZ(i, Math.sin(y * 4.2 - t * 5.2 + u * 2.2 + seed) * .07 * k + Math.sin(y * 9 - t * 8.1 + seed * 3) * .018 * k); p.setX(i, x - k * k * .02 * (1 + Math.sin(t * 2.3 + seed))); }
    p.needsUpdate = true; cl.geometry.computeVertexNormals(); } };
}
// Japanese manhole cover texture (radial pattern), and the drain-cover strip
export const manholeTex = (seed = 1) => LT.tex((() => { const c = LT.canvas(256, 256), g = c.getContext('2d'), R = rng(seed); g.clearRect(0, 0, 256, 256);
  g.fillStyle = '#4a4744'; g.beginPath(); g.arc(128, 128, 126, 0, 7); g.fill(); g.strokeStyle = '#2b2927'; g.lineWidth = 7; g.beginPath(); g.arc(128, 128, 118, 0, 7); g.stroke();
  g.lineWidth = 5; for (const r of [96, 70, 42]) { g.beginPath(); g.arc(128, 128, r, 0, 7); g.stroke(); }
  for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; g.beginPath(); g.moveTo(128 + Math.cos(a) * 42, 128 + Math.sin(a) * 42); g.lineTo(128 + Math.cos(a) * 96, 128 + Math.sin(a) * 96); g.stroke(); }
  for (let i = 0; i < 5; i++) { const a = i / 5 * TAU - PI / 2; g.fillStyle = '#5d5955'; g.beginPath(); g.ellipse(128 + Math.cos(a) * 20, 128 + Math.sin(a) * 20, 15, 9, a, 0, 7); g.fill(); }
  for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(${R() < .5 ? '150,120,90' : '20,20,20'},${R() * .16})`; g.fillRect(R() * 256, R() * 256, 2 + R() * 5, 2 + R() * 5); } return c; })());
