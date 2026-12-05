// sets/rooms.js (episode un-centime): the two other interiors of the film, built like sets/kitchen.js (same axes, same light family) so the three places read as one world.
//   salon(ctx)  -> her living room: sage striped wallpaper, oak floor, coral armchair, round low table, floor lamp, bookshelf with a coin jar, rug, plants, frames.
//   bureau(ctx) -> the bank's anti-fraud floor: blue-grey carpet, Valérie's desk with a monitor (canvas screen), two colleague desks behind low partitions, a sign of the invented
//                  bank on the wall, binders, a water cooler, plants, ceiling light panels, a wall clock.
// Both: local metres, floor y = 0, the room runs along +X, the window is in the +X wall (the kitchen sun comes through it toward the camera), the -X side is open for the camera.
// API of each: { group, origin, at(x, y, z) -> world Vector3, state(), stateName, D (dimensions), anchors { … } (world points the film uses), … }.
//   state() applies the room's light state (a copy of kitchen_am with the shadow window on this room), its baked room light and the room-sized shadow map.
import * as THREE from 'three';
import * as L from '../core/layout.js';
import * as M from '../kit/mat.js';
import '../world/states_centime.js';
import { cityTex, cardTex } from './kitchen_dress.js';

const { G } = M, PI = Math.PI, C = h => new THREE.Color(h);
export const SALON_ORIGIN = new THREE.Vector3(0, 0, -3200), BUREAU_ORIGIN = new THREE.Vector3(0, 0, -3400);
const mat = (key, hex, rough = .85, o = {}) => M.memo('rooms_' + key, () => new THREE.MeshStandardMaterial({ color: C(hex), roughness: rough, metalness: 0, ...o }));
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

function kit() {
  const by = new Map(), add = (m, geo) => { if (!by.has(m)) by.set(m, []); by.get(m).push(geo.index ? geo.toNonIndexed() : geo); return geo; };
  const K = { add,
    b(m, x0, x1, y0, y1, z0, z1, r = .006) { return add(m, G.boxUV(G.rbox(x1 - x0, y1 - y0, z1 - z0, Math.max(r, .0015), 1).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2))); },
    cyl(m, r0, r1, h, x, y, z, ax = 'y', seg = 18) { const ge = new THREE.CylinderGeometry(r0, r1, h, seg); if (ax === 'x') ge.rotateZ(PI / 2); else if (ax === 'z') ge.rotateX(PI / 2); return add(m, ge.translate(x, y, z)); },
    lathe(m, prof, x, y, z, seg = 24) { return add(m, G.lathe(prof, seg).translate(x, y, z)); },
    sph(m, r, x, y, z, sx = 1, sy = 1, sz = 1) { return add(m, new THREE.SphereGeometry(r, 12, 9).scale(sx, sy, sz).translate(x, y, z)); },
    // a group of parts built around the origin, then turned by ry and moved to (x, 0, z)
    at(x, z, ry, fn) { const sub = kit(); fn(sub); const m4 = new THREE.Matrix4().makeRotationY(ry).setPosition(x, 0, z); for (const [m, list] of sub.by) for (const ge of list) add(m, ge.applyMatrix4(m4)); },
    plant(x, y, z, s = 1, seed = 1, kind = 0) { const terra = mat('terra', '#b5593a'), lA = mat('leafA', '#3f8a3c', .8), lB = mat('leafB', '#2c6b33', .8);
      K.lathe(terra, [[0, 0], [.07 * s, 0], [.095 * s, .15 * s], [.1 * s, .16 * s], [.085 * s, .16 * s], [0, .15 * s]], x, y, z, 14);
      const n = kind ? 7 : 9; for (let i = 0; i < n; i++) { const a = hash(seed * 7 + i) * 6.28, r = (.03 + .08 * hash(seed * 3 + i * 5)) * s, h = kind ? (.3 + .5 * hash(seed + i * 9)) * s : (.2 + .16 * hash(seed + i * 9)) * s;
        if (kind) K.sph(i % 2 ? lA : lB, .05 * s, x + Math.cos(a) * r * .6, y + .16 * s + h * .5, z + Math.sin(a) * r * .6, .55, h / (.1 * s), .3);
        else K.sph(i % 2 ? lA : lB, .075 * s, x + Math.cos(a) * r, y + h, z + Math.sin(a) * r, 1, .8, 1); } },
    by, into(group) { for (const [m, list] of by) { const me = new THREE.Mesh(G.merge(list), m); me.castShadow = me.receiveShadow = true; group.add(me); } by.clear(); return group; } };
  return K;
}
// wallpaper / carpet textures (canvas, repeat in metres)
function paperTex(key, base, a, b, line, dot) { return M.memo('rooms_tex_' + key, () => { const n = 512, cv = document.createElement('canvas'); cv.width = cv.height = n; const c = cv.getContext('2d'); c.fillStyle = base; c.fillRect(0, 0, n, n);
  for (let i = 0; i < 6; i++) { const x = i * n / 6; c.fillStyle = i % 2 ? a : b; c.fillRect(x, 0, n / 6, n); c.fillStyle = line; c.fillRect(x, 0, 3, n);
    if (dot) for (let j = 0; j < 4; j++) { const y = (j + (i % 2) * .5) * n / 4 + 30; c.fillStyle = dot; c.beginPath(); c.arc(x + n / 12, y, 6, 0, 7); c.fill(); } }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; }); }
function carpetTex(key, base, fleck) { return M.memo('rooms_tex_' + key, () => { const n = 256, cv = document.createElement('canvas'); cv.width = cv.height = n; const c = cv.getContext('2d'); c.fillStyle = base; c.fillRect(0, 0, n, n);
  for (let i = 0; i < 2600; i++) { c.fillStyle = fleck[i % fleck.length]; c.fillRect(hash(i) * n, hash(i * 1.7 + 3) * n, 2, 2); } c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = 2; c.strokeRect(0, 0, n, n);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; }); }

// ── the shell shared by both rooms: floor, walls with paper, ceiling with beams, window with frame, curtains and the city behind it, baked room light, light state ──
function shell(ctx, o) {
  const g = new THREE.Group(); g.name = o.name; g.position.copy(o.origin); ctx.scene.add(g);
  const D = { x0: -3.5, x1: 3.5, z0: -1.9, z1: 1.9, h: 2.6, back: -6.5, win: { z0: -.2, z1: 1.2, y0: .8, y1: 2.15 }, ...o.D }, W = D.win, WZ = (W.z0 + W.z1) / 2, t = .2, K = kit();
  const wallM = mat(o.name + '_wall', o.wall, .93), ceilM = mat(o.name + '_ceil', o.ceil || '#efe8d8', .95), trimM = mat(o.name + '_trim', o.trim || '#f5efe0', .5);
  K.b(wallM, D.back, D.x1 + t, 0, D.h, D.z0 - t, D.z0, .003); K.b(wallM, D.back, D.x1 + t, 0, D.h, D.z1, D.z1 + t, .003); K.b(ceilM, D.back, D.x1 + t, D.h, D.h + t, D.z0 - t, D.z1 + t, .003); K.b(wallM, D.back - t, D.back, 0, D.h, D.z0 - t, D.z1 + t, .003);
  { const s = new THREE.Shape(); s.moveTo(-D.z1, 0); s.lineTo(-D.z0, 0); s.lineTo(-D.z0, D.h); s.lineTo(-D.z1, D.h); s.closePath();
    const h = new THREE.Path(); h.moveTo(-W.z1, W.y0); h.lineTo(-W.z1, W.y1); h.lineTo(-W.z0, W.y1); h.lineTo(-W.z0, W.y0); h.closePath(); s.holes.push(h);
    K.add(wallM, new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false }).rotateY(PI / 2).translate(D.x1, 0, 0)); }
  // floor
  const fm = o.floor.kind === 'wood' ? M.memo('rooms_floor_' + o.name, () => { const m = M.wood({ col: o.floor.col, boards: 12, tile: 1.4, worn: 0, seed: 9, n: 512, gap: .01 }).clone(); m.roughness = .5; return m; })
    : M.memo('rooms_floor_' + o.name, () => { const tx = carpetTex(o.name, o.floor.col, o.floor.fleck); return new THREE.MeshStandardMaterial({ map: tx, roughness: .96 }); });
  { const ge = new THREE.PlaneGeometry(D.x1 - D.back, D.z1 - D.z0).rotateX(-PI / 2).translate((D.x1 + D.back) / 2, 0, (D.z0 + D.z1) / 2), uv = ge.attributes.uv, k = o.floor.kind === 'wood' ? 1 / 1.4 : 2;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (D.x1 - D.back) * k, uv.getY(i) * (D.z1 - D.z0) * k); const m = new THREE.Mesh(ge, fm); m.receiveShadow = true; g.add(m); }
  // skirting, ceiling trim, beams
  K.b(trimM, D.back, D.x1, 0, .1, D.z1 - .018, D.z1); K.b(trimM, D.back, D.x1, 0, .1, D.z0, D.z0 + .018); K.b(trimM, D.x1 - .018, D.x1, 0, .1, D.z0, D.z1);
  if (o.beams) { const bm = mat(o.name + '_beam', o.beams, .85); for (let x = -5.6; x < D.x1 - .1; x += 1.05) K.b(bm, x - .07, x + .07, D.h - .11, D.h + .01, D.z0, D.z1, .01); }
  // window frame, sill, mullions
  { const a = D.x1 - .02, b = D.x1 + .09, ym = (W.y0 + W.y1) / 2;
    K.b(trimM, a, b, W.y0, W.y0 + .05, W.z0, W.z1); K.b(trimM, a, b, W.y1 - .05, W.y1, W.z0, W.z1); K.b(trimM, a, b, W.y0, W.y1, W.z0, W.z0 + .05); K.b(trimM, a, b, W.y0, W.y1, W.z1 - .05, W.z1);
    K.b(trimM, D.x1 + .02, D.x1 + .06, ym - .02, ym + .02, W.z0, W.z1, .004); for (let i = 1; i < (o.mull || 2); i++) { const z = W.z0 + (W.z1 - W.z0) * i / (o.mull || 2); K.b(trimM, D.x1 + .025, D.x1 + .055, W.y0, W.y1, z - .015, z + .015, .004); }
    K.b(trimM, D.x1 - .07, D.x1 + .02, W.y0 - .04, W.y0, W.z0 - .08, W.z1 + .08, .01); }
  // curtains: two straight pleated panels
  if (o.curtain) { const cm = mat(o.name + '_curtain', o.curtain, .85, { side: THREE.DoubleSide }), rod = M.iron(.45), x = D.x1 - .13, y1 = W.y1 + .16;
    K.cyl(rod, .011, .011, W.z1 - W.z0 + .8, x, y1, WZ, 'z', 10);
    for (const [z0, z1] of [[W.z0 - .34, W.z0 + .12], [W.z1 - .12, W.z1 + .34]]) for (let i = 0; i < 7; i++) { const z = z0 + (z1 - z0) * (i + .5) / 7; K.cyl(cm, .036, .042, y1 - W.y0 + .25, x + (i % 2 ? .012 : -.012), (y1 + W.y0 - .25) / 2, z, 'y', 8); } }
  // wallpaper planes (own UVs in metres)
  if (o.paper) { const wm = new THREE.MeshStandardMaterial({ map: o.paper, roughness: .93 }), S = .62;
    const paper = (w, h, x, y, z, ry) => { const ge = new THREE.PlaneGeometry(w, h), uv = ge.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * w + (ry ? z : x)) / S, (uv.getY(i) * h + y - h / 2) / S);
      const m = new THREE.Mesh(ge, wm); m.rotation.y = ry === 1 ? -PI / 2 : ry === 2 ? 0 : PI; m.position.set(x, y, z); m.receiveShadow = true; g.add(m); };
    const X = D.x1 - .004, y0 = .1, y1 = D.h - .01, w = D.x1 - D.back;
    paper(w, y1 - y0, (D.x1 + D.back) / 2, (y0 + y1) / 2, D.z1 - .004, 0); paper(w, y1 - y0, (D.x1 + D.back) / 2, (y0 + y1) / 2, D.z0 + .004, 2);
    paper(W.z0 - D.z0, y1 - y0, X, (y0 + y1) / 2, (W.z0 + D.z0) / 2, 1); paper(D.z1 - W.z1, y1 - y0, X, (y0 + y1) / 2, (W.z1 + D.z1) / 2, 1);
    paper(W.z1 - W.z0, W.y0 - y0 - .05, X, (y0 + W.y0 - .05) / 2, WZ, 1); paper(W.z1 - W.z0, y1 - W.y1 - .01, X, (W.y1 + .01 + y1) / 2, WZ, 1); }
  // the city behind the window + a far sky plane
  const outM = new THREE.MeshBasicMaterial({ map: cityTex(), color: new THREE.Color(1.5, 1.48, 1.45) }), out = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 3.1), outM); out.rotation.y = -PI / 2; out.position.set(D.x1 + 1.4, o.outY ?? 1.7, WZ + (o.outZ || 0)); g.add(out);
  const farM = new THREE.MeshBasicMaterial({ color: new THREE.Color(.5, .95, 1.75) }), far = new THREE.Mesh(new THREE.PlaneGeometry(16, 10), farM); far.rotation.y = -PI / 2; far.position.set(D.x1 + 2.2, 2.2, WZ); g.add(far);
  // baked room light: walls, ceiling, floor and the bright window
  const env = (() => { const es = new THREE.Scene(), bm = (c, k) => new THREE.MeshBasicMaterial({ color: C(c).multiplyScalar(k), side: THREE.BackSide });
    const box = new THREE.Mesh(new THREE.BoxGeometry(7, D.h, D.z1 - D.z0), [bm(o.wall, 1.3), bm(o.wall, .9), bm('#ffffff', 1.5), bm(o.floor.env || '#8a7a66', 1.0), bm(o.wall, 1.6), bm(o.wall, 1.6)]);
    const win = new THREE.Mesh(new THREE.PlaneGeometry(W.z1 - W.z0, W.y1 - W.y0), new THREE.MeshBasicMaterial({ color: new THREE.Color(13, 12, 10) })); win.rotation.y = -PI / 2; win.position.set(3.49, (W.y0 + W.y1) / 2 - D.h / 2, WZ); es.add(box, win);
    const tx = ctx.pmrem.fromScene(es, 0, .05, 50).texture; box.geometry.dispose(); win.geometry.dispose(); return tx; })();
  const SHC = [-1.25, 1.3, 0], at = (x = 0, y = 0, z = 0) => new THREE.Vector3(o.origin.x + x, o.origin.y + y, o.origin.z + z);
  const stateName = o.state; if (!L.STATES[stateName]) L.STATES[stateName] = { ...L.STATES.kitchen_am, ...o.light, shadow: { ...L.STATES.kitchen_am.shadow, cx: o.origin.x + SHC[0], cz: o.origin.z + SHC[2] }, post: { ...L.STATES.kitchen_am.post, ...(o.post || {}) }, label: 'un-centime: ' + o.name };
  const api = { group: g, origin: o.origin, D, K, at, stateName, out, outM, farM,
    shadowAt() { const s = ctx.sun, c = s.shadow.camera, h = 4.2; ctx.setShadowCenter(o.origin.x + SHC[0], o.origin.z + SHC[2]); s.target.position.copy(at(...SHC)); s.position.copy(ctx.sunDir).multiplyScalar(110).add(s.target.position);
      s.target.updateMatrixWorld(); s.updateMatrixWorld(); Object.assign(c, { left: -h, right: h, top: h, bottom: -h, near: 103, far: 117 }); c.updateProjectionMatrix(); s.shadow.bias = -.0004; s.shadow.normalBias = .008; },
    state(name = stateName) { ctx.envs[name] = env; ctx.setState(name, false, true); api.shadowAt(); } };
  return api;
}
const frame = (g, x, y, z, w, h, ry, draw, col = '#6a4a30') => { const fm = mat('frame_' + col, col, .6), f = new THREE.Mesh(G.rbox(w + .05, h + .05, .025, .006, 1), fm), p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: cardTex(256, Math.round(256 * h / w), draw), roughness: .8 }));
  p.position.z = .014; const gr = new THREE.Group(); gr.add(f, p); gr.position.set(x, y, z); gr.rotation.y = ry; f.castShadow = true; g.add(gr); return gr; };

export async function fonts() { if (fonts.done) return; fonts.done = true; try { const f = new FontFace('UCFont', 'url(core/Montserrat.ttf)', { weight: '100 900' }); await f.load(); document.fonts.add(f); } catch (e) { console.warn('rooms: font core/Montserrat.ttf missing, using a fallback'); } }

// ── her living room ──
export async function salon(ctx) {
  const R = shell(ctx, { name: 'salon', origin: SALON_ORIGIN, state: 'salon_day', wall: '#b9c9ac', ceil: '#f1ecdf', beams: '#d6cfbb', curtain: '#e9e2cf', floor: { kind: 'wood', col: '#b07a48', env: '#a07850' },
    paper: paperTex('sage', '#b7c8a9', '#afc1a1', '#c0cfb3', '#93aa88', '#e8dfc4'), light: { I: 27, env: .5 } }), K = R.K, D = R.D, g = R.group;
  const coral = mat('coral', '#e8705a', .8), coralD = mat('coralD', '#c85443', .85), wood = M.memo('rooms_oak', () => M.wood({ col: '#8a5230', boards: 6, tile: .8, worn: 0, seed: 4, n: 256 })), woodD = mat('woodD', '#5a3520', .7),
    cream = mat('cream', '#f1e6cc', .7), brass = M.brass(.35), white = mat('white', '#f4f1e8', .4), navy = mat('navy', '#2b3a5e', .8), must = mat('must', '#e0a22c', .8), teal = mat('teal', '#1f7580', .8), black = mat('black', '#17181c', .5);
  // armchair (seat top .45 m): she sits at SEAT, facing the camera side
  const SEAT = [1.25, 0, -.25], seatYaw = PI - .25;
  K.at(SEAT[0], SEAT[2], -(seatYaw - PI / 2), k => { k.b(coralD, -.42, .42, .06, .3, -.4, .42, .05); k.b(coral, -.34, .34, .3, .45, -.3, .42, .06); k.b(coral, -.42, .42, .3, 1.0, -.5, -.3, .09); for (const s of [-1, 1]) k.b(coral, s * .44 - .1, s * .44 + .1, .1, .64, -.46, .42, .09);
    for (const s of [-1, 1]) for (const z of [-.38, .36]) k.cyl(woodD, .022, .016, .08, s * .36, .04, z); k.b(must, -.2, .2, .45, .72, -.3, -.2, .08); });
  // round low table with her phone's place, a mug, magazines
  const TAB = [.7, .42, .4]; K.cyl(wood, .42, .42, .04, TAB[0], TAB[1] - .02, TAB[2], 'y', 36); K.cyl(woodD, .03, .03, .4, TAB[0], .2, TAB[2]); K.cyl(woodD, .24, .26, .03, TAB[0], .015, TAB[2], 'y', 24);
  K.lathe(white, [[0, 0], [.035, 0], [.04, .08], [.036, .08], [.032, .008], [0, .008]], TAB[0] + .2, TAB[1], TAB[2] - .2, 16); K.b(teal, TAB[0] - .33, TAB[0] - .08, TAB[1], TAB[1] + .012, TAB[2] + .05, TAB[2] + .25, .003); K.b(must, TAB[0] - .3, TAB[0] - .07, TAB[1] + .012, TAB[1] + .022, TAB[2] + .02, TAB[2] + .21, .003);
  // rug
  { const m = new THREE.Mesh(new THREE.CircleGeometry(1.25, 48).rotateX(-PI / 2), new THREE.MeshStandardMaterial({ map: cardTex(256, 256, (c, w) => { for (let i = 8; i > 0; i--) { c.fillStyle = ['#e9dcc0', '#d98a6a', '#e9dcc0', '#7fa08a', '#e9dcc0', '#e0a22c', '#e9dcc0', '#c85443'][i - 1]; c.beginPath(); c.arc(w / 2, w / 2, i * w / 16, 0, 7); c.fill(); } }), roughness: .97 })); m.position.set(.7, .006, .2); m.receiveShadow = true; g.add(m); }
  // floor lamp behind the armchair, lit shade
  const LAMP = [2.35, 0, -1.25]; K.cyl(brass, .012, .012, 1.5, LAMP[0], .75, LAMP[2]); K.cyl(brass, .16, .17, .025, LAMP[0], .0125, LAMP[2], 'y', 20);
  const shadeM = new THREE.MeshStandardMaterial({ color: C('#f3e2b8'), emissive: C('#ffcf7a'), emissiveIntensity: .25, roughness: .9, side: THREE.DoubleSide }); { const s = new THREE.Mesh(new THREE.CylinderGeometry(.15, .24, .32, 24, 1, true), shadeM); s.position.set(LAMP[0], 1.6, LAMP[2]); s.castShadow = true; g.add(s); }
  // bookshelf on the -Z wall with books, plants, a clock and the coin jar
  const SH = [.6, 0, D.z0 + .17]; K.b(woodD, SH[0] - .8, SH[0] + .8, 0, 1.75, D.z0 + .01, D.z0 + .04, .004); for (const s of [-1, 1]) K.b(wood, SH[0] + s * .8 - .02, SH[0] + s * .8 + .02, 0, 1.78, D.z0 + .01, D.z0 + .33, .006);
  for (let i = 0; i < 5; i++) K.b(wood, SH[0] - .8, SH[0] + .8, .08 + i * .42 - .015, .08 + i * .42 + .015, D.z0 + .01, D.z0 + .33, .005);
  const bookC = ['#c85443', '#2b3a5e', '#e0a22c', '#1f7580', '#e9dcc0', '#7a4a6a', '#3f8a3c'];
  for (let r = 0; r < 4; r++) { let x = SH[0] - .76; const y = .095 + r * .42; let i = 0; while (x < SH[0] + .7) { const w = .03 + .035 * hash(r * 31 + i), h = .22 + .12 * hash(r * 17 + i * 3);
      if (hash(r * 5 + i * 7) > .22 && !(r === 2 && x > SH[0] + .2)) K.b(mat('book' + ((r * 3 + i) % 7), bookC[(r * 3 + i) % 7], .8), x, x + w, y, y + h, D.z0 + .06, D.z0 + .27, .003); x += w + .006; i++; } }
  K.plant(SH[0] - .5, 1.775, SH[2], 1.0, 3); K.plant(SH[0] + .1, 1.775, SH[2], .8, 8, 1);
  const JAR = [SH[0] + .5, .935, SH[2]]; { const jm = new THREE.MeshPhysicalMaterial({ color: C('#dff1f0'), roughness: .08, transmission: 0, transparent: true, opacity: .38 }), j = new THREE.Mesh(G.lathe([[0, 0], [.075, 0], [.085, .02], [.085, .17], [.06, .2], [.06, .22], [.064, .22]], 24), jm); j.position.set(...JAR); g.add(j);
    const cu = new THREE.MeshStandardMaterial({ color: C('#c8763c'), metalness: .8, roughness: .35 }); for (let i = 0; i < 26; i++) { const a = hash(i * 3.1) * 6.28, r = .06 * Math.sqrt(hash(i * 5.7)); K.add(cu, new THREE.CylinderGeometry(.018, .018, .004, 12).rotateX(hash(i) * 1.2 - .6).rotateZ(hash(i * 2) * 1.2 - .6).translate(JAR[0] + Math.cos(a) * r, JAR[1] + .01 + i * .0042, JAR[2] + Math.sin(a) * r)); } }
  // sofa along the +Z wall, cushions, side plant
  K.b(navy, -.9, 1.0, .08, .42, D.z1 - .85, D.z1 - .08, .06); K.b(navy, -.9, 1.0, .4, .95, D.z1 - .3, D.z1 - .06, .09); for (const x of [-.98, 1.08]) K.b(navy, x - .1, x + .1, .08, .62, D.z1 - .85, D.z1 - .06, .08);
  K.b(must, -.7, -.3, .42, .8, D.z1 - .45, D.z1 - .3, .08); K.b(coral, .4, .8, .42, .8, D.z1 - .45, D.z1 - .3, .08); K.b(cream, -.2, .3, .42, .5, D.z1 - .8, D.z1 - .35, .04);
  K.plant(2.9, 0, 1.45, 2.4, 5, 1); K.plant(D.x1 - .05, R.D.win.y0, .2, .9, 11); K.plant(D.x1 - .05, R.D.win.y0, .85, .8, 14, 1);
  // radiator under the window, small side table with a record player by the camera (soft foreground)
  for (let i = 0; i < 9; i++) K.b(white, D.x1 - .14, D.x1 - .06, .14, .7, .0 + i * .12, .0 + i * .12 + .09, .02);
  const FG = [-2.3, 0, -.75]; K.cyl(wood, .32, .32, .035, FG[0], .62, FG[2], 'y', 28); K.cyl(woodD, .028, .035, .6, FG[0], .3, FG[2]); K.plant(FG[0] + .05, .64, FG[2] + .02, 1.5, 21, 1);
  K.into(g);
  frame(g, -.4, 1.7, D.z1 - .02, .5, .38, PI, (c, w, h) => { c.fillStyle = '#f0e2c4'; c.fillRect(0, 0, w, h); c.fillStyle = '#e8705a'; c.beginPath(); c.arc(w * .7, h * .4, h * .22, 0, 7); c.fill(); c.fillStyle = '#1f7580'; c.fillRect(0, h * .65, w, h * .35); });
  frame(g, .35, 1.82, D.z1 - .02, .3, .4, PI, (c, w, h) => { c.fillStyle = '#2b3a5e'; c.fillRect(0, 0, w, h); c.fillStyle = '#e0a22c'; for (let i = 0; i < 5; i++) c.fillRect(w * .2, h * (.15 + i * .15), w * .6, h * .06); });
  frame(g, 1.0, 1.65, D.z1 - .02, .42, .3, PI, (c, w, h) => { c.fillStyle = '#dfeee6'; c.fillRect(0, 0, w, h); c.fillStyle = '#3f8a3c'; c.beginPath(); c.moveTo(0, h); c.lineTo(w * .4, h * .3); c.lineTo(w * .7, h * .7); c.lineTo(w, h * .4); c.lineTo(w, h); c.fill(); });
  return { ...R, seat: R.at(...SEAT), seatYaw, seatY: .45, table: R.at(TAB[0], TAB[1], TAB[2]), jar: R.at(JAR[0], JAR[1] + .1, JAR[2]), lampShade: shadeM, window: R.at(D.x1, 1.5, .5) };
}

// ── the bank's anti-fraud floor ──
export async function bureau(ctx, o = {}) {
  await fonts();
  const R = shell(ctx, { name: 'bureau', origin: BUREAU_ORIGIN, state: 'bureau_day', wall: '#d9dde0', ceil: '#eef0f0', trim: '#c9ced2', D: { z0: -3.1, z1: 3.1, h: 2.8, win: { z0: -1.6, z1: 1.9, y0: .8, y1: 2.3 } }, mull: 4,
    floor: { kind: 'carpet', col: '#4d6a78', fleck: ['#3f5a68', '#5d7b89', '#6b8794', '#35505d'], env: '#4d6a78' }, paper: paperTex('office', '#d6dadd', '#d1d6da', '#dcdfe2', '#bcc3c9', null), light: { I: 22, env: .72 }, post: { sat: .9 } }), K = R.K, D = R.D, g = R.group;
  const desk = mat('desk', '#e9e2d2', .55), deskE = mat('deskE', '#b88a58', .6), steel = M.steel(.35), dark = mat('dark', '#22262c', .5), part = mat('part', '#7d99a8', .95), partE = mat('partE', '#c9ced2', .5), white = mat('white', '#f4f1e8', .4),
    red = mat('red', '#c8342c', .6), yel = mat('must', '#e0a22c', .8), tealM = mat('teal', '#1f7580', .8), chairM = mat('chair', '#2f3b52', .85), binderC = ['#c8342c', '#1f7580', '#e0a22c', '#2b3a5e', '#e9dcc0'];
  const screens = [], panelMon = new THREE.MeshStandardMaterial({ color: C('#dfe9f0'), emissive: C('#cfe2f0'), emissiveIntensity: .9 });
  // a desk: top .74, monitor with a canvas screen facing the sitter (+X side of the desk; the sitter looks toward -X), keyboard, mouse, phone base, mug, papers; an office chair behind it
  const mkDesk = (x, z, ry, id, big) => { const grp = new THREE.Group(); grp.position.set(x, 0, z); grp.rotation.y = ry; g.add(grp); const k = kit();
    k.b(desk, -.4, .4, .71, .74, -.85, .85, .012); k.b(deskE, -.41, .41, .7, .712, -.86, .86, .006); for (const s of [-1, 1]) { k.b(steel, -.36, .36, 0, .03, s * .78 - .025, s * .78 + .025, .008); k.b(steel, -.03, .03, .03, .7, s * .78 - .025, s * .78 + .025, .008); } k.b(part, -.4, -.38, .25, .68, -.76, .76, .004);
    k.b(desk, .0, .38, .2, .68, .42, .8, .01); for (const y of [.33, .52]) k.b(steel, .385, .39, y, y + .012, .52, .7, .003);                                   // drawer unit
    const mz = big ? -.3 : -.2; k.cyl(dark, .09, .1, .015, -.22, .7475, mz, 'y', 20); k.b(dark, -.235, -.205, .75, .98, mz - .02, mz + .02, .006); k.b(dark, -.24, -.2, .86, 1.24, mz - .31, mz + .31, .012);     // monitor: stand, back
    const cv = document.createElement('canvas'); cv.width = 640; cv.height = 400; const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    const sm = new THREE.Mesh(new THREE.PlaneGeometry(.58, .345), new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color(1.1, 1.1, 1.1) })); sm.rotation.y = PI / 2; sm.position.set(-.198, 1.05, mz); grp.add(sm);
    screens[id] = { draw(fn) { const c = cv.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); fn(c, 640, 400); tex.needsUpdate = true; }, mesh: sm };
    k.b(dark, -.02, .12, .74, .755, mz - .2, mz + .2, .004); k.b(dark, .0, .08, .74, .76, mz + .28, mz + .33, .01); k.lathe(id % 2 ? yel : tealM, [[0, 0], [.036, 0], [.04, .09], [.036, .09], [.033, .008], [0, .008]], .22, .74, mz - .42, 14);
    k.b(white, .1, .31, .74, .752, .08, .38, .002); k.b(white, .13, .33, .752, .76, .12, .4, .002); k.b(red, -.1, .0, .74, .78, .5, .68, .01);                           // papers, a desk phone
    // chair (the sitter's hips are at local x = .78)
    k.cyl(dark, .28, .28, .03, .78, .03, 0, 'y', 5); k.cyl(steel, .025, .025, .4, .78, .23, 0); k.b(chairM, .56, 1.0, .43, .5, -.22, .22, .04); k.b(chairM, .98, 1.06, .52, 1.05, -.2, .2, .04);
    k.into(grp); grp.updateMatrixWorld(true); return { grp, seat: grp.localToWorld(new THREE.Vector3(.78, 0, 0)), screen: grp.localToWorld(new THREE.Vector3(-.198, 1.05, mz)), top: grp.localToWorld(new THREE.Vector3(.1, .74, .2)) }; };
  const dV = mkDesk(.4, 0, 0, 0, true), dA = mkDesk(2.15, -1.95, .35, 1), dB = mkDesk(2.15, 1.95, -.35, 2);
  // low partitions behind Valérie (the colleagues look over them), with pinned notes
  for (const [z0, z1] of [[-2.9, -.75], [.75, 2.9]]) { K.b(part, 1.62, 1.68, .05, 1.25, z0, z1, .01); K.b(partE, 1.61, 1.69, 1.25, 1.28, z0 - .01, z1 + .01, .008); K.b(partE, 1.6, 1.7, 0, .05, z0, z1, .008); }
  for (let i = 0; i < 9; i++) { const z = (i < 5 ? -2.7 + i * .38 : .95 + (i - 5) * .45), y = .8 + .3 * hash(i * 3); K.b(mat('note' + i % 4, ['#f6e27a', '#f4f1e8', '#f2a48c', '#a9d6c4'][i % 4], .9), 1.6, 1.622, y, y + .16, z, z + .16, .002); }
  // wall of the bank: sign + binders shelf on the -Z wall, clock, water cooler, plants, a printer table on the +Z wall
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(2.3, .62), new THREE.MeshStandardMaterial({ map: cardTex(1024, 276, (c, w, h) => { c.fillStyle = '#f4f1e8'; c.fillRect(0, 0, w, h); c.fillStyle = '#1f7580'; c.fillRect(0, h - 26, w, 26);
    c.fillStyle = '#e0a22c'; for (let i = 0; i < 10; i++) { c.save(); c.translate(120, h / 2 - 10); c.rotate(i * .628); c.beginPath(); c.ellipse(0, -56, 18, 34, 0, 0, 7); c.fill(); c.restore(); } c.fillStyle = '#7a4a22'; c.beginPath(); c.arc(120, h / 2 - 10, 34, 0, 7); c.fill();
    c.fillStyle = '#1b2a3a'; c.font = '900 76px UCFont, Arial Black, sans-serif'; c.textBaseline = 'middle'; c.fillText('BANQUE TOURNESOL', 230, h / 2 - 44); c.fillStyle = '#c8342c'; c.font = '800 58px UCFont, Arial Black, sans-serif'; c.fillText('SERVICE ANTIFRAUDE', 232, h / 2 + 42); }), roughness: .6 }));
  sign.position.set(.2, 2.05, D.z0 + .012); g.add(sign); K.b(partE, -1.0, 1.4, 1.71, 1.73, D.z0, D.z0 + .03, .004);
  K.b(desk, -2.2, -.6, 0, .9, D.z0 + .02, D.z0 + .42, .01); for (let i = 0; i < 14; i++) K.b(mat('binder' + i % 5, binderC[i % 5], .7), -2.15 + i * .105, -2.15 + i * .105 + .085, .9, 1.2 + .04 * hash(i), D.z0 + .06, D.z0 + .34, .006);
  K.plant(-.35, .9, D.z0 + .2, 1.2, 4, 1);
  K.cyl(white, .15, .15, .95, 2.9, .475, D.z0 + .35, 'y', 20); K.lathe(mat('water', '#9fd0ea', .15, { transparent: true, opacity: .7 }), [[0, 0], [.13, 0], [.13, .3], [.06, .38], [.06, .42], [0, .42]], 2.9, .95, D.z0 + .35, 20);
  K.b(desk, -1.6, -.2, 0, .7, D.z1 - .55, D.z1 - .03, .01); K.b(dark, -1.4, -.7, .7, .98, D.z1 - .5, D.z1 - .1, .03); K.b(white, -1.3, -.8, .98, .99, D.z1 - .45, D.z1 - .2, .002); K.plant(-.45, .7, D.z1 - .3, 1.3, 9);
  K.plant(-2.6, 0, D.z1 - .5, 2.6, 6, 1); K.plant(3.1, 0, -2.6, 2.2, 12, 1);
  // ceiling light panels (emissive) and a foreground partition edge with a plant near the camera
  const panelM = new THREE.MeshStandardMaterial({ color: C('#ffffff'), emissive: C('#f4f8ff'), emissiveIntensity: 1.3 }); for (const x of [-4.2, -2.2, -.2, 1.8]) for (const z of [-1.6, 1.6]) K.b(panelM, x - .55, x + .55, D.h - .03, D.h, z - .28, z + .28, .004);
  K.b(part, -2.5, -2.44, .05, 1.1, -3.0, -1.2, .01); K.b(partE, -2.51, -2.43, 1.1, 1.13, -3.0, -1.19, .008); K.plant(-2.47, 1.13, -1.55, 1.3, 31);
  // the back of the floor (seen in the reverse shot over Valérie's shoulder): a wall of shelves with binders and boxes, two more desks as plain blocks with lit monitors
  for (let r = 0; r < 4; r++) { K.b(desk, D.back + .02, D.back + .4, .3 + r * .55, .33 + r * .55, -2.9, 2.9, .006); for (let i = 0; i < 40; i++) if (hash(r * 13 + i) > .25) K.b(mat('binder' + (i + r) % 5, binderC[(i + r) % 5], .7), D.back + .06, D.back + .36, .33 + r * .55, .33 + r * .55 + .3 + .12 * hash(i * 3 + r), -2.85 + i * .143, -2.85 + i * .143 + .11, .006); }
  for (const z of [-1.9, 1.7]) { K.b(desk, -5.2, -4.4, .71, .74, z - .8, z + .8, .012); K.b(part, -4.35, -4.3, .05, 1.2, z - .9, z + .9, .01); K.b(dark, -4.9, -4.86, .86, 1.22, z - .3, z + .3, .012); K.b(panelMon, -4.855, -4.85, .88, 1.2, z - .28, z + .28, .002); K.b(chairM, -5.9, -5.5, .43, .5, z - .22, z + .22, .04); K.b(chairM, -6.0, -5.92, .52, 1.05, z - .2, z + .2, .04); }
  // wall clock on the +Z wall (hands are animated by the film)
  const CL = [1.0, 2.1, D.z1 - .02]; K.cyl(dark, .2, .2, .03, CL[0], CL[1], CL[2], 'z', 32); K.cyl(white, .18, .18, .032, CL[0], CL[1], CL[2], 'z', 32);
  const handM = new THREE.MeshBasicMaterial({ color: '#17181c' }), mk = (len, w) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, len).translate(0, len / 2 - .01, 0), handM), p = new THREE.Group(); p.add(m); p.position.set(CL[0], CL[1], CL[2] - .02); p.rotation.y = PI; g.add(p); return p; };
  const hMin = mk(.15, .012), hSec = mk(.16, .005);
  K.into(g);
  return { ...R, desks: [dV, dA, dB], screens, clock: { set(min, sec) { hMin.rotation.z = min * PI / 30; hSec.rotation.z = sec * PI / 30; }, at: R.at(...CL) }, sign: R.at(.2, 2.05, D.z0) };
}

// demo: ?m=sets/rooms&v=0 her living room · v=1 the anti-fraud floor · v=2 the floor from behind Valérie's chair
export async function demo(ctx) {
  const v = +(ctx.Q.get('v') || 0), R = v === 0 ? await salon(ctx) : await bureau(ctx); R.state();
  if (v) R.screens.forEach((s, i) => s.draw((c, w, h) => { c.fillStyle = '#e8eef2'; c.fillRect(0, 0, w, h); c.fillStyle = '#1f7580'; c.fillRect(0, 0, w, 50); c.fillStyle = '#c9d3da'; for (let j = 0; j < 6; j++) c.fillRect(30, 80 + j * 50, w - 60 - (j * 53 + i * 31) % 200, 22); }));
  const cams = [[[-3.9, 1.9, .6], [.9, .85, .1], 46], [[-3.6, 1.95, .5], [.9, .95, 0], 50], [[2.7, 1.7, 1.1], [.2, 1.0, -.3], 50]], c = cams[v];
  return { dur: 1, update() { ctx.setCam(R.at(...c[0]).toArray(), R.at(...c[1]).toArray(), c[2]); ctx.setFocus(4, { max: 0 }); } };
}