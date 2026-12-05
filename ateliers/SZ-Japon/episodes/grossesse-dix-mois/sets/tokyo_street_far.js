// sets/tokyo_street_far.js: the green and the distance of sets/tokyo_street.js.
// cherry(B, x, z, o)            a cherry tree in full blossom (dark trunk and boughs, crown of pink clumps with blossom cards) written into the buckets of tokyo_street_kit.js
// groundPetals(B, list, seed)   fallen petals as small quads; list = [{ x, z, rx, rz, n }] patches
// driftPetals(seed)             → { mesh, set(t) }: petals drifting down the street (InstancedMesh, a pure function of t)
// tower(x, z, H)                → Mesh: a red-and-white lattice broadcast tower (legs, rings, cross bracing, two decks, striped mast), origin at its foot
// hills()                       → Group: two soft blue ridges far away
// farTown(B, inStreet, seed)    simple roofs and pale blocks around and beyond the street (the haze comes from the light state)
import * as THREE from 'three';
import { rng, fbm } from '../core/util.js';
import { Bk, C, T, at, box, tube, beam, tint, mixC, PI, TAU } from './tokyo_street_kit.js';

const I4 = new THREE.Matrix4();
const PINK = { L: new THREE.Color(1.12, 1.1, 1.1), M: new THREE.Color(.98, .9, .94), D: new THREE.Color(.8, .62, .72) };

export function cherry(B, x, z, { h = 7.5, r = 3.2, seed = 1, lean = [0, 0], y = 0, clumps = 14 } = {}) {
  const R = rng(seed * 211 + 17), bark = C('#3b2b27'), F = T(x, y, z), top = [lean[0] * .5, h * .46, lean[1] * .5], cc = [lean[0], h * .74, lean[1]];
  tube(B.flat, F, [[0, -.1, 0], [.06, h * .15, .04], [top[0] * .6, h * .32, top[2] * .6], top], .19 * (h / 7.5), bark, 8);
  B.flat.add(new THREE.CylinderGeometry(.21 * h / 7.5, .34 * h / 7.5, .5, 8), at(F, 0, .22, 0), bark);
  const cl = [];
  for (let i = 0; i < clumps; i++) { const a = i / clumps * TAU + R() * .7, ring = i < clumps * .6 ? 1 : .42, d = r * ring * (.55 + R() * .3), yy = (i < clumps * .6 ? (R() - .45) * r * .32 : r * (.22 + R() * .2)), rc = r * (.3 + R() * .13) * (ring < 1 ? 1.1 : 1);
    cl.push([cc[0] + Math.sin(a) * d, cc[1] + yy, cc[2] + Math.cos(a) * d, rc]); }
  cl.forEach((c, i) => {
    if (i % 2 === 0) tube(B.flat, F, [top, [(top[0] + c[0]) / 2 + (R() - .5) * .5, (top[1] + c[1]) / 2 - .2, (top[2] + c[2]) / 2 + (R() - .5) * .5], [c[0], c[1] - c[3] * .2, c[2]]], .075 * (h / 7.5), bark, 6);
    const g = new THREE.IcosahedronGeometry(1, 3), p = g.attributes.position, n = g.attributes.normal, ck = new Float32Array(p.count * 3), ph = R() * 9, sq = .78 + R() * .2, tone = .9 + R() * .22;
    for (let j = 0; j < p.count; j++) { const px = p.getX(j), py = p.getY(j), pz = p.getZ(j), k = 1 + .17 * Math.sin(px * 3.3 + ph) * Math.sin(py * 2.9 + ph * 2) + .1 * Math.sin(pz * 5.1 + ph * 3);
      p.setXYZ(j, px * k * c[3], py * k * c[3] * sq, pz * k * c[3]); const t = Math.min(1, Math.max(0, .55 + .5 * n.getY(j) + .22 * Math.sin(px * 9 + pz * 7 + ph) * Math.sin(py * 8 + ph))), col = t < .5 ? mixC(PINK.D, PINK.M, t * 2) : mixC(PINK.M, PINK.L, t * 2 - 1);
      ck[j * 3] = col.r * tone; ck[j * 3 + 1] = col.g * tone; ck[j * 3 + 2] = col.b * tone; }
    { const uv = g.attributes.uv; for (let j = 0; j < uv.count; j++) uv.setXY(j, uv.getX(j) * 5 * c[3], uv.getY(j) * 2.5 * c[3]); }
    g.setAttribute('color', new THREE.BufferAttribute(ck, 3)); B.blossom.add(g, at(F, c[0], c[1], c[2], 0, R() * 6, 0));
    // blossom cards around the clump: fluffy edge; their normals point away from the clump centre
    for (let j = 0; j < 46; j++) { const u = R() * 2 - .7, th = R() * TAU, s = Math.sqrt(Math.max(0, 1 - Math.min(1, u * u))), dx = s * Math.cos(th), dy = Math.min(1, u), dz = s * Math.sin(th), rr = c[3] * (.92 + R() * .24), sz = .5 + R() * .4;
      const q = new THREE.PlaneGeometry(sz, sz), nn = q.attributes.normal; for (let v = 0; v < 4; v++) nn.setXYZ(v, dx, dy * .8 + .2, dz);
      const m = at(F, c[0] + dx * rr, c[1] + dy * rr * sq, c[2] + dz * rr, R() * 3, R() * 6, R() * 3); const nm = new THREE.Matrix3().getNormalMatrix(m).invert();
      // keep the radial normal in world space: undo the rotation the bucket applies
      for (let v = 0; v < 4; v++) { const w = new THREE.Vector3(dx, dy * .8 + .2, dz).applyMatrix3(nm).normalize(); nn.setXYZ(v, w.x, w.y, w.z); }
      B.card.add(q, m, tint(C('#ffffff'), .95 + R() * .2)); } });
  return { x, z, r, h };
}

export function groundPetals(B, list, seed = 1) {
  const R = rng(seed * 91 + 3), cs = [C('#fbd3e2'), C('#ffe9f1'), C('#f6b8d2'), C('#fff6f9')];
  for (const P of list) for (let i = 0; i < P.n; i++) { const gx = (R() + R() + R() - 1.5) / 1.5, gz = (R() + R() + R() - 1.5) / 1.5, s = .016 + R() * .016;
    const g = new THREE.CircleGeometry(s, 5); g.scale(1.35, 1, 1); B.petal.add(g, T(P.x + gx * P.rx, (P.y || 0) + .006 + R() * .004, P.z + gz * P.rz, -PI / 2 + (R() - .5) * .25, 0, R() * TAU), cs[(R() * cs.length) | 0]); }
}

export function driftPetals(seed = 1, { n = 230, x0 = -3.4, x1 = 3.6, z0 = -26, z1 = 3.5, top = 6.5 } = {}) {
  const R = rng(seed * 57 + 9), g = new THREE.CircleGeometry(.019, 5).scale(1.4, 1, 1), mat = new THREE.MeshStandardMaterial({ color: C('#ffdbe8'), roughness: .9, side: THREE.DoubleSide, emissive: C('#f7a8c6'), emissiveIntensity: .12 });
  const mesh = new THREE.InstancedMesh(g, mat, n); mesh.castShadow = false; mesh.receiveShadow = true; mesh.frustumCulled = false;
  const S = []; for (let i = 0; i < n; i++) S.push([R(), R(), R(), .35 + R() * .45, R() * 6, .6 + R() * .9, R() * 6, .7 + R() * .7]);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), s = new THREE.Vector3();
  const fr = v => v - Math.floor(v);
  return { mesh, set(t) { for (let i = 0; i < n; i++) { const a = S[i], fy = fr(a[1] - t * a[3] / top), wx = .5 * t * a[5] / (x1 - x0), wz = -.22 * t * a[5] / (z1 - z0);
        p.set(x0 + fr(a[0] + wx) * (x1 - x0) + Math.sin(t * 1.3 * a[7] + a[4]) * .22, .02 + fy * top + Math.sin(t * 2.1 + a[6]) * .05, z0 + fr(a[2] + wz) * (z1 - z0) + Math.cos(t * 1.1 * a[7] + a[6]) * .18);
        e.set(t * 2.6 * a[7] + a[4], t * 1.9 * a[5] + a[6], t * 3.1 * a[7]); q.setFromEuler(e); s.setScalar(a[7]); m.compose(p, q, s); mesh.setMatrixAt(i, m); }
      mesh.instanceMatrix.needsUpdate = true; } };
}

export function tower(x, z, H = 330) {
  const k = H / 330, bk = new Bk(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .6, metalness: .1, envMapIntensity: .8 }), { cast: false });
  const haze = C('#b7cdea'), OR = mixC(C('#e2512a'), haze, .14), WH = mixC(C('#f3f0ea'), haze, .1), GL = mixC(C('#51606e'), haze, .2), F = T(x, 0, z, 0, PI / 4 * 0, 0);
  const wAt = y => y <= 250 ? 3.2 + 42 * Math.pow(1 - y / 250, 2.25) : y < 270 ? 2.4 : y < 300 ? 1.5 : .8;
  const colAt = y => { const b = [[100, OR], [135, WH], [157, OR], [200, OR], [222, WH], [246, OR], [258, WH], [272, OR], [286, WH], [300, OR], [315, WH], [331, OR]]; for (const [yy, c] of b) if (y < yy) return c; return OR; };
  const P = (sx, sz, y) => [sx * wAt(y) * k, y * k, sz * wAt(y) * k], Q = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  let y = 0; const lv = [0]; while (y < 250) { y += Math.min(24, Math.max(7.5, wAt(y) * .8)); lv.push(Math.min(250, y)); } for (const m of [262, 274, 286, 298, 310, 322, 330]) lv.push(m);
  for (let i = 0; i < lv.length - 1; i++) { const y0 = lv[i], y1 = lv[i + 1], c = colAt((y0 + y1) / 2), w = wAt(y0), tl = (1.0 + w * .055) * k, tb = Math.max(.75, w * .035 + .55) * k;
    for (let f = 0; f < 4; f++) { const a = Q[f], b = Q[(f + 1) % 4]; beam(bk, F, P(a[0], a[1], y0), P(a[0], a[1], y1), tl * 2.3, c); beam(bk, F, P(a[0], a[1], y1), P(b[0], b[1], y1), tb * 1.5, c);
      if (y0 < 250) { const n = w > 18 ? 2 : 1; for (let s = 0; s < n; s++) { const l = (t, yy) => { const pa = P(a[0], a[1], yy), pb = P(b[0], b[1], yy); return [pa[0] + (pb[0] - pa[0]) * t, pa[1], pa[2] + (pb[2] - pa[2]) * t]; };
          beam(bk, F, l(s / n, y0), l((s + 1) / n, y1), tb * 1.35, c); beam(bk, F, l((s + 1) / n, y0), l(s / n, y1), tb * 1.35, c); if (n > 1 && s) beam(bk, F, l(s / n, y0), l(s / n, y1), tb, c); } } } }
  // base arches between the feet, decks, antenna
  for (let f = 0; f < 4; f++) { const a = Q[f], b = Q[(f + 1) % 4], pts = []; for (let i = 0; i <= 8; i++) { const t = i / 8, yy = 22 * Math.sin(PI * t), pa = P(a[0], a[1], yy * .5), pb = P(b[0], b[1], yy * .5); pts.push([pa[0] + (pb[0] - pa[0]) * t, yy * k, pa[2] + (pb[2] - pa[2]) * t]); }
    for (let i = 0; i < 8; i++) beam(bk, F, pts[i], pts[i + 1], 1.4 * k, OR); }
  const deck = (y0, h, w) => { box(bk, F, -w * k, w * k, y0 * k, (y0 + h) * k, -w * k, w * k, WH); box(bk, F, -(w + .3) * k, (w + .3) * k, (y0 + h * .28) * k, (y0 + h * .46) * k, -(w + .3) * k, (w + .3) * k, GL); box(bk, F, -(w + .3) * k, (w + .3) * k, (y0 + h * .62) * k, (y0 + h * .8) * k, -(w + .3) * k, (w + .3) * k, GL);
    box(bk, F, -(w + 1) * k, (w + 1) * k, (y0 - .8) * k, y0 * k, -(w + 1) * k, (w + 1) * k, OR); box(bk, F, -(w + .8) * k, (w + .8) * k, (y0 + h) * k, (y0 + h + .8) * k, -(w + .8) * k, (w + .8) * k, WH); };
  deck(141, 13, wAt(141) + 5.5); deck(246, 7, wAt(246) + 2.2);
  const m = bk.mesh(); m.name = 'ts_tower'; m.receiveShadow = false; return m;
}

export function hills() {
  const g = new THREE.Group();
  for (const [Rd, h0, h1, col, sd] of [[3400, 120, 330, '#a9c4e8', 3], [2500, 60, 210, '#8eadd9', 11]]) { const P = [], idx = [], N = 160;
    for (let i = 0; i <= N; i++) { const a = -PI * .62 + i / N * PI * 1.24, hh = h0 + (h1 - h0) * Math.pow(fbm(i * .045 + sd, sd * 1.7, 4), 1.5) * 1.5; P.push(Math.sin(a) * Rd, -30, -Math.cos(a) * Rd, Math.sin(a) * Rd, hh, -Math.cos(a) * Rd); if (i < N) { const b = i * 2; idx.push(b, b + 2, b + 1, b + 1, b + 2, b + 3); } }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setIndex(idx);
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: C(col), fog: false, side: THREE.DoubleSide })); m.frustumCulled = false; g.add(m); }
  return g;
}

export function farTown(B, inStreet, seed = 1) {
  const R = rng(seed * 401 + 5), roofs = ['#434a55', '#4e5258', '#3d4450', '#5a514c', '#6a5a52'].map(C), walls = ['#d9d0bd', '#b9a78c', '#8a6e56', '#cfc9bf', '#a89a88', '#e3ddd0'].map(C);
  const one = (x, z, w, d, h, ry, tall) => { const F = T(x, 0, z, 0, ry, 0), wc = walls[(R() * walls.length) | 0], rc = tint(roofs[(R() * roofs.length) | 0], .9 + R() * .3);
    if (tall) { box(B.plaster, F, -w / 2, w / 2, 0, h, -d / 2, d / 2, tint(C('#dcd8cf'), .85 + R() * .2)); const nf = Math.floor(h / 3);
      for (let f = 0; f < nf; f++) for (const s of [-1, 1]) { box(B.glass, F, -w / 2 + .6, w / 2 - .6, f * 3 + 1.1, f * 3 + 2.3, s * (d / 2 + .02), s * (d / 2 + .04), C('#3c4a58')); box(B.flat, F, -w / 2 + .3, w / 2 - .3, f * 3 + .2, f * 3 + 1.0, s * (d / 2 + .3), s * (d / 2 + .36), C('#c9c6bd')); }
      box(B.flat, F, -w / 2 - .15, w / 2 + .15, h, h + .35, -d / 2 - .15, d / 2 + .15, C('#b9b5ab')); box(B.metal, F, -1, .2, h + .35, h + 1.6, -1, .2, C('#a9adb0')); return; }
    box(R() < .5 ? B.woodD : B.plaster, F, -w / 2, w / 2, 0, h, -d / 2, d / 2, tint(wc, 1.1));
    const rise = d * .28, ov = .45; for (const s of [-1, 1]) { const L = Math.hypot(d / 2 + ov, rise), a = Math.atan2(rise, d / 2 + ov);
      B.roof.add(new THREE.BoxGeometry(w + .7, .14, L), at(F, 0, h + rise / 2 - .06, s * (d / 2 + ov) / 2, s * a, 0, 0), rc);
      for (let i = 0; i < 3; i++) B.roof.add(new THREE.BoxGeometry(w + .72, .05, .09), at(F, 0, h + rise * (i + .5) / 3.2 + .06, s * (d / 2 + ov) * (1 - (i + .5) / 3.2), s * a, 0, 0), tint(rc, 1.25)); }
    B.roof.add(new THREE.CylinderGeometry(.14, .14, w + .8, 8).rotateZ(PI / 2), at(F, 0, h + rise + .02, 0), tint(rc, 1.2));
    for (const s of [-1, 1]) B.plaster.add(new THREE.ExtrudeGeometry((() => { const sh = new THREE.Shape(); sh.moveTo(-d / 2, 0); sh.lineTo(d / 2, 0); sh.lineTo(0, rise); sh.closePath(); return sh; })(), { depth: .1, bevelEnabled: false }), at(F, s * (w / 2 - .05) - .05, h, 0, 0, PI / 2, 0), tint(wc, 1.15)); };
  for (let i = 0; i < 300; i++) { const x = (R() - .5) * 190, z = 22 - R() * 190; if (inStreet(x, z)) continue; const far = z < -62 || Math.abs(x) > 40, tall = far && R() < .24 && !(x < 5 && x > -70 && z < -40);
    one(x, z, tall ? 9 + R() * 8 : 6 + R() * 4, tall ? 8 + R() * 5 : 6 + R() * 3, tall ? 9 + (R() * 3 | 0) * 3 : 4.6 + R() * 3.2, (R() < .5 ? 0 : PI / 2) + (R() - .5) * .3, tall); }
}
