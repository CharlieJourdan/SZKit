// sets/tokyo_street.js: a Japanese shopping street (shotengai) on a spring morning: two-storey wooden shop houses with tiled roofs, lattice fronts, noren, lanterns,
// a vending machine, potted plants, bicycles, utility poles with sagging cables, cherry trees in blossom, a red-and-white broadcast tower in the distance.
// Units: metres, Y up, y = 0 = road. Origin = the hook spot on the street centre line. The street runs toward −Z for 45 m (and 8 m toward +Z behind the camera),
// roadway 4.2 m between the house fronts (x = ±2.1); from z = −24 it bends gently to the right (centre line x = cxAt(z)) and ends in a cross row of houses at z ≈ −50.
// Sun (state 'tokyo'): from the left, slightly behind the camera, 30° high → the left fronts are in shade and a two-storey left row shades the whole road.
//   So the left side is open and low from z = 8 to −9.4 (a shrine garden: fence, hedge, torii, stone lanterns) and at z ≈ −20 (a tree lot): the sun lies on the road
//   and on the right fronts in the first 13 m, the rest of the street is in shade with a sun band.
// API
//   build(ctx, o) → { group, anchors, update(t), fg, views }   (the group is added to ctx.scene)   o.fg: false = no foreground lantern string, o.far: false = no tower/hills/far town
//     anchors (world): hero [-0.75, 0, 0] · board [0.95, 0, -0.35] (+ boardYaw, rotation.y for the calendar board) · bench [x, 0, z] (the tea bench at the soba shop, left)
//       walk(s) → [x, 0, z] street centre from z = −22 (s = 0) to z = 4 (s = 1) · tower [x, y, z] (top of the tower) · towerFoot · extras [[x, 0, z, yaw] × 3] (passers-by spots)
//       vending, cat, pole (foot of the near pole), fgLantern (the foreground lantern), eaveLantern (lantern on the garden gate at the left)
//     update(t): drifting petals, the nobori banner and the barber pole (pure functions of t)
//     fg: the foreground group (a lantern string across the street at z = 2; hide it with fg.visible = false)
//   assemble(ctx, o) → the same + sky: builds the set, world/sky_simple.js preset 'spring', sky.bake('tokyo'), ctx.setState('tokyo', false, true)
//   VIEWS: the film's three cameras with a shadow window each; demo(ctx): ?m=sets/tokyo_street, t = 0 hook frame, 1 pushed-in frame, 2 walk shot (with props/calendar.js at anchors.board)
//   cxAt(z): centre line of the street; STREET: layout constants.
// Note: the tower stands where the hook camera reads it (upper left, above the roofs): 330 m tall at about x = −22, z = −790 (at z = −420 its top would be outside the frame).
// Parts: sets/tokyo_street_kit.js (buckets, tile roofs, props, lettering), sets/tokyo_street_far.js (cherry trees, petals, tower, hills, far town). Seeded, no Math.random.
import * as THREE from 'three';
import * as M from '../kit/mat.js';
import * as LT from '../kit/letter.js';
import { rng } from '../core/util.js';
import * as K from './tokyo_street_kit.js';
import * as FAR from './tokyo_street_far.js';

const { C, T, at, box, cyl, sph, tube, beam, lathe, tileSlope, tint, PI, TAU, G, wpt } = K;
const WH = C('#ffffff'), I4 = new THREE.Matrix4();
export const STREET = { HALF: 2.1, Z0: 8, Z1: -45, BEND: -24, END: -50 };
export const cxAt = z => z > STREET.BEND ? 0 : .014 * (STREET.BEND - z) ** 2;
const dcx = z => z > STREET.BEND ? 0 : -.028 * (STREET.BEND - z);
// sky: preset 'spring' of world/sky_simple.js with this cover (≥ .42), cloud layout seed and drift. seed 1.3 (the preset's own) = a big white heap behind the tower;
// seed 5.1 = clear deep blue above the roofs with the heaps low (try with ?skySeed=5.1, or ?skyprobe=1 for hook frames t = 3, 4 with other layouts)
export const SKY = { cover: .44, seed: 1.3, drift: 0 };
export const VIEWS = [
  { pos: [-.2, 1.0, 4.3], look: [.25, 1.75, -.6], fov: 44, sh: { cx: .5, cz: -9, half: 24, dist: 120, near: 5, far: 230 } },
  { pos: [.35, 1.25, 2.3], look: [.95, 2.0, -.35], fov: 40, sh: { cx: 1, cz: -5, half: 16, dist: 120, near: 5, far: 230 } },
  { pos: [.4, 1.1, -3.0], look: [0, 1.2, -9], fov: 46, sh: { cx: .5, cz: -19, half: 26, dist: 120, near: 5, far: 230 } },
];

// frame of a house: side −1 = left row (front faces +x), +1 = right row; zNear = its end nearer to the camera; local x runs along the front, z out into the street
function sideFrame(side, zNear, w) {
  const zc = zNear - w / 2, m = dcx(zc), len = Math.hypot(m, 1), d = [-m / len, -1 / len];
  const th = side < 0 ? Math.atan2(-d[1], d[0]) : Math.atan2(d[1], -d[0]), n = [Math.sin(th), Math.cos(th)], z0 = side < 0 ? zNear : zNear - w;
  return T(cxAt(z0) - n[0] * STREET.HALF, 0, z0 - n[1] * STREET.HALF, 0, th, 0);
}

// ── one shop house. Local frame: x 0…w along the front, y up, z = 0 the front wall plane (+z = street), the body goes back to z = −D ──
function house(B, F, o) {
  const R = rng(o.seed * 1013 + 7), w = o.w, D = o.D ?? 7, nf = o.nf ?? 2, h0 = o.h0 ?? 2.65, h1 = nf > 1 ? (o.h1 ?? 2.3) : 0, pitch = o.pitch ?? .42;
  const WB = [B.woodD, B.woodM, B.woodG][o.wood ?? 0], wt = tint(WH, o.wk ?? 1), tc = tint(WH, o.tk ?? 1), pc = C(o.plaster || '#e6dcc6'), rc = C(o.roof || '#3d444e'), dark = C('#34281f');
  const yU = h0 + .4, yE = nf > 1 ? yU + h1 : h0 + .12, pd = o.pd ?? .95, ovF = nf > 1 ? .62 : .95;
  // shell: stone base, side and back walls, upper front wall
  box(B.stone, F, -.03, w + .03, 0, .2, -D - .03, .07, tint(WH, .78));
  box(WB, F, 0, .12, .2, yE, -D, -.06, wt); box(WB, F, w - .12, w, .2, yE, -D, -.06, wt); box(WB, F, 0, w, .2, yE, -D, -D + .12, wt);
  if (nf > 1) box(B.plaster, F, 0, w, h0 - .2, yE, -.13, -.06, pc); else box(B.timber, F, 0, w, h0 - .02, yE + .03, -.13, -.04, tc);
  // ── ground floor: posts, beam, sill, bays ──
  const bays = o.bays, sum = bays.reduce((a, b) => a + b[1], 0); let x = 0;
  box(B.timber, F, -.03, w + .03, h0 - .2, h0, -.09, .06, tc, .012); box(B.timber, F, 0, w, .2, .31, -.09, .055, tint(tc, .9));
  const post = xx => box(B.timber, F, xx - .068, xx + .068, .2, h0 - .2, -.09, .055, tint(tc, .92 + R() * .16), .014);
  post(.068); const yb0 = .31, yb1 = h0 - .2, info = { bays: [] };
  bays.forEach(([ty, bw0], bi) => { const bw = bw0 * w / sum, x0 = x + (bi ? .068 : .136), x1 = x + bw - (bi === bays.length - 1 ? .136 : .068); x += bw; post(bi === bays.length - 1 ? w - .068 : x);
    info.bays.push({ ty, x0, x1 });
    const lattice = (ya, yb, paper) => { box(paper ? B.paper : B.flat, F, x0, x1, ya, yb, -.11, -.085, paper ? tint(C('#e6d2a4'), .78 + R() * .2) : dark);
      const n = Math.max(3, Math.floor((x1 - x0) / .078)), st = (x1 - x0) / n; for (let i = 0; i < n; i++) box(B.timber, F, x0 + (i + .5) * st - .015, x0 + (i + .5) * st + .015, ya, yb, -.055, -.02, tint(tc, .95 + (i % 3) * .06));
      for (const k of [.33, .66]) box(B.timber, F, x0, x1, ya + (yb - ya) * k - .018, ya + (yb - ya) * k + .018, -.075, -.045, tint(tc, .85)); };
    if (ty === 'L' || ty === 'Lp') lattice(yb0, yb1, ty === 'Lp' || R() < .5);
    else if (ty === 'K') { box(WB, F, x0, x1, yb0, .86, -.11, -.05, tint(wt, .88)); box(B.timber, F, x0, x1, .86, .93, -.09, -.02, tc, .008); lattice(.93, yb1, R() < .5); }
    else if (ty === 'D') { const nl = Math.max(2, Math.round((x1 - x0) / .88)), lw = (x1 - x0) / nl; box(B.flat, F, x0, x1, yb0, yb1, -.12, -.1, dark);
      for (let i = 0; i < nl; i++) { const a = x0 + i * lw, b = a + lw, zo = i % 2 ? -.035 : -.065, fc = tint(tc, 1.05);
        box(B.timber, F, a, a + .05, yb0, yb1, zo - .02, zo + .02, fc); box(B.timber, F, b - .05, b, yb0, yb1, zo - .02, zo + .02, fc); box(B.timber, F, a, b, yb1 - .06, yb1, zo - .02, zo + .02, fc); box(B.timber, F, a, b, yb0, yb0 + .07, zo - .02, zo + .02, fc);
        box(WB, F, a + .05, b - .05, yb0 + .07, .82, zo - .01, zo + .005, tint(wt, 1.05)); box(B.timber, F, a, b, .82, .87, zo - .02, zo + .02, fc);
        box(o.shoji ? B.paper : B.glass, F, a + .05, b - .05, .87, yb1 - .06, zo - .006, zo, o.shoji ? C('#e2d6b4') : C('#2a3540'));
        for (let k = 1; k < 3; k++) box(B.timber, F, a + .05 + (lw - .1) * k / 3 - .008, a + .05 + (lw - .1) * k / 3 + .008, .87, yb1 - .06, zo, zo + .012, fc);
        for (let k = 1; k < 4; k++) box(B.timber, F, a + .05, b - .05, .87 + (yb1 - .93) * k / 4 - .008, .87 + (yb1 - .93) * k / 4 + .008, zo, zo + .012, fc);
        box(B.metal, F, (i % 2 ? a + .08 : b - .11), (i % 2 ? a + .11 : b - .08), 1.02, 1.14, zo + .012, zo + .022, C('#3a3432')); } }
    else if (ty === 'P') { box(B.plaster, F, x0, x1, yb0, yb1, -.12, -.06, tint(pc, .96)); box(WB, F, x0, x1, yb0, .8, -.06, -.04, tint(wt, .9)); box(B.timber, F, x0, x1, .8, .86, -.07, -.02, tc);
      if (x1 - x0 > .8) { const a = x0 + .16, b = x1 - .16, y0 = 1.25, y1 = Math.min(2.0, yb1 - .2); box(B.flat, F, a, b, y0, y1, -.06, -.05, dark);
        for (let i = 0, n = Math.round((b - a) / .09); i < n; i++) box(B.timber, F, a + (i + .5) * (b - a) / n - .014, a + (i + .5) * (b - a) / n + .014, y0, y1, -.05, -.02, tc);
        box(B.timber, F, a - .04, b + .04, y0 - .05, y0, -.06, .0, tc); box(B.timber, F, a - .04, b + .04, y1, y1 + .05, -.06, .0, tc); }
      else { box(B.flat, F, x0 + .1, x1 - .1, 1.2, 1.75, -.06, -.052, C('#e9dfc4')); box(B.flat, F, x0 + .14, x1 - .14, 1.42, 1.7, -.052, -.05, C('#3f6da8')); } }
    else if (ty === 'S') { box(WB, F, x0 - .07, x1 + .07, .2, yb1, -1.75, -1.67, tint(wt, .55)); box(B.stone, F, x0 - .07, x1 + .07, .2, .25, -1.75, -.06, tint(WH, .6));
      box(WB, F, x0 - .07, x0 - .01, .2, yb1, -1.75, -.09, tint(wt, .6)); box(WB, F, x1 + .01, x1 + .07, .2, yb1, -1.75, -.09, tint(wt, .6)); box(B.flat, F, x0 - .07, x1 + .07, yb1, yb1 + .04, -1.75, -.09, dark);
      // shelves at the back with goods
      for (let s = 0; s < 3; s++) { box(B.woodM, F, x0 + .05, x1 - .05, .75 + s * .5, .79 + s * .5, -1.67, -1.35, tint(WH, .8));
        for (let i = 0, n = Math.floor((x1 - x0 - .2) / .2); i < n; i++) if (R() < .85) box(B.flat, F, x0 + .12 + i * .2, x0 + .26 + i * .2, .79 + s * .5, .9 + s * .5 + R() * .16, -1.62, -1.42, C(['#b8452c', '#d9b24a', '#3f6da8', '#e6dfcc', '#4f8a54', '#8a5a3a'][(R() * 6) | 0]).multiplyScalar(.75), .01); } }
    else if (ty === 'G') { box(B.flat, F, x0, x1, yb0, yb1, -.11, -.085, C('#7f8a80')); for (let yy = yb0 + .05; yy < yb1 - .05; yy += .1) box(B.gloss, F, x0, x1, yy, yy + .055, -.085, -.06, tint(C('#8e998e'), .9 + R() * .15));
      box(B.metal, F, x0, x1, yb1 - .14, yb1, -.09, -.03, C('#6f7a72')); }
    else if (ty === 'W') { box(WB, F, x0, x1, yb0, .92, -.11, -.05, tint(wt, .9)); box(B.timber, F, x0 - .02, x1 + .02, .92, .98, -.1, .0, tc, .008); box(B.glass, F, x0, x1, .98, yb1, -.09, -.08, C('#2c3944'));
      box(B.timber, F, (x0 + x1) / 2 - .02, (x0 + x1) / 2 + .02, .98, yb1, -.08, -.04, tc); box(B.timber, F, x0, x1, yb1 - .5, yb1 - .46, -.08, -.04, tc);
      box(B.cloth, F, x0 + .03, x1 - .03, yb1 - .46, yb1 - .02, -.1, -.092, C('#e6dcc0')); }
  });
  // ── pent roof over the ground floor ──
  const rafters = (ya, za, yb, zb, x0, x1) => { for (let xx = x0 + .16; xx < x1 - .1; xx += .34) beam(B.timber, F, [xx, ya, za], [xx, yb, zb], .05, tint(tc, 1.1), .075); };
  const gutter = (y, z, x0, x1, pipeX) => { cyl(B.metal, F, (x0 + x1) / 2, y, z, .055, .055, x1 - x0, C('#6a5a4e'), { rz: PI / 2, seg: 10 });
    for (let xx = x0 + .3; xx < x1; xx += .9) box(B.metal, F, xx - .012, xx + .012, y - .02, y + .07, z - .1, z + .01, C('#4a4038'));
    if (pipeX != null) { tube(B.metal, F, [[pipeX, y - .03, z], [pipeX, y - .2, z - .05], [pipeX, y - .45, .09 - 0]], .035, C('#6a5a4e'), 7, 0); cyl(B.metal, F, pipeX, (y - .45) / 2 + .1, .09, .035, .035, y - .45 - .2, C('#6a5a4e'), { seg: 8 });
      for (const yy of [.7, y - .8]) if (yy > .3) box(B.metal, F, pipeX - .05, pipeX + .05, yy, yy + .03, .0, .13, C('#3a3430')); } };
  if (nf > 1 && o.pent !== false) { const ye = h0 - .04, yt = h0 + .37;
    tileSlope(B.roof, F, -.14, w + .14, [ye, pd], [yt, -.06], rc, o.seed, { slab: B.woodD, slabC: tint(WH, .8) });
    box(B.timber, F, -.14, w + .14, ye - .11, ye - .02, pd - .06, pd - .005, tc, .01); rafters(yt - .12, -.06, ye - .09, pd - .08, -.1, w + .1);
    for (const xx of [-.13, w + .13]) beam(B.timber, F, [xx, yt + .0, -.06], [xx, ye - .03, pd], .05, tint(tc, .9), .16);
    box(B.roof, F, -.14, w + .14, yt - .03, yt + .09, -.1, .04, tint(rc, 1.1)); gutter(ye - .07, pd + .055, -.1, w + .1, o.pipe === 'pent' ? w - .12 : null);
    for (let i = 0; i < bays.length + 1; i++) { const xx = i === 0 ? .07 : i === bays.length ? w - .07 : null; if (xx != null) beam(B.timber, F, [xx, h0 - .55, .06], [xx, ye - .1, pd - .2], .06, tc, .08); } }
  // ── upper floor: posts, plates, windows, balconies ──
  if (nf > 1) { box(B.timber, F, -.02, w + .02, yE - .17, yE, -.1, .0, tc, .01); box(B.timber, F, 0, w, yU - .04, yU + .07, -.1, -.03, tc);
    const ups = o.up || [[w * .5, Math.min(1.8, w * .4), 'w']]; const px = new Set([.06, w - .06]);
    for (const [xc, ww, ty] of ups) { const a = xc - ww / 2, b = xc + ww / 2, tall = ty === 'b', y0 = yU + (tall ? .3 : .78), y1 = yE - .36; px.add(a - .06); px.add(b + .06);
      box(B.flat, F, a, b, y0, y1, -.09, -.075, dark);
      if (ty === 'l') { for (let i = 0, n = Math.round(ww / .085); i < n; i++) box(B.timber, F, a + (i + .5) * ww / n - .016, a + (i + .5) * ww / n + .016, y0, y1, -.06, -.025, tc); box(B.timber, F, a, b, (y0 + y1) / 2 - .02, (y0 + y1) / 2 + .02, -.07, -.04, tc); }
      else { box(B.glass, F, a, b, y0, y1, -.075, -.065, C('#2b3a48')); const np = Math.max(2, Math.round(ww / .62)); for (let i = 1; i < np; i++) box(B.timber, F, a + ww * i / np - .02, a + ww * i / np + .02, y0, y1, -.065, -.03, tint(tc, 1.1));
        box(B.timber, F, a, b, y0 + (y1 - y0) * .62 - .012, y0 + (y1 - y0) * .62 + .012, -.065, -.04, tint(tc, 1.1)); if (R() < .6) box(B.cloth, F, a + .02, a + ww * .45, y0 + .02, y1 - .02, -.085, -.078, C(['#e9e0c8', '#c9d6dc', '#e2c9c0'][(R() * 3) | 0])); }
      box(B.timber, F, a - .05, b + .05, y0 - .06, y0, -.09, .01, tc, .008); box(B.timber, F, a - .05, b + .05, y1, y1 + .06, -.09, .0, tc, .008); box(B.timber, F, a - .05, a, y0, y1, -.09, -.01, tc); box(B.timber, F, b, b + .05, y0, y1, -.09, -.01, tc);
      if (ty === 'b' || ty === 'r') { const by = yU + .12, bz = .34, top = by + .78;
        box(B.timber, F, a - .16, b + .16, by, by + .06, -.06, bz, tc, .008); box(B.timber, F, a - .16, b + .16, top - .05, top, bz - .05, bz, tint(tc, 1.1), .01);
        for (const xx of [a - .13, b + .13]) { box(B.timber, F, xx - .03, xx + .03, by, top, bz - .055, bz + .005, tc); box(B.timber, F, xx - .025, xx + .025, top - .05, top, -.06, bz, tc); beam(B.timber, F, [xx, by - .28, -.06], [xx, by, bz - .06], .04, tc, .05); }
        for (let i = 0, n = Math.round((ww + .2) / .11); i < n; i++) box(B.timber, F, a - .1 + (i + .5) * (ww + .2) / n - .012, a - .1 + (i + .5) * (ww + .2) / n + .012, by + .06, top - .05, bz - .04, bz - .012, tint(tc, 1.05));
        if (o.futon) { const fc = C(o.futon); box(B.cloth, F, a + .05, a + ww * .62, top - .42, top + .03, bz - .09, bz + .06, fc, .03, 2); box(B.cloth, F, a + .05, a + ww * .62, top - .02, top + .035, bz - .25, bz + .06, tint(fc, 1.05), .02); } } }
    for (const xx of px) if (xx > 0 && xx < w) box(B.timber, F, xx - .06, xx + .06, yU + .07, yE - .17, -.1, -.02, tint(tc, .92 + R() * .14), .012);
    // short battens on the plaster between the posts
    box(B.timber, F, 0, w, yU + .62, yU + .68, -.1, -.045, tint(tc, .9));
    if (o.ac != null) { for (const sx of [-.3, .3]) beam(B.metal, F, [o.ac + sx, yU + .06, -.06], [o.ac + sx, yU + .06, .46], .03, C('#5a5d60')); K.acUnit(B, F, o.ac, yU + .08, .24, 0); } }
  // ── main roof: ridge parallel to the street ──
  const zr = -D / 2, yR = yE + pitch * (D / 2 - .06), yef = yE - pitch * (ovF + .06), yeb = yE - pitch * .36;
  tileSlope(B.roof, F, -.3, w + .3, [yef, ovF], [yR, zr], rc, o.seed + 3, { slab: B.woodD, slabC: tint(WH, .75) });
  tileSlope(B.roof, F, -.3, w + .3, [yeb, -D - .3], [yR, zr], rc, o.seed + 5, { slab: B.woodD, slabC: tint(WH, .75), discs: false });
  box(B.timber, F, -.3, w + .3, yef - .12, yef - .02, ovF - .06, ovF - .005, tc, .01); rafters(yE - .06, -.06, yef - .1, ovF - .08, -.26, w + .26);
  gutter(yef - .08, ovF + .055, -.26, w + .26, o.pipe === 'none' ? null : o.pipe === 'L' ? .12 : w - .12);
  box(B.roof, F, -.34, w + .34, yR - .04, yR + .13, zr - .12, zr + .12, tint(rc, 1.05), .02); box(B.roof, F, -.34, w + .34, yR + .13, yR + .17, zr - .15, zr + .15, tint(rc, 1.3));
  cyl(B.roof, F, w / 2, yR + .22, zr, .085, .085, w + .7, tint(rc, 1.15), { rz: PI / 2, seg: 10 });
  for (const xx of [-.36, w + .36]) { box(B.roof, F, xx - .05, xx + .05, yR - .1, yR + .4, zr - .17, zr + .17, tint(rc, 1.1), .03, 2); cyl(B.roof, F, xx, yR + .22, zr, .11, .11, .12, tint(rc, 1.35), { rz: PI / 2, seg: 12 }); }
  for (const xx of [-.27, w + .27]) { beam(B.roof, F, [xx, yef + .05, ovF], [xx, yR + .05, zr], .15, tint(rc, 1.2), .15, true); beam(B.roof, F, [xx, yeb + .05, -D - .3], [xx, yR + .05, zr], .15, tint(rc, 1.2), .15, true); }
  // gable walls
  for (const [xg, s] of [[0, -1], [w, 1]]) { const sh = new THREE.Shape(); sh.moveTo(-D, yE - .02); sh.lineTo(-.06, yE - .02); sh.lineTo(zr, yR - .06); sh.closePath();
    B.plaster.add(new THREE.ExtrudeGeometry(sh, { depth: .12, bevelEnabled: false }), at(F, s < 0 ? .12 : w, 0, 0, 0, -PI / 2, 0), tint(pc, .97));
    const xo = s < 0 ? -.02 : w + .02; box(B.timber, F, xo - .03, xo + .03, yE - .1, yE + .06, -D, -.06, tc); box(B.timber, F, xo - .03, xo + .03, yE, yR - .3, zr - .07, zr + .07, tc);
    beam(B.timber, F, [xo, yef + .0, ovF - .1], [xo, yR - .12, zr], .04, tint(tc, .9), .2); beam(B.timber, F, [xo, yeb, -D - .25], [xo, yR - .12, zr], .04, tint(tc, .9), .2); }
  // exposed side walls (alleys, lots): a window, a meter box, a pipe
  for (const [ex, s] of [[o.expL, -1], [o.expR, 1]]) if (ex) { const xo = s < 0 ? 0 : w, o2 = s < 0 ? -1 : 1;
    box(B.flat, F, xo + o2 * .005 - .01, xo + o2 * .005 + .01, 1.3, 2.0, -D * .62, -D * .62 + .9, dark); for (let i = 0; i < 8; i++) box(B.timber, F, xo + o2 * .03 - .02, xo + o2 * .03 + .02, 1.3, 2.0, -D * .62 + .05 + i * .11, -D * .62 + .08 + i * .11, tc);
    box(B.gloss, F, xo + o2 * .06 - .06, xo + o2 * .06 + .06, 1.25, 1.6, -1.5, -1.2, C('#b9bab4'), .01); cyl(B.metal, F, xo + o2 * .05, 2.2, -1.0, .025, .025, 4.0, C('#8f9296'), { seg: 6 });
    for (let yy = .9; yy < yE; yy += 1.1) box(B.timber, F, xo + o2 * .012 - .014, xo + o2 * .012 + .014, yy, yy + .08, -D, -.06, tint(tc, .9));
    if (nf > 1) { box(B.plaster, F, xo + o2 * .008 - .01, xo + o2 * .008 + .01, yU + .2, yE - .2, -D + .3, -.4, tint(pc, .95)); } }
  return { F, w, D, h0, yU, yE, yR, pd, ovF, yef, info };
}

// low plank fence with posts and a cap, between two world points
function fence(B, a, b, h = 1.25, seed = 1, tone = 1) {
  const R = rng(seed), dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), F = T(a[0], 0, a[1], 0, Math.atan2(-dz, dx), 0);
  for (let x = 0; x < L - .01; x += .16) { const hh = h - R() * .05; box(B.woodG, F, x + .008, Math.min(L, x + .152), .08, hh, -.012, .012, tint(WH, tone * (.8 + R() * .35))); }
  for (let x = 0; x <= L + .01; x += Math.min(1.6, L / Math.ceil(L / 1.6))) box(B.timber, F, x - .05, x + .05, 0, h + .08, -.06, .04, tint(WH, 1.2), .01);
  box(B.timber, F, -.05, L + .05, h - .1, h - .04, -.04, -.012, WH); box(B.timber, F, -.05, L + .05, .3, .36, -.04, -.012, WH); box(B.stone, F, -.06, L + .06, 0, .09, -.08, .08, tint(WH, .8));
}

export async function build(ctx, o = {}) {
  await LT.ready(); try { await document.fonts.load(`700 64px "${K.JP}"`, 'そば茶花本米酒薬パン'); } catch (e) {}
  const group = new THREE.Group(); group.name = 'tokyoStreet'; ctx.scene.add(group);
  const shell = new THREE.Group(), own = new THREE.Group(), fg = new THREE.Group(); group.add(shell, own, fg);
  const B = await K.makeBuckets(ctx), R = rng(2024), H = STREET.HALF, anchors = {}, anim = [];
  const put = (obj, F, x, y, z, rx = 0, ry = 0, rz = 0) => { at(F, x, y, z, rx, ry, rz).decompose(obj.position, obj.quaternion, obj.scale); own.add(obj); return obj; };

  // ── ground: a wide base, the asphalt ribbon, drain covers, painted side lines, patches, manholes ──
  const ribbon = (o0, o1, y, zA, zB, uvFn) => { const P = [], U = [], idx = []; let i = 0;
    for (let z = zA; z >= zB - 1e-6; z -= 1, i++) { const c = cxAt(z);
      P.push(c + o0, y, z, c + o1, y, z); U.push(...uvFn(o0, z), ...uvFn(o1, z)); if (z - 1 >= zB - 1e-6) { const b = i * 2; idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(idx); g.computeVertexNormals(); return g; };
  const base = new THREE.Mesh(new THREE.PlaneGeometry(8000, 8000), M.matte('#6a675f', .95)); base.rotation.x = -PI / 2; base.position.set(0, -.03, -1000); base.receiveShadow = true; group.add(base);
  const asphaltT = LT.tex((() => { const c = LT.canvas(512, 512), g = c.getContext('2d'), Q = rng(21); g.fillStyle = '#8f8b85'; g.fillRect(0, 0, 512, 512); LT.mottle(g, 0, 0, 512, 512, { cell: 90, a: .16, seed: 5 }); LT.mottle(g, 0, 0, 512, 512, { cell: 22, a: .1, seed: 6 });
    for (let i = 0; i < 16000; i++) { g.fillStyle = Q() < .5 ? `rgba(255,250,240,${.04 + Q() * .09})` : `rgba(20,20,24,${.05 + Q() * .12})`; g.fillRect(Q() * 512, Q() * 512, 1 + Q() * 1.6, 1 + Q() * 1.6); }
    for (let i = 0; i < 420; i++) { g.fillStyle = `rgba(235,230,220,${.1 + Q() * .14})`; g.beginPath(); g.arc(Q() * 512, Q() * 512, 1 + Q() * 1.6, 0, 7); g.fill(); }
    g.strokeStyle = 'rgba(30,28,28,.3)'; g.lineWidth = 1.2; for (let i = 0; i < 5; i++) { let x = Q() * 512, y = Q() * 512; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 9; k++) { x += (Q() - .5) * 60; y += 14 + Q() * 22; g.lineTo(x, y); } g.stroke(); } return c; })(), { repeat: true });
  asphaltT.repeat.set(1 / 3, 1 / 3);
  const asphaltM = new THREE.MeshStandardMaterial({ map: asphaltT, roughness: .93, envMapIntensity: .5 });
  const road = new THREE.Mesh(ribbon(-3.4, 3.4, 0, 14, -56, (u, z) => [u, z]), asphaltM); road.receiveShadow = true; group.add(road);
  const coverT = LT.tex((() => { const c = LT.canvas(128, 256), g = c.getContext('2d'), Q = rng(4); g.fillStyle = '#9a968c'; g.fillRect(0, 0, 128, 256); LT.mottle(g, 0, 0, 128, 256, { cell: 30, a: .3, seed: 3 });
    g.fillStyle = '#4a4742'; g.fillRect(0, 0, 128, 5); g.fillRect(0, 126, 128, 5); g.fillRect(0, 0, 4, 256); g.fillRect(124, 0, 4, 256);
    for (const y0 of [50, 178]) { g.fillStyle = '#26241f'; g.beginPath(); g.roundRect(40, y0, 48, 26, 12); g.fill(); }
    for (let i = 0; i < 200; i++) { g.fillStyle = `rgba(40,36,30,${Q() * .2})`; g.fillRect(Q() * 128, Q() * 256, 2 + Q() * 4, 2 + Q() * 4); } return c; })(), { repeat: true });
  const coverM = new THREE.MeshStandardMaterial({ map: coverT, roughness: .9, envMapIntensity: .5 });
  const lineT = LT.tex((() => { const c = LT.canvas(32, 512), g = c.getContext('2d'), Q = rng(8); g.fillStyle = '#e9e6da'; g.fillRect(4, 0, 24, 512); g.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 520; i++) { g.fillStyle = `rgba(0,0,0,${.3 + Q() * .7})`; g.fillRect(Q() * 32, Q() * 512, 1 + Q() * 7, 1 + Q() * 14); } return c; })(), { repeat: true });
  const lineM = new THREE.MeshStandardMaterial({ map: lineT, alphaTest: .4, roughness: .7, polygonOffset: true, polygonOffsetFactor: -2 });
  for (const s of [-1, 1]) { const cv = new THREE.Mesh(ribbon(s * 2.1 - (s > 0 ? .38 : 0), s * 2.1 + (s > 0 ? 0 : .38), .006, 12, -52, (u, z) => [(Math.abs(u) - 1.72) / .38, z / 1.2]), coverM); cv.receiveShadow = true; group.add(cv);
    const ln = new THREE.Mesh(ribbon(s * 1.5 - .06, s * 1.5 + .06, .004, 12, -52, (u, z) => [(u - (s * 1.5 - .06)) / .12, z / 3]), lineM); ln.receiveShadow = true; group.add(ln); }
  const patchM = asphaltM.clone(); patchM.color = new THREE.Color(.78, .78, .82);
  for (const [x, z, w, d] of [[-.6, -5.2, 1.3, 2.4], [.7, -15, 1.1, 3.2], [-.2, -27, 1.6, 2.2], [.9, -1.3, .8, .9]]) { const g = new THREE.PlaneGeometry(w, d), uv = g.attributes.uv; for (let i = 0; i < 4; i++) uv.setXY(i, uv.getX(i) * w + x, uv.getY(i) * d + z);
    const p = new THREE.Mesh(g, patchM); p.rotation.x = -PI / 2; p.position.set(x, .003, z); p.receiveShadow = true; group.add(p); }
  const mhM = new THREE.MeshStandardMaterial({ map: K.manholeTex(2), roughness: .55, metalness: .55, envMapIntensity: .8 });
  for (const [x, z] of [[-.2, -1.75], [.55, -11.6], [-.45, -21.5], [1.2, -33]]) { const m = new THREE.Mesh(new THREE.CircleGeometry(.33, 32), mhM); m.rotation.x = -PI / 2; m.position.set(x + cxAt(z), .007, z); m.receiveShadow = true; group.add(m);
    cyl(B.stone, I4, x + cxAt(z), .003, z, .39, .39, .006, tint(WH, .7), { seg: 28 }); }

  // ── houses ──
  const PL = ['#e8dfc8', '#d9cdb0', '#e3d5c4', '#cfc6b2', '#ead9c0'], RF = ['#3b424d', '#464b52', '#363c49', '#4c4743', '#3f4650'];
  const HS = {};
  const mk = (id, side, zNear, spec) => { const F = sideFrame(side, zNear, spec.w); HS[id] = house(B, F, { seed: id.charCodeAt(0) * 7 + id.charCodeAt(1), plaster: PL[(R() * 5) | 0], roof: RF[(R() * 5) | 0], wk: .88 + R() * .28, tk: .9 + R() * .3, ...spec }); return HS[id]; };
  // left row (fronts in shade): garden lot z 8…−2, then houses
  mk('L2', -1, -9.4, { w: 5.4, nf: 2, h0: 2.7, h1: 2.35, D: 7.5, wood: 0, bays: [['P', .95], ['Lp', 1.0], ['D', 1.9], ['K', 1.55]], up: [[1.5, 1.5, 'b'], [3.9, 1.6, 'l']], expL: true, ac: 2.75, futon: '#f1e9d6', shoji: true, pipe: 'L' });
  mk('L3', -1, -14.8, { w: 3.8, nf: 2, h0: 2.55, h1: 2.15, D: 7, wood: 1, bays: [['S', 2.2], ['L', 1.7]], up: [[1.95, 2.0, 'w']], expR: true, roof: '#4c4743' });
  mk('L4', -1, -21.2, { w: 5.4, nf: 2, h0: 2.75, h1: 2.5, D: 8, wood: 0, bays: [['W', 1.7], ['D', 1.9], ['S', 2.0]], up: [[1.4, 1.4, 'l'], [4.0, 1.9, 'b']], expL: true, ac: 2.6, futon: '#efe6d2' });
  mk('L5', -1, -26.6, { w: 4.4, nf: 2, h0: 2.6, h1: 2.2, D: 7, wood: 2, bays: [['L', 1.4], ['D', 1.8], ['P', 1.2]], up: [[2.2, 2.2, 'w']] });
  mk('L6', -1, -31.0, { w: 5.5, nf: 2, h0: 2.8, h1: 2.4, D: 7.5, wood: 1, bays: [['G', 2.4], ['D', 1.8], ['K', 1.3]], up: [[1.5, 1.5, 'w'], [4.0, 1.5, 'b']], ac: 2.75 });
  mk('L7', -1, -36.5, { w: 4.5, nf: 1, h0: 2.9, D: 6.5, wood: 0, bays: [['L', 1.5], ['D', 1.8], ['L', 1.2]], pitch: .5 });
  mk('L8', -1, -41.0, { w: 6.0, nf: 2, h0: 2.7, h1: 2.4, D: 7.5, wood: 2, bays: [['W', 2], ['D', 1.9], ['L', 2.1]], up: [[1.6, 1.6, 'l'], [4.4, 1.8, 'w']] });
  mk('L0', -1, 14.5, { w: 6.4, nf: 2, D: 7, wood: 1, bays: [['L', 2], ['D', 1.9], ['P', 2.5]], up: [[3.2, 2, 'w']], expR: true });
  // right row (sunlit fronts)
  mk('R0', 1, 14.5, { w: 6.5, nf: 2, D: 7, wood: 0, bays: [['P', 2], ['D', 1.9], ['L', 2.6]], up: [[3.2, 2, 'w']] });
  mk('R1', 1, 8.0, { w: 6.0, nf: 2, h0: 2.7, h1: 2.4, D: 7.5, wood: 1, bays: [['K', 1.6], ['D', 1.9], ['L', 1.3], ['P', 1.2]], up: [[1.6, 1.6, 'b'], [4.3, 1.7, 'w']], ac: 3.0, futon: '#f1ead8' });
  mk('R2', 1, 2.0, { w: 6.4, nf: 2, h0: 2.75, h1: 2.3, D: 7, wood: 0, bays: [['L', 1.5], ['W', 1.8], ['D', 1.9], ['P', 1.2]], up: [[1.7, 1.8, 'l'], [4.6, 1.7, 'b']], expL: true, ac: 3.2, futon: '#f3ecdc', shoji: true });
  mk('R3', 1, -7.6, { w: 4.8, nf: 2, h0: 2.6, h1: 2.2, D: 7, wood: 2, bays: [['P', 1.0], ['D', 1.9], ['K', 1.9]], up: [[2.4, 2.3, 'w']], expR: true, roof: '#464b52' });
  mk('R4', 1, -12.4, { w: 4.3, nf: 2, h0: 2.7, h1: 2.45, D: 7.5, wood: 1, bays: [['S', 2.9], ['P', 1.4]], up: [[1.3, 1.3, 'l'], [3.1, 1.3, 'b']], futon: '#f4e6dc', ac: 2.2 });
  mk('R5', 1, -16.7, { w: 5.1, nf: 2, h0: 2.65, h1: 2.25, D: 7, wood: 0, bays: [['W', 1.9], ['D', 1.9], ['L', 1.3]], up: [[1.5, 1.6, 'w'], [3.8, 1.5, 'w']], expL: true, ac: 2.65 });
  mk('R6', 1, -23.7, { w: 4.9, nf: 2, h0: 2.75, h1: 2.4, D: 7.5, wood: 2, bays: [['G', 2.2], ['D', 1.8], ['P', .9]], up: [[2.45, 2.4, 'b']], expR: true, futon: '#e6dcb9' });
  mk('R7', 1, -28.6, { w: 4.4, nf: 1, h0: 2.85, D: 6.5, wood: 1, bays: [['K', 1.5], ['D', 1.8], ['L', 1.1]], pitch: .5 });
  mk('R8', 1, -33.0, { w: 5.5, nf: 2, h0: 2.7, h1: 2.3, D: 7, wood: 0, bays: [['L', 1.6], ['D', 1.9], ['W', 2]], up: [[1.5, 1.5, 'l'], [4, 1.6, 'w']], ac: 2.8 });
  mk('R9', 1, -38.5, { w: 5.0, nf: 2, h0: 2.6, h1: 2.5, D: 7, wood: 2, bays: [['P', 1.5], ['D', 1.9], ['K', 1.6]], up: [[2.5, 2.4, 'b']], futon: '#efe4d4' });
  mk('RA', 1, -43.5, { w: 5.5, nf: 2, h0: 2.7, h1: 2.3, D: 7, wood: 1, bays: [['W', 2], ['D', 1.9], ['L', 1.6]], up: [[2.7, 2.2, 'w']] });
  // the cross row closing the street
  const xe = cxAt(STREET.END);
  for (const [i, sp] of [[0, { w: 6.2, nf: 2, wood: 0, bays: [['L', 2], ['D', 1.9], ['W', 2.3]], up: [[1.6, 1.6, 'w'], [4.4, 1.8, 'b']], futon: '#f1e6d6' }], [1, { w: 5.2, nf: 2, h0: 2.8, h1: 2.6, wood: 2, bays: [['G', 2.4], ['D', 1.8], ['P', 1]], up: [[2.6, 2.4, 'l']] }], [2, { w: 5.6, nf: 1, h0: 2.9, wood: 1, bays: [['K', 2], ['D', 1.8], ['L', 1.8]] }]]) {
    const x0 = xe - 9.5 + [0, 6.2, 11.4][i]; HS['E' + i] = house(B, T(x0, 0, STREET.END - 2.2, 0, 0, 0), { seed: 90 + i, plaster: PL[i], roof: RF[i + 1], wk: 1, tk: 1, D: 7, ...sp }); }

  // ── left side dressing ──
  // shrine garden (z 8 … −9.4): everything low, so the morning sun reaches the road and the right fronts. A plank fence with a roofed gate (behind the camera),
  // a lantern post, a low stone wall with a clipped hedge, a vermilion torii, two stone lanterns, a paved path to a small shrine, shrubs; cherry trees far back
  fence(B, [-H - .02, 8], [-H - .02, 7.9], 1.45, 3); fence(B, [-H - .02, 4.6], [-H - .02, -2.2], 1.0, 5); fence(B, [-16, -9.45], [-16, 8], 1.7, 7, .9);
  box(B.stone, I4, -16, -H - .12, 0, .03, -9.4, 8.2, tint(C('#d6c9a8'), .92));
  { const F = T(-H, 0, 7.9, 0, PI / 2, 0), tc = tint(WH, 1.15);
    for (const xx of [.12, 3.08]) box(B.timber, F, xx - .09, xx + .09, 0, 2.5, -.2, -.02, tc, .015); box(B.timber, F, -.1, 3.3, 2.3, 2.46, -.2, -.02, tc, .012); box(B.timber, F, .1, 3.1, 2.05, 2.15, -.16, -.06, tc);
    tileSlope(B.roof, F, -.3, 3.5, [2.5, .5], [2.85, -.11], C('#3d444e'), 71, { slab: B.woodD, slabC: tint(WH, .8) }); tileSlope(B.roof, F, -.3, 3.5, [2.5, -.72], [2.85, -.11], C('#3d444e'), 73, { slab: B.woodD, discs: false });
    cyl(B.roof, F, 1.6, 2.92, -.11, .08, .08, 3.9, C('#4a525c'), { rz: PI / 2, seg: 10 });
    for (const xx of [.21, 1.6]) for (let i = 0; i < 9; i++) box(B.woodM, F, xx + i * .152, xx + i * .152 + .14, .12, 2.0, -.13, -.09, tint(WH, .85 + (i % 3) * .1)); }
  // lantern post beside the hook spot (a thin post: it throws almost no shadow)
  { box(B.timber, I4, -2.13, -2.03, 0, 2.85, 1.55, 1.65, tint(WH, 1.2), .012); box(B.timber, I4, -2.1, -1.6, 2.68, 2.76, 1.57, 1.63, tint(WH, 1.2), .01); beam(B.timber, I4, [-2.08, 2.35, 1.6], [-1.78, 2.68, 1.6], .04, tint(WH, 1.1));
    tileSlope(B.roof, T(-2.08, 0, 1.6, 0, PI / 2, 0), -.2, .2, [2.86, .32], [2.98, 0], C('#3d444e'), 75, { discs: false }); tileSlope(B.roof, T(-2.08, 0, 1.6, 0, PI / 2, 0), -.2, .2, [2.86, -.32], [2.98, 0], C('#3d444e'), 76, { discs: false });
    K.lantern(B, I4, -1.72, 2.3, 1.6, { r: .19, h: .48, cord: .14 }); anchors.eaveLantern = [-1.72, 2.3, 1.6]; }
  // low wall with a hedge, open at the torii
  for (const [za, zb] of [[-2.2, -5.0], [-7.4, -9.35]]) { box(B.stone, I4, -H - .34, -H - .02, 0, .5, zb, za, tint(WH, .86), .03, 2);
    for (let z = za - .35; z > zb + .2; z -= .62) B.leaf.add(new THREE.IcosahedronGeometry(.42, 2), T(-H - .2, .82, z, 0, z * 3, 0, .62, .8, 1), tint(C('#3f7a3c'), .82 + (((z * 7) % 1) + 1) % 1 * .3)); }
  { const vm = C('#c7412b'), bl = C('#1c1a1a'), tx = -H - .45;
    for (const z of [-5.3, -7.1]) { cyl(B.gloss, I4, tx, 1.36, z, .1, .12, 2.72, vm, { seg: 14 }); cyl(B.flat, I4, tx, .13, z, .14, .15, .26, bl, { seg: 14 }); cyl(B.stone, I4, tx, .03, z, .22, .24, .06, tint(WH, .8), { seg: 14 }); }
    box(B.gloss, I4, tx - .08, tx + .08, 2.72, 2.88, -7.75, -4.65, vm, .02, 2); box(B.flat, I4, tx - .1, tx + .1, 2.88, 2.97, -7.85, -4.55, bl, .02, 2);
    box(B.gloss, I4, tx - .06, tx + .06, 2.22, 2.36, -7.5, -4.9, vm, .015); box(B.gloss, I4, tx - .05, tx + .05, 2.36, 2.72, -6.27, -6.13, vm);
    for (let i = 0; i < 6; i++) box(B.stone, I4, tx - .5 - i * .62, tx - i * .62, .028, .055, -6.75 + (i % 2) * .08, -5.65 + (i % 2) * .08, tint(WH, .78 + (i % 3) * .06), .012);
    for (const z of [-4.75, -7.65]) { const F = T(-3.25, 0, z); lathe(B.stone, F, 0, 0, 0, [[.2, 0], [.2, .1], [.09, .16], [.08, .7], [.17, .76], [.17, .82], [.13, .86], [.13, 1.08], [.26, 1.1], [.06, 1.3], [.05, 1.36], [.001, 1.42]], tint(WH, .8), 8);
      for (let k = 0; k < 4; k++) box(B.flat, at(F, 0, 0, 0, 0, k * PI / 2 + PI / 8, 0), -.045, .045, .9, 1.04, .11, .125, C('#1b1815')); }
    // the small shrine: stone plinth, wooden box with doors, tiled roof, rope with paper streamers, offering box
    const S = T(-6.6, 0, -6.2, 0, PI / 2, 0); box(B.stone, S, -.7, .7, 0, .5, -.6, .6, tint(WH, .82), .03, 2); box(B.stone, S, -.5, .5, 0, .25, .6, .95, tint(WH, .78), .02);
    box(B.woodM, S, -.45, .45, .5, 1.35, -.4, .35, WH, .01); for (const sx of [-1, 1]) { box(B.timber, S, sx * .22 - .2, sx * .22 + .2, .58, 1.25, .35, .37, tint(WH, 1.2)); box(B.metal, S, sx * .04 - .012, sx * .04 + .012, .86, .96, .37, .385, C('#c9a54a')); }
    tileSlope(B.roof, S, -.75, .75, [1.3, .72], [1.75, -.03], C('#3d444e'), 81, { slab: B.woodD }); tileSlope(B.roof, S, -.75, .75, [1.3, -.78], [1.75, -.03], C('#3d444e'), 83, { slab: B.woodD, discs: false }); cyl(B.roof, S, 0, 1.82, -.03, .07, .07, 1.6, C('#4a525c'), { rz: PI / 2, seg: 10 });
    tube(B.cloth, S, [[-.5, 1.27, .5], [-.2, 1.2, .52], [.2, 1.2, .52], [.5, 1.27, .5]], .03, C('#c9b382'), 6); for (const xx of [-.3, 0, .3]) box(B.cloth, S, xx - .035, xx + .035, .98, 1.19, .52, .525, C('#f4f1e8'));
    box(B.woodD, S, -.3, .3, .5, .78, .5, .8, tint(WH, 1.1), .015);
    for (const [xx, zz, rr] of [[-4.6, 5.5, 1.0], [-8.5, 1.4, .9], [-5.2, -1.2, .7], [-9, -8.2, 1.1], [-4.4, -8.6, .6], [-11, 6.5, 1.2], [-8.8, -3.6, .8]]) B.leaf.add(new THREE.IcosahedronGeometry(rr, 2), T(xx, rr * .5, zz, 0, rr * 3, 0, 1, .72, 1), tint(C('#3f7a3c'), .8 + rr * .2)); }
  // the near pole stands at the corner of the soba shop
  const P1 = K.pole(B, I4, -1.74, -9.72, { h: 9.4, ry: 0, seed: 3 }); anchors.pole = [-1.74, 0, -9.72];
  // L2 (soba shop): plaster panel with the sign, vending machine, noren そば over the door, lanterns, bench with the kettle
  { const h = HS.L2, F = h.F, bd = h.info.bays[2];
    put(K.signBoard({ w: .42, h: 1.25, text: 'そば', style: 'wood', seed: 5 }), F, .52, h.h0 + 1.55, .1);
    K.vending(B, F, 1.42, .52, 0); anchors.vending = wpt(F, 1.42, 0, .52);
    const nr = K.clothSign({ w: bd.x1 - bd.x0 + .1, h: .72, text: 'そば', col: '#263a6e', slits: 3, seed: 2 }); put(nr, F, (bd.x0 + bd.x1) / 2, 2.34, .16); cyl(B.timber, F, (bd.x0 + bd.x1) / 2, 2.36, .16, .018, .018, bd.x1 - bd.x0 + .3, tint(WH, 1.5), { rz: PI / 2, seg: 8 });
    K.lantern(B, F, bd.x0 - .22, 1.95, .5, { r: .17, h: .46 }); K.lantern(B, F, bd.x1 + .22, 1.95, .5, { r: .17, h: .46 }); K.lantern(B, F, .25, 2.0, .62, { r: .21, h: .56, red: true });
    K.bench(B, F, 4.55, .55, 0, 1.35); anchors.bench = wpt(F, 4.55, 0, .55);
    put(K.signBoard({ w: 1.5, h: .42, text: 'そば', style: 'dark', seed: 9, vertical: false }), F, 2.9, h.h0 + .08, h.pd + .02, -.3, 0, 0);
    K.pot(B, F, 5.25, .3, { r: .16, h: .3, kind: 'blue', plant: 'pine', seed: 4 }); K.cat(B, F, 3.6, h.h0 + .25, .35, .5); anchors.cat = wpt(F, 3.6, h.h0 + .3, .35); }
  // L3 (sake shop): cedar ball, sign 酒, beer crates, barber pole at the far corner, bicycle
  { const h = HS.L3, F = h.F; K.sugidama(B, F, 1.1, 2.05, .6, .21); put(K.signBoard({ w: .5, h: .5, text: '酒', style: 'white', seed: 6 }), F, 3.1, h.h0 + 1.5, .07);
    K.noren(B, F, .2, 2.05, 2.28, .5, [C('#5a3a7a'), C('#6a4a8a')], .14, 6);
    for (const [cx, cy, cz, ry, col] of [[2.55, 0, .38, .05, '#d9a521'], [2.55, .3, .38, -.06, '#d9a521'], [2.56, .6, .39, .1, '#b8322a'], [3.08, 0, .4, -.04, '#b8322a'], [3.08, .3, .41, .12, '#d9a521'], [3.55, 0, .36, .2, '#d9a521']]) K.crate(B, F, cx, cy, cz, ry, col, { seed: cx * 10 + cy * 7 });
    for (let i = 0; i < 2; i++) { cyl(B.woodM, F, .55 + i * .62, .3, .62, .26, .26, .6, tint(WH, .9), { seg: 16 }); for (const yy of [.1, .5]) K.torus(B.metal, F, .55 + i * .62, yy, .62, .265, .012, C('#3a3632'), PI / 2); cyl(B.cloth, F, .55 + i * .62, .61, .62, .27, .27, .02, C('#e9e2cc'), { seg: 16 }); }
    const bp = K.barberPole(); put(bp.group, F, 3.82, 1.85, .22); anim.push(t => bp.set(t)); K.bicycle(B, F, 3.2, 1.05, PI - .12, -.14, '#8a8f96'); }
  // tree lot (z −18.5 … −21): low stone wall, cherry, a small shrine box and pots
  box(B.stone, I4, -H - .3, -H, 0, .55, -21.1, -18.7, tint(WH, .85), .03, 2); box(B.stone, I4, -7, -H - .3, 0, .03, -21.2, -18.6, tint(C('#b9c0a0'), .8));
  for (let i = 0; i < 5; i++) K.pot(B, I4, -H - .15, -20.8 + i * .45, { r: .1 + (i % 2) * .04, h: .16, kind: ['terra', 'blue', 'white'][i % 3], plant: ['flower', 'bush', 'fern'][i % 3], seed: 50 + i, y: .55 });
  // L4 (book shop): sign 本, book racks, lanterns, noren
  { const h = HS.L4, F = h.F; put(K.signBoard({ w: .44, h: 1.0, text: '本', style: 'green', seed: 7, both: true }), F, .1, h.h0 + 1.5, .5, 0, -PI / 2, 0);
    K.noren(B, F, 1.95, 3.6, 2.38, .6, [C('#2f5a56'), C('#356a60')], .13, 8);
    for (const xx of [4.2, 5.0]) { box(B.woodM, F, xx - .35, xx + .35, 0, .95, .25, .6, tint(WH, .9), .01); for (let s = 0; s < 3; s++) for (let i = 0; i < 9; i++) box(B.flat, F, xx - .31 + i * .07, xx - .25 + i * .07, .1 + s * .3, .3 + s * .3 + ((i * 7 + s * 3) % 5) * .012, .58, .61, C(['#b8452c', '#d9b24a', '#3f6da8', '#e6dfcc', '#4f8a54', '#7a4a8a'][(i + s * 2) % 6]).multiplyScalar(.8)); }
    K.lantern(B, F, 1.75, 1.95, .5, { r: .16, h: .42 }); K.lantern(B, F, 3.8, 1.95, .5, { r: .16, h: .42 }); K.plantCluster(B, F, .9, .3, 4, 61, { sx: .5, sz: .1 }); }
  { const h = HS.L5, F = h.F; K.noren(B, F, 1.5, 3.1, 2.25, .55, C('#a8452c'), .13, 10); put(K.signBoard({ w: .46, h: .9, text: '米', style: 'wood', seed: 3, both: true }), F, .1, h.h0 + 1.4, .5, 0, -PI / 2, 0);
    for (let i = 0; i < 4; i++) sph(B.cloth, F, 3.5 + (i % 2) * .5, .18 + (i >> 1) * .3, .4, .26, tint(C('#d9c9a0'), .9 + i * .05), { sx: 1, sy: .58, sz: .7, seg: 12 }); K.lantern(B, F, 1.3, 1.9, .5, { red: true }); K.plantCluster(B, F, 3.7, .3, 4, 71, { sx: .5, sz: .1 }); K.bicycle(B, F, .8, .5, .1, .15, '#4f7a4a'); }
  { const h = HS.L6, F = h.F; K.vending(B, F, .9, .5, 0, '#2f5fb0'); K.noren(B, F, 2.55, 4.1, 2.4, .6, C('#27386b'), .13, 12); K.lantern(B, F, 4.4, 2.0, .5, {}); for (const [cx, cy] of [[5, 0], [5, .3]]) K.crate(B, F, cx, cy, .35, .1, '#2f66b8', { bottles: false }); }
  { const h = HS.L7, F = h.F; K.noren(B, F, 1.6, 3.2, 2.5, .6, [C('#6a3a6a'), C('#7a4a7a')], .13, 14); K.lantern(B, F, 1.4, 2.0, .6, {}); K.lantern(B, F, 3.4, 2.0, .6, {}); K.plantCluster(B, F, .7, .3, 3, 81, { sx: .4, sz: .1 }); }
  { const h = HS.L8, F = h.F; K.noren(B, F, 2.1, 3.9, 2.35, .6, C('#2f5a56'), .13, 16); K.lantern(B, F, 1.9, 1.95, .5, { red: true }); K.plantCluster(B, F, 5, .3, 4, 91, { sx: .5, sz: .1 }); }

  // ── right side dressing ──
  // R2 (tea shop, beside the board): sign 茶, plants at the foot of the wall, a bicycle
  { const h = HS.R2, F = h.F; put(K.signBoard({ w: .44, h: 1.0, text: '茶', style: 'dark', seed: 11 }), F, 5.9, h.h0 + 1.45, .07);
    K.noren(B, F, 3.4, 5.1, 2.4, .62, [C('#2f6a4a'), C('#3a7a56')], .13, 18); K.lantern(B, F, 3.15, 2.0, .5, {}); K.lantern(B, F, 5.35, 2.0, .5, {});
    K.plantCluster(B, F, 1.9, .32, 7, 101, { sx: 1.2, sz: .14 }); K.bicycle(B, F, .9, .55, .12, .14, '#b8322a'); K.acUnit(B, F, 5.75, 0, .22, 0); }
  // plants at the foot of the board (the film's hook frame) and a blue crate
  for (const [x, z, o2] of [[.42, -.05, { r: .15, h: .24, kind: 'terra', plant: 'flower', seed: 201, fc: C('#f08db5') }], [.78, .12, { r: .19, h: .3, kind: 'terra', plant: 'blade', seed: 202 }], [1.2, .02, { r: .13, h: .2, kind: 'white', plant: 'flower', seed: 203, fc: C('#f6f1ea') }],
    [1.52, .2, { r: .17, h: .26, kind: 'blue', plant: 'fern', seed: 204 }], [.2, .3, { r: .11, h: .17, kind: 'terra', plant: 'flower', seed: 205, fc: C('#e3423a') }], [1.05, -.75, { r: .16, h: .25, kind: 'terra', plant: 'blade', seed: 206 }], [1.6, -.8, { r: .2, h: .34, kind: 'sq', plant: 'pine', seed: 207 }], [.45, -.95, { r: .12, h: .19, kind: 'green', plant: 'flower', seed: 208, fc: C('#f2c230') }]]) K.pot(B, I4, x, z, o2);
  K.crate(B, I4, 1.78, 0, .55, .3, '#2f66b8', { bottles: false, w: .5, h: .3, d: .36 }); K.crate(B, I4, 1.8, .3, .56, .1, '#3f76c8', { bottles: false, w: .5, h: .3, d: .36 });
  // right tree lot (z −4.4 … −7.6): low wall, cherry, two parked bicycles, a pole further on
  box(B.stone, I4, H, H + .28, 0, .5, -7.5, -4.5, tint(WH, .85), .03, 2); box(B.stone, I4, H + .28, 7, 0, .03, -7.6, -4.4, tint(C('#b9c0a0'), .8));
  K.bicycle(B, I4, 1.62, -5.2, PI / 2 + .1, .15, '#b8322a'); K.bicycle(B, I4, 1.58, -6.5, PI / 2 - .08, .13, '#3d6f8f');
  for (let i = 0; i < 6; i++) K.pot(B, I4, H + .14, -7.3 + i * .5, { r: .1 + (i % 2) * .03, h: .16, kind: ['terra', 'white', 'blue'][i % 3], plant: ['flower', 'fern', 'bush'][i % 3], seed: 220 + i, y: .5 });
  // R3 (pharmacy): sign 薬, plants, blue crate stack
  { const h = HS.R3, F = h.F; put(K.signBoard({ w: .48, h: .95, text: '薬', style: 'white', seed: 13, both: true }), F, 4.75, h.h0 + 1.35, .5, 0, PI / 2, 0);
    K.noren(B, F, 1.25, 2.9, 2.28, .55, C('#e6dfcc'), .13, 20); K.plantCluster(B, F, 3.9, .3, 6, 111, { sx: .8, sz: .12 }); K.lantern(B, F, 1.0, 1.9, .5, {});
    for (const [cx, cy, ry] of [[.5, 0, .1], [.5, .3, -.08], [.52, .6, .15]]) K.crate(B, F, cx, cy, .36, ry, cy > .5 ? '#d9a521' : '#2f66b8', { bottles: false, seed: 3 }); }
  // R4 (flower shop): open front with stepped stands and buckets of flowers, a striped awning, sign 花, a nobori banner
  { const h = HS.R4, F = h.F, bd = h.info.bays[0], cols = ['#f08db5', '#f6f1ea', '#f2c230', '#e3423a', '#c77bd8', '#ff9a62', '#f7bcd4', '#e85a8a'].map(C);
    for (let s = 0; s < 3; s++) { box(B.woodM, F, bd.x0, bd.x1, 0, .2 + s * .26, .62 - s * .34 - .34, .62 - s * .34, tint(WH, .95), .01);
      for (let i = 0, n = 6; i < n; i++) K.bucketFlowers(B, F, bd.x0 + .22 + i * (bd.x1 - bd.x0 - .44) / (n - 1), .2 + s * .26, .45 - s * .34, { r: .11 + ((i + s) % 3) * .012, h: .24, col: (i + s) % 4 === 0 ? '#2f5a8a' : (i + s) % 4 === 2 ? '#4a4a4e' : null, fc: cols[(i * 3 + s * 5) % cols.length], seed: 300 + s * 10 + i }); }
    for (let i = 0; i < 7; i++) box(B.cloth, at(F, 0, h.h0 - .5, h.pd, .5, 0, 0), bd.x0 - .1 + i * (bd.x1 - bd.x0 + .2) / 7, bd.x0 - .1 + (i + 1) * (bd.x1 - bd.x0 + .2) / 7, -.012, .012, 0, .62, i % 2 ? C('#f1ead8') : C('#3f8a5a'));
    put(K.signBoard({ w: .52, h: .52, text: '花', style: 'white', seed: 15 }), F, 3.62, h.h0 + 1.5, .07); K.plantCluster(B, F, 3.7, .3, 5, 121, { sx: .5, sz: .12 });
    for (let i = 0; i < 3; i++) { cyl(B.flat, F, bd.x0 + .5 + i * .9, 2.25, .3, .004, .004, .5, C('#2a2018'), { seg: 4 }); K.pot(B, F, bd.x0 + .5 + i * .9, .3, { r: .12, h: .14, kind: 'terra', plant: i % 2 ? 'fern' : 'flower', seed: 330 + i, y: 1.86 }); }
    const nb = K.nobori({ text: '花', col: '#e9578a', seed: 3 }); put(nb.group, F, -.15, 0, 1.0, 0, PI / 2 + .25, 0); anim.push(t => nb.set(t)); }
  // R5 (bakery): blackboard easel パン, blue crates, two bicycles, plants, a striped awning
  { const h = HS.R5, F = h.F; put(K.easel({ text: 'パン', seed: 2 }), F, 2.5, 0, .95, 0, .35, 0); put(K.signBoard({ w: 1.3, h: .4, text: 'パン', style: 'red', seed: 17, vertical: false }), F, 2.9, h.h0 + .1, h.pd + .02, -.3, 0, 0);
    for (const [cx, cy, ry] of [[4.6, 0, .1], [4.6, .3, -.1], [4.62, .6, .2], [4.1, 0, -.2]]) K.crate(B, F, cx, cy, .38, ry, '#2f66b8', { bottles: false, seed: 5 });
    K.bicycle(B, F, 1.0, .6, .1, .15, '#d9a521'); K.plantCluster(B, F, 3.4, .28, 4, 131, { sx: .4, sz: .1 }); K.lantern(B, F, 1.7, 1.95, .5, {}); K.lantern(B, F, 4.0, 1.95, .5, {}); }
  // right alley (z −21.8 … −23.7)
  fence(B, [6, -21.9], [6, -23.6], 1.7, 13); K.acUnit(B, I4, 3.4, 0, -23.45, PI); K.plantCluster(B, I4, 2.7, -22.1, 3, 141, { sx: .3, sz: .1 }); box(B.stone, I4, H, 6.2, 0, .02, -23.7, -21.8, tint(WH, .7));
  { const h = HS.R6, F = h.F; K.noren(B, F, 2.3, 3.9, 2.38, .6, C('#27386b'), .13, 22); K.lantern(B, F, 4.2, 2.0, .5, { red: true }); K.vending(B, F, .85, .5, 0, '#e9e6dc'); K.plantCluster(B, F, 4.4, .3, 3, 151, { sx: .3, sz: .1 }); }
  { const h = HS.R7, F = h.F; K.noren(B, F, 1.6, 3.2, 2.45, .6, [C('#a8452c'), C('#b8553a')], .13, 24); K.lantern(B, F, 1.35, 2.0, .6, {}); K.lantern(B, F, 3.45, 2.0, .6, {}); K.bench(B, F, .8, .5, 0, 1.1); }
  { const h = HS.R8, F = h.F; K.noren(B, F, 1.75, 3.4, 2.35, .6, C('#5a3a7a'), .13, 26); K.plantCluster(B, F, 4.6, .3, 5, 161, { sx: .6, sz: .1 }); K.bicycle(B, F, .9, .5, .1, .14, '#3d6f8f'); }
  { const h = HS.R9, F = h.F; K.noren(B, F, 1.6, 3.3, 2.25, .55, C('#2f6a4a'), .13, 28); K.lantern(B, F, 1.35, 1.9, .5, { red: true }); }
  for (const id of ['E0', 'E1', 'E2']) { const h = HS[id], F = h.F, b = h.info.bays[1]; K.noren(B, F, b.x0, b.x1, 2.35, .6, id === 'E1' ? C('#a8452c') : C('#27386b'), .13, 30 + id.charCodeAt(1)); K.lantern(B, F, b.x0 - .2, 1.95, .5, { red: id === 'E0' }); K.plantCluster(B, F, b.x1 + .9, .3, 4, 171, { sx: .4, sz: .1 }); }

  // ── overhead: poles, cables, lantern strings ──
  const P0 = K.pole(B, I4, 1.78, 3.2, { h: 9.0, ry: PI, seed: 5, trans: 1 }), P2 = K.pole(B, I4, 1.76 + cxAt(-22.7), -22.75, { h: 9.2, ry: PI, seed: 7 }), P3 = K.pole(B, I4, cxAt(-36) - 1.74, -36.2, { h: 9.0, seed: 9, trans: 1 }), P4 = K.pole(B, I4, xe + 2.4, STREET.END - 1.6, { h: 9, ry: PI, seed: 11, lamp: false });
  const runs = [[P0, P1], [P1, P2], [P2, P3], [P3, P4]];
  for (const [a, b] of runs) { for (let i = 0; i < 3; i++) { K.cable(B, a.hi[i], b.hi[2 - i], .35 + i * .08 + R() * .15, .009); K.cable(B, a.lo[i], b.lo[2 - i], .55 + R() * .25, .01); }
    K.cable(B, a.com, b.com, .8 + R() * .2, .018); K.cable(B, [a.com[0], a.com[1] - .25, a.com[2]], [b.com[0], b.com[1] - .25, b.com[2]], 1.0 + R() * .2, .016); }
  // service drops from the poles to the house eaves (they cross the street)
  const drop = (p, id, lx, s = .35) => { const h = HS[id]; K.cable(B, p, wpt(h.F, lx, h.yE - .12, .02), s, .009); box(B.gloss, h.F, lx - .05, lx + .05, h.yE - .22, h.yE - .06, -.02, .05, C('#d9d6cc')); };
  drop(P1.lo[0], 'R2', 1.2, .5); drop(P1.lo[1], 'R3', 3.2, .4); drop(P1.lo[2], 'R4', 2.6, .45); drop(P1.com, 'L2', 1.0, .2); drop(P1.hi[0], 'R5', 3.5, .6); drop(P1.lo[0], 'L3', 2.2, .45);
  drop(P2.lo[0], 'L4', 2.5, .5); drop(P2.lo[2], 'L5', 2.0, .5); drop(P2.com, 'R6', 2.4, .25); drop(P2.lo[1], 'R5', .9, .3); drop(P2.hi[2], 'L3', 3.4, .6); drop(P3.lo[1], 'R8', 2.5, .5); drop(P3.lo[0], 'R9', 2.5, .5); drop(P3.com, 'L6', 3, .3);
  drop(P0.lo[2], 'R2', 5.2, .3);
  // the string of small lanterns across the street at z ≈ −9
  const lstring = (a, b, n, sag, tgt = B) => { const pts = K.cable(tgt, a, b, sag, .008, C('#2a2420')); for (let i = 0; i < n; i++) { const t = (i + .5) / n, p = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t];
      K.lantern(tgt, I4, p[0], p[1] - .2, p[2], { r: .1, h: .22, cord: .06, red: i % 3 === 1, tone: 1.05 }); } return pts; };
  lstring([-1.66, 4.3, -9.7], wpt(HS.R3.F, 2.7, HS.R3.h0 + .9, .1), 9, .45);
  lstring(wpt(HS.L4.F, 3.0, HS.L4.h0 + .9, .1), wpt(HS.R6.F, 2.0, HS.R6.h0 + .9, .1), 9, .4);

  // ── cherry trees, petals ──
  const trees = [[-13, 3.5, { h: 8.4, r: 3.2, seed: 1, lean: [1, -.4] }], [-12.5, -4.5, { h: 8.8, r: 3.3, seed: 2, lean: [.8, 0] }], [4.5, -6.1, { h: 7.2, r: 2.7, seed: 3, lean: [-1.1, .2] }], [-4.6, -19.9, { h: 7.2, r: 2.6, seed: 4, lean: [1.2, 0] }],
    [8.2, -14.5, { h: 10.2, r: 3.4, seed: 5, lean: [-1.2, 0] }], [-10.2, -14, { h: 10.6, r: 3.5, seed: 6, lean: [1.2, 0] }], [5.4 + cxAt(-22.8), -22.8, { h: 7.6, r: 2.6, seed: 7, lean: [-1.1, 0] }], [cxAt(-33) - 9.8, -33, { h: 10.5, r: 3.6, seed: 8, lean: [1.5, 0] }],
    [cxAt(-40) + 9.8, -40, { h: 10.8, r: 3.6, seed: 9, lean: [-1.5, 0] }], [xe - 3, STREET.END - 9.5, { h: 11.5, r: 4.0, seed: 10 }], [xe + 6, STREET.END - 10, { h: 11, r: 3.8, seed: 11 }], [9.8, 3, { h: 10, r: 3.4, seed: 12, lean: [-1.2, 0] }], [-11.5, -27, { h: 10.5, r: 3.4, seed: 13 }]];
  for (const [x, z, oo] of trees) FAR.cherry(B, x, z, oo);
  const pet = [{ x: -1.75, z: -4, rx: .3, rz: 5, n: 420 }, { x: 1.75, z: -6, rx: .3, rz: 4, n: 300 }, { x: -1.7, z: -19.5, rx: .5, rz: 2.5, n: 300 }, { x: 0, z: -19.5, rx: 1.6, rz: 2.2, n: 160 }, { x: 1.2, z: -6, rx: 1.0, rz: 2.2, n: 220 },
    { x: 0, z: -1.5, rx: 1.5, rz: 2.5, n: 150 }, { x: -1.8, z: -12, rx: .25, rz: 4, n: 160 }, { x: 1.8, z: -15, rx: .25, rz: 6, n: 220 }, { x: 1.4 + cxAt(-23), z: -23, rx: .8, rz: 2, n: 220 }, { x: 0, z: -9, rx: 1.8, rz: 5, n: 140 }, { x: cxAt(-34), z: -34, rx: 1.8, rz: 8, n: 260 }, { x: .9, z: -.3, rx: .7, rz: .8, n: 90 }];
  FAR.groundPetals(B, pet, 3);
  const drift = FAR.driftPetals(5); group.add(drift.mesh); anim.push(t => drift.set(t));

  // ── foreground: one paper lantern on a rope across the street, at the left edge of the hook frame (soft, near the camera) ──
  { const FB = await K.makeBuckets(ctx); K.cable(FB, [-2.08, 2.8, 1.6], [2.1, 3.3, 1.0], .12, .008, C('#2a2420'));
    K.lantern(FB, I4, -.66, 2.38, 1.36, { r: .17, h: .46, cord: .3 }); anchors.fgLantern = [-.66, 2.38, 1.36]; FB.flush(fg); fg.traverse(m => { if (m.isMesh) m.castShadow = false; }); }

  // ── far: tower (placed where the hook camera reads it), hills, town ──
  const spot = (() => { const v = VIEWS[0], P = new THREE.Vector3(...v.pos), f = new THREE.Vector3(...v.look).sub(P).normalize(), r = new THREE.Vector3().crossVectors(f, new THREE.Vector3(0, 1, 0)).normalize(), u = new THREE.Vector3().crossVectors(r, f);
    const tv = Math.tan(v.fov * PI / 360), ray = f.clone().addScaledVector(r, -.5 * tv * 9 / 16).addScaledVector(u, .6 * tv), t = (330 - P.y) / ray.y; return [P.x + ray.x * t, P.z + ray.z * t]; })();
  anchors.tower = [spot[0], 330, spot[1]]; anchors.towerFoot = [spot[0], 0, spot[1]];
  if (o.far !== false) { group.add(FAR.tower(spot[0], spot[1], 330)); group.add(FAR.hills());
    FAR.farTown(B, (x, z) => { const c = cxAt(Math.max(-50, Math.min(14, z))); return (z > STREET.END - 12 && z < 16 && Math.abs(x - c) < 14) || (Math.hypot(x - spot[0], z - spot[1]) < 80); }, 2); }

  // ── build the meshes; weathering as one shared layer over the shell ──
  const meshes = B.flush(shell);
  try { const { weather } = await import('../kit/weather.js'); const wg = new THREE.Group(); for (const k of ['woodD', 'woodM', 'woodG', 'timber', 'plaster', 'stone', 'roof']) if (meshes[k]) wg.add(meshes[k]); shell.add(wg);
    weather(wg, { mud: .5, mudCol: '#3f3833', y0: .04, y1: .5, yTop: 7, edge: .35, dust: .16, dustCol: '#a9a08e', streak: .5, mot: .1, grad: .2, seed: 3 }); } catch (e) { console.warn('tokyo_street: weather', e); }
  if (o.fg === false) fg.visible = false;

  anchors.hero = [-.75, 0, 0]; anchors.board = [.95, 0, -.35]; anchors.boardYaw = -.22;
  anchors.walk = s => { const z = -22 + 26 * Math.min(1, Math.max(0, s)); return [cxAt(z), 0, z]; };
  anchors.extras = [[-1.0, 0, -10.6, 1.9], [.75, 0, -13.6, -.5], [-.3, 0, -15.8, .3]];
  return { group, anchors, fg, views: VIEWS, houses: HS, update(t) { for (const f of anim) f(t); } };
}

export async function assemble(ctx, o = {}) {
  const set = await build(ctx, o);
  const sky = await (await import('../world/sky_simple.js')).build(ctx, { state: 'spring' });
  ctx.setState('tokyo', false, true); sky.set('spring'); sky.U.uCover.value = SKY.cover; sky.U.uSeed.value = +(ctx.Q.get('skySeed') || SKY.seed); sky.drift(SKY.drift);
  sky.bake('tokyo'); ctx.setState('tokyo', false, true);
  return { ...set, sky };
}

export async function demo(ctx) {
  const set = await assemble(ctx); window.SET = set;
  const cal = await (await import('../props/calendar.js')).build(ctx, { kind: 'board', n: 10, extra: 9 });
  cal.group.position.set(...set.anchors.board); cal.group.rotation.y = set.anchors.boardYaw; ctx.scene.add(cal.group);
  // ?skyprobe=1: two more hook frames (t = 3, 4) with other cloud layouts, to choose SKY
  const probe = ctx.Q.get('skyprobe') === '1', PR = [null, null, null, { seed: 5.1, drift: 0 }, { seed: 2.6, drift: 60 }];
  let cur = -1;
  return { dur: probe ? 5 : VIEWS.length, update(t) { const j = Math.max(0, Math.min(probe ? 4 : 2, Math.floor(t + 1e-6))), i = Math.min(2, j), v = j > 2 ? VIEWS[0] : VIEWS[i];
      if (j !== cur) { cur = j; ctx.setState('tokyo', false, true); const p = PR[j] || SKY; set.sky.U.uSeed.value = p.seed; set.sky.drift(p.drift); }
      set.update(t); ctx.setCam(v.pos, v.look, v.fov); ctx.setShadow(v.sh); ctx.setFocus(8, { max: 0 }); } };
}
