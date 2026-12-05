// props/food.js: hero food props for "oeufs-crus" at CARTOON SCALE 1.4x real size (metres, Y up), built part by part.
//   const F = await build(ctx);  every factory returns NEW objects; a `group` is a THREE.Group NOT added to the scene (the film adds and places it).
//   F.egg()        -> group                         whole egg 8.5 cm, origin = centre, long axis Y (blunt end down)
//   F.eggCrack()   -> { group, set({ open }) }      two jagged half shells; long axis X (held sideways, as in A02), crack ring near x = 0,
//                                                   halves hinged at the TOP of the crack (local [hinge]); open 0 closed + hairline crack, 1 = 100 deg apart, opening faces -Y
//   F.rawEgg()     -> { group, set({ stretch, flat, wob, sag }), bottom, neck }   clear white + orange yolk (4.5 cm). stretch 0..1: long drop upward (neck = length at 1);
//                                                   flat 0..1: 9 cm puddle with the yolk dome. Origin: yolk centre (flat 0) / puddle centre bottom (flat 1); bottom = .026 m (yolk centre -> white bottom at flat 0); sag (m) bends the puddle over a dome
//   F.riceBowl()   -> { group, riceTop, riceSag, set({ t, steam, mixed }) }       17 cm bowl, origin foot centre; riceSag = height drop of the rice dome at r 4.5 cm (pass to rawEgg sag)
//   F.dish() F.tray() F.chopsticks() -> { group, tip }  F.beef()  F.sukiyaki() -> { group, potTop, set({ t, steam, flame }) }  F.eggBowl() -> { group, top, set({ t }) }  F.beefPlate()
//   Steam plumes are world-space puffs (kit/steam.js): their source follows the group in set(), so call set() every frame while steam > 0.
// demo(ctx): props on a wooden board in the studio light: ?v=0 all props · v=1 the egg sequence · v=2 the sukiyaki close.
import * as THREE from 'three';
import * as M from '../kit/mat.js';
import * as L from '../core/layout.js';
import { plume } from '../kit/steam.js';

const { G, rng, sst, rgb, mixc, mul, pn } = M;
const PI = Math.PI, TAU = PI * 2, C = h => new THREE.Color(h), V3 = (x, y, z) => new THREE.Vector3(x, y, z), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t;
const smax = (a, b, k) => .5 * (a + b + Math.sqrt((a - b) * (a - b) + k * k)) - .5 * k;
const tri = x => 2 * Math.abs(2 * (x - Math.floor(x)) - 1) - 1;
const mat4 = (x, y, z, rx = 0, ry = 0, rz = 0, s = 1) => new THREE.Matrix4().compose(V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), s.isVector3 ? s : V3(s, s, s));

// ── textures (baked once) ────────────────────────────────────────────────────────────────────────────────────────────
const shellTex = () => M.memo('food_shell', () => M.bake(256, (u, v) => { const b = rgb('#f2eadc'), sp = rgb('#cdb596'), n = pn(u, v, 5, 3), d = sst(.7, .77, pn(u, v, 48, 9)) * .6 + sst(.73, .79, pn(u, v, 90, 4)) * .4;
  const c = mixc(mul(b, .96 + .06 * n), sp, d * .55); return [c[0], c[1], c[2], .5 + n * .12 - d * .06, .42]; }, { strength: 1.1, rough: true, rep: [2, 1] }));
const speckTex = () => M.memo('food_speck', () => M.bake(256, (u, v) => { const n = pn(u, v, 6, 2), d = sst(.74, .79, pn(u, v, 64, 5)), g = .95 + .05 * n, c = mixc([g, g, g], [.36, .31, .27], d * .65);
  return [c[0], c[1], c[2], .5 + n * .2 - d * .2, .26 + .12 * n]; }, { strength: 1, rough: true, rep: [3, 1] }));
const marbleTex = () => M.memo('food_marble', () => { const meat = rgb('#b02c3a'), deep = rgb('#7e1c29'), fat = rgb('#f5e0da');
  return M.bake(256, (u, v) => { const w1 = pn(u, v, 3, 7), w2 = pn(u, v, 4, 8), a = pn((u + w1 * .4) % 1, (v + w2 * .4) % 1, 6, 9), b = pn((u + w2 * .3) % 1, (v + w1 * .3) % 1, 11, 13);
    const f = clamp((1 - sst(0, .05, Math.abs(a - .5))) * .95 + (1 - sst(0, .028, Math.abs(b - .5))) * .7); let c = mixc(meat, deep, sst(.4, .7, pn(u, v, 5, 12)) * .8); c = mixc(c, fat, f);
    return [c[0], c[1], c[2], .5 + f * .15, .4 - f * .12]; }, { strength: 1.6, rough: true }); });
const swirlTex = () => M.memo('food_swirl', () => { const y0 = rgb('#f7ac0c'), y1 = rgb('#ffd65c'), w = rgb('#fff1c4'), o = rgb('#ee8604');
  return M.bake(256, (u, v) => { const x = u - .5, z = v - .5, r = Math.hypot(x, z), a = Math.atan2(z, x), n = pn(u, v, 4, 3);
    const s1 = 1 - sst(0, .16, Math.abs(Math.sin(a + r * 24 + n * 2.5))), s2 = 1 - sst(0, .08, Math.abs(Math.sin(a * 2 - r * 15 + n * 4 + 1)));
    let c = mixc(y0, o, sst(.45, .75, pn(u, v, 7, 5)) * .55); c = mixc(c, y1, s1 * .7 * sst(.05, .15, r)); c = mixc(c, w, s2 * .35 * sst(.1, .3, r) * sst(.5, .3, r));
    return [c[0], c[1], c[2], .5 + s1 * .1, .12]; }, { strength: .8, rough: true }); });
const shiitakeTex = () => M.memo('food_shiitake', () => { const b = rgb('#6b4128'), d = rgb('#46271a'), cut = rgb('#efe0c0'), rim = rgb('#8c5c38');
  return M.bake(256, (u, v) => { const x = u - .5, z = v - .5, r = Math.hypot(x, z) * 2, n = pn(u, v, 8, 6), m = pn(u, v, 24, 2);
    let c = mixc(b, d, sst(.5, .05, r) * .6 + (m - .5) * .5); c = mixc(c, rim, sst(.8, .95, r) * .7);
    const d1 = Math.abs(x - z) * .707, d2 = Math.abs(x + z) * .707, k = Math.max(1 - sst(.01, .028, d1), 1 - sst(.01, .028, d2)) * sst(.66, .5, r);
    c = mixc(c, cut, k * (.85 + .15 * n)); return [c[0], c[1], c[2], .5 - k * .35 + n * .1, .55]; }, { strength: 2.2, rough: true }); });
const oilTex = () => M.memo('food_oil', () => { const b = rgb('#3a1c0a'), oil = rgb('#8a5418');
  return M.bake(256, (u, v) => { const n = pn(u, v, 6, 4), dots = sst(.7, .76, pn(u, v, 22, 8)), c = mixc(mul(b, .9 + .2 * n), oil, dots * .5); return [c[0], c[1], c[2], .5 + n * .25 + dots * .1, .05]; }, { strength: .9, rough: true }); });
// planed wood: planks along U, grain, soft rings, no nail heads; UV in metres / tile
function woodMat(key, { col = '#a98a63', boards = 4, seed = 1, worn = .1, gap = .006, tile = 1, rot = 0, rough = .65, coat = 0 } = {}) {
  return M.memo('food_w_' + key, () => { const base = rgb(col), R = rng(seed * 977 + 13), tone = [], off = [];
    for (let i = 0; i < boards; i++) { tone.push(.86 + R() * .26); off.push(R() * 9); }
    const t = M.bake(256, (u, v) => { const bu = u * boards, bi = Math.floor(bu) % boards, f = bu - Math.floor(bu), edge = Math.min(f, 1 - f);
      const g1 = M.vnoise(bu * 9 + off[bi] * 7, v * 3 + off[bi]), g2 = M.vnoise(bu * 31 + off[bi] * 3, v * 5 + 2), grain = g1 * .6 + g2 * .4, big = pn(u, v, 3, seed + 4);
      const ring = .5 + .5 * Math.sin((f * 2.2 + off[bi] + g1 * 1.4) * 11 + Math.sin(v * TAU + off[bi]) * 1.5);
      let c = mul(base, tone[bi] * (.8 + grain * .32 + ring * .1) * (.92 + big * .16)); const grey = (c[0] + c[1] + c[2]) / 3; c = mixc(c, [grey * .93, grey * .94, grey * .97], worn * (.5 + big * .7));
      const gp = sst(gap, gap * .25, edge); c = mul(c, 1 - gp * .7); return [c[0], c[1], c[2], .55 + grain * .2 + ring * .04 - gp * .5, .82 - grain * .16]; }, { strength: 2.2, rough: true });
    const mk = x => { const y = x.clone(); y.needsUpdate = true; y.repeat.set(1 / tile, 1 / tile); y.rotation = rot; return y; };
    const o = { map: mk(t.map), normalMap: mk(t.normalMap), roughnessMap: mk(t.roughnessMap), roughness: rough, metalness: 0, normalScale: new THREE.Vector2(.7, .7) };
    return coat ? new THREE.MeshPhysicalMaterial({ ...o, clearcoat: coat, clearcoatRoughness: .12 }) : new THREE.MeshStandardMaterial(o); }); }

// ── materials ─────────────────────────────────────────────────────────────────────────────────────────────────────────
function materials(ctx) {
  const sh = shellTex(), sp = speckTex(), mb = marbleTex(), sw = swirlTex(), st = shiitakeTex(), oil = oilTex();
  const P = (o) => new THREE.MeshPhysicalMaterial({ metalness: 0, ...o }), S = (hex, rough = .7, o = {}) => new THREE.MeshStandardMaterial({ color: C(hex), roughness: rough, metalness: 0, ...o });
  const glaze = P({ vertexColors: true, map: sp.map, roughnessMap: sp.roughnessMap, normalMap: sp.normalMap, normalScale: new THREE.Vector2(.25, .25), roughness: 1, clearcoat: .7, clearcoatRoughness: .14 });
  const white = o => { const w = ctx.keepAlpha(P({ color: C('#f3f1e6'), roughness: .03, clearcoat: 1, clearcoatRoughness: .02, transparent: true, depthWrite: false, envMapIntensity: 2.4, ...o }));
    w.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', `float frz = pow(1. - abs(dot(normal, normalize(vViewPosition))), 2.2);
 diffuseColor.a = mix(diffuseColor.a * .3, min(1., diffuseColor.a * 2.6), frz);
 outgoingLight = mix(outgoingLight, outgoingLight * vec3(.78, .84, .9), frz * .8);
#include <opaque_fragment>`); };
    w.customProgramCacheKey = () => 'foodWhite' + w.side; return w; };
  return {
    shell: P({ map: sh.map, roughnessMap: sh.roughnessMap, normalMap: sh.normalMap, normalScale: new THREE.Vector2(.35, .35), roughness: 1, clearcoat: .45, clearcoatRoughness: .22, sheen: .3, sheenColor: C('#fff6e6') }),
    shellIn: S('#f8f4ea', .75), crack: S('#8a7762', 1),
    whiteBack: white({ side: THREE.BackSide, opacity: .16 }), whiteFront: white({ side: THREE.FrontSide, opacity: .3 }),
    yolk: P({ color: C('#ff7400'), roughness: .16, clearcoat: 1, clearcoatRoughness: .04, emissive: C('#ff4c00'), emissiveIntensity: .14, sheen: .6, sheenColor: C('#ffb347') }),
    glaze, rice: S('#ffffff', .62, { vertexColors: true }), grain: P({ color: C('#ffffff'), roughness: .34, clearcoat: .35, clearcoatRoughness: .3 }),
    tray: woodMat('tray', { col: '#3d1f15', boards: 3, tile: .45, worn: .05, seed: 23, gap: .004, rough: .4, coat: 1 }),
    trayLip: P({ color: C('#241210'), roughness: .3, clearcoat: 1, clearcoatRoughness: .1 }),
    stick: woodMat('stick', { col: '#c9a170', boards: 2, tile: .12, worn: .05, seed: 31, gap: .002, rot: PI / 2, rough: .55 }),
    stickLq: P({ color: C('#5b2216'), roughness: .3, clearcoat: 1, clearcoatRoughness: .08 }),
    beef: P({ map: mb.map, roughnessMap: mb.roughnessMap, normalMap: mb.normalMap, normalScale: new THREE.Vector2(.5, .5), roughness: 1, clearcoat: .35, clearcoatRoughness: .3, side: THREE.DoubleSide }),
    broth: P({ map: oil.map, normalMap: oil.normalMap, normalScale: new THREE.Vector2(.35, .35), roughness: .2, clearcoat: .8, clearcoatRoughness: .06, envMapIntensity: .45 }),
    bubble: P({ color: C('#5e3214'), roughness: .1, clearcoat: 1, clearcoatRoughness: .03, envMapIntensity: .6 }),
    tofu: S('#ffffff', .72, { vertexColors: true }), onion: P({ vertexColors: true, roughness: .4, clearcoat: .4, clearcoatRoughness: .25 }),
    cap: P({ map: st.map, normalMap: st.normalMap, roughnessMap: st.roughnessMap, roughness: 1, clearcoat: .3, clearcoatRoughness: .3 }), stem: S('#d8c6a2', .7), gill: S('#cdb48e', .85),
    cabbage: P({ vertexColors: true, roughness: .45, clearcoat: .3, clearcoatRoughness: .3, side: THREE.DoubleSide }), noodle: P({ color: C('#ebe6d6'), roughness: .25, clearcoat: .5, clearcoatRoughness: .2 }),
    iron: P({ color: C('#1d1d20'), roughness: .5, metalness: .35, normalMap: sp.normalMap, normalScale: new THREE.Vector2(.6, .6) }),
    steel: P({ color: C('#c3c7cc'), roughness: .3, metalness: 1, clearcoat: .2 }), steelD: P({ color: C('#55585d'), roughness: .45, metalness: .8 }),
    base: woodMat('burner', { col: '#9c7650', boards: 3, tile: .3, worn: .08, seed: 41, gap: .003, rough: .5, coat: .5 }),
    plastic: P({ color: C('#19191b'), roughness: .35, clearcoat: .6 }), rubber: S('#121213', .9),
    flame: new THREE.MeshBasicMaterial({ color: new THREE.Color(.3, .62, 2.4) }), flameCore: new THREE.MeshBasicMaterial({ color: new THREE.Color(.9, 1.3, 2.8) }),
    egg: P({ map: sw.map, roughnessMap: sw.roughnessMap, normalMap: sw.normalMap, normalScale: new THREE.Vector2(.3, .3), roughness: 1, clearcoat: 1, clearcoatRoughness: .03, emissive: C('#ff9a00'), emissiveIntensity: .1 }),
    board: woodMat('board', { col: '#b78f62', boards: 5, tile: 1.2, worn: .12, seed: 3, gap: .008, rough: .6 }),
  };
}

// ── small helpers ─────────────────────────────────────────────────────────────────────────────────────────────────────
function kit() { const by = new Map(); const add = (mat, geo) => { if (!by.has(mat)) by.set(mat, []); by.get(mat).push(geo); return geo; };
  return { add, put(mat, geo, m4) { return add(mat, geo.applyMatrix4(m4)); },
    into(group, name = '') { for (const [mat, list] of by) { const m = new THREE.Mesh(G.merge(list), mat); m.castShadow = !mat.transparent; m.receiveShadow = true; m.name = name; group.add(m); } by.clear(); return group; } }; }
const vcolor = (geo, fn) => { const p = geo.attributes.position, n = geo.attributes.normal, a = new Float32Array(p.count * 3), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) { c.set(fn(p.getX(i), p.getY(i), p.getZ(i), n ? n.getX(i) : 0, n ? n.getY(i) : 1, n ? n.getZ(i) : 0)); a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
  geo.setAttribute('color', new THREE.BufferAttribute(a, 3)); return geo; };
// lathe whose seam normals are welded (G.lathe recomputes normals and leaves a crease at u = 0 / 1)
const lathe = (prof, seg) => { const g = G.lathe(prof, seg), n = g.attributes.normal, np = prof.length, v = V3();
  for (let j = 0; j < np; j++) { const a = j, b = seg * np + j; v.set(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize(); n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(b, v.x, v.y, v.z); } return g; };
const hexMix = (a, b, t) => '#' + C(a).lerp(C(b), clamp(t)).getHexString();
// steam that follows a group (the plume shader works in world space)
function steamOn(ctx, group, local, o) { const p = plume(ctx, { dens: 0, back: 1.2, lit: [1.3, 1.26, 1.2], dark: [.62, .62, .68], order: 8, ...o }); group.add(p.mesh); const w = V3();
  return k => { group.updateWorldMatrix(true, false); w.set(...local).applyMatrix4(group.matrixWorld); p.set({ dens: k * (o.densMax ?? .3), pos: w.toArray() }); p.mesh.visible = k > .001; }; }

// bowl profile (rim radius R, height H, foot radius fr, foot height fh, wall th), bottom → outside → rim → inside
const bowlProf = (R, H, fr, fh = .008, th = .0045) => [[0, fh * .5], [fr - .004, fh * .5], [fr - .003, 0], [fr + .004, 0], [fr + .005, fh * .8], [fr + .002, fh * 1.05],
  [fr + (R - fr) * .25, fh + H * .1], [fr + (R - fr) * .55, fh + H * .3], [fr + (R - fr) * .8, H * .58], [R * .985, H * .86], [R, H * .98], [R - th * .3, H + .0015], [R - th, H * .99],
  [R - th * 1.05, H * .86], [fr + (R - fr) * .8 - th, H * .58], [fr + (R - fr) * .55 - th * 1.1, fh + H * .3 + th * .5], [fr + (R - fr) * .25 - th * 1.2, fh + H * .1 + th * .9], [0, fh + th * 1.6]];
// ceramic piece: lathe + glaze colours (pal: glaze, band, inner, foot, rim; band = [y0, y1] fraction of H on the outside, inBand = inner rim band)
function ceramic(R, H, fr, pal, { fh = .008, th = .0045, seg = 48, band = [.55, .7], inBand = 0 } = {}) {
  const geo = lathe(bowlProf(R, H, fr, fh, th), seg);
  return vcolor(geo, (x, y, z, nx, ny, nz) => { const r = Math.hypot(x, z), radial = r > 1e-5 ? (nx * x + nz * z) / r : 0, inside = radial < -.05 || (ny > .5 && y > fh * .9 && r < R - th * 2);
    if (ny < -.5 || (!inside && y < fh * 1.1)) return pal.foot;
    if (inside) return inBand && y > H * (1 - inBand) ? pal.band : pal.inner;
    if (y > H * .97) return pal.rim; if (y > H * band[0] && y < H * band[1]) return pal.band; return hexMix(pal.glaze, pal.band, sst(H * .2, H * .5, y) * .25); }); }

// ── the egg surface (long axis X): x = -b cos t, r = a sin t (1 + e cos t), t 0 = blunt end; analytic normals ────────────
const EGG = { b: .0425, a: .0316, e: .11, th: .0011 };
const eggX = t => -EGG.b * Math.cos(t), eggR = t => EGG.a * Math.sin(t) * (1 + EGG.e * Math.cos(t));
const eggD = t => [EGG.b * Math.sin(t), EGG.a * (Math.cos(t) * (1 + EGG.e * Math.cos(t)) - EGG.e * Math.sin(t) ** 2)];   // dx/dt, dr/dt
const eggN = (t, f) => { const [xp, rp] = eggD(t), n = V3(-rp, xp * Math.cos(f), xp * Math.sin(f)); return n.lengthSq() < 1e-14 ? V3(t < 1 ? -1 : 1, 0, 0) : n.normalize(); };
const eggP = (t, f, k = 1) => V3(eggX(t) * k, eggR(t) * Math.cos(f) * k, eggR(t) * Math.sin(f) * k);
function eggSurf(t0f, t1f, nI = 40, nJ = 64, inner = false) {
  const k = inner ? 1 - EGG.th / EGG.a : 1, pos = [], nor = [], uv = [], idx = [];
  for (let j = 0; j <= nJ; j++) { const f = j / nJ * TAU, t0 = t0f(f), t1 = t1f(f);
    for (let i = 0; i <= nI; i++) { const t = lerp(t0, t1, i / nI), p = eggP(t, f, k), n = eggN(t, f); if (inner) n.negate(); pos.push(p.x, p.y, p.z); nor.push(n.x, n.y, n.z); uv.push(j / nJ, t / PI); } }
  for (let j = 0; j < nJ; j++) for (let i = 0; i < nI; i++) { const a = j * (nI + 1) + i, b = (j + 1) * (nI + 1) + i, c = a + 1, d = b + 1; if (!inner) idx.push(a, b, c, b, d, c); else idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return g; }
// the broken edge between the outer and the inner shell along t = tc(f); side +1 = edge at the end of the t range (half A), -1 = at its start (half B)
function eggRim(tc, side, nJ = 96) { const k = 1 - EGG.th / EGG.a, pos = [], nor = [], uv = [], idx = [];
  for (let j = 0; j <= nJ; j++) { const f = j / nJ * TAU, t = tc(f), o = eggP(t, f), n = eggP(t, f, k), [xp, rp] = eggD(t), T = V3(xp, rp * Math.cos(f), rp * Math.sin(f)).normalize().multiplyScalar(side);
    pos.push(o.x, o.y, o.z, n.x, n.y, n.z); nor.push(T.x, T.y, T.z, T.x, T.y, T.z); uv.push(j / nJ, 0, j / nJ, 1); }
  for (let j = 0; j < nJ; j++) { const o0 = 2 * j, n0 = o0 + 1, o1 = o0 + 2, n1 = o0 + 3; if (side > 0) idx.push(o0, o1, n0, o1, n1, n0); else idx.push(o0, n0, o1, o1, n0, n1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return g; }
const CRACK = f => PI / 2 + .09 * tri(f * 9 / TAU + .2) + .035 * Math.sin(f * 4 + 1.1) + .022 * tri(f * 23 / TAU + .6);

// ── the raw egg: white as a surface of revolution recomputed from (stretch, flat, wob, sag); yolk sphere ───────────────
const RAW = { NU: 64, NS: 36, R0: .03, neck: .26, rn: .0034, yolk: .0225, T: .0072, Rp: .045, bottom: .026 };
function rawGeo() { const { NU, NS } = RAW, nV = 2 + (NU - 1) * NS, idx = [], ring = (i, j) => 1 + (i - 1) * NS + ((j % NS) + NS) % NS, top = nV - 1;
  for (let j = 0; j < NS; j++) idx.push(0, ring(1, j), ring(1, j + 1));
  for (let i = 1; i < NU - 1; i++) for (let j = 0; j < NS; j++) { const a = ring(i, j), a1 = ring(i, j + 1), b = ring(i + 1, j), b1 = ring(i + 1, j + 1); idx.push(a, b, a1, b, b1, a1); }
  for (let j = 0; j < NS; j++) idx.push(top, ring(NU - 1, j + 1), ring(NU - 1, j));
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(nV * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(nV * 3), 3)); g.setIndex(idx); return g; }
function rawFill(geo, s, f, wob, sag) {
  const { NU, NS, R0, rn } = RAW, p = geo.attributes.position, fe = sst(0, 1, f), cb = .004 + .008 * s, yb = cb - R0, ytop = cb + R0 + s * RAW.neck, lam = .012 + .02 * s, on = clamp(s * 6), rc = rn * 1.8;
  const drop = (u, phi) => { const yS = cb - R0 * Math.cos(PI * u), yL = yb + (ytop - yb) * Math.pow(u, 1.7), y = lerp(yS, yL, s);
    const bulb = Math.sqrt(Math.max(0, R0 * R0 - (y - cb) * (y - cb))); let neck = 0;
    if (y > cb && on > 0) { const cap = y > ytop - rc ? Math.sqrt(clamp(1 - ((y - (ytop - rc)) / rc) ** 2)) : 1; neck = (rn + (R0 * .75 - rn) * Math.exp(-(y - cb) / lam) + .006 * s * Math.exp(-(((y - (ytop - .009)) / .009) ** 2))) * cap * on; }
    let r = u <= 0 || u >= 1 ? 0 : smax(bulb, neck, .006);
    r *= 1 + .05 * Math.sin(3 * phi + wob) * Math.exp(-(((y - cb) / .03) ** 2)) + .08 * s * Math.sin(2 * phi + y * 90 - wob * 1.3) * sst(cb + .02, cb + .06, y);
    const sway = .006 * s * Math.sin(wob * .8 + y * 14) * sst(cb + .02, cb + .12, y); return [r * Math.cos(phi) + sway, y + .0015 * Math.sin(wob) * Math.exp(-(((y - cb) / .03) ** 2)), r * Math.sin(phi)]; };
  const flat = (u, phi) => { const Rp = RAW.Rp * (1 + .1 * Math.sin(3 * phi + 1.3) + .06 * Math.sin(5 * phi + .4) + .035 * Math.sin(8 * phi + 2.2)), r = Rp * Math.sin(PI * u), q = r / Rp;
    let y = .0004 + .0012 * sst(.3, .5, u) * (u <= .5 ? 1 : 0); if (u > .5) y = .0016 + RAW.T * Math.pow(Math.max(0, 1 - Math.pow(q, 2.4)), .45) + .005 * Math.exp(-((r / .028) ** 2)) + .0006 * Math.sin(r * 300 - wob * 3) * (1 - q);
    y -= sag * q * q; return [r * Math.cos(phi), y, r * Math.sin(phi)]; };
  const put = (vi, u, phi) => { const a = fe < 1 ? drop(u, phi) : null, b = fe > 0 ? flat(u, phi) : null; const v = !a ? b : !b ? a : [lerp(a[0], b[0], fe), lerp(a[1], b[1], fe), lerp(a[2], b[2], fe)]; p.setXYZ(vi, v[0], v[1], v[2]); };
  put(0, 0, 0); for (let i = 1; i < NU; i++) for (let j = 0; j < NS; j++) put(1 + (i - 1) * NS + j, i / NU, j / NS * TAU); put(p.count - 1, 1, 0);
  p.needsUpdate = true; geo.computeVertexNormals(); geo.computeBoundingSphere(); }

// ── rice dome: polar grid, bumpy, vertex colours (mixed → yellow egg streaks) ────────────────────────────────────────
function riceDome(Rr, y0, Hd, seed) { const NR = 22, NS = 56, R = rng(seed), o1 = R() * 50, o2 = R() * 50, pos = [], uv = [], idx = [];
  const h = (r, f) => { const x = r * Math.cos(f), z = r * Math.sin(f), q = r / Rr; return y0 + Hd * Math.pow(Math.max(0, 1 - q * q), .75) + .0026 * (M.vnoise(x * 130 + o1, z * 130 + o2) - .5) * 2 * (1 - q * .4) + .0014 * (M.vnoise(x * 290 + o2, z * 290) - .5) * 2; };
  pos.push(0, h(0, 0), 0); uv.push(.5, .5);
  for (let i = 1; i <= NR; i++) for (let j = 0; j < NS; j++) { const r = Rr * i / NR, f = j / NS * TAU; pos.push(r * Math.cos(f), h(r, f), r * Math.sin(f)); uv.push(.5 + r / Rr * .5 * Math.cos(f), .5 + r / Rr * .5 * Math.sin(f)); }
  const v = (i, j) => i === 0 ? 0 : 1 + (i - 1) * NS + ((j % NS) + NS) % NS;
  for (let j = 0; j < NS; j++) idx.push(0, v(1, j + 1), v(1, j));
  for (let i = 1; i < NR; i++) for (let j = 0; j < NS; j++) idx.push(v(i, j), v(i, j + 1), v(i + 1, j), v(i, j + 1), v(i + 1, j + 1), v(i + 1, j));
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 3), 3)); return { geo: g, h }; }
// egg streaks on the rice (0..1) at x, z
const streak = (x, z, R) => { const r = Math.hypot(x, z), a = Math.atan2(z, x), q = r / R; return clamp(sst(.62, .3, q) * .9 + (1 - sst(0, .45, Math.abs(Math.sin(a * 3 + r * 60 + Math.sin(a * 5) * .8)))) * sst(.95, .55, q) * .8); };

// ── food pieces ───────────────────────────────────────────────────────────────────────────────────────────────────────
function sliceGeo(w, l, seed, curl = .004) { const R = rng(seed), ph = R() * 6, nx = 18, nz = 12, g = new THREE.PlaneGeometry(w, l, nx, nz).rotateX(-PI / 2), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), ex = Math.abs(x) / (w / 2), ez = Math.abs(z) / (l / 2);
    p.setY(i, curl * Math.sin(x * 70 + ph) + .003 * Math.cos(z * 120 + x * 40 + ph) + .004 * ez * ez + .002 * ex * ex * Math.sin(z * 80));
    p.setX(i, x * (1 + .05 * Math.sin(z * 90 + ph) * ex)); p.setZ(i, z * (1 + .06 * Math.sin(x * 70 + ph * 2) * ez)); }
  g.computeVertexNormals(); return g; }
function onionGeo(len, r, green, seed) { const R = rng(seed), g = new THREE.CylinderGeometry(r, r, len, 14, 4), p = g.attributes.position, cut = .45 + R() * .3;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i), x = p.getX(i); if (Math.abs(y) > len * .49) p.setY(i, y + Math.sign(y) * x * cut); }
  g.computeVertexNormals();
  vcolor(g, (x, y, z, nx, ny) => Math.abs(ny) > .6 ? (green ? '#b9d58a' : '#f1f3df') : green ? hexMix('#3f7a2c', '#7aa64a', .5 + .5 * Math.sin(Math.atan2(z, x) * 6)) : hexMix('#eef0dc', '#cfe0a8', sst(-len * .1, len * .5, y)));
  return g.rotateZ(PI / 2); }
function tofuGeo(s, seed) { const R = rng(seed), g = G.rbox(s, s * .82, s, .004, 2);
  return vcolor(g, (x, y, z) => { const top = sst(s * .2, s * .41, y), n = M.vnoise(x * 400 + seed * 7, z * 400 + y * 300); return hexMix(hexMix('#f1e6c8', '#e6d4ae', n), hexMix('#b97d3e', '#d9a865', n), top * (.75 + .25 * n)); }); }
function cabbageGeo(w, l, seed) { const R = rng(seed), ph = R() * 6, g = new THREE.PlaneGeometry(w, l, 14, 16), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i) + l / 2, q = y / l, ex = Math.abs(x) / (w / 2);
    p.setZ(i, -.01 * ex * ex + .005 * Math.sin(x * 190 + ph) * q * q + .004 * Math.sin(y * 150 + x * 70) * ex * q + .0025 * Math.sin(x * 420 + y * 260) * q + .008 * q * q); p.setX(i, x * (1 + .16 * Math.sin(y * 80 + ph) * q)); }
  g.computeVertexNormals();
  return vcolor(g, (x, y) => { const q = (y + l / 2) / l, rib = 1 - sst(.004, .014 + .01 * (1 - q), Math.abs(x)); return hexMix(hexMix('#eef0d2', '#8fc25a', sst(.05, .6, q) * (.75 + .25 * Math.abs(x) / (w / 2))), '#f4f3e2', rib * (1 - q * .6)); }); }
function shiitake(K, m, x, y, z, s, ry, tilt = 0) { const R0 = .021 * s, prof = [[0, -.002 * s], [R0 * .55, -.0015 * s], [R0 * .92, 0], [R0, .004 * s], [R0 * .96, .009 * s], [R0 * .8, .014 * s], [R0 * .5, .0185 * s], [0, .0205 * s]];
  const cap = lathe(prof, 32), p = cap.attributes.position, uv = cap.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, .5 + p.getX(i) / (2 * R0), .5 + p.getZ(i) / (2 * R0));
  const m4 = mat4(x, y, z, tilt, ry, tilt * .5); K.put(m.cap, cap, m4); K.put(m.gill, new THREE.CylinderGeometry(R0 * .9, R0 * .9, .002, 24).translate(0, -.0012 * s, 0), m4);
  K.put(m.stem, new THREE.CylinderGeometry(.006 * s, .0075 * s, .016 * s, 12).translate(0, -.009 * s, 0), m4); }
function noodles(K, m, cx, y, cz, seed) { const R = rng(seed);
  for (let k = 0; k < 13; k++) { const pts = [], r0 = .012 + R() * .014, ph = R() * TAU, dx = (R() - .5) * .01, dz = (R() - .5) * .01, turns = 1.1 + R() * .6;
    for (let i = 0; i <= 22; i++) { const a = ph + i / 22 * TAU * turns, rr = r0 * (1 + .25 * Math.sin(i * .9 + ph)); pts.push([cx + dx + Math.cos(a) * rr, y + .003 + .004 * Math.sin(i * .7 + k) + k * .0004, cz + dz + Math.sin(a) * rr]); }
    K.add(m.noodle, G.tube(pts, .0016, 5)); } }
// a draped slice hanging over a stick along X (the ribbon is in the Z-Y plane); origin = the held point on top
function hangGeo(seed) { const R = rng(seed), ph = R() * 6, cps = [[-.009, -.034], [-.008, -.016], [-.006, -.003], [0, .0046], [.006, -.003], [.009, -.017], [.011, -.036], [.007, -.053], [.012, -.069]];
  const curve = new THREE.CatmullRomCurve3(cps.map(([z, y]) => V3(0, y, z))), NS = 48, NW = 10, pos = [], uv = [], idx = [];
  for (let i = 0; i <= NS; i++) { const s = i / NS, c = curve.getPoint(s), T = curve.getTangent(s), N = V3().crossVectors(T, V3(1, 0, 0)).normalize(), hw = .028 * (1 - .28 * sst(.78, 1, s) - .15 * sst(.15, 0, s)) * (1 + .06 * Math.sin(s * 19 + ph));
    for (let j = 0; j <= NW; j++) { const w = j / NW * 2 - 1, x = w * hw * (1 + .05 * Math.sin(s * 37 + w * 3)), cr = .0024 * Math.sin(s * 35 + w * 2.5 + ph) + .0014 * Math.sin(w * 7 + s * 11);
      pos.push(x + .003 * Math.sin(s * 8 + ph), c.y + N.y * cr, c.z + N.z * cr); uv.push((w * .5 + .5) * .5, s); } }
  for (let i = 0; i < NS; i++) for (let j = 0; j < NW; j++) { const a = i * (NW + 1) + j, b = a + NW + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g; }

export async function build(ctx) {
  const m = materials(ctx), F = {};

  // whole egg, long axis Y, blunt end down, origin at the centre
  F.egg = () => { const g = new THREE.Group(); g.name = 'egg'; const mesh = new THREE.Mesh(eggSurf(() => 0, () => PI, 48, 64).rotateZ(PI / 2), m.shell); mesh.castShadow = mesh.receiveShadow = true; g.add(mesh); return g; };

  // two jagged half shells; long axis X; hinge at the top of the crack ring; opening faces -Y when open = 1
  F.eggCrack = () => { const g = new THREE.Group(); g.name = 'eggCrack'; const tH = CRACK(0), H = V3(eggX(tH), eggR(tH), 0);
    const half = (t0f, t1f, side, name) => { const piv = new THREE.Group(); piv.position.copy(H); piv.name = name; g.add(piv);
      for (const [geo, mt] of [[eggSurf(t0f, t1f, 24, 96), m.shell], [eggSurf(t0f, t1f, 24, 96, true), m.shellIn], [eggRim(CRACK, side), m.shellIn]]) { const ms = new THREE.Mesh(geo.translate(-H.x, -H.y, -H.z), mt); ms.castShadow = ms.receiveShadow = true; piv.add(ms); }
      return piv; };
    const A = half(() => 0, CRACK, 1, 'shellA'), B = half(CRACK, () => PI, -1, 'shellB');
    const pts = []; for (let j = 0; j < 120; j++) { const f = j / 120 * TAU; pts.push(eggP(CRACK(f), f, 1.004).toArray()); }
    const line = new THREE.Mesh(G.tube(pts, .00045, 4, true), m.crack); line.name = 'crackLine'; g.add(line);
    const api = { group: g, hinge: H.toArray(), set({ open = 0 } = {}) { const a = clamp(open) * 50 * PI / 180; A.rotation.z = -a; B.rotation.z = a; line.visible = open < .02; } };
    api.set({ open: 0 }); return api; };

  // raw egg: transparent white (two passes) + yolk
  F.rawEgg = () => { const g = new THREE.Group(); g.name = 'rawEgg'; const geo = rawGeo();
    const back = new THREE.Mesh(geo, m.whiteBack), front = new THREE.Mesh(geo, m.whiteFront); back.renderOrder = 3; front.renderOrder = 4; back.frustumCulled = front.frustumCulled = false; g.add(back, front);
    const yolk = new THREE.Mesh(new THREE.SphereGeometry(RAW.yolk, 40, 28), m.yolk); yolk.castShadow = yolk.receiveShadow = true; g.add(yolk);
    let key = '';
    const api = { group: g, bottom: RAW.bottom, neck: RAW.neck, set({ stretch = 0, flat = 0, wob = 0, sag = 0 } = {}) { const s = clamp(stretch), f = clamp(flat), k = [s, f, wob, sag].map(x => x.toFixed(4)).join();
      if (k !== key) { key = k; rawFill(geo, s * (1 - f), f, wob, sag); }
      const fe = sst(0, 1, f), yDome = .0004 + .0042 + RAW.yolk * .8 * .55 - sag * .02;
      yolk.position.set(0, lerp(0, yDome, fe), 0); yolk.scale.set(lerp(1 - .035 * s, 1.06, fe), lerp(1 + .06 * s, .8, fe), lerp(1 - .035 * s, 1.06, fe)); } };
    api.set({}); return api; };

  // rice bowl: blue-grey glaze, foot ring, heaped bumpy rice with grains, steam, egg-mixed tint
  F.riceBowl = () => { const g = new THREE.Group(); g.name = 'riceBowl'; const K = kit(), R = .085, H = .075;
    K.add(m.glaze, ceramic(R, H, .034, { glaze: '#71849a', band: '#4b5d73', inner: '#b4bec4', foot: '#b9a68d', rim: '#d3d8d8' }, { band: [.6, .72] }));
    K.into(g, 'bowl');
    const Rr = .079, y0 = .066, Hd = .033, { geo, h } = riceDome(Rr, y0, Hd, 5), dome = new THREE.Mesh(geo, m.rice); dome.castShadow = dome.receiveShadow = true; g.add(dome);
    const N = 460, gr = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), m.grain, N), R0 = rng(77), base = [], q = new THREE.Quaternion(), e = new THREE.Euler();
    for (let i = 0; i < N; i++) { const r = Rr * .97 * Math.sqrt(R0()), f = R0() * TAU, x = r * Math.cos(f), z = r * Math.sin(f), y = h(r, f) + .0008;
      e.set((R0() - .5) * .6, R0() * TAU, (R0() - .5) * .5); q.setFromEuler(e); gr.setMatrixAt(i, new THREE.Matrix4().compose(V3(x, y, z), q, V3(.0036, .0015 + R0() * .0003, .0016))); base.push([x, z, .94 + R0() * .06]); }
    gr.castShadow = true; gr.receiveShadow = true; g.add(gr);
    const col = geo.attributes.color, pos = geo.attributes.position, c = new THREE.Color(), W = C('#f6f3ea'), Y1 = C('#f2b21e'), Y2 = C('#ffcf4a');
    let mk = -1; const tint = mixed => { if (Math.abs(mixed - mk) < 1e-4) return; mk = mixed;
      for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), z = pos.getZ(i), sm = streak(x, z, Rr) * mixed, n = M.vnoise(x * 200, z * 200); c.copy(W).multiplyScalar(.95 + .05 * n).lerp(n > .5 ? Y2 : Y1, sm); col.setXYZ(i, c.r, c.g, c.b); }
      col.needsUpdate = true; base.forEach(([x, z, b], i) => { const sm = streak(x, z, Rr) * mixed; c.setRGB(b, b, b * .98).lerp(Y2, sm * .9); gr.setColorAt(i, c); }); gr.instanceColor.needsUpdate = true; };
    const riceTop = h(0, 0), steam = steamOn(ctx, g, [0, riceTop + .01, 0], { n: 14, life: 2.6, r0: .016, r1: .075, spread: .016, dir: [0, .1, 0], wind: [.006, .012, .002], densMax: .24, seed: 11 });
    const api = { group: g, riceTop, riceSag: riceTop - h(.045, 0), set({ t = 0, steam: st = 0, mixed = 0 } = {}) { tint(clamp(mixed)); steam(clamp(st)); } };
    api.set({}); return api; };

  F.dish = () => { const g = new THREE.Group(); g.name = 'dish'; const K = kit(); K.add(m.glaze, ceramic(.045, .016, .024, { glaze: '#e3e5e0', band: '#3d5f8e', inner: '#eceeea', foot: '#bcae98', rim: '#3d5f8e' }, { fh: .004, th: .004, band: [.8, .97] })); return K.into(g, 'dish'); };

  F.tray = () => { const g = new THREE.Group(); g.name = 'tray'; const K = kit(), W = .42, D = .28, h = .03, t = .011, uvb = ge => G.boxUV(ge);
    K.add(m.tray, uvb(G.rbox(W, .012, D, .005, 2).translate(0, .006, 0)));
    for (const s of [-1, 1]) { K.add(m.tray, uvb(G.rbox(W, h, t, .004, 2).translate(0, h / 2, s * (D / 2 - t / 2)))); K.add(m.tray, uvb(G.rbox(t, h, D - 2 * t + .002, .004, 2).translate(s * (W / 2 - t / 2), h / 2, 0))); }
    for (const s of [-1, 1]) { K.add(m.trayLip, G.rbox(W + .002, .003, t + .002, .0012, 1).translate(0, h + .0005, s * (D / 2 - t / 2))); K.add(m.trayLip, G.rbox(t + .002, .003, D - 2 * t, .0012, 1).translate(s * (W / 2 - t / 2), h + .0005, 0)); }
    return K.into(g, 'tray'); };

  // chopsticks: thick ends at x = -.1 (lacquered third), tips together at x = .2; origin = grip point
  F.chopsticks = () => { const g = new THREE.Group(); g.name = 'chopsticks'; const K = kit();
    for (const [yg, yt, seed] of [[.008, .0015, 1], [-.006, -.0015, 2]]) { const ang = Math.atan2(yg - yt, .2), m4 = mat4(.2, yt, 0, 0, 0, -ang);
      const seg = (mt, x0, x1, r0, r1) => K.put(mt, G.boxUV(new THREE.CylinderGeometry(r1, r0, x1 - x0, 8).rotateZ(-PI / 2).rotateX(PI / 8).translate((x0 + x1) / 2 - .2, 0, 0)), m4);
      seg(m.stickLq, -.1, -.004, .0049, .0045); seg(m.stick, -.004, .2, .0043, .0018); K.put(m.stick, new THREE.SphereGeometry(.0018, 8, 6).translate(0, 0, 0), m4);
      K.put(m.stickLq, new THREE.SphereGeometry(.0049, 8, 6).scale(.35, 1, 1).translate(-.3, 0, 0), m4); }
    K.into(g, 'chopsticks'); return { group: g, tip: [.2, 0, 0] }; };

  F.beef = () => { const g = new THREE.Group(); g.name = 'beef'; const ms = new THREE.Mesh(hangGeo(3), m.beef); ms.castShadow = ms.receiveShadow = true; g.add(ms); return g; };

  // table-top gas burner + cast-iron pot of sukiyaki; origin = centre of the burner base under the pot; front (knob) faces -Z; gas compartment on +X
  F.sukiyaki = () => { const g = new THREE.Group(); g.name = 'sukiyaki'; const K = kit(), b = G.boxUV;
    for (const [x, z] of [[-.15, -.135], [-.15, .135], [.22, -.135], [.22, .135]]) K.add(m.rubber, new THREE.CylinderGeometry(.012, .013, .007, 16).translate(x, .0035, z));
    K.add(m.base, b(G.rbox(.41, .04, .31, .008, 2).translate(.035, .026, 0)));
    K.add(m.steel, b(G.rbox(.4, .032, .296, .006, 2).translate(.035, .059, 0)));
    { const sh = new THREE.Shape(); sh.moveTo(-.165, -.148); sh.lineTo(.235, -.148); sh.lineTo(.235, .148); sh.lineTo(-.165, .148); sh.closePath(); const hole = new THREE.Path(); hole.absarc(0, 0, .108, 0, TAU, true); sh.holes.push(hole);
      K.add(m.steel, new THREE.ExtrudeGeometry(sh, { depth: .004, bevelEnabled: true, bevelThickness: .001, bevelSize: .0015, bevelSegments: 2, curveSegments: 48 }).rotateX(PI / 2).translate(0, .079, 0)); }
    K.add(m.steelD, G.lathe([[0, .0755], [.1, .0755], [.109, .079], [.108, .08]], 40));
    K.add(m.steelD, new THREE.CylinderGeometry(.036, .04, .012, 28).translate(0, .082, 0)); K.add(m.steel, new THREE.CylinderGeometry(.03, .032, .004, 28).translate(0, .089, 0));
    for (let i = 0; i < 4; i++) { const a = PI / 4 + i * PI / 2; K.put(m.steelD, G.rbox(.052, .016, .006, .002, 1), mat4(Math.cos(a) * .078, .09, Math.sin(a) * .078, 0, -a, 0)); }
    K.add(m.steel, b(G.rbox(.085, .007, .28, .003, 1).translate(.19, .0845, 0))); K.add(m.steelD, b(G.rbox(.003, .002, .27, .001, 1).translate(.15, .088, 0)));
    K.put(m.steel, new THREE.CylinderGeometry(.021, .021, .004, 28), mat4(.19, .045, -.157, PI / 2, 0, 0)); K.put(m.plastic, new THREE.CylinderGeometry(.016, .017, .016, 24), mat4(.19, .045, -.165, PI / 2, 0, 0));
    K.put(m.plastic, G.rbox(.007, .026, .01, .003, 1), mat4(.19, .045, -.176, 0, 0, .35)); K.put(m.steel, G.rbox(.05, .012, .002, .001, 1), mat4(.07, .045, -.1565, 0, 0, 0));
    // pot (outer bottom at y .1), handles on +-X
    const yP = .1, pot = [[0, 0], [.122, 0], [.13, .004], [.136, .02], [.146, .055], [.15, .066], [.149, .071], [.1435, .07], [.139, .057], [.131, .023], [.125, .011], [0, .009]];
    K.add(m.iron, lathe(pot, 56).translate(0, yP, 0));
    for (const s of [-1, 1]) K.add(m.iron, new THREE.TorusGeometry(.03, .0065, 8, 18, PI).rotateX(PI / 2).rotateY(s * PI / 2).scale(1.15, 1, 1).translate(s * .143, yP + .058, 0));
    const yB = yP + .04; K.add(m.broth, new THREE.CircleGeometry(.1365, 56).rotateX(-PI / 2).translate(0, yB, 0));
    // food: beef front-right, tofu front-left, onions left, shiitake middle, cabbage back, noodles right
    [[.035, -.06, .35, 1], [.072, -.022, .75, 2], [.005, -.085, .1, 3], [.088, .03, 1.2, 4]].forEach(([x, z, ry, s], i) => K.put(m.beef, sliceGeo(.086, .056, s), mat4(x, yB + .004 + i * .0018, z, .05, ry, -.04)));
    [[-.075, -.05, .2], [-.042, -.078, .9], [-.098, -.012, .5], [-.058, -.018, 1.3]].forEach(([x, z, ry], i) => K.put(m.tofu, tofuGeo(.036, 10 + i), mat4(x, yB + .006, z, 0, ry, 0)));
    [[-.095, .04, .3, 0], [-.078, .072, 1.1, 1], [-.052, .095, .6, 1], [-.112, .068, 1.6, 0], [-.068, .045, 2.2, 1], [-.03, .108, 0.9, 0], [-.105, .015, 2.7, 1]].forEach(([x, z, ry, gr], i) => K.put(m.onion, onionGeo(.046, .0095, !!gr, 20 + i), mat4(x, yB + .006, z, 0, ry, 0)));
    shiitake(K, m, -.025, yB + .012, .035, 1.05, .4, .15); shiitake(K, m, .015, yB + .012, .05, 1, 1.3, -.12); shiitake(K, m, -.01, yB + .013, -.005, .95, 2.2, .1);
    [[.0, .086, 0, .6], [.046, .074, .45, .65], [-.042, .08, -.45, .55]].forEach(([x, z, ry, tl], i) => K.put(m.cabbage, cabbageGeo(.056, .062, 40 + i), mat4(x, yB + .022, z, tl, ry, 0)));
    noodles(K, m, .078, yB, .066, 9);
    K.into(g, 'sukiyaki');
    // bubbles (pure function of t), flame ring, steam
    const NB = 18, bub = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 12, 8, 0, TAU, 0, PI / 2), m.bubble, NB), BR = rng(5), bP = [];
    for (let i = 0; i < NB; i++) bP.push({ per: .9 + BR() * .9, ph: BR(), r: .003 + BR() * .004, s: BR() * 100 });
    bub.receiveShadow = true; g.add(bub);
    const fl = new THREE.Group(); fl.position.set(0, .088, 0); g.add(fl); const FK = kit();
    for (let i = 0; i < 28; i++) { const a = i / 28 * TAU; FK.put(m.flame, new THREE.ConeGeometry(.0042, .016, 6).translate(0, .008, 0), mat4(Math.cos(a) * .033, 0, Math.sin(a) * .033, 0, -a, -.6)); FK.put(m.flameCore, new THREE.ConeGeometry(.0022, .008, 5).translate(0, .004, 0), mat4(Math.cos(a) * .033, .0005, Math.sin(a) * .033, 0, -a, -.6)); }
    FK.into(fl, 'flame'); fl.traverse(o => { o.castShadow = false; });
    const steam = steamOn(ctx, g, [0, yB + .02, 0], { n: 20, life: 3.2, r0: .03, r1: .15, spread: .03, dir: [0, .14, 0], wind: [.01, .02, .005], densMax: .2, seed: 21 });
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion();
    const api = { group: g, potTop: yB + .01, set({ t = 0, steam: st = 0, flame = 0 } = {}) {
      for (let i = 0; i < NB; i++) { const B = bP[i], x = t / B.per + B.ph, cyc = Math.floor(x), ph = x - cyc, R = rng(Math.floor(B.s * 1000) + cyc * 7919), rr = .025 + R() * .1, a = R() * TAU;
        const k = ph < .85 ? Math.pow(Math.sin(ph / .85 * PI * .5), .6) : 0, r = B.r * k; m4.compose(V3(Math.cos(a) * rr, yB - r * .25, Math.sin(a) * rr), q, V3(r + 1e-5, r * .75 + 1e-5, r + 1e-5)); bub.setMatrixAt(i, m4); }
      bub.instanceMatrix.needsUpdate = true;
      const f = clamp(flame); fl.visible = f > .01; fl.scale.set(lerp(.6, 1, f), f * (1 + .1 * Math.sin(t * 31) + .06 * Math.sin(t * 53 + 1)), lerp(.6, 1, f)); steam(clamp(st)); } };
    api.set({}); return api; };

  // small bowl with one beaten raw egg (slow swirl)
  F.eggBowl = () => { const g = new THREE.Group(); g.name = 'eggBowl'; const K = kit(), R = .055, H = .05;
    K.add(m.glaze, ceramic(R, H, .024, { glaze: '#dccdb0', band: '#7d4f32', inner: '#ebe2cf', foot: '#b29b7d', rim: '#7d4f32' }, { fh: .006, th: .004, band: [.84, .97], inBand: .06 })); K.into(g, 'eggBowl');
    const top = .033, d = new THREE.Mesh(new THREE.CircleGeometry(.0468, 48).rotateX(-PI / 2), m.egg); d.position.y = top; d.receiveShadow = true; g.add(d);
    const api = { group: g, top, set({ t = 0 } = {}) { d.rotation.y = -t * .22; } }; api.set({}); return api; };

  // plate with four raw beef slices fanned out and vegetables beside
  F.beefPlate = () => { const g = new THREE.Group(); g.name = 'beefPlate'; const K = kit();
    K.add(m.glaze, ceramic(.12, .022, .07, { glaze: '#bcb0a2', band: '#6e5a48', inner: '#cfc4b6', foot: '#a8967f', rim: '#6e5a48' }, { fh: .005, th: .005, band: [.75, .97] }));
    for (let i = 0; i < 4; i++) K.put(m.beef, sliceGeo(.1, .062, 60 + i, .003), mat4(-.022 + i * .012, .019 + i * .0035, -.03 + i * .022, .03, .5 - i * .1, -.06));
    K.put(m.onion, onionGeo(.05, .0095, false, 70), mat4(.055, .02, .04, 0, 1.9, 0)); K.put(m.onion, onionGeo(.05, .0095, true, 71), mat4(.065, .022, .062, 0, 2.1, 0)); K.put(m.onion, onionGeo(.046, .009, true, 72), mat4(.045, .021, .078, 0, 1.7, 0));
    shiitake(K, m, .07, .03, .0, .95, .7, .1); K.put(m.cabbage, cabbageGeo(.06, .068, 73), mat4(.06, .03, -.05, -1.25, 2.4, 0));
    return K.into(g, 'beefPlate'); };

  return F;
}

// ── demo: props on a wooden board in the studio light ─────────────────────────────────────────────────────────────────
export async function demo(ctx) {
  const ST = await import('../world/studio.js'); await ST.build(ctx, { size: .5, color: '#cfc8bf' });
  L.STATES.food_studio = { ...L.STATES.studio, post: { ...L.STATES.kitchen.post, aoRad: .06, aoStr: .8, bloom: .16, sat: 1.25, contrast: .45, expo: 1.05, vig: .14, split: .5, sharp: .45, shTint: [.92, .96, 1.08], hiTint: [1.05, 1.0, .94] }, label: 'studio for the food props' };
  ctx.setState('food_studio', false, true);
  const F = await build(ctx), m = materials(ctx), v = Math.max(0, Math.min(2, Math.floor(+(ctx.Q.get('v') || 0)))), Y0 = .05, root = new THREE.Group(); ctx.scene.add(root);
  { const bd = new THREE.Mesh(G.boxUV(G.rbox(1.5, .05, 1.4, .01, 2).translate(0, .025, 0)), m.board); bd.castShadow = bd.receiveShadow = true; root.add(bd); }
  const add = (o, x, y, z, ry = 0, parent) => { const gr = o.group || o; gr.position.set(x, y, z); gr.rotation.y = ry; (parent || views[cur]).add(gr); return o; };
  const views = [new THREE.Group(), new THREE.Group(), new THREE.Group()]; views.forEach(x => root.add(x)); let cur = 0; const live = [];
  // v0: everything
  cur = 0; { const suk = add(F.sukiyaki(), 0, Y0, -.4, PI), tray = add(F.tray(), 0, Y0, -.02), tt = Y0 + .012, rb = add(F.riceBowl(), -.09, tt, -.02), eb = add(F.eggBowl(), .1, tt, -.07), dish = add(F.dish(), .115, tt, .065);
    const egg = add(F.egg(), .115, tt + .016 + .031, .065); egg.rotation.z = PI / 2; add(F.beefPlate(), -.12, Y0, .3);
    const ch = add(F.chopsticks(), .13, Y0 + .17, .3, -2.3); add(F.beef(), .15, 0, 0, 0, ch.group); const ec = add(F.eggCrack(), .1, Y0 + .0316, .5, .4); ec.set({ open: 0 });
    const re = add(F.rawEgg(), -.07, Y0, .5); re.set({ flat: 1 }); live.push([0, t => { suk.set({ t, steam: 1, flame: 1 }); rb.set({ t, steam: 1, mixed: 0 }); eb.set({ t }); }]); }
  // v1: the egg sequence (closed, cracked open, stretched drop under the open shells, landed flat on a rice bowl)
  cur = 1; { const a = add(F.eggCrack(), -.075, .58, 0); a.set({ open: 0 }); const b = add(F.eggCrack(), .065, .56, 0); b.set({ open: 1 });
    const drop = add(F.rawEgg(), .065, .56 - .3, 0); const rb = add(F.riceBowl(), -.04, Y0, .03); const flat = add(F.rawEgg(), -.04, Y0 + rb.riceTop - .002, .03);
    add(F.dish(), .15, Y0, .1); const egg = add(F.egg(), .15, Y0 + .004 + .031, .1); egg.rotation.z = PI / 2;
    live.push([1, t => { drop.set({ stretch: 1, wob: t * 5 }); flat.set({ flat: 1, wob: t * 2, sag: rb.riceSag }); rb.set({ t, steam: .8, mixed: 0 }); }]); }
  // v2: sukiyaki close with the egg bowl and a slice on chopsticks
  cur = 2; { const suk = add(F.sukiyaki(), 0, Y0, 0, PI), eb = add(F.eggBowl(), .14, Y0, .27); const ch = add(F.chopsticks(), .02, Y0 + .16, .3, -2.6); add(F.beef(), .15, 0, 0, 0, ch.group);
    add(F.beefPlate(), -.2, Y0, .32); live.push([2, t => { suk.set({ t, steam: 1, flame: 1 }); eb.set({ t }); }]); }
  const CAMS = [[[0, .8, 1.02], [0, .06, .02], 50], [[0, .36, .8], [0, .33, 0], 46], [[.1, .8, .74], [.02, .1, .07], 44]];
  window.FOOD_INFO = { views: CAMS.length };
  return { dur: 3 - v, update(t) { const k = Math.min(2, v + Math.floor(t + 1e-6)); views.forEach((g, i) => { g.visible = i === k; }); for (const [i, f] of live) if (i === k) f(t + 1.3);
      else f(0); const [p, l, fov] = CAMS[k]; ctx.setCam(p, l, fov); ctx.setFocus(V3(...l), { max: 1.5, range: .25, farK: 1.5 }); } };
}
