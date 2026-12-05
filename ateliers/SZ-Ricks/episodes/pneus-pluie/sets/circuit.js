// sets/circuit.js (episode pneus-pluie): a stylised 1960s country race circuit, pit side and last corner (no real place, no real brand).
// Units: metres, Y up. Floor plan (world = local, the set sits at the origin):
//   · pit straight along +X at z = 0 (cars run toward +X), asphalt 9 m wide; start line and banner gantry at x = START (16), grid slots behind it;
//   · last corner: an arc of radius 24 round (-18, -24), fed by the approach straight at x = -42 (cars head +Z). Straight on from the approach: a sand run-off,
//     the hay-bale wall at z = BALE_Z (3.2) and the timber grandstand right behind it (x -50 … -34, z 6 … 10), facing the approach (-Z);
//   · paddock on the +Z side of the straight: pit wall z 5.5, gravel z 6 … 14, timber garages z 14 … 20: the small team (x 2 … 9), the giant (x 11 … 25), a store (x 28 … 34);
//   · infield (-Z side): rail fence z -6.5, painted hoardings, a marshals' post, trees; lap tower at (-28, 8); fields, tree lines and hills to the horizon.
// API: build(ctx, o) -> { group, P (anchors), path(s) -> { p, dir, yaw } (racing line, s = 0 at the corner entry, s < 0 on the approach, arc 0 … ARC, then the straight),
//   bales: { n, home(i) -> { p, yaw }, set(i, pos, quat | null), reset() }, rows: [{ y, z, x0, x1 }] (grandstand rows, world), lap(n, flip = 0), update(t), fit(cx, cz, half) }
//   o.eve = true shows the eve dressing (the yellow car's bay empty of people is the film's business; the set only places props).
// Light: its own states 'circuit_eve', 'circuit', 'circuit_grey', 'circuit_rain' (registerStates(), copies of the pack's hill states); sky: world/sky_simple.js presets gold / summer / autumn.
// Demo: ?m=sets/circuit (views: 0 paddock toward the corner, 1 the giant's garage, 2 the last corner with bales and grandstand, 3 from above). ?view=<n>
import * as THREE from 'three';
import * as M from '../kit/mat.js';
import * as ML from '../materials/lib.js';
import * as L from '../core/layout.js';
import { canvasTex } from '../core/util.js';
import * as TY from '../props/tyre.js';
const { G } = M, PI = Math.PI, TAU = PI * 2;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
export const START = 16, BALE_Z = 3.2, CORNER = { cx: -18, cz: -24, R: 24 }, ARC = CORNER.R * PI / 2, HALF = 4.5;
export const P = { small: [5.5, 0, 14], giant: [18, 0, 14], hook: [5.2, 0, 10.2], stand: [-42, 0, 6], tower: [-28, 0, 8], wall: 5.5, gridRed: [START - 5, 0, -1.6], gridYel: [START - 11, 0, 1.6], starter: [START + 1.2, 0, 5.9] };

export function registerStates() {
  const D = (x, y, z) => V(x, y, z).normalize(), S = L.STATES, SH = { half: 46, cx: 0, cz: 6, near: 10, far: 260, bias: -.0003, normalBias: .03 };
  if (S.circuit) return;
  S.circuit_eve = { ...S.hillgold, sun: D(-.34, .40, -.85), col: [1.0, .76, .50], I: 9.8, env: .85, post: { ...L.POST_GOLD, expo: 1.45, bloom: .42, contrast: 1.25 }, puppet: { key: [1.0, .95, .86], amb: [.84, .84, .9] }, shadow: SH, label: 'circuit, the eve: low golden sun from across the track' };
  S.circuit = { ...S.hillrace, sun: D(-.52, .52, -.68), col: [1.0, .95, .86], I: 8.2, env: .62, post: { ...S.hillrace.post, expo: (S.hillrace.post.expo ?? 1) * .83, contrast: (S.hillrace.post.contrast ?? .8) * 1.12 }, shadow: SH, label: 'circuit, race day: sun from across the track, blue sky with heaps' };
  S.circuit_grey = { ...S.grey, sun: D(-.52, .52, -.68), shadow: SH, post: { ...L.POST_GREY, expo: .96, contrast: .88, sat: 1.5, fogMax: .5 }, label: 'circuit, the clouds close in' };
  S.circuit_rain = { ...S.drizzle, sun: D(-.52, .62, -.58), shadow: SH, lamps: 0, post: { ...L.POST_DRIZZLE, expo: .85, contrast: 1.75, sat: 2.0, fogMax: .5, bloom: .45 }, label: 'circuit, the cloudburst' };
}

// racing line: approach (heading +Z) → arc → pit straight (heading +X)
export function path(s) {
  const { cx, cz, R } = CORNER;
  if (s < 0) return { p: V(cx - R, 0, cz + s), dir: V(0, 0, 1), yaw: PI / 2 };
  if (s < ARC) { const a = PI - s / R; return { p: V(cx + R * Math.cos(a), 0, cz + R * Math.sin(a)), dir: V(Math.sin(a), 0, -Math.cos(a)), yaw: Math.atan2(-Math.cos(a), Math.sin(a)) }; }
  return { p: V(cx + (s - ARC), 0, 0), dir: V(1, 0, 0), yaw: 0 };
}

const signTex = (key, w, h, draw) => M.memo('pp_sign_' + key, () => canvasTex(w, h, draw));
function board(c, w, h, { bg = '#e9dfc4', ink = '#9c2a22', frame = '#2c2a28', text = '', sub = '', size = .56, font = 'Georgia, "Times New Roman", serif' } = {}) {
  c.fillStyle = bg; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(${hash(i) > .5 ? '255,255,255' : '60,40,20'},${.03 + hash(i * 3.3) * .05})`; c.fillRect(hash(i * 1.7) * w, hash(i * 5.1) * h, 2 + hash(i * 9) * 26, 1 + hash(i * 2.2) * 3); }
  c.strokeStyle = frame; c.lineWidth = h * .05; c.strokeRect(h * .05, h * .05, w - h * .1, h - h * .1); c.lineWidth = h * .012; c.strokeRect(h * .115, h * .115, w - h * .23, h - h * .23);
  c.textAlign = 'center'; c.textBaseline = 'middle'; let px = h * size; c.font = `900 ${px}px ${font}`; const mw = c.measureText(text).width; if (mw > w * .84) { px *= w * .84 / mw; c.font = `900 ${px}px ${font}`; }
  const y = sub ? h * .43 : h * .53; c.fillStyle = 'rgba(0,0,0,.35)'; c.fillText(text, w / 2 + px * .045, y + px * .05); c.fillStyle = ink; c.fillText(text, w / 2, y);
  if (sub) { c.font = `700 ${h * .17}px ${font}`; c.fillStyle = frame; c.fillText(sub, w / 2, h * .8); }
}
const strawMat = () => M.memo('pp_straw', () => { const t = M.bake(512, (u, v) => { const s = M.fbm(u * 6, v * 90, 3), f = M.fbm(u * 40 + 7, v * 300, 2), k = .62 + .5 * s + .25 * (f - .5), tw = (Math.abs(u - .27) < .012 || Math.abs(u - .73) < .012) ? 1 : 0;
    return tw ? [.33, .24, .13, .9, .8] : [.80 * k, .63 * k, .27 * k, s * .8 + f * .3, .95]; }, { strength: 3.2, rough: true });
  return new THREE.MeshStandardMaterial({ map: t.map, normalMap: t.normalMap, roughness: .95, envMapIntensity: .5 }); });

export async function build(ctx, o = {}) {
  registerStates();
  const g = new THREE.Group(); g.name = 'circuit'; (o.parent || ctx.scene).add(g);
  const add = (geo, mat, cast = true, par = g) => { const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = true; par.add(m); return m; };
  const bx = (w, h, d, x, y, z, mat, r = .015, par = g) => add(G.boxUV(G.rbox(w, h, d, Math.min(r, w / 3, h / 3, d / 3))).translate(x, y, z), mat, true, par);
  const planeM = (w, d, x, y, z) => { const ge = new THREE.PlaneGeometry(w, d).rotateX(-PI / 2), p = ge.attributes.position, uv = ge.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) + x, p.getZ(i) + z); return ge.translate(x, y, z); };
  const rib = (pts, o0, o1, y) => { const pos = [], uv = [], idx = []; let len = 0; pts.forEach(([x, z, nx, nz], i) => { if (i) len += Math.hypot(x - pts[i - 1][0], z - pts[i - 1][1]); pos.push(x + nx * o0, y, z + nz * o0, x + nx * o1, y, z + nz * o1); uv.push(o0, len, o1, len); if (i) { const a = (i - 1) * 2; idx.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } });
    const ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); ge.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); ge.setIndex(idx); ge.computeVertexNormals(); if (ge.attributes.normal.getY(0) < 0) ge.index.array.reverse(), ge.computeVertexNormals(); return ge; };
  // ── materials ──
  const lawn = ML.get('lawn', { tile: 3 }), lawn2 = ML.get('lawn', { col: '#6f8a45', dark: '#4c6634', tile: 3 }), asph = ML.get('asphalt', { col: '#55565b', tile: 1.6 }), gravel = ML.get('dry_ground', { col: '#6f5f4c', tile: 2.4 }), sand = ML.get('dry_ground', { col: '#c2a878', tile: 3 });
  const plank = M.wood({ col: '#8f6d47', boards: 8, tile: 2.2 }), plankD = M.wood({ col: '#6b5138', boards: 8, tile: 2.2, seed: 3 }), plankRed = M.wood({ col: '#8f6d47', boards: 8, tile: 2.2, painted: .85, paintCol: '#a12a25', seed: 5 }), plankCream = M.wood({ col: '#8f6d47', boards: 8, tile: 2.2, painted: .9, paintCol: '#d9cba4', seed: 7 }), plankBlue = M.wood({ col: '#8f6d47', boards: 8, tile: 2.2, painted: .8, paintCol: '#3f6672', seed: 9 });
  const post = M.timber('#7b5d3d'), postD = M.timber('#57432f'), tin = ML.get('corrugated_tin', { rust: .35 }), conc = ML.get('concrete', { tile: 3 }), white = M.matte('#e6e0d0', .8), red = M.paint('#a8231f', { rough: .55, coat: .3 }), cream = M.paint('#d8cba2', { rough: .7, coat: .15 });
  const iron = M.iron(.5), steel = M.steel(), brass = M.brass(.25), rope = new THREE.MeshStandardMaterial({ color: '#6a5a44', roughness: .9 });
  const signM = (key, w, h, opt) => new THREE.MeshStandardMaterial({ map: signTex(key, w, h, c => board(c, w, h, opt)), roughness: .8, envMapIntensity: .3 });
  // ── ground: lawn, field patches, far hills, tree lines ──
  add(planeM(1400, 1400, 0, -.02, 0), lawn, false);
  { const rng = M.rng(11), fm = [ML.get('field_rows', { col: '#9a8658', tile: 4 }), ML.get('dry_ground', { col: '#b9a665', tile: 5 }), lawn2, ML.get('field_rows', { col: '#7c8a4a', tile: 4 })];
    for (let i = 0; i < 46; i++) { const a = rng() * TAU, r = 95 + rng() * 420, w = 40 + rng() * 110, d = 30 + rng() * 80, x = Math.cos(a) * r, z = Math.sin(a) * r; if (Math.abs(x + 42) < 30 && z < 0) continue; const m = add(planeM(w, d, 0, 0, 0), fm[i % 4], false); m.position.set(x, -.012 + i * .0002, z); m.rotation.y = .21 + (i % 3) * .02; }
    // hills: one ring mesh with vertex colours (meadows, woods, fields), hazed by the post far haze
    const NA = 120, NR = 12, pos = [], colr = [], idx = [], c = new THREE.Color(); for (let j = 0; j <= NR; j++) for (let i = 0; i <= NA; i++) { const a = i / NA * TAU, r = 260 + Math.pow(j / NR, 1.5) * 1500, x = Math.cos(a) * r, z = Math.sin(a) * r, k = M.sst(260, 700, r);
        const keep = Math.min(z < 0 ? M.sst(26, 110, Math.abs(x + 42)) : 1, x > 0 ? M.sst(26, 110, Math.abs(z)) : 1); const h = keep * k * (22 + 150 * Math.pow(M.fbm(Math.cos(a) * 2.2 + 3, Math.sin(a) * 2.2 + 1, 4), 1.6) + 26 * M.fbm(x * .004, z * .004, 3)) * (1 - .35 * M.sst(1300, 1760, r)); pos.push(x, h - .5, z);
        const n = M.fbm(x * .006 + 4, z * .006, 3), wood = M.sst(.52, .6, n); c.setRGB(.30 + .22 * n, .42 + .18 * n, .16 + .1 * n).lerp(new THREE.Color(.13, .25, .12), wood).lerp(new THREE.Color(.62, .56, .3), M.sst(.3, .22, n) * .7); colr.push(c.r, c.g, c.b); }
    for (let j = 0; j < NR; j++) for (let i = 0; i < NA; i++) { const a = j * (NA + 1) + i, b = a + NA + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
    const hg = new THREE.BufferGeometry(); hg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); hg.setAttribute('color', new THREE.Float32BufferAttribute(colr, 3)); hg.setIndex(idx); hg.computeVertexNormals();
    add(hg, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, envMapIntensity: .5 }), false);
    // far trees: clumps of round crowns along hedge lines (merged, vertex-coloured)
    const tg = [], tr = M.rng(5); const crown = (x, z, r, hgt) => { const s = new THREE.SphereGeometry(r, 9, 7), p = s.attributes.position; for (let i = 0; i < p.count; i++) { const q = 1 + .3 * (M.fbm(p.getX(i) / r * 1.7 + x, p.getY(i) / r * 1.7 + p.getZ(i) / r * 1.3 + z, 2) - .5); p.setXYZ(i, p.getX(i) * q, p.getY(i) * q * 1.15, p.getZ(i) * q); } s.computeVertexNormals(); s.translate(x, hgt, z); const cc = new Float32Array(p.count * 3), sh = .75 + tr() * .4; for (let i = 0; i < p.count; i++) { const up = .55 + .45 * M.sst(hgt - r, hgt + r, p.getY(i)); cc[i * 3] = .16 * sh * up; cc[i * 3 + 1] = .33 * sh * up; cc[i * 3 + 2] = .11 * sh * up; } s.setAttribute('color', new THREE.Float32BufferAttribute(cc, 3)); s.deleteAttribute('uv'); return s; };
    const linesT = [[-140, -60, 160, -78, 30], [-70, 62, 150, 54, 26], [-200, -150, -90, 40, 18], [70, -150, 240, -120, 16], [150, 40, 190, 150, 12], [-60, -210, 120, -230, 22], [-150, 110, 40, 150, 20], [-110, -40, -95, -130, 9], [70, -64, 170, -60, 9]];
    for (const [x0, z0, x1, z1, n] of linesT) for (let i = 0; i < n; i++) { const u = (i + tr() * .6) / n, r = 3.2 + tr() * 3.4, X = x0 + (x1 - x0) * u + (tr() - .5) * 8, Z = z0 + (z1 - z0) * u + (tr() - .5) * 8; tg.push(crown(X, Z, r, r * 1.25 + 1.5), crown(X + r * .55, Z + r * .3, r * .7, r * 1.0 + 1.2), crown(X - r * .5, Z - r * .2, r * .62, r * 1.75 + 1.5)); }
    for (let i = 0; i < 120; i++) { const a = tr() * TAU, r = 240 + tr() * 420, rr = 5 + tr() * 7; if ((Math.sin(a) < 0 && Math.abs(Math.cos(a) * r + 42) < 22) || (Math.cos(a) > 0 && Math.abs(Math.sin(a) * r) < 22)) continue; tg.push(crown(Math.cos(a) * r, Math.sin(a) * r, rr, rr + M.sst(260, 700, r) * 14)); }
    add(G.merge(tg), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, envMapIntensity: .45 }), true);
    const trunk = []; for (const [x0, z0, x1, z1, n] of linesT.slice(7)) for (let i = 0; i < n; i++) trunk.push(new THREE.CylinderGeometry(.22, .3, 3, 6).translate(x0 + (x1 - x0) * (i + .3) / n, 1.5, z0 + (z1 - z0) * (i + .3) / n)); add(G.merge(trunk), postD, true); }
  // ── track: asphalt ribbon, edge lines, kerbs, start line, grid slots, sand run-off ──
  const cl = []; for (let s = -560; s < 0; s += 8) cl.push(s); for (let s = 0; s < ARC; s += .8) cl.push(s); for (let s = ARC; s <= ARC + 260; s += 6) cl.push(s);
  const pts = cl.map(s => { const q = path(s); return [q.p.x, q.p.z, q.dir.z, -q.dir.x]; });   // nx, nz = the right-hand normal of the driving direction (toward +Z on the straight = pit side)… see below
  add(rib(pts, -HALF, HALF, .02), asph, false);
  for (const off of [-HALF + .22, HALF - .22]) add(rib(pts, off - .07, off + .07, .026), white, false);
  add(planeM(34, 20, -44, .004, -4.5), sand, false);
  { const kb = [], kc = []; for (let i = 0; i < 26; i++) { const s = 1 + i * 1.16, q = path(s), n = V(q.dir.z, 0, -q.dir.x), cpt = q.p.clone().addScaledVector(n, HALF + .24); const b = G.rbox(1.3, .07, .46, .025); b.rotateY(-q.yaw); b.translate(cpt.x, .045, cpt.z); (i % 2 ? kb : kc).push(b); }
    add(G.merge(kb), M.matte('#e8e3d6', .7)); add(G.merge(kc), M.paint('#b3261f', { rough: .55, coat: .2 })); }
  { const ct = canvasTex(512, 64, c => { for (let i = 0; i < 16; i++) for (let j = 0; j < 2; j++) { c.fillStyle = (i + j) % 2 ? '#f1ede2' : '#1b1c20'; c.fillRect(i * 32, j * 32, 32, 32); } }); const m = add(new THREE.PlaneGeometry(9, 1.1).rotateX(-PI / 2).rotateY(PI / 2).translate(START, .028, 0), new THREE.MeshStandardMaterial({ map: ct, roughness: .8 }), false); void m;
    for (let k = 0; k < 6; k++) { const x = START - 3.2 - k * 6, z = k % 2 ? 1.6 : -1.6; for (const [w, d, dx, dz] of [[.1, 2.2, 0, 0], [1.2, .1, -.6, 1.1], [1.2, .1, -.6, -1.1]]) add(new THREE.PlaneGeometry(w, d).rotateX(-PI / 2).translate(x + dx, .027, z + dz), white, false); } }
  // the approach straight (x = -42, z -30 … -540): rail fences, hoardings, poles and tree clumps on both sides, so the travelling shots in the rain always have a back
  { const ps = [], rl = [], pl = [], tc = [], rq = M.rng(21); for (let z = -32; z > -540; z -= 2.6) for (const s of [-1, 1]) ps.push(G.rbox(.1, 1.0, .1, .015).translate(-42 + s * 6.4, .5, z));
    for (const s of [-1, 1]) for (const y of [.45, .85]) rl.push(new THREE.BoxGeometry(.05, .08, 508).translate(-42 + s * 6.4, y, -286)); add(G.merge(ps), post); add(G.merge(rl), post);
    for (let z = -60; z > -540; z -= 44) for (const s of [-1, 1]) pl.push(G.rbox(.16, 6.4, .16, .03).translate(-42 + s * 7.4, 3.2, z + s * 11)); add(G.merge(pl), postD);
    const adsA = [['PNEUS COLOSSE', '#f0e7cf', '#a8231f'], ['SOLÉA', '#b06a16', '#f0e7cf'], ['BOUGIES VOLTA', '#1f4a8a', '#f0e7cf'], ['FREINS ARGO', '#2f5a3a', '#f0e7cf']];
    for (let i = 0; i < 20; i++) { const [text, ink, bg] = adsA[i % 4], s = i % 2 ? 1 : -1, z = -52 - i * 24, m = signM('ad' + text, 1024, 256, { text, ink, bg, frame: ink, size: .5 }), sb = add(new THREE.BoxGeometry(.08, 1.6, 6.4), s > 0 ? [post, m, post, post, post, post] : [m, post, post, post, post, post]); sb.position.set(-42 + s * 8.0, 1.05, z); for (const q of [-1, 1]) bx(.12, 2.0, .12, -42 + s * 8.1, 1.0, z + q * 2.8, postD, .02); }
    const crownA = (x, z, r, hgt) => { const sg = new THREE.SphereGeometry(r, 9, 7), p = sg.attributes.position; for (let i = 0; i < p.count; i++) { const q = 1 + .3 * (M.fbm(p.getX(i) / r * 1.7 + x, p.getY(i) / r * 1.7 + p.getZ(i) / r * 1.3 + z, 2) - .5); p.setXYZ(i, p.getX(i) * q, p.getY(i) * q * 1.15, p.getZ(i) * q); } sg.computeVertexNormals(); sg.translate(x, hgt, z); const cc = new Float32Array(p.count * 3), sh = .75 + rq() * .4; for (let i = 0; i < p.count; i++) { const up = .55 + .45 * M.sst(hgt - r, hgt + r, p.getY(i)); cc[i * 3] = .16 * sh * up; cc[i * 3 + 1] = .33 * sh * up; cc[i * 3 + 2] = .11 * sh * up; } sg.setAttribute('color', new THREE.Float32BufferAttribute(cc, 3)); sg.deleteAttribute('uv'); return sg; };
    for (let z = -70; z > -540; z -= 17) for (const s of [-1, 1]) { if (rq() < .25) continue; const x = -42 + s * (15 + rq() * 12), r = 3 + rq() * 2.6; tc.push(crownA(x, z + rq() * 8, r, r * 1.2 + 2.2), crownA(x + r * .5, z + rq() * 8 + r * .4, r * .7, r + 1.6)); tc.push(new THREE.CylinderGeometry(.2, .28, 3.4, 6).translate(x, 1.7, z).setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(7 * 2 * 3 * 4).fill(.12), 3)) && new THREE.SphereGeometry(.01, 3, 2).translate(x, 0, z).deleteAttribute('uv').setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(3 * 12).fill(.1), 3))); }
    add(G.merge(tc.filter(q => q && q.isBufferGeometry)), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, envMapIntensity: .45 }), true); }
  // water film (the cloudburst): a glossy transparent ribbon just above the asphalt; api.wet(k) drives it together with the darker, glossier wet surfaces
  const filmM = ctx.keepAlpha(new THREE.MeshPhysicalMaterial({ color: '#2c353d', roughness: .08, metalness: 0, envMapIntensity: .6, opacity: 0, transparent: true, depthWrite: false })), filmMesh = add(rib(pts, -HALF, HALF, .034), filmM, false); filmMesh.visible = false; filmMesh.renderOrder = 5;
  const wetMats = [[asph, .9, .27, .36], [gravel, .95, .62, .45], [conc, .9, .65, .4], [sand, .95, .6, .5], [lawn, 1, .8, .7]].map(([m, r0, dk, r1]) => ({ m, r0: m.roughness ?? r0, c0: m.color.clone(), dk, r1 }));
  // ── paddock ground, pit wall ──
  add(planeM(72, 9.2, 22, .012, 10.2), gravel, false);
  add(planeM(72, 7, 22, .014, 17.4), conc, false);
  for (let x = -8; x < 54; x += 6.2) { if (Math.abs(x - 22.6) < 1) continue; bx(6, .78, .32, x, .39, P.wall, white, .03); add(G.rbox(6, .12, .34, .02).translate(x, .76, P.wall), red, false); }
  // ── garages ──
  const shed = (x0, x1, h, wallM, name, sign) => { const w = x1 - x0, cx = (x0 + x1) / 2, z0 = 14, z1 = 20, sg = new THREE.Group(); sg.name = name; g.add(sg);
    const b = (ww, hh, dd, x, y, z, mat, r = .015) => bx(ww, hh, dd, x, y, z, mat, r, sg);
    b(w, h - .5, .1, cx, (h - .5) / 2, z1, wallM); for (const x of [x0, x1]) b(.1, h - .25, z1 - z0, x, (h - .25) / 2, (z0 + z1) / 2, wallM);
    const nb = Math.max(2, Math.round(w / 3.6)); for (let k = 0; k <= nb; k++) b(.18, h, .18, x0 + w * k / nb, h / 2, z0, post, .03);
    b(w + .5, .26, .2, cx, h - .05, z0, post, .03);
    const rf = add(G.boxUV(new THREE.BoxGeometry(w + 1.2, .06, z1 - z0 + 1.9)), tin, true, sg); rf.position.set(cx, h - .08, (z0 + z1) / 2 - .35); rf.rotation.x = .09;
    for (let k = 0; k <= nb * 2; k++) { const r = b(.08, .14, z1 - z0 + 1.2, x0 + w * k / (nb * 2), h - .28, (z0 + z1) / 2 - .1, postD, .01); r.rotation.x = .09; r.position.y = .0; }
    if (sign) { const sm = signM(sign.key, 1024, 256, sign), sb = add(new THREE.BoxGeometry(sign.w, sign.w / 4, .06), [post, post, post, post, sm, post], true, sg); sb.position.set(cx + (sign.dx || 0), h + sign.w / 8 + .12, z0 - .02); sb.rotation.y = PI; for (const s of [-1, 1]) b(.08, .5, .08, cx + (sign.dx || 0) + s * sign.w * .4, h + .1, z0 + .06, postD, .01); }
    return sg; };
  shed(2, 9, 3.3, plankBlue, 'garage_small', { key: 'morel', text: 'ÉCURIE MOREL', sub: 'MÉCANIQUE · COURSE', w: 4.2, bg: '#e9dfc4', ink: '#2f5560' });
  shed(11, 25, 4.3, plankRed, 'garage_giant', { key: 'colosse', text: 'PNEUS COLOSSE', sub: 'LE PLUS GRAND DU MONDE', w: 8.4, bg: '#f0e7cf', ink: '#a8231f' });
  shed(28, 34, 3.1, plankCream, 'garage_store', { key: 'huiles', text: 'HUILES SOLÉA', w: 3.6, bg: '#e9dfc4', ink: '#b06a16' });
  shed(-9, -1, 3.0, plank, 'garage_left', { key: 'chrono', text: 'CHRONOMÉTRAGE', w: 4.4, bg: '#e9dfc4', ink: '#2c2a28' });
  // ── dressing helpers ──
  const drum = (x, z, col = '#a8231f', lying = false) => { const d = new THREE.Group(); const m = M.paint(col, { rough: .55, coat: .25 }); add(new THREE.CylinderGeometry(.29, .29, .88, 20), m, true, d); for (const y of [-.2, .2]) add(new THREE.TorusGeometry(.292, .012, 5, 20).rotateX(PI / 2).translate(0, y, 0), m, false, d); add(new THREE.CylinderGeometry(.03, .03, .03, 8).translate(.16, .45, 0), brass, false, d); d.position.set(x, lying ? .29 : .44, z); if (lying) d.rotation.z = PI / 2; g.add(d); return d; };
  const jerry = (x, z, ry = 0, col = '#46583a') => { const d = new THREE.Group(); const m = M.paint(col, { rough: .6, coat: .15 }); add(G.rbox(.34, .44, .15, .035), m, true, d); add(new THREE.CylinderGeometry(.025, .025, .06, 8).translate(.1, .25, 0), iron, false, d); add(new THREE.TorusGeometry(.06, .012, 5, 10, PI).translate(-.03, .22, 0), m, false, d); d.position.set(x, .22, z); d.rotation.y = ry; g.add(d); return d; };
  const crate = (x, z, w = .6, h = .42, d = .44, ry = 0, y = 0) => { const c = new THREE.Group(); bx(w, h, d, 0, h / 2, 0, plank, .012, c); for (const sx of [-1, 1]) { bx(.05, h + .01, d + .02, sx * (w / 2 - .04), h / 2, 0, postD, .008, c); } bx(w + .02, .04, .05, 0, h * .3, d / 2, postD, .008, c); bx(w + .02, .04, .05, 0, h * .7, d / 2, postD, .008, c); c.position.set(x, y, z); c.rotation.y = ry; g.add(c); return c; };
  const tyreStack = (x, z, kinds, o2 = {}) => { const s = new THREE.Group(); kinds.forEach((k, i) => { const t = TY.build(ctx, { kind: k, wheel: false, rear: !!o2.rear }); t.group.rotation.x = PI / 2; t.group.rotation.z = hash(i * 3 + x) * 6; t.group.position.set((hash(i + z) - .5) * .05, t.w / 2 + i * (t.w + .004), (hash(i * 7 + x) - .5) * .05); s.add(t.group); }); s.position.set(x, 0, z); g.add(s); return s; };
  const bench = (x, z, w = 2.2, ry = 0) => { const b = new THREE.Group(); bx(w, .07, .7, 0, .88, 0, plankD, .012, b); for (const sx of [-1, 1]) for (const sz of [-1, 1]) bx(.09, .86, .09, sx * (w / 2 - .1), .43, sz * .27, post, .012, b); bx(w - .2, .04, .6, 0, .28, 0, plankD, .01, b);
    bx(.26, .16, .16, -w * .3, .99, .1, iron, .01, b); add(new THREE.CylinderGeometry(.012, .012, .3, 6).rotateZ(PI / 2).translate(-w * .3, 1.03, .22), steel, false, b);                // vice
    bx(.42, .2, .22, w * .2, 1.01, -.1, M.paint('#a8231f', { rough: .5 }), .02, b); for (let i = 0; i < 4; i++) add(new THREE.CylinderGeometry(.045, .045, .14, 10).translate(w * (-.05 + i * .06), .98, .2 - (i % 2) * .08), i % 2 ? M.paint('#d6a21e', { rough: .5 }) : M.paint('#2f5560', { rough: .5 }), true, b);
    add(G.rbox(.3, .02, .05, .006).translate(w * .38, .925, .15), steel, false, b); add(G.rbox(.05, .02, .3, .006).translate(w * .1, .925, .26), steel, false, b);
    b.position.set(x, 0, z); b.rotation.y = ry; g.add(b); return b; };
  const pennants = (a, b, sag, n, seed = 0) => { const cols = ['#b3222f', '#d6c79c', '#1f4a8a', '#e9b92e'].map(c => new THREE.MeshStandardMaterial({ color: c, roughness: .8, side: THREE.DoubleSide })), ptsS = []; for (let k = 0; k <= 12; k++) { const u = k / 12; ptsS.push(V(0, 0, 0).lerpVectors(a, b, u).add(V(0, -sag * Math.sin(u * PI), 0))); }
    const cv = new THREE.CatmullRomCurve3(ptsS); add(new THREE.TubeGeometry(cv, 16, .012, 4), rope, false); for (let k = 0; k < n; k++) { const u = (k + .5) / n, q = cv.getPoint(u), t = cv.getTangent(u), tri = new THREE.BufferGeometry(); tri.setAttribute('position', new THREE.Float32BufferAttribute([-.19, 0, 0, .19, 0, 0, 0, -.46, 0], 3)); tri.computeVertexNormals(); const f = add(tri, cols[(k + seed) % 4], false); f.position.copy(q); f.rotation.y = Math.atan2(-t.z, t.x); f.rotation.z = (hash(k * 3.1 + sag) - .5) * .5; } };
  // ── paddock dressing: the small team's corner (the hook), the giant's wall of tyres, the store, the timing hut ──
  bench(5.6, 19.3, 2.6); crate(8.2, 18.6, .7, .5, .5, .3); crate(8.25, 18.55, .5, .36, .4, -.2, .5); drum(2.8, 19.2, '#2f5560'); drum(3.5, 19.35, '#a8231f'); jerry(2.75, 18.3, .4); jerry(3.2, 18.2, 1.1, '#a8231f');
  for (let i = 0; i < 5; i++) { const t = TY.build(ctx, { kind: 'slick', wheel: false }); t.group.position.set(2.14, 1.3 + (i % 2) * .72, 15.2 + i * .72); t.group.rotation.y = PI / 2; g.add(t.group); add(new THREE.CylinderGeometry(.02, .02, .3, 6).rotateZ(PI / 2).translate(2.2, 1.3 + (i % 2) * .72 + .2, 15.2 + i * .72), iron, false); }   // spare tyres hung on the side wall
  { const lamp = new THREE.Group(); add(new THREE.CylinderGeometry(.008, .008, .7, 5).translate(0, .35, 0), iron, false, lamp); add(new THREE.ConeGeometry(.2, .14, 16, 1, true).translate(0, -.02, 0), Object.assign(M.paint('#2f5560', { rough: .5 }).clone(), { side: THREE.DoubleSide }), false, lamp); add(new THREE.SphereGeometry(.05, 10, 8).translate(0, -.07, 0), new THREE.MeshStandardMaterial({ color: '#fff2c8', emissive: '#ffd58a', emissiveIntensity: 2.2 }), false, lamp); lamp.position.set(5.5, 2.45, 17.4); g.add(lamp); }
  tyreStack(-.2, 12.9, ['slick', 'slick', 'slick']); drum(-1.6, 13.2, '#d6a21e'); crate(-2.6, 12.8, .9, .6, .6, .2); jerry(-1.2, 12.4, 2.2);
  // the giant: walls of new tyres, pallets, drums in the house colour, a tool trolley
  for (let i = 0; i < 9; i++) tyreStack(11.7 + (i % 5) * .78, i < 5 ? 19.2 : 18.4, Array(i < 5 ? 5 : 4).fill('slick'));
  for (let i = 0; i < 4; i++) tyreStack(23.9 - (i % 2) * .78, 19.2 - Math.floor(i / 2) * .8, Array(5).fill('slick'), { rear: true });
  tyreStack(25.9, 13.2, ['slick', 'slick', 'slick', 'slick']); tyreStack(26.7, 13.5, ['slick', 'slick']); drum(10.4, 13.6, '#a8231f'); drum(10.1, 14.3, '#a8231f'); drum(26.4, 14.6, '#a8231f'); bench(18, 19.4, 3.2);
  { const tr = new THREE.Group(); bx(.9, .5, .5, 0, .62, 0, M.paint('#a8231f', { rough: .5, coat: .3 }), .02, tr); bx(.92, .03, .52, 0, .9, 0, steel, .01, tr); for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(new THREE.CylinderGeometry(.06, .06, .04, 10).rotateX(PI / 2).translate(sx * .36, .06, sz * .22), iron, true, tr); for (const sx of [-1, 1]) for (const sz of [-1, 1]) bx(.03, .32, .03, sx * .4, .22, sz * .22, steel, .005, tr); tr.position.set(21.6, 0, 12.6); tr.rotation.y = .5; g.add(tr); }
  crate(30, 13.3, 1, .7, .7, .1); crate(31.1, 13.5, .8, .5, .6, -.2); drum(32.6, 13.4, '#b06a16'); drum(33.3, 13.7, '#b06a16'); drum(32.9, 12.8, '#b06a16', true); for (let i = 0; i < 6; i++) add(new THREE.CylinderGeometry(.09, .09, .26, 10).translate(29.7 + (i % 3) * .22, .83 + Math.floor(i / 3) * 0, 13.2 + Math.floor(i / 3) * .2), M.paint(i % 2 ? '#d6a21e' : '#b06a16', { rough: .5 }));
  // pit-wall life: signalling boards, a fire bucket rail, a bicycle-free zone: stools and a parasol
  for (const [x, txt] of [[3.2, 'P 9'], [14, 'P 1'], [20.5, '+ 12']]) { const sb = add(new THREE.BoxGeometry(.9, .7, .03), [iron, iron, iron, iron, new THREE.MeshStandardMaterial({ map: signTex('pb' + txt, 256, 200, c => { c.fillStyle = '#1c1d20'; c.fillRect(0, 0, 256, 200); c.fillStyle = '#f1ede2'; c.font = '900 110px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, 128, 108); }), roughness: .8 }), iron]); sb.position.set(x, .62, P.wall + .28); sb.rotation.set(-.22, PI, 0); bx(.04, .9, .04, x, .45, P.wall + .34, post, .008); }
  for (let i = 0; i < 4; i++) { const bk = new THREE.Group(); add(new THREE.CylinderGeometry(.15, .12, .28, 14, 1, true), Object.assign(red.clone(), { side: THREE.DoubleSide }), true, bk); add(new THREE.CircleGeometry(.14, 14).rotateX(-PI / 2).translate(0, .1, 0), sand, false, bk); bk.position.set(8.6 + i * .42, .14, P.wall + .5); g.add(bk); }
  { const par = new THREE.Group(); add(new THREE.CylinderGeometry(.02, .02, 2.3, 8).translate(0, 1.15, 0), post, true, par); const ct = canvasTex(256, 32, c => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#e9dfc4' : '#2f5560'; c.fillRect(i * 32, 0, 32, 32); } }, { repeat: true }); add(new THREE.ConeGeometry(1.25, .45, 16, 1, true).translate(0, 2.25, 0), new THREE.MeshStandardMaterial({ map: ct, roughness: .85, side: THREE.DoubleSide }), true, par); par.position.set(0.6, 0, 6.7); g.add(par);
    for (const dx of [-.6, .5]) { bx(.34, .04, .34, .6 + dx, .46, 7.0, plankD, .01); for (const sx of [-1, 1]) for (const sz of [-1, 1]) bx(.035, .46, .035, .6 + dx + sx * .13, .23, 7.0 + sz * .13, post, .006); } }
  // loudspeaker poles with wires and pennant strings along the paddock
  const poles = [-9, 9.6, 26.6, 44]; poles.forEach((x, i) => { bx(.16, 7.2, .16, x, 3.6, 6.2, postD, .03); bx(1.5, .1, .1, x, 6.6, 6.2, postD, .02); for (const s of [-1, 1]) add(new THREE.ConeGeometry(.2, .42, 12, 1, true).rotateZ(s * PI / 2).translate(x + s * .4, 6.25, 6.2), Object.assign(M.paint('#8d8f8a', { rough: .5 }).clone(), { side: THREE.DoubleSide }), true);
    if (i) { const a = V(poles[i - 1], 6.9, 6.2), b = V(x, 6.9, 6.2); pennants(a, b, 1.0, 22, i); } });
  pennants(V(9.6, 6.8, 6.2), V(5.5, 3.6, 13.6), .5, 9, 1); pennants(V(26.6, 6.8, 6.2), V(18, 4.6, 13.6), .6, 11, 2); pennants(V(-9, 6.8, 6.2), V(-32, 7.2, 8.4), 1.6, 26, 3);
  // ── start gantry and starter's rostrum ──
  for (const s of [-1, 1]) { bx(.24, 7.6, .24, START, 3.8, s * 6.0, post, .04); add(new THREE.SphereGeometry(.18, 12, 10).translate(START, 7.7, s * 6.0), brass, false); }
  bx(.16, .3, 12.2, START, 6.9, 0, post, .03); bx(.12, .16, 12.2, START, 5.55, 0, post, .02);
  { const bm = signM('depart', 1024, 256, { text: 'DÉPART', bg: '#efe6cc', ink: '#a8231f', size: .62 }); bm.side = THREE.DoubleSide; const ge = new THREE.PlaneGeometry(5.2, 1.3, 14, 2), p = ge.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, .05 * Math.sin(p.getX(i) * 2.1)); ge.computeVertexNormals(); const b = add(ge, bm); b.position.set(START - .02, 6.2, 0); b.rotation.y = -PI / 2; }
  pennants(V(START, 7.5, 6), V(START + 16, 5.2, 6.4), .8, 14, 2); pennants(V(START, 7.5, -6), V(START - 22, 4, -7), 1.2, 20, 0); pennants(V(START, 7.5, -6), V(START + 24, 4, -7), 1.2, 22, 1);
  { const [x, , z] = P.starter; bx(1.3, .12, 1.3, x, .9, z, plankD); for (const sx of [-1, 1]) for (const sz of [-1, 1]) bx(.1, .9, .1, x + sx * .55, .45, z + sz * .55, post, .02); for (let k = 0; k < 2; k++) bx(.7, .08, .4, x + 1.0, .3 + k * .3, z, plankD); bx(1.3, .06, .06, x, 1.9, z - .62, post, .01); for (const sx of [-1, 1]) bx(.06, 1.0, .06, x + sx * .62, 1.4, z - .62, post, .01); }
  // ── infield: rail fence, hoardings, marshals' post, spectators' bank ──
  { const ps = [], rl = []; for (let x = -12; x <= 120; x += 2.4) ps.push(G.rbox(.1, 1.0, .1, .015).translate(x, .5, -6.6)); for (const y of [.45, .85]) rl.push(new THREE.BoxGeometry(132, .08, .05).translate(54, y, -6.6)); add(G.merge(ps), post); add(G.merge(rl), post);
    const ads = [['SOLÉA', '#b06a16', '#f0e7cf'], ['PNEUS COLOSSE', '#f0e7cf', '#a8231f'], ['BOUGIES VOLTA', '#1f4a8a', '#f0e7cf'], ['CAFÉ DU CIRCUIT', '#2c2a28', '#e9b92e'], ['PNEUS COLOSSE', '#f0e7cf', '#a8231f'], ['FREINS ARGO', '#2f5a3a', '#f0e7cf'], ['SOLÉA', '#b06a16', '#f0e7cf'], ['PNEUS COLOSSE', '#f0e7cf', '#a8231f']];
    ads.forEach(([text, ink, bg], i) => { const x = -8 + i * 8.6, m = signM('ad' + text, 1024, 256, { text, ink, bg, frame: ink, size: .5 }), sb = add(new THREE.BoxGeometry(6.4, 1.6, .08), [post, post, post, post, m, post]); sb.position.set(x, 1.05, -8.2); for (const s of [-1, 1]) bx(.12, 2.0, .12, x + s * 2.8, 1.0, -8.3, postD, .02); });
    bx(3, .14, 2.4, 40, 1.5, -9.4, plankD); for (const sx of [-1, 1]) for (const sz of [-1, 1]) bx(.14, 3.4, .14, 40 + sx * 1.4, 1.7, -9.4 + sz * 1.1, post, .02); const rf = add(G.boxUV(new THREE.BoxGeometry(3.6, .05, 3)), tin); rf.position.set(40, 3.5, -9.4); rf.rotation.x = -.1; }
  // ── last corner: hay bales (instanced), grandstand, lap tower, marshal's flag post ──
  const balesHome = []; { const rb = M.rng(3);
    for (let r = 0; r < 3; r++) for (let x = -54.5 + r * .45; x < -29.6; x += .97) { if (r === 2 && rb() < .45) continue; balesHome.push({ p: V(x + (rb() - .5) * .05, .24 + r * .47, BALE_Z + (rb() - .5) * .08 + (r === 1 ? .04 : 0)), yaw: (rb() - .5) * .08 }); }
    for (let x = -50; x < -33; x += .97) balesHome.push({ p: V(x, .24, BALE_Z + .62 + (rb() - .5) * .06), yaw: (rb() - .5) * .1 });
    for (let i = 0; i < 8; i++) { const s = 20 + i * 1.15, q = path(s), n = V(q.dir.z, 0, -q.dir.x), c = q.p.clone().addScaledVector(n, -(HALF + 1.7)); balesHome.push({ p: V(c.x, .24, c.z), yaw: -q.yaw + (rb() - .5) * .1 }); if (i % 3 === 0) balesHome.push({ p: V(c.x, .71, c.z), yaw: -q.yaw + .3 }); }
    for (const [x, z, y, ry] of [[-5, 6.6, .24, 0], [-4, 6.6, .24, .05], [36.5, 12.6, .24, .8], [37.3, 13.2, .24, .2]]) balesHome.push({ p: V(x, y, z), yaw: ry }); }
  const baleGeo = G.boxUV(G.rbox(.95, .46, .5, .05)), baleMesh = new THREE.InstancedMesh(baleGeo, strawMat(), balesHome.length); baleMesh.castShadow = baleMesh.receiveShadow = true; baleMesh.frustumCulled = false; g.add(baleMesh);
  const dm = new THREE.Object3D(), bales = { n: balesHome.length, home: i => balesHome[i],
    set(i, pos, quat) { dm.position.copy(pos); if (quat) dm.quaternion.copy(quat); else dm.rotation.set(0, balesHome[i].yaw, 0); dm.updateMatrix(); baleMesh.setMatrixAt(i, dm.matrix); baleMesh.instanceMatrix.needsUpdate = true; },
    reset() { for (let i = 0; i < balesHome.length; i++) { dm.position.copy(balesHome[i].p); dm.rotation.set(0, balesHome[i].yaw, 0); dm.updateMatrix(); baleMesh.setMatrixAt(i, dm.matrix); } baleMesh.instanceMatrix.needsUpdate = true; } };
  bales.reset();
  const rows = []; { const sx0 = -50, sx1 = -34, z0 = 6.0, cx = (sx0 + sx1) / 2, w = sx1 - sx0;
    for (let k = 0; k < 4; k++) { const y = 1.25 + k * .46, z = z0 + k * .92; bx(w, .09, .92, cx, y, z, plank, .012); bx(w, .46, .06, cx, y - .23, z - .46, plankD, .01); bx(w, .05, .3, cx, y + .44, z + .2, plankD, .01); rows.push({ y: y + .045, z: z - .1, x0: sx0 + .7, x1: sx1 - .7, seatY: .44 }); }
    bx(w + .2, 1.25, .1, cx, .625, z0 - .5, plankCream, .01); { const m = signM('trib', 2048, 160, { text: 'GRAND PRIX DES COLLINES', bg: '#d9cba4', ink: '#a8231f', frame: '#2c2a28', size: .5 }), s = add(new THREE.PlaneGeometry(w - 1, 1.0), m, false); s.position.set(cx, .66, z0 - .56); s.rotation.y = PI; }
    bx(w + .2, 3.9, .1, cx, 3.2, z0 + 3.5, plank, .01); for (const x of [sx0 - .05, sx1 + .05]) { bx(.1, 2.4, 3.9, x, 1.2, z0 + 1.5, plank, .01); }
    for (let k = 0; k <= 4; k++) { const x = sx0 + w * k / 4; bx(.16, 5.6, .16, x, 2.8, z0 - .42, post, .03); bx(.16, 5.2, .16, x, 2.6, z0 + 3.45, post, .03); bx(.1, .16, 4.3, x, 5.42, z0 + 1.5, postD, .02).rotation.x = .0; }
    const aw = canvasTex(1024, 64, c => { for (let i = 0; i < 32; i++) { c.fillStyle = i % 2 ? '#e3d6b0' : '#b3222f'; c.fillRect(i * 32, 0, 32, 64); } }), awM = new THREE.MeshStandardMaterial({ map: aw, roughness: .85, side: THREE.DoubleSide, envMapIntensity: .4 });
    const a = add(new THREE.PlaneGeometry(w + 1.2, 5.0), awM); a.position.set(cx, 5.62, z0 + 1.3); a.rotation.x = -PI / 2 - .1;
    const val = new THREE.PlaneGeometry(w + 1.2, .5, 64, 1), vp = val.attributes.position; for (let i = 0; i < vp.count; i++) if (vp.getY(i) < 0) vp.setY(i, -.25 - .1 * Math.abs(Math.sin(vp.getX(i) * 2.6))); add(val, awM, false).position.set(cx, 5.62, z0 - 1.18);
    for (let k = 0; k < 5; k++) { const x = sx0 + 1 + k * 3.5; add(new THREE.CylinderGeometry(.03, .03, 2.2, 6).translate(x, 6.9, z0 + 1.5), post); const fg = new THREE.PlaneGeometry(1.2, .7, 8, 1), p = fg.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, .07 * Math.sin(p.getX(i) * 6 + k)); fg.computeVertexNormals(); add(fg.translate(x + .62, 7.6, z0 + 1.5), new THREE.MeshStandardMaterial({ color: ['#b3222f', '#e9b92e', '#1f4a8a', '#e3d6b0', '#b3222f'][k], roughness: .8, side: THREE.DoubleSide })); }
    for (let k = 0; k < 6; k++) bx(1.2, .09, .4, sx1 + .9, .2 + k * .21, z0 + 3.2 - k * .5, plankD, .01); }
  // lap tower
  const lapG = new THREE.Group(); { const [x, , z] = P.tower; for (const sx of [-1, 1]) for (const sz of [-1, 1]) bx(.18, 6.2, .18, x + sx * 1.1, 3.1, z + sz * 1.1, post, .03); bx(2.7, .12, 2.7, x, 3.5, z, plankD); bx(3.1, .08, 3.1, x, 6.2, z, tin, .01);
    for (const y of [1.2, 2.4]) { bx(2.3, .1, .1, x, y, z - 1.1, postD, .02); bx(.1, .1, 2.3, x - 1.1, y, z, postD, .02); bx(.1, .1, 2.3, x + 1.1, y, z, postD, .02); } bx(2.4, .08, .08, x, 4.5, z - 1.2, post, .02);
    for (let k = 0; k < 9; k++) bx(.5, .05, .1, x + 1.25, .35 + k * .36, z + .2, postD, .008); for (const dz of [0, .4]) bx(.06, 3.5, .06, x + 1.25 + .0, 1.75, z + dz, post, .01);
    bx(2.3, 1.9, .1, x, 4.75, z - 1.26, plankD, .01); lapG.position.set(x, 4.62, z - 1.34); g.add(lapG);
    add(new THREE.PlaneGeometry(1.5, .34), new THREE.MeshStandardMaterial({ map: signTex('tour', 512, 116, c => { c.fillStyle = '#1c1d20'; c.fillRect(0, 0, 512, 116); c.fillStyle = '#e9dfc4'; c.font = '900 84px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('TOUR', 256, 62); }), roughness: .85 }), false).position.set(x, 5.5, z - 1.32); g.children[g.children.length - 1].rotation.y = PI; }
  const lapTex = n => M.memo('pp_lap' + n, () => canvasTex(512, 384, c => { c.fillStyle = '#efe6cc'; c.fillRect(0, 0, 512, 384); c.strokeStyle = '#2c2a28'; c.lineWidth = 14; c.strokeRect(10, 10, 492, 364); c.fillStyle = '#17181c'; c.font = '900 300px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(n), 256, 210); }));
  const lapA = add(new THREE.PlaneGeometry(1.6, 1.2), new THREE.MeshStandardMaterial({ map: lapTex(49), roughness: .8, side: THREE.DoubleSide }), true, lapG); lapA.rotation.y = PI;
  // trees by the paddock and behind the garages (kit foliage), hedges along the back
  const FO = await ctx.optional('kit/foliage'); let fol = null;
  if (FO && FO.build) fol = await FO.build(ctx, { parent: g, trees: [[-12, 25, 10], [-1, 27, 9], [12, 26, 10.5], [24, 27, 9.5], [36, 25, 10], [46, 22, 9], [-22, 16, 9], [-58, 12, 10], [-60, -2, 9], [-26, 14, 8], [58, 10, 9], [30, -22, 9], [8, -26, 10], [-8, -40, 9], [52, -18, 9.5]].map(([x, z, h], i) => ({ x, z, kind: 'lime', h, seed: i + 3, grate: false })),
    hedges: [{ a: [-9, 21.2], b: [46, 21.2], h: 1.4, w: .8 }, { a: [-10, -14], b: [60, -15], h: 1.1, w: .7 }], shrubs: [[-10.5, 13, .7], [35.5, 14.6, .8], [47, 9, .9], [-31, 12.5, .8], [-56, 7, .9], [-9.5, -8.6, .7], [62, -9, .8]].map(([x, z, r], i) => ({ x, z, r, seed: i })) });
  const api = { group: g, P, path, bales, rows, START, BALE_Z,
    wet(k) { for (const w of wetMats) { w.m.roughness = w.r0 + (w.r1 - w.r0) * k; w.m.color.copy(w.c0).multiplyScalar(1 + (w.dk - 1) * k); } filmMesh.visible = k > .55; filmM.opacity = Math.max(0, (k - .55) / .45) * .26; },
    lap(n, flip = 0) { lapA.material.map = lapTex(n); lapA.rotation.x = flip * PI; },
    update(t) { if (fol && fol.set) fol.set({ t }); },
    fit(cx = 5, cz = 8, half = 46) { ctx.setShadow({ cx, cz, half, dist: 220, near: 10, far: 520 }); } };
  return api;
}

export async function demo(ctx) {
  ctx.setRange(.1, 4000);
  const W = await build(ctx, {});
  const SK = await import('../world/skies.js'), sky = await SK.build(ctx, { preset: 'summer' });
  const eve = ctx.Q.has('eve'); const st = eve ? 'circuit_eve' : 'circuit'; sky.set(eve ? 'gold' : 'summer'); ctx.setState(st, false, true); sky.bake(st);
  const { place } = await import('../core/cam.js');
  const views = [[10.5, 1.35, 9.6, -8, 1.6, 8.2, 52], [9, 1.5, 6.6, 19, 1.8, 15, 58], [-36, 1.2, -9, -43, 2.4, 6, 58], [30, 34, -38, -8, 0, 4, 55], [-18, 1.6, 2, -40, 2.6, 6, 50]];
  const v = ctx.Q.has('view') ? +ctx.Q.get('view') : null;
  return { dur: 5, update(t) { const k = v ?? Math.min(4, Math.floor(t)), c = views[k]; W.fit(c[3], c[5], k === 3 ? 90 : 40); place(ctx, c); W.update(t); } };
}
