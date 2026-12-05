// sets/two_rooms.js: the house cut open like a doll's house (the +Z side is open to the camera): two rooms stacked.
//   UPPER room = TOKYO, pink morning: tatami with cloth borders, pink plaster, wooden posts and rails, a shoji sidelight, a window on the red-and-white tower and cherry blossom, a tokonoma niche (scroll, ikebana),
//     a low table with a tea set, cushions, a paper floor lamp, a chest with a bonsai, a paper pendant, a shelf with a daruma, a doorway at the right edge of the back wall (shoji leaf, a lit corridor behind).
//   LOWER room = NEW YORK, blue night: herringbone parquet, a back wall of real bricks, a blue sofa, a brass floor lamp with a glowing shade (warm pool on wall and floor), a radiator, steam pipes, a rug,
//     a bookshelf, a side table with a mug, a pizza box, a window with a venetian blind on a night skyline.
//   Between them a 0.3 m floor slab with joists and a cut edge; side walls, foundation, attic and a tiled roof around; a dark backdrop box behind everything.
// Units: metres, Y up. Local frame: x −2.2…2.2, back wall z = −1.5, open side z = +1.5; lower floor y = 0 (ceiling 2.47), slab 2.5…2.8, upper floor y = 2.8 (ceiling 5.3). World = ORIGIN + local.
// API
//   build(ctx, o) → { group, state(), update(t), set({ day, blind }), anchors, at(x, y, z) }      o.day (0), o.blind (.7)
//     state()          ctx.setState('rooms') + the room environment light + a house-sized shadow box. The 'rooms' sun comes from the right front; a brick wing wall right of the lower room
//                      (x 2.2…2.52, z 1.5…2.45, outside the three cameras) keeps it out of the night room. Call state() again after any other ctx.setState.
//     update(t)        petals drifting past the upper window, a breathing lamp (pure functions of t)
//     set({ day })     0…1 time passing: Tokyo morning → dusk, New York night → dawn (window backdrops, window lights, room ambience, lamp strength)
//     set({ blind })   0…1 venetian blind of the lower window: 0 closed slats, .45 slats open, .7 (default) lower 40 % clear, 1 pulled up
//     anchors (WORLD)  up / down: { spot [x, y, z], window [x, y, z] (centre of the opening), cal [x, y, z] (centre of the calendar's back), tag [x, y, z], floorY, calendar (the props/calendar.js object, with set) }
//                      slabY (centre of the slab), slab [y0, y1], doorway { spot (floor, in the opening), behind (floor, 0.55 m behind the wall: the doctor), centre, w, h },
//                      lamp [x, y, z] (the glowing shade), cam: { both, up, down } each [x, y, z, tx, ty, tz, fov]
//   demo(ctx): three 9:16 views, t = 0 both floors · 1 upper medium · 2 lower medium.  ?trday=0…1  ?trblind=0…1  ?trp=1 placeholder figures (1.8 m, 0.52 m head) at the two spots (scale check only)
// The room ambience is a shader patch on the set's materials (the indirect light is tinted by room: pink above the slab, night blue below); post and exposure are never touched.
import * as THREE from 'three';
import * as M from '../kit/mat.js';
import * as LT from '../kit/letter.js';
import * as LG from '../kit/light.js';
import * as CAL from '../props/calendar.js';
import * as P from './two_rooms_kit.js';
const { G, rng } = M, { PI, TAU, C, tn } = P;

export const ORIGIN = new THREE.Vector3(0, 0, -6000);
export const DIM = { x: 2.2, zb: -1.5, zf: 1.5, t: .22, up: 2.8, slab: [2.5, 2.8], win: { x0: -1.8, x1: -.6, y0: 1.0, y1: 2.0 }, cal: [1.0, 1.55], door: { x0: 1.45, x1: 2.15, h: 1.85 }, spot: [0, 0, -.6] };
export const CAMS = { both: [.3, 2.7, 9.2, 0, 2.65, 0, 40], up: [.9, 4.2, 3.4, .4, 4.25, -1.2, 42], down: [-.9, 1.3, 3.4, .3, 1.45, -1.2, 42] };
const X = DIM.x, ZB = DIM.zb, ZF = DIM.zf, T = DIM.t, U0 = DIM.up, W = DIM.win, up = y => U0 + y;
const lerp = (a, b, t) => a + (b - a) * t, lerp3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)], cl = x => Math.min(1, Math.max(0, x)), sst = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); };

// room ambience: the indirect light of every set material is tinted by room (uniforms U.up / U.dn, blend across the slab); only inside the house (30 m around ORIGIN)
function roomTint(root, U) {
  const patch = m => { if (!m || !m.isMeshStandardMaterial || m.userData.trTint) return; m.userData.trTint = true; const prev = m.onBeforeCompile, pk = m.customProgramCacheKey();
    m.onBeforeCompile = (sh, r) => { if (prev) prev.call(m, sh, r); sh.uniforms.uTRup = U.up; sh.uniforms.uTRdn = U.dn; sh.uniforms.uTRo = U.o;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vTRw;')
        .replace('#include <project_vertex>', '#include <project_vertex>\n{ vec4 trw = vec4(transformed, 1.);\n#ifdef USE_INSTANCING\ntrw = instanceMatrix * trw;\n#endif\nvTRw = (modelMatrix * trw).xyz; }');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vTRw; uniform vec3 uTRup, uTRdn, uTRo;')
        .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n{ vec3 trD = vTRw - uTRo; vec3 trT = mix(uTRdn, uTRup, smoothstep(2.46, 2.54, trD.y)); if (abs(trD.z) > 30. || abs(trD.x) > 30.) trT = vec3(1.); reflectedLight.indirectDiffuse *= trT; reflectedLight.indirectSpecular *= trT; }'); };
    m.customProgramCacheKey = () => pk + '|trTint'; m.needsUpdate = true; };
  root.traverse(o => { if (o.isMesh) (Array.isArray(o.material) ? o.material : [o.material]).forEach(patch); });
}
// environment light of the rooms: a soft neutral box (ceiling brightest, camera side darkest); the colour of each room comes from roomTint and the lamps
function roomEnv(ctx) {
  const es = new THREE.Scene(), bm = v => new THREE.MeshBasicMaterial({ color: new THREE.Color(v, v * .98, v * .96), side: THREE.BackSide });
  const box = new THREE.Mesh(new THREE.BoxGeometry(6, 5, 5), [bm(.92), bm(.92), bm(1.2), bm(.62), bm(.72), bm(1.02)]); es.add(box);
  const t = ctx.pmrem.fromScene(es, 0, .05, 50).texture; box.geometry.dispose(); return t;
}

export async function build(ctx, o = {}) {
  const T0 = performance.now(), g = new THREE.Group(); g.name = 'two_rooms'; g.position.copy(ORIGIN); ctx.scene.add(g);
  let ML = null; for (const p of ['../../../engine/materials/lib.js', '../materials/lib.js']) { try { ML = await import(p); break; } catch (e) { ML = null; } }
  const MT = P.mats(ctx, ML), K = P.kit(), R = rng(606);
  const basic = (map, k = 1) => new THREE.MeshBasicMaterial({ map, color: new THREE.Color(k, k, k) }), pic = map => new THREE.MeshStandardMaterial({ map, roughness: .8, envMapIntensity: .6 });
  const TW = '#c9b094', TWd = '#b0957a', PK = '#e3b6b0', PKl = '#ecc9c3', wx = (W.x0 + W.x1) / 2;

  // ═══ shell ═══════════════════════════════════════════════════════════════════════════════════════════════════════════
  // foundation, lower floor (herringbone parquet), skirting
  K.b(MT.concrete, -X - T, X + T, -.6, -.05, ZB - T, ZF, '#bdb6ab', .012); K.b(MT.flat, -X - T, X + T, -.085, -.05, ZB - T, ZF + .004, '#5a534c', .004);
  K.b(MT.parquet, -X, X, -.05, 0, ZB, ZF, null, .002); K.b(MT.wood, -X, X, 0, .1, ZB, ZB + .018, '#6b4a36', .005);
  // lower back wall: a mortar shell with the window opening, real bricks in front of it (running bond, a tone per brick)
  { const mo = '#9d9488', z0 = ZB - T, z1 = ZB - .03; K.b(MT.flat, -X - T, W.x0, 0, 2.5, z0, z1, mo, .002); K.b(MT.flat, W.x1, X + T, 0, 2.5, z0, z1, mo, .002); K.b(MT.flat, W.x0, W.x1, 0, W.y0, z0, z1, mo, .002); K.b(MT.flat, W.x0, W.x1, W.y1, 2.5, z0, z1, mo, .002);
    const BL = .215, BH = .065, PT = .075, TON = ['#a2543f', '#8f4634', '#b0634a', '#9a4c3a', '#7e3f31', '#b56c52', '#a55a48'];
    const brick = (a, b, y) => { if (b - a < .035) return; const k = .86 + R() * .26, dz = R() * .007; K.add(MT.brick, G.rbox(b - a, BH, .05, .005, 1).translate((a + b) / 2, y, ZB - .025 + dz), tn(TON[Math.floor(R() * TON.length)], k)); };
    for (let j = 0; j * PT < 2.47; j++) { const y = j * PT + BH / 2 + .004, inWin = y > W.y0 - .01 && y < W.y1 + .01; for (let x = -X - (j % 2 ? BL / 2 + .005 : 0); x < X; x += BL + .01) { const a = Math.max(-X, x), b = Math.min(X, x + BL);
        if (!inWin || b <= W.x0 || a >= W.x1) brick(a, b, y); else { if (a < W.x0) brick(a, W.x0, y); if (b > W.x1) brick(W.x1, b, y); } } } }
  // lower side walls (brick), the wing wall that keeps the sun out of the night room, exposed ceiling beams
  K.b(MT.brickTex, -X - T, -X, 0, 2.5, ZB - T, ZF, null, .004); K.b(MT.brickTex, X, X + T, 0, 2.5, ZB - T, ZF, null, .004);
  K.b(MT.brickTex, X, X + T + .1, -.6, 2.8, ZF, ZF + .95, null, .006); K.b(MT.concrete, X - .02, X + T + .12, 2.8, 2.86, ZF - .0, ZF + .97, '#c9c2b6', .01);
  for (const z of [-.78, .14, 1.06]) K.b(MT.timber, -X, X, 2.33, 2.47, z - .06, z + .06, '#6e4c36', .008);
  // slab: ceiling board, dark cavity, joists with their cut ends, sub-floor boards
  K.b(MT.flat, -X - T, X + T, 2.47, 2.5, ZB - T, ZF, '#ece7dc', .003); K.b(MT.flat, -X - T, X + T, 2.5, 2.72, ZB - T, ZF - .07, '#4d4038', .003);
  for (let i = 0, x = -2.32; x < 2.4; x += .4, i++) K.b(MT.timber, x - .035, x + .035, 2.5, 2.72, ZB - T, ZF, tn('#c39a6c', .9 + (i % 3) * .08), .005);
  K.b(MT.wood, -X - T, X + T, 2.72, 2.75, ZB - T, ZF, '#f0dcc0', .004, true);
  // tatami: three rows of mats (2 / half-1-half / 2), dark green cloth borders along the long edges
  for (const [z0, z1, xs] of [[ZB, -.5, [-X, 0, X]], [-.5, .5, [-X, -1.1, 1.1, X]], [.5, ZF, [-X, 0, X]]]) for (let i = 0; i < xs.length - 1; i++) { const k = .95 + R() * .1;
    K.b(MT.tatami, xs[i] + .003, xs[i + 1] - .003, 2.75, U0, z0 + .003, z1 - .003, tn('#ffffff', k), .004);
    for (const [a, b] of [[z0 + .003, z0 + .036], [z1 - .036, z1 - .003]]) K.b(MT.cloth, xs[i] + .003, xs[i + 1] - .003, 2.752, U0 + .0015, a, b, '#2c3a32', .003); }
  // upper back wall: pink plaster with the window, the tokonoma niche and the doorway; posts, rails, cornice
  { const pl = (x0, x1, y0, y1, col = PK) => K.b(MT.plaster, x0, x1, up(y0), up(y1), ZB - T, ZB, col, .003), D = DIM.door;
    pl(-X - T, W.x0, 0, 2); pl(W.x0, W.x1, 0, W.y0); pl(W.x1, -.45, 0, 2); pl(-.45, .55, 1.93, 2); pl(.55, D.x0, 0, 2); pl(D.x1, X + T, 0, 2); pl(-X - T, X + T, 2, 2.5, PKl);
    for (const x of [-.55, .6, 1.4]) K.b(MT.timber, x - .05, x + .05, up(0), up(2.5), ZB, ZB + .035, TW, .006);
    K.b(MT.timber, -X, -X + .06, up(0), up(2.5), ZB, ZB + .035, TW, .006); K.b(MT.timber, D.x1 - .02, X, up(0), up(2.5), ZB - T, ZB + .035, TW, .006);
    K.b(MT.timber, -X, X, up(2.0), up(2.09), ZB, ZB + .048, TWd, .006); K.b(MT.timber, -X, X, up(2.44), up(2.5), ZB, ZB + .04, TWd, .006); K.b(MT.timber, -X, D.x0 - .05, up(0), up(.05), ZB, ZB + .02, TWd, .004);
    // ranma (lattice transom) over the door, the door's shoji leaf slid into the wall, threshold
    K.b(MT.wood, D.x0, D.x1, up(D.h), up(2), ZB - .14, ZB - .04, '#5c3e2c', .004); for (let i = 0; i < 9; i++) { const x = D.x0 + .05 + i * .075; K.b(MT.timber, x - .009, x + .009, up(D.h + .02), up(1.98), ZB - .04, ZB - .012, '#c9a070', .003); }
    K.b(MT.timber, D.x0, D.x1, up(D.h - .04), up(D.h + .02), ZB - T, ZB + .03, TW, .005); K.b(MT.wood, D.x0, D.x1, up(-.05), up(.004), ZB - T, ZB + .0, '#b08a62', .003);
    P.shoji(K, MT, .8, D.x0 + .12, up(.004), up(D.h - .04), ZB - .11, { nx: 3, ny: 6, kick: .45, col: TW });
    // corridor behind the door (closed box, wainscot, a small paper lantern)
    const cz = ZB - 1.15; K.b(MT.wood, 1.25, X + T + .05, up(-.05), up(0), cz, ZB - T, '#a9825c', .003); K.b(MT.plaster, 1.25, X + T + .05, up(0), up(2.1), cz - .05, cz, '#dcc4a2', .003); K.b(MT.plaster, 1.2, 1.25, up(0), up(2.1), cz, ZB - T, '#d2b996', .003);
    K.b(MT.plaster, X + T, X + T + .05, up(0), up(2.1), cz, ZB - T, '#d2b996', .003); K.b(MT.wood, 1.25, X + T, up(2.0), up(2.1), cz, ZB - T, '#8a6648', .003); K.b(MT.wood, 1.25, X + T, up(0), up(.85), cz, cz + .02, '#8a6244', .004); K.b(MT.timber, 1.25, X + T, up(.85), up(.9), cz, cz + .035, TWd, .004);
    P.pendant(K.sub(1.72, up(2.0), cz + .5), MT, .16, .11);
    // tokonoma: raised lacquer floor, clay back wall, lintel, the scroll, the ikebana
    const nz = ZB - .42; K.b(MT.gloss, -.45, .55, up(0), up(.12), nz, ZB + .025, '#4a2e22', .008); K.b(MT.plaster, -.5, .6, up(0), up(2), nz - .05, nz, '#cfb48c', .003); K.b(MT.plaster, -.5, -.45, up(0), up(2), nz, ZB - T, '#c4a880', .003); K.b(MT.plaster, .55, .6, up(0), up(2), nz, ZB - T, '#c4a880', .003);
    K.b(MT.plaster, -.5, .6, up(1.93), up(2), nz, ZB - T, '#c4a880', .003); K.b(MT.timber, -.45, .55, up(1.85), up(1.93), ZB - .07, ZB + .03, TWd, .006);
    const sc = new THREE.Mesh(new THREE.PlaneGeometry(.3, 1.02), pic(P.scrollTex())); sc.position.set(-.1, up(1.2), nz + .012); sc.castShadow = true; g.add(sc);
    for (const y of [1.72, .68]) K.cyl(MT.wood, .012, .012, .35, -.1, up(y), nz + .014, '#3a2a22', 'x', 10); K.tube(MT.flat, [[-.22, up(1.72), nz + .014], [-.1, up(1.82), nz + .008], [.02, up(1.72), nz + .014]], .0025, '#3a2a22', 4);
    P.ikebana(K.sub(.3, up(.12), ZB - .2), MT); }
  // upper side walls with their cut posts; left: four shoji leaves, right: sliding closet doors (fusuma) with round pulls
  for (const s of [-1, 1]) { const a = s < 0 ? -X - T : X, b = a + T; K.b(MT.plaster, a, b, up(0), up(2.5), ZB - T, ZF - .12, PK, .003); K.b(MT.timber, a, b, up(-.05), up(2.5), ZF - .12, ZF, TW, .006);
    K.b(MT.timber, s * X - (s > 0 ? .045 : 0), s * X + (s < 0 ? .045 : 0), up(2), up(2.09), ZB, ZF - .12, TWd, .005); K.b(MT.timber, s * X - (s > 0 ? .03 : 0), s * X + (s < 0 ? .03 : 0), up(0), up(2.5), -.05, .05, TW, .005); }
  { const kl = K.sub(-X, U0, 0, PI / 2), kr = K.sub(X, U0, 0, -PI / 2); for (let i = 0; i < 4; i++) P.shoji(kl, MT, -1.34 + i * .67, -1.34 + (i + 1) * .67, .0, 2.0, .014 + (i % 2) * .02, { nx: 3, ny: 6, kick: .36, col: TW });
    for (let i = 0; i < 3; i++) { const x0 = -1.3 + i * .8, x1 = x0 + .8, z = .012 + (i % 2) * .02; kr.b(MT.flat, x0, x1, 0, 2.0, z - .01, z + .01, i % 2 ? '#e9dccb' : '#e2d3c0', .004); for (const xx of [x0, x1 - .02]) kr.b(MT.gloss, xx, xx + .02, 0, 2, z - .013, z + .013, '#2e2622', .003);
      kr.cyl(MT.metal, .03, .03, .008, i % 2 ? x0 + .09 : x1 - .09, .95, z + .012, '#3a3430', 'z', 16); } }
  // upper ceiling (boards and battens), attic joists with cut ends, attic floor; roof wedge with tile ribs
  K.b(MT.wood, -X - T, X + T, up(2.5), up(2.53), ZB - T, ZF, '#f2e0c4', .003, true); for (let x = -1.98; x < 2.1; x += .44) K.b(MT.timber, x - .018, x + .018, up(2.47), up(2.5), ZB, ZF, TWd, .004);
  K.b(MT.timber, -X, X, up(2.36), up(2.5), -.07, .07, TW, .008);
  K.b(MT.flat, -X - T, X + T, up(2.53), up(2.74), ZB - T, ZF - .07, '#4d4038', .003); for (let i = 0, x = -2.32; x < 2.4; x += .4, i++) K.b(MT.timber, x - .035, x + .035, up(2.53), up(2.74), ZB - T, ZF + .1, tn('#b98e62', .9 + (i % 3) * .08), .005);
  K.b(MT.wood, -X - T, X + T, up(2.74), up(2.8), ZB - T, ZF + .1, '#e2caa4', .004, true);
  { const y0 = up(2.8), z0 = ZF + .42, z1 = ZB - T - .12, rise = 1.25, wdt = 2 * (X + T) + .3, s = new THREE.Shape(); s.moveTo(ZF + .1, y0); s.lineTo(z1 + .1, y0); s.lineTo(z1 + .1, y0 + rise - .12); s.closePath();
    K.add(MT.plaster, G.boxUV(new THREE.ExtrudeGeometry(s, { depth: wdt - .3, bevelEnabled: false }).rotateY(-PI / 2).translate((wdt - .3) / 2, 0, 0)), '#d9c2ae');
    const len = Math.hypot(z0 - z1, rise), th = Math.atan2(rise, z0 - z1), cy = y0 + rise / 2 + .02, cz = (z0 + z1) / 2, sl = ge => ge.rotateX(th).translate(0, cy, cz);
    K.add(MT.gloss, sl(G.rbox(wdt, .06, len, .01, 1)), '#565d68'); for (let i = 0, x = -wdt / 2 + .1; x < wdt / 2; x += .2, i++) K.add(MT.gloss, sl(new THREE.CylinderGeometry(.055, .055, len, 10).rotateX(PI / 2).translate(x, .04, 0)), tn('#687080', .88 + (i % 3) * .08));
    for (let i = 0; i < 12; i++) K.add(MT.gloss, sl(G.rbox(wdt, .03, .05, .008, 1).translate(0, .035, -len / 2 + .16 + i * (len - .2) / 12)), '#4c525c'); }

  // ═══ windows ═════════════════════════════════════════════════════════════════════════════════════════════════════════
  // painted views 1.1 m behind the glass; a second plane fades the other time of day in (set({ day }))
  const view = (mapA, mapB, y, kA, kB) => { const ge = new THREE.PlaneGeometry(3.2, 2.2), a = new THREE.Mesh(ge, basic(mapA, kA)), b = new THREE.Mesh(ge, ctx.keepAlpha(new THREE.MeshBasicMaterial({ map: mapB, color: new THREE.Color(kB, kB, kB), transparent: true, opacity: 0, depthWrite: false })));
    a.position.set(-1.4, y, -2.6); b.position.set(-1.4, y, -2.595); b.renderOrder = 1; b.visible = false; g.add(a, b);
    // closed box between the wall and the view, so no camera angle shows the backdrop past its edge
    for (const [x0, x1, y0, y1] of [[-3.0, -2.98, y - 1.1, y + 1.1], [-.56, -.54, y - 1.1, y + 1.1], [-3, -.54, y + 1.08, y + 1.1], [-3, -.54, y - 1.1, y - 1.08]]) K.b(MT.flat, x0, x1, y0, y1, -2.6, ZB - T, '#1c1a22', .002); return { a, b }; };
  const vT = view(P.tokyoView(false), P.tokyoView(true), 4.3, 1.08, 1.1), vN = view(P.nyView(false), P.nyView(true), 1.5, 1.5, 1.35);
  // upper window: timber casing, sill, a sash with one upright and one cross bar, glass
  { const y0 = up(W.y0), y1 = up(W.y1), c = TW; K.b(MT.timber, W.x0 - .06, W.x0, y0 - .05, y1 + .06, ZB - .02, ZB + .04, c, .006); K.b(MT.timber, W.x1, W.x1 + .06, y0 - .05, y1 + .06, ZB - .02, ZB + .04, c, .006); K.b(MT.timber, W.x0 - .06, W.x1 + .06, y1, y1 + .06, ZB - .02, ZB + .04, c, .006);
    K.b(MT.timber, W.x0 - .09, W.x1 + .09, y0 - .05, y0, ZB - T, ZB + .09, tn(c, 1.08), .008);
    const z = ZB - .12; for (const [a, b, e, f] of [[W.x0, W.x0 + .035, y0, y1], [W.x1 - .035, W.x1, y0, y1], [W.x0, W.x1, y1 - .035, y1], [W.x0, W.x1, y0, y0 + .035], [wx - .012, wx + .012, y0, y1], [W.x0, W.x1, (y0 + y1) / 2 - .012, (y0 + y1) / 2 + .012]]) K.b(MT.timber, a, b, e, f, z - .02, z + .02, tn(c, .92), .004); }
  // lower window: white casing and sill, a double-hung sash, glass; the venetian blind is built below
  { const c = '#e9e4da', y0 = W.y0, y1 = W.y1; K.b(MT.gloss, W.x0 - .08, W.x0, y0 - .03, y1 + .09, ZB - .01, ZB + .035, c, .008); K.b(MT.gloss, W.x1, W.x1 + .08, y0 - .03, y1 + .09, ZB - .01, ZB + .035, c, .008); K.b(MT.gloss, W.x0 - .1, W.x1 + .1, y1, y1 + .09, ZB - .01, ZB + .045, c, .01);
    K.b(MT.gloss, W.x0 - .12, W.x1 + .12, y0 - .05, y0, ZB - T, ZB + .1, c, .01); K.b(MT.gloss, W.x0 - .08, W.x1 + .08, y0 - .13, y0 - .05, ZB - .01, ZB + .03, tn(c, .93), .008);
    const z = ZB - .14; for (const [a, b, e, f] of [[W.x0, W.x0 + .04, y0, y1], [W.x1 - .04, W.x1, y0, y1], [W.x0, W.x1, y1 - .04, y1], [W.x0, W.x1, y0, y0 + .05], [W.x0, W.x1, (y0 + y1) / 2 - .022, (y0 + y1) / 2 + .022], [wx - .01, wx + .01, y0, y1]]) K.b(MT.gloss, a, b, e, f, z - .022, z + .022, tn(c, .96), .005);
    for (const [a, b, e, f] of [[W.x0, W.x0 + .012, y0, y1], [W.x1 - .012, W.x1, y0, y1], [W.x0, W.x1, y1 - .012, y1]]) K.b(MT.gloss, a, b, e, f, ZB - T, ZB - .01, c, .003); }
  if (MT.glass) for (const y of [W.y0, up(W.y0)]) { const gl = new THREE.Mesh(new THREE.PlaneGeometry(W.x1 - W.x0, W.y1 - W.y0), MT.glass); gl.position.set(wx, y + (W.y1 - W.y0) / 2, ZB - .15); gl.renderOrder = 2; g.add(gl); }
  // venetian blind: head rail, 31 slats (instanced), bottom rail, two cords
  const NS = 31, slatM = new THREE.MeshStandardMaterial({ color: C('#e6e1d6'), roughness: .5, side: THREE.DoubleSide }), blindZ = ZB - .055, BT = W.y1 - .05;
  const slats = new THREE.InstancedMesh(G.rbox(W.x1 - W.x0 - .05, .003, .027, .0012, 1), slatM, NS); slats.castShadow = slats.receiveShadow = true; slats.name = 'tr_blind'; slats.frustumCulled = false; g.add(slats);
  K.b(MT.gloss, W.x0 + .015, W.x1 - .015, W.y1 - .05, W.y1 - .012, blindZ - .02, blindZ + .02, '#dcd6ca', .005);
  const rail = G.mesh(G.rbox(W.x1 - W.x0 - .04, .016, .03, .004, 1), slatM, wx, 0, blindZ), cords = [-.38, .38].map(dx => { const m = G.mesh(new THREE.CylinderGeometry(.0015, .0015, 1, 5).translate(0, -.5, 0), slatM, wx + dx, BT, blindZ); g.add(m); return m; }); g.add(rail);
  const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), e4 = new THREE.Euler(), v4 = new THREE.Vector3(), ONE = new THREE.Vector3(1, 1, 1);
  const setBlind = k => { k = cl(k); const tilt = lerp(1.22, .1, sst(0, .45, k)), lift = sst(.45, 1, k), PT = .03, bot = lerp(W.y0 + .045, BT - .1, lift);
    for (let i = 0; i < NS; i++) { const y = Math.max(BT - .03 - i * PT, bot + (NS - 1 - i) * .0045); slats.setMatrixAt(i, m4.compose(v4.set(wx, y, blindZ), q4.setFromEuler(e4.set(tilt * (1 - lift * .9), 0, 0)), ONE)); }
    slats.instanceMatrix.needsUpdate = true; rail.position.y = bot - .016; cords.forEach(c => c.scale.y = BT - bot + .016); };

  // ═══ Tokyo room: dressing ════════════════════════════════════════════════════════════════════════════════════════════
  P.shoji(K, MT, -X + .06, W.x0 - .06, up(.05), up(2.0), ZB + .016, { nx: 2, ny: 8, kick: .42, col: TW });
  P.tansu(K.sub(-1.5, U0, ZB + .02), MT); P.bonsai(K.sub(-1.68, up(.742), ZB + .22), MT); K.lathe(MT.gloss, [[0, 0], [.03, 0], [.05, .05], [.04, .13], [.018, .16], [.024, .19], [0, .19]], -1.26, up(.742), ZB + .2, '#e9e2d0', 20);
  P.andon(K.sub(-.82, U0, ZB + .3, .2), MT);
  P.lowTable(K.sub(.98, U0, -.78), MT); P.teaSet(K.sub(.98, up(.33), -.78, .25), MT);
  P.zabuton(K.sub(.98, U0, -.16, .12), MT, '#b3443e'); P.zabuton(K.sub(1.74, U0, -.62, -.2), MT, '#3f5179'); P.zabuton(K.sub(-.64, U0, -.42, .3), MT, '#7f9352');
  { const k = K.sub(-1.38, U0, .98, .15); P.zabuton(k, MT, '#3f5179'); P.zabuton(k.sub(.01, .085, 0, .2), MT, '#d9c9a8'); P.zabuton(k.sub(-.01, .17, .01, -.15), MT, '#b3443e'); }
  P.hibachi(K.sub(1.32, U0, .86), MT);
  P.pendant(K.sub(-.7, up(2.47), .2), MT, .42, .21);
  // shelf over the calendar: daruma and a small vase with a twig
  K.b(MT.wood, .66, 1.34, up(2.2), up(2.226), ZB, ZB + .17, '#8a5a3c', .006); for (const x of [.74, 1.26]) K.b(MT.wood, x - .012, x + .012, up(2.1), up(2.2), ZB, ZB + .11, '#7a4e34', .005);
  P.daruma(K.sub(.84, up(2.226), ZB + .09), MT, 1.05); K.lathe(MT.gloss, [[0, 0], [.025, 0], [.04, .04], [.03, .1], [.014, .12], [.02, .14], [0, .14]], 1.17, up(2.226), ZB + .09, '#4a6f8a', 18); K.tube(MT.flat, [[1.17, up(2.36), ZB + .09], [1.2, up(2.42), ZB + .09], [1.19, up(2.46), ZB + .1]], .004, '#4a3628', 5);

  // ═══ New York room: dressing ═════════════════════════════════════════════════════════════════════════════════════════
  P.sofa(K.sub(-1.32, 0, ZB + .03), MT);
  const LAMP = [-.38, 0, -1.0], shadeY = P.floorLamp(K.sub(...LAMP), MT);
  P.radiator(K.sub(.14, 0, ZB + .1), MT, 8);
  // steam pipes: a riser beside the radiator and a run under the ceiling, with collars and brackets
  { const pc = '#d9d2c2', px = .62, pz = ZB + .06; K.cyl(MT.gloss, .022, .022, 2.33, px, 1.165, pz, pc, 'y', 12); K.cyl(MT.gloss, .028, .028, 4.4, 0, 2.3, pz, pc, 'x', 12); K.sph(MT.gloss, .034, px, 2.3, pz, tn(pc, .9), 1, 1, 1, 12);
    for (const y of [.02, 1.2]) K.cyl(MT.gloss, .034, .034, .03, px, y, pz, tn(pc, .85), 'y', 12); for (const x of [-1.9, -.9, 1.5]) { K.cyl(MT.metal, .036, .036, .02, x, 2.3, pz, '#6a655c', 'x', 12); K.b(MT.metal, x - .008, x + .008, 2.3, 2.47, pz - .008, pz + .008, '#6a655c', .003); }
    K.add(MT.metal, new THREE.TorusGeometry(.045, .007, 6, 16).translate(px, .62, pz + .05), '#4a4640'); K.cyl(MT.metal, .008, .008, .05, px, .62, pz + .025, '#55504a', 'z', 8); }
  const stT = P.sideTable(K.sub(1.0, 0, -1.14), MT); P.mug(K.sub(1.06, stT, -1.1, .8), MT); K.b(MT.flat, .84, .98, stT, stT + .012, -1.27, -1.09, '#e9e2d2', .003); K.b(MT.flat, .85, .99, stT + .012, stT + .03, -1.26, -1.1, '#3f5f8e', .004);
  P.bookshelf(K.sub(1.8, 0, ZB + .02), MT); P.plant(K.sub(1.62, 1.648, ZB + .16), MT, { h: .42, r: .075, seed: 4 }); K.sph(MT.gloss, .07, 1.98, 1.76, ZB + .16, '#4a7a9a', 1, 1, 1, 18); K.lathe(MT.wood, [[0, 0], [.05, 0], [.04, .02], [.012, .03], [.012, .05], [0, .05]], 1.98, 1.648, ZB + .16, '#5a3a28', 14);
  P.frame(K.sub(.14, 2.0, ZB + .004), MT, pic(P.posterTex(1)), .46, .56);
  // rug with fringes, the pizza box and a book stack on the floor, a big plant at the front right
  K.b(MT.cloth, -1.25, .95, 0, .012, -.9, .8, '#7a3f44', .005); { const r = new THREE.Mesh(new THREE.PlaneGeometry(2.16, 1.66).rotateX(-PI / 2), pic(P.rugTex())); r.position.set(-.15, .0128, -.05); r.receiveShadow = true; g.add(r); }
  for (let i = 0; i < 28; i++) for (const s of [-1, 1]) K.b(MT.cloth, s > 0 ? .95 : -1.31, s > 0 ? 1.01 : -1.25, .001, .007, -.87 + i * .06, -.855 + i * .06, '#d9ceb4', .002);
  P.pizzaBox(K.sub(-.78, .012, .42, .35), MT, pic(P.pizzaTex()));
  { const k = K.sub(-1.42, 0, .98, .3), h = P.bookStack(k, MT, 5, 3); P.mug(k.sub(.02, h, 0, 2.2), MT, '#c0553a', '#f1ede4'); }
  P.plant(K.sub(1.45, 0, 1.02), MT, { h: .8, r: .15, kind: 'broad', seed: 2 });
  // side walls: two shelves with books (left), a framed poster and coat hooks with a scarf (right)
  { const kl = K.sub(-X, 0, 0, PI / 2), kr = K.sub(X, 0, 0, -PI / 2), Rb = rng(77), COL = ['#a8483c', '#3f5f8e', '#d9b25a', '#4f7a5c', '#e6dcc6'];
    for (const y of [1.25, 1.68]) { kl.b(MT.wood, -.75, .25, y, y + .03, 0, .2, '#7a5236', .006); for (const x of [-.6, .1]) kl.b(MT.metal, x - .01, x + .01, y - .12, y, 0, .14, '#3a3632', .004); for (let x = -.7; x < .1; ) { const w = .025 + Rb() * .03, h = .17 + Rb() * .08; kl.b(MT.flat, x, x + w, y + .03, y + .03 + h, .03, .18, COL[Math.floor(Rb() * 5)], .004); x += w + .003; } }
    P.frame(kr.sub(.1, 1.55, .004), MT, pic(P.posterTex(2)), .6, .8); kr.b(MT.wood, -1.0, -.5, 1.62, 1.7, 0, .02, '#7a5236', .005); for (const x of [-.9, -.75, -.6]) kr.cyl(MT.metal, .008, .008, .07, x, 1.66, .05, '#b08a4a', 'z', 8); kr.b(MT.cloth, -.95, -.86, 1.0, 1.66, .03, .07, '#c0553a', .02); }

  // ═══ calendars and their tags ════════════════════════════════════════════════════════════════════════════════════════
  const [cx, cy] = DIM.cal, calU = await CAL.build(ctx, { kind: 'wall', col: '#d8323a', n: 10 }), calD = await CAL.build(ctx, { kind: 'wall', col: '#2f5fc4', n: 10 });
  calU.group.position.set(cx, up(cy), ZB + .003); calD.group.position.set(cx, cy, ZB + .01); g.add(calU.group, calD.group);
  const tagY = cy - .375 - .12, tag = (y, z, seed) => { const m = G.mesh(G.rbox(.22, .12, .004, .0015, 1), pic(P.tagTex(seed)), cx, y, z, 0, 0, seed % 2 ? .035 : -.03); g.add(m); K.sph(MT.metal, .008, cx, y + .048, z + .004, seed % 2 ? '#c8323a' : '#3f5fc4', 1, 1, .6, 10); return m; };
  tag(up(tagY), ZB + .004, 1); tag(tagY, ZB + .011, 2);

  K.into(g, 'tr');

  // ═══ backdrop: a dark soft box around the house (plum at the top, near black at the bottom) ══════════════════════════
  { const ge = new THREE.BoxGeometry(44, 26, 40, 1, 8, 1), p = ge.attributes.position, col = new Float32Array(p.count * 3), a = C('#0c0a14'), b = C('#2a2038'); for (let i = 0; i < p.count; i++) { const k = cl((p.getY(i) + 13) / 26), c = a.clone().lerp(b, k); col.set([c.r, c.g, c.b], i * 3); }
    ge.setAttribute('color', new THREE.BufferAttribute(col, 3)); const m = new THREE.Mesh(ge, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false })); m.position.set(0, 12.4, 4); m.name = 'tr_backdrop'; g.add(m); }

  // ═══ lights ══════════════════════════════════════════════════════════════════════════════════════════════════════════
  const pl = (x, y, z, dist) => { const l = new THREE.PointLight(0xffffff, 1, dist, 2); l.position.set(x, y, z); l.castShadow = false; g.add(l); return l; };
  const lampL = pl(LAMP[0] + .05, shadeY - .12, LAMP[2] + .3, 4.6), lampF = pl(-.1, 1.5, .4, 5.2), winD = pl(wx, 1.55, ZB + .55, 3.4), winU = pl(wx, up(1.6), ZB + .7, 3.6), penU = pl(-.7, up(1.7), .2, 3.2), corr = pl(1.72, up(1.5), ZB - .6, 2.4), andL = pl(-.82, up(.45), ZB + .5, 1.6);
  // light falling in through the upper window (a soft beam, kit/light.js)
  const beam = LG.beam(ctx, { quad: [[W.x0, up(W.y0)], [W.x1, up(W.y0)], [W.x1, up(W.y1)], [W.x0, up(W.y1)]].map(([x, y]) => new THREE.Vector3(x + .04 * Math.sign(wx - x), y, ZB + .02)), travel: new THREE.Vector3(.22, -.5, .84).normalize(), len: 2.3, col: [1, .8, .78], k: .2, soft: .4, fade: .1 }); g.add(beam.mesh);
  // petals drifting past the upper window (between the glass and the painted view)
  const NP = 16, petals = new THREE.InstancedMesh(new THREE.PlaneGeometry(.034, .026), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 1.05, 1.2), side: THREE.DoubleSide }), NP), PR = rng(404), PS = [...Array(NP)].map(() => [PR(), PR(), PR(), PR(), PR()]); petals.frustumCulled = false; petals.name = 'tr_petals'; g.add(petals);

  const U = { up: { value: new THREE.Color(1, 1, 1) }, dn: { value: new THREE.Color(1, 1, 1) }, o: { value: ORIGIN.clone() } };
  roomTint(g, U);
  const env = roomEnv(ctx); ctx.envs.rooms = env;
  let day = 0, tNow = 0;
  const setDay = d => { day = d = cl(d);
    U.up.value.setRGB(...lerp3([1.0, .86, .85], [.60, .47, .58], d)); U.dn.value.setRGB(...lerp3([.19, .28, .64], [.74, .70, .80], d));
    vT.b.material.opacity = d; vT.b.visible = d > .002; vN.b.material.opacity = d; vN.b.visible = d > .002;
    winU.color.setRGB(...lerp3([1, .80, .78], [1, .52, .36], d)); winU.intensity = lerp(3.4, 1.7, d); beam.set(lerp(.2, .09, d), lerp3([1, .8, .78], [1, .55, .35], d));
    winD.color.setRGB(...lerp3([.36, .5, 1], [1, .78, .66], d)); winD.intensity = lerp(2.4, 3.0, d);
    penU.color.setRGB(1, .74, .46); penU.intensity = lerp(.5, 1.6, d); andL.color.setRGB(1, .7, .4); andL.intensity = lerp(.25, .7, d); corr.color.setRGB(1, .76, .5); corr.intensity = lerp(1.1, 1.5, d);
    MT.shoji.emissiveIntensity = lerp(.42, .2, d); MT.lantern.emissiveIntensity = lerp(1.3, 2.1, d); MT.shade.emissiveIntensity = lerp(1.9, 1.2, d);
    lampL.color.setRGB(1, .62, .30); lampF.color.setRGB(1, .66, .36); api.update(tNow); };

  const at = (x = 0, y = 0, z = 0) => [ORIGIN.x + x, ORIGIN.y + y, ORIGIN.z + z], wc = c => [...at(c[0], c[1], c[2]), ...at(c[3], c[4], c[5]), c[6]], D = DIM.door, S = DIM.spot;
  const room = (y, cal) => ({ spot: at(S[0], y, S[2]), window: at(wx, y + (W.y0 + W.y1) / 2, ZB), cal: at(cx, y + cy, cal.group.position.z), tag: at(cx, y + tagY, ZB + .012), floorY: ORIGIN.y + y, calendar: cal });
  const SHC = [0, 2.6, .3];
  const api = { group: g, at, env,
    anchors: { up: room(U0, calU), down: room(0, calD), slabY: ORIGIN.y + 2.65, slab: [ORIGIN.y + 2.5, ORIGIN.y + 2.8],
      doorway: { spot: at((D.x0 + D.x1) / 2, U0, ZB - .1), behind: at((D.x0 + D.x1) / 2, U0, ZB - T - .55), centre: at((D.x0 + D.x1) / 2, up(D.h / 2), ZB), w: D.x1 - D.x0, h: D.h },
      lamp: at(LAMP[0], shadeY, LAMP[2]), cam: { both: wc(CAMS.both), up: wc(CAMS.up), down: wc(CAMS.down) } },
    set(p = {}) { if (p.blind !== undefined) setBlind(p.blind); if (p.day !== undefined) setDay(p.day); },
    update(t = 0) { tNow = t; const fl = 1 + .018 * Math.sin(t * 6.1) + .012 * Math.sin(t * 13.7 + 1), k = lerp(1, .5, day); lampL.intensity = 2.6 * k * fl; lampF.intensity = .75 * k * fl;
      for (let i = 0; i < NP; i++) { const s = PS[i], u = (s[0] + t * .045 * (.6 + s[1])) % 1, v = (s[2] + t * .07 * (.6 + s[3])) % 1;
        petals.setMatrixAt(i, m4.compose(v4.set(wx + (u - .5) * 1.9 + Math.sin(t * .9 + i) * .05, up(2.25) - v * 1.5, ZB - T - .12 - s[4] * .6), q4.setFromEuler(e4.set(t * (1 + s[1]) + i, t * .7 * (1 + s[3]) + i * 2, i)), ONE)); }
      petals.instanceMatrix.needsUpdate = true; },
    // 'rooms' light state + room environment + a shadow map that covers only the house (about 1.3 mm per texel at 8192)
    state() { ctx.envs.rooms = env; ctx.setState('rooms', false, true); const s = ctx.sun, c = s.shadow.camera, h = 5.2, ctr = new THREE.Vector3(...at(...SHC)); ctx.setShadowCenter(ctr.x, ctr.z); s.target.position.copy(ctr); s.position.copy(ctx.sunDir).multiplyScalar(110).add(ctr);
      s.target.updateMatrixWorld(); s.updateMatrixWorld(); Object.assign(c, { left: -h, right: h, top: h, bottom: -h, near: 102, far: 118 }); c.updateProjectionMatrix(); s.shadow.bias = -.0004; s.shadow.normalBias = .008; } };
  setBlind(o.blind ?? .7); setDay(o.day ?? 0);
  api.buildMs = Math.round(performance.now() - T0); return api;
}

// demo: t = 0 both floors · 1 upper medium · 2 lower medium (the three check cameras of the brief)
export async function demo(ctx) {
  const k = await build(ctx, { day: +(ctx.Q.get('trday') || 0), blind: ctx.Q.has('trblind') ? +ctx.Q.get('trblind') : .7 }), A = k.anchors, V = [A.cam.both, A.cam.up, A.cam.down]; k.state();
  if (ctx.Q.get('trp') === '1') for (const r of [A.up, A.down]) { const f = new THREE.Group(), bm = c => new THREE.MeshBasicMaterial({ color: new THREE.Color(...c) });
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(.2, .5, 6, 16), bm(r === A.up ? [.8, .3, .32] : [.2, .3, .7])), head = new THREE.Mesh(new THREE.SphereGeometry(.26, 24, 16), bm([1.3, 1.3, 1.3])), legs = new THREE.Mesh(new THREE.BoxGeometry(.2, .6, .06), bm([.05, .05, .05]));
    body.position.y = 1.0; head.position.y = 1.54; legs.position.y = .3; f.add(body, head, legs); f.position.set(...r.spot); ctx.scene.add(f); }
  window.TWO_ROOMS_INFO = { buildMs: k.buildMs, anchors: JSON.parse(JSON.stringify({ ...A, up: { ...A.up, calendar: undefined }, down: { ...A.down, calendar: undefined } })) };
  return { dur: 3, update(t) { const i = Math.max(0, Math.min(2, Math.floor(t + 1e-6))), c = V[i]; k.update(t); ctx.setCam(c.slice(0, 3), c.slice(3, 6), c[6]); ctx.setFocus(i ? 4.6 : 10, { max: 0 }); } };
}
