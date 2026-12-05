// cast/costumes_oeufs.js: the cast of the Short "oeufs-crus" (raw eggs in Japan) for the character rig (cast/figure.js), collected in CAST_OEUFS (also the default export).
// Same look and construction as cast/costumes.js: white head with a thick outline and frontal face, headwear / hair on top, bell / egg body with the costume painted on a cylinder,
// thin dark limbs, drawn mittens / gloves and boots. Every def is a COPY (object spread) of the closest pack def (named in brackets) with a new costume, headwear, hair and face.
// Exports: VOYAGEUR, SERVEUR, OUVRIERE, SALARYMAN, OBASAN, ETUDIANT, CAST_OEUFS = { voyageur, serveur, ouvriere, salaryman, obasan, etudiant }, exOf (re-export).
// Usage: import { CAST_OEUFS, exOf } from './cast/costumes_oeufs.js'; const v = R6.make(ctx, CAST_OEUFS.voyageur); E: R6.expr(exOf(CAST_OEUFS.voyageur, 'surprise', R6.EX)).
//
//   voyageur  = the hero, young European tourist [CYCLIST]: messy chestnut hair with tufts; teal zip windbreaker, mustard hood collar, mustard backpack (straps in front, pack on the back),
//               small dark camera on a thin strap on the chest; white mittens, white sneakers. calm = slightly puzzled (one brow up); big surprise and worry.   (sheet refs/C01_voyageur.jpg)
//   serveur   = cook and waiter of a small Tokyo diner [DRIVER_STACHE / ENGINEER]: short black hair, white twisted hachimaki with a knot and two tails behind his left ear;
//               indigo crossed-collar work jacket (left over right), white undershirt V, cream waist apron with a bow at the front and strings round the back,
//               white towel over his left shoulder; white mittens, black shoes. calm = polite small smile.   (sheet refs/C02_serveur.jpg)
//   ouvriere  = worker of an egg grading plant [NURSE]: pale-blue bouffant hygiene cap with an elastic rim, black parted fringe; white work coat, pale-blue collar and buttons,
//               half-belt at the back; pale-blue gloves with long cuffs, white rubber boots. calm = concentrated (flat mouth).   (sheet refs/C03_ouvriere.jpg)
//   salaryman = Tokyo office worker at breakfast [DRIVER_STACHE without the moustache]: neat black side-parted hair, thin rectangular glasses; charcoal suit with lapels,
//               white shirt, narrow red tie, white pocket square; white mittens, black shoes. calm = content, lids half closed.
//   obasan    = elderly lady [GRANNY, new colours and details]: grey hair with a centre parting in a LOW bun at the nape, small round silver glasses, crow's feet;
//               open plum-violet cardigan with wooden buttons and patch pockets over a cream blouse with a round collar, dark pleated skirt; white gloves, dark flat shoes.
//   etudiant  = student [CYCLIST slim, a little shorter: teenager]: black bowl cut; navy school blazer with gold buttons, white shirt collar, maroon tie with gold stripes,
//               gold crest on the breast pocket, grey trousers colour on the lower body; white mittens, white sneakers.
// Costume coordinates as in cast/costumes.js: phi = azimuth around the body (0 front, + = the character's left = image right when facing the camera), v = 0 hem … 1 neck.
// Head drawing: Hd.frame (unit R, y toward the crown). Pieces around the head (hachimaki ring, knot, cap rim, fringe) are placed by angle and slide with the head turn (yaw = atan2(fx, fz)).
import { egg, exOf, NURSE } from './costumes.js';
import { CYCLIST, DRIVER_STACHE, GRANNY } from './costumes_civil.js';
export { exOf };

const OUT = '#1d1722', TAU = Math.PI * 2, HP = Math.PI / 2, PI = Math.PI;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, u) => a + (b - a) * u;
const wrap = a => ((a + Math.PI) % TAU + TAU) % TAU - Math.PI;
const LWH = Hd => 2.2 * Hd.wOut / Hd.R;
const yawOf = Hd => Math.atan2(Hd.fx, Hd.fz);
const lightH = Hd => [Hd.l2[0] * Hd.ux[0] + Hd.l2[1] * Hd.ux[1], Hd.l2[0] * Hd.uy[0] + Hd.l2[1] * Hd.uy[1]];

// ═══ drawing helpers (copied from cast/costumes_civil.js, where they are not exported) ═════════════════════════════
const button = (B, ph, v, r = .017, col = '#d9a540', dk = '#7a5418') => B.spot(ph, v, c => { c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fillStyle = col; c.fill(); c.lineWidth = .006; c.strokeStyle = dk; c.stroke();
  c.beginPath(); c.arc(-r * .3, r * .3, r * .32, 0, TAU); c.fillStyle = 'rgba(255,255,255,.7)'; c.fill(); });
function nape(Hd, col, y = -.3, o = {}) {
  if (Hd.back < .02) return; const { top = 1.3, jag = .06, seed = 1.3, colL } = o;
  Hd.frame(c => { c.globalAlpha = Hd.back; c.beginPath(); c.moveTo(-1.2, top); c.lineTo(1.2, top); for (let i = 0; i <= 12; i++) { const x = 1.2 - 2.4 * i / 12; c.lineTo(x, y - jag * Math.abs(Math.sin(i * seed))); }
    c.lineTo(-1.2, top); c.closePath(); c.fillStyle = col; c.fill();
    if (colL) { c.globalAlpha = Hd.back * .6; c.strokeStyle = colL; c.lineWidth = .04; c.lineCap = 'round'; for (let i = 0; i < 6; i++) { const x = -.6 + i * .24, y0 = Math.min(top, .9) - .15; c.beginPath(); c.moveTo(x, y0); c.quadraticCurveTo(x + .06, (y0 + y) / 2, x - .02, y + .1); c.stroke(); } }
    c.globalAlpha = 1; });
}
// lines in (phi, v) drawn in short pieces, so each piece is clipped to the visible side on its own
function seg(B, p0, v0, p1, v1, lw, col, n = 6) { for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n; B.curve([[lerp(p0, p1, a), lerp(v0, v1, a)], [lerp(p0, p1, b), lerp(v0, v1, b)]], lw, col); } }
// strap / ribbon in (phi, v): dark outline under a coloured core
const strapLine = (B, p0, v0, p1, v1, w, col, n = 8) => { seg(B, p0, v0, p1, v1, w + .014, OUT, n); seg(B, p0, v0, p1, v1, w, col, n); };
// hair shape on the head, drawn in hairTop: outlined only outside the head circle, so the hairline on the face stays clean; hl = highlight strokes [x0, y0, x1, y1]
function blob(Hd, path, col, hl, colL) {
  Hd.frame(c => {
    c.save(); c.beginPath(); c.rect(-5, -5, 10, 10); c.arc(0, 0, 1, 0, TAU, true); c.clip('evenodd'); path(c); c.lineWidth = LWH(Hd); c.strokeStyle = OUT; c.lineJoin = 'round'; c.stroke(); c.restore();
    path(c); c.fillStyle = col; c.fill();
    if (hl) { c.save(); path(c); c.clip(); c.strokeStyle = colL || 'rgba(255,255,255,.4)'; c.lineWidth = .04; c.lineCap = 'round'; c.globalAlpha = .7;
      for (const [x0, y0, x1, y1] of hl) { c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2 + .05, Math.max(y0, y1) + .05, x1, y1); c.stroke(); } c.restore(); }
  });
}
// hair tops (head units, y toward the crown); every path starts its own beginPath
const TOPS = {
  short: c => { c.beginPath(); c.moveTo(-1.05, .02); c.bezierCurveTo(-1.18, .7, -.6, 1.14, 0, 1.14); c.bezierCurveTo(.6, 1.14, 1.18, .7, 1.05, .02); c.lineTo(.9, .36); c.lineTo(.7, .5); c.lineTo(.45, .62); c.lineTo(.2, .56); c.lineTo(-.1, .66); c.lineTo(-.4, .58); c.lineTo(-.7, .5); c.lineTo(-.9, .3); c.closePath(); },
  parted: c => { c.beginPath(); c.moveTo(-1.05, .02); c.bezierCurveTo(-1.2, .7, -.6, 1.18, 0, 1.18); c.bezierCurveTo(.6, 1.18, 1.2, .7, 1.05, .02); c.lineTo(.92, .35); c.quadraticCurveTo(.7, .6, .2, .7); c.quadraticCurveTo(-.2, .64, -.5, .5); c.quadraticCurveTo(-.8, .46, -.9, .25); c.closePath(); },
  // new: centre parting combed to the sides (obasan), bowl cut with a straight fringe (etudiant)
  centre: c => { c.beginPath(); c.moveTo(-1.05, -.05); c.bezierCurveTo(-1.2, .72, -.62, 1.15, 0, 1.15); c.bezierCurveTo(.62, 1.15, 1.2, .72, 1.05, -.05); c.lineTo(.93, .22); c.quadraticCurveTo(.62, .58, .03, .66); c.lineTo(-.03, .66); c.quadraticCurveTo(-.62, .58, -.93, .22); c.closePath(); },
  bowl: c => { c.beginPath(); c.moveTo(-1.1, -.14); c.bezierCurveTo(-1.3, .86, -.7, 1.24, 0, 1.24); c.bezierCurveTo(.7, 1.24, 1.3, .86, 1.1, -.14); c.lineTo(.9, -.1); c.lineTo(.89, .4); c.quadraticCurveTo(0, .47, -.89, .4); c.lineTo(-.9, -.1); c.closePath(); },
};
// side hair like the rig's Hd.side (a sickle that grows on the far side when the head turns), but with a jagged lower edge instead of a straight cut
const sideJ = (Hd, sg, y0, y1, k, col) => Hd.frame(cc => { const ke = clamp(k - sg * Hd.fx * .55, .03, 1.2);
  cc.beginPath(); cc.moveTo(-1.3, y1); cc.lineTo(1.3, y1); for (let i = 0; i <= 12; i++) { const x = 1.3 - 2.6 * i / 12; cc.lineTo(x, y0 + (i % 2 ? .1 : -.03) + .06 * sg * x); } cc.closePath(); cc.clip();
  cc.beginPath(); cc.rect(-2, -2, 4, 4); cc.arc(-sg * ke, 0, 1, 0, TAU, true); cc.fillStyle = col; cc.fill('evenodd'); });
// hair set for a head without headwear: side hair + top (hairTop) + back of the head
function hairDo(style, col, colL, o = {}) {
  const top = TOPS[style], hl = o.hl || [[-.5, 1.0, .3, 1.05], [-.2, .85, .5, .9]], y0 = o.y0 ?? -.3;
  return {
    hairCol: col,
    hair(Hd) { sideJ(Hd, -1, y0, .55, .2, col); sideJ(Hd, 1, y0, .55, .2, col); nape(Hd, col, -.3, { colL }); },
    hairTop(Hd) { if (top) blob(Hd, top, col, hl, colL); if (o.extra) o.extra(Hd); },
  };
}
// spectacles in face units: round or rectangular rims, bridge and temples
function spectacles(c, d, o = {}) {
  const { kind = 'round', col = '#2c2e36', lw = .045, r = .23, tint = 'rgba(200,225,245,.16)' } = o, ex = d.eyeX ?? .29, ey = (d.eyeY ?? -.1) + .03;
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
  for (const sg of [-1, 1]) {
    c.beginPath(); if (kind === 'rect') c.roundRect(sg * ex - r * 1.05, ey - r * .72, r * 2.1, r * 1.44, .05); else c.arc(sg * ex, ey, r, 0, TAU);
    c.fillStyle = tint; c.fill(); c.lineWidth = lw; c.strokeStyle = col; c.stroke();
    c.beginPath(); c.arc(sg * ex, ey, r * .72, 2.3, 2.9); c.lineWidth = .03; c.strokeStyle = 'rgba(255,255,255,.7)'; c.stroke();
    c.beginPath(); c.moveTo(sg * (ex + r), ey + .03); c.lineTo(sg * .98, ey + .08); c.lineWidth = .035; c.strokeStyle = col; c.stroke();
  }
  c.beginPath(); c.moveTo(-(ex - r), ey + .02); c.quadraticCurveTo(0, ey + .1, ex - r, ey + .02); c.lineWidth = .035; c.strokeStyle = col; c.stroke(); c.restore();
}
const ribs = (B, p0, p1, v0, v1, step, lw, col) => { for (let p = p0; p <= p1; p += step) B.vline(p, v0, v1, lw, col); };
const patchPocket = (B, ph, v, w, h, col, line, btn) => { B.poly([[ph - w, v - h], [ph + w, v - h], [ph + w, v], [ph - w, v]], col, line, .006); B.poly([[ph - w - .01, v - .028], [ph + w + .01, v - .028], [ph + w + .01, v + .026], [ph - w - .01, v + .026]], col, OUT, .005); if (btn) button(B, ph, v - .01, .012, btn[0], btn[1]); };
const trousers = (B, v, col, crease = 'rgba(0,0,0,.35)') => { B.band(0, v, col); B.vline(0, 0, v, .008, crease); };

// ═══ new shared helpers ══════════════════════════════════════════════════════════════════════════════════════════
const SNEAK_W = { col: '#fbfbf8', sole: '#d3d8de', lace: '#a7afb9' }, SHOE_BLK = { col: '#26242b', sole: '#0c0b0e', lace: null };
const mittW = cuff => ({ col: '#f6f3ec', cuff, knit: '#ffffff' });   // white mittens, cuff in the sleeve colour
// closed path through points [x, y, sharp]: sharp points (tuft tips, fringe points) are corners, the others are smoothed (quadratic through the midpoints)
function softPath(c, pts) {
  const n = pts.length, M = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], m0 = M(pts[n - 1], pts[0]);
  c.beginPath(); c.moveTo(m0[0], m0[1]);
  for (let i = 0; i < n; i++) { const p = pts[i], m = M(p, pts[(i + 1) % n]); if (p[2]) { c.lineTo(p[0], p[1]); c.lineTo(m[0], m[1]); } else c.quadraticCurveTo(p[0], p[1], m[0], m[1]); }
  c.closePath();
}
// flat messy hair (hairTop): outer contour with a few pointed tufts (slides a little with the head turn), jagged fringe that slides with the face; outlined outside the head,
// thinner line on the fringe inside the head (fades from behind, where the rig fills the head with def.hairCol)
function messyHair(Hd, top, fringe, col, colL, hl) {
  const os = Hd.fx * .05, fs = Hd.fx * .18, fr = 1 - Hd.back, pts = [...top.map(p => [p[0] + os, p[1], p[2]]), ...fringe.map(p => [p[0] + fs * (1 - Math.abs(p[0])), p[1], p[2]])];
  Hd.frame(c => { const path = () => softPath(c, pts); c.lineJoin = 'round';
    c.save(); c.beginPath(); c.rect(-5, -5, 10, 10); c.arc(0, 0, 1, 0, TAU, true); c.clip('evenodd'); path(); c.lineWidth = LWH(Hd); c.strokeStyle = OUT; c.stroke(); c.restore();
    path(); c.fillStyle = col; c.fill();
    if (hl) { c.save(); path(); c.clip(); c.strokeStyle = colL; c.lineWidth = .045; c.lineCap = 'round'; c.globalAlpha = .75; for (const [x0, y0, x1, y1] of hl) { c.beginPath(); c.moveTo(x0 + os, y0); c.quadraticCurveTo((x0 + x1) / 2 + os + .04, Math.max(y0, y1) + .06, x1 + os, y1); c.stroke(); } c.restore(); }
    if (fr > .02) { c.save(); c.globalAlpha = fr; c.beginPath(); c.arc(0, 0, 1, 0, TAU); c.clip(); path(); c.lineWidth = LWH(Hd) * .55; c.strokeStyle = OUT; c.stroke(); c.restore(); } });
}
// hachimaki: twisted white headband round the head at height yc (front edge lower when seen from above, as for the rig's headwear), rope twists that slide with the head turn,
// knot with two tails at azimuth `knot` (radians from the face, + = the character's left). side = 1: front half and a near knot (hairTop); side = -1: a far knot only (hairBack, the head covers it).
function hachimaki(Hd, side, o = {}) {
  const { yc = .58, hw = .085, rr = 1.04, col = '#f6f6f2', colD = '#b2b2ba', knot = 2.35, n = 15 } = o;
  Hd.frame(c => {
    const kb = (Hd.el >= -.05 ? 1 : -1) * Math.max(Math.abs(Hd.el), .08), al = yawOf(Hd), X = a => rr * Math.sin(a), Y = (a, y) => y - kb * rr * Math.cos(a);
    const ak = wrap(knot + al), ck = Math.cos(ak);
    const drawKnot = () => { const s = Math.sin(ak) >= 0 ? 1 : -1, kx = X(ak) * 1.02, ky = Y(ak, yc) + .02, lw = LWH(Hd) * .75;
      for (const [ang, L] of [[.75, .36], [-.42, .3]]) { const a = s > 0 ? ang : PI - ang, dx = Math.cos(a), dy = Math.sin(a), px = -dy, py = dx;
        c.beginPath(); c.moveTo(kx + px * .06, ky + py * .06); c.lineTo(kx + dx * L + px * .075, ky + dy * L + py * .075); c.lineTo(kx + dx * (L - .05) - px * .07, ky + dy * (L - .05) - py * .07); c.lineTo(kx - px * .06, ky - py * .06); c.closePath();
        c.lineJoin = 'round'; c.lineWidth = lw; c.strokeStyle = OUT; c.stroke(); c.fillStyle = col; c.fill();
        c.beginPath(); c.moveTo(kx + dx * .1, ky + dy * .1); c.lineTo(kx + dx * (L - .06), ky + dy * (L - .06)); c.lineWidth = .025; c.strokeStyle = colD; c.stroke(); }
      c.beginPath(); c.ellipse(kx, ky, .12, .1, 0, 0, TAU); c.lineWidth = lw; c.strokeStyle = OUT; c.stroke(); c.fillStyle = col; c.fill();
      c.beginPath(); c.arc(kx, ky, .07, .3, 2.2); c.lineWidth = .03; c.strokeStyle = colD; c.stroke(); };
    if (side < 0) { if (ck < 0 && Math.abs(Math.sin(ak)) > .5) drawKnot(); return; }
    const ring = () => { c.beginPath(); for (let i = 0; i <= 32; i++) { const a = -HP + PI * i / 32; c.lineTo(X(a), Y(a, yc + hw)); } for (let i = 32; i >= 0; i--) { const a = -HP + PI * i / 32; c.lineTo(X(a), Y(a, yc - hw)); } c.closePath(); };
    ring(); c.lineJoin = 'round'; c.lineWidth = LWH(Hd) * .8; c.strokeStyle = OUT; c.stroke(); c.fillStyle = col; c.fill();
    c.save(); ring(); c.clip(); c.lineCap = 'round';
    c.beginPath(); for (let i = 0; i <= 24; i++) { const a = -HP + PI * i / 24; c.lineTo(X(a), Y(a, yc - hw * .55)); } c.lineWidth = hw * .9; c.strokeStyle = 'rgba(150,150,165,.35)'; c.stroke();   // shade on the lower half
    for (let j = 0; j < n; j++) { const a = wrap(j / n * TAU + al), ca = Math.cos(a); if (ca < .12) continue; const d = .13 * (.5 + .5 * ca);
      const p = [X(a - d), Y(a - d, yc - hw * 1.1)], m = [X(a + d * .2), Y(a, yc)], q = [X(a + d), Y(a + d, yc + hw * 1.1)];
      c.beginPath(); c.moveTo(p[0] + .03, p[1]); c.quadraticCurveTo(m[0] + .05, m[1], q[0] + .03, q[1]); c.lineWidth = .06 * ca; c.strokeStyle = colD; c.stroke();
      c.beginPath(); c.moveTo(p[0], p[1]); c.quadraticCurveTo(m[0], m[1] + .02, q[0], q[1]); c.lineWidth = .028 * (.4 + .6 * ca); c.strokeStyle = OUT; c.stroke(); }
    c.restore();
    if (ck >= 0) drawKnot();
  });
}
// bouffant hygiene cap (hairTop): puffy gathered shape over the crown, elastic rim round the face opening; the opening slides with the head turn and closes from behind
function bouffant(Hd, o) {
  const { col, colD, colL } = o;
  Hd.frame(c => {
    const fx = Hd.fx, bk = Hd.back, cx = fx * .3, hw = .98 - .4 * Math.abs(fx), yT = lerp(.7, -.26, bk), yS = -.3, [lx, ly] = lightH(Hd);
    const rimY = t => yS + (yT - yS) * Math.pow(Math.max(0, 1 - t * t), .35);
    const shape = () => { c.beginPath(); c.moveTo(-1.02, -.34); c.bezierCurveTo(-1.24, .2, -1.2, 1.02, -.62, 1.25); c.quadraticCurveTo(-.04 * fx, 1.47, .62, 1.25); c.bezierCurveTo(1.2, 1.02, 1.24, .2, 1.02, -.34);
      c.lineTo(cx + hw, yS); for (let i = 1; i < 24; i++) { const t = 1 - 2 * i / 24; c.lineTo(cx + t * hw, rimY(t)); } c.lineTo(cx - hw, yS); c.closePath(); };
    shape(); c.lineJoin = 'round'; c.lineWidth = LWH(Hd) * .85; c.strokeStyle = OUT; c.stroke(); c.fillStyle = col; c.fill();
    c.save(); shape(); c.clip();
    const g = c.createLinearGradient(lx * .9, ly * .9 + .5, -lx * .9, -ly * .9 + .5); g.addColorStop(0, 'rgba(255,255,255,.35)'); g.addColorStop(.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(40,70,90,.22)'); c.fillStyle = g; c.fillRect(-2, -2, 4, 4);
    c.lineCap = 'round'; c.strokeStyle = colD; c.lineWidth = .03;
    for (let i = -5; i <= 5; i++) { const t = i / 5.6, x = cx + t * hw, y = rimY(t) + .14; if (Math.abs(x) > 1.08) continue; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + .05 * Math.sign(t || 1), y + .16, x + .02 * t, y + .3 + .08 * (1 - t * t)); c.stroke(); }   // gathers above the rim
    for (const [x, y, x2, y2] of [[-.95, .2, -.8, .62], [.95, .2, .8, .62], [-.55, .98, -.2, 1.22], [.2, 1.22, .55, .98]]) { c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo((x + x2) / 2 + .05, (y + y2) / 2, x2, y2); c.stroke(); }
    c.restore();
    // elastic rim: lighter strip along the opening with a line on its upper edge
    if (bk < .95) { c.save(); c.globalAlpha = 1 - bk; c.beginPath(); for (let i = 0; i <= 24; i++) { const t = 1 - 2 * i / 24; c.lineTo(cx + t * hw * 1.02, rimY(t) + .07); } c.lineWidth = .12; c.strokeStyle = colL; c.stroke();
      c.beginPath(); for (let i = 0; i <= 24; i++) { const t = 1 - 2 * i / 24; c.lineTo(cx + t * hw * 1.04, rimY(t) + .135); } c.lineWidth = .028; c.strokeStyle = OUT; c.stroke(); c.restore(); }
  });
}
// low bun at the nape: behind the head from the front and side, over it from behind
const lowBun = (col, colL) => Hd => Hd.frame(c => { const x = -Hd.fx * .9, y = -.28, r = .3; c.beginPath(); c.arc(x, y, r, 0, TAU); c.lineWidth = LWH(Hd); c.strokeStyle = OUT; c.stroke(); c.fillStyle = col; c.fill();
  c.strokeStyle = colL; c.lineWidth = .04; c.lineCap = 'round'; c.beginPath(); c.arc(x, y, r * .58, .5, 2.7); c.stroke(); c.beginPath(); c.arc(x, y, r * .35, 3.7, 5.7); c.stroke(); });

// ══════════════════════════════════════════════════════════════════════════════════════════════════════════════════
// VOYAGEUR [CYCLIST] the hero (sheet C01): chestnut #8c4128, teal #428a86, mustard #d29d38, camera #3f403f, lens #9bb4be (measured)
// ══════════════════════════════════════════════════════════════════════════════════════════════════════════════════
const VY = { j: '#428a86', jl: '#6fb3ae', jd: '#285c59', m: '#d29d38', ml: '#f0c76a', md: '#93651a', cam: '#3f403f', camd: '#222224', caml: '#6a6b6c', lens: '#9bb4be', h: '#8c4128', hl: '#b8673f', hd: '#562313', tee: '#f7f5ef' };
function voyageurCostume(B) {
  // (v above ~.86 is hidden by the head and v must stay ≤ 1: the rig's body profile is undefined above the neck)
  const c = B.c, P0 = PI - .74, P1 = PI + .74;
  B.band(0, 1, VY.j);
  B.band(0, .045, VY.jd); B.hline(.045, .006, 'rgba(10,40,38,.6)');                                                             // elastic hem
  for (const sg of [-1, 1]) B.vline(sg * 1.5, .05, .8, .006, VY.jd);                                                               // side seams
  B.vline(0, .045, .72, .016, VY.jd); c.setLineDash([.006, .006]); B.vline(0, .05, .71, .006, VY.jl); c.setLineDash([]);            // centre zip
  B.spot(0, .64, cc => { cc.beginPath(); cc.moveTo(-.016, .02); cc.lineTo(.016, .02); cc.lineTo(.008, -.035); cc.lineTo(-.008, -.035); cc.closePath(); cc.fillStyle = '#c9ccd0'; cc.fill(); cc.lineWidth = .005; cc.strokeStyle = OUT; cc.stroke(); });
  // backpack on the back: body, flap, front pocket, two buckle straps
  B.panel(P0, P1, .22, .78, VY.m, 18);
  B.hline(.22, .009, OUT, P0, P1); B.vline(P0, .22, .78, .009, OUT); B.vline(P1, .22, .78, .009, OUT);
  B.panel(P0 + .03, P1 - .03, .56, .78, VY.ml, 18); B.hline(.56, .008, VY.md, P0 + .03, P1 - .03); B.hline(.78, .009, OUT, P0, P1);
  B.panel(PI - .42, PI + .42, .26, .45, VY.ml, 10); B.hline(.45, .007, VY.md, PI - .42, PI + .42); B.hline(.26, .006, VY.md, PI - .42, PI + .42); B.vline(PI - .42, .26, .45, .006, VY.md); B.vline(PI + .42, .26, .45, .006, VY.md);
  for (const s of [-1, 1]) { B.vline(PI + s * .26, .45, .64, .03, VY.md); B.spot(PI + s * .26, .52, cc => { cc.fillStyle = '#e6e2d6'; cc.fillRect(-.016, -.011, .032, .022); cc.lineWidth = .004; cc.strokeStyle = OUT; cc.strokeRect(-.016, -.011, .032, .022); }); }
  // straps over both shoulders, down the front to the sides, then round to the bottom of the pack
  for (const sg of [-1, 1]) { strapLine(B, sg * .56, .97, sg * .95, .4, .036, VY.m); strapLine(B, sg * .95, .4, sg * (PI - .66), .26, .03, VY.m);
    B.spot(sg * .8, .6, cc => { cc.fillStyle = VY.md; cc.fillRect(-.022, -.012, .044, .024); cc.lineWidth = .004; cc.strokeStyle = OUT; cc.strokeRect(-.022, -.012, .044, .024); }); }
  // hood collar: mustard all round the neck, V opening on the tee in front, rolled hood on the back over the pack
  B.band(.76, 1, VY.m); B.hline(.76, .007, VY.md, .5, PI); B.hline(.76, .007, VY.md, -PI, -.5);
  B.poly([[-.21, .93], [.21, .93], [0, .68]], VY.tee, null);
  for (const sg of [-1, 1]) B.poly([[sg * .02, .68], [sg * .23, .93], [sg * .6, .93], [sg * .5, .76]], VY.m, OUT, .007);
  B.poly([[PI - .62, .84], [PI - .46, .72], [PI - .2, .68], [PI, .67], [PI + .2, .68], [PI + .46, .72], [PI + .62, .84], [PI + .62, .97], [PI - .62, .97]], VY.m, OUT, .008);
  B.curve([[PI - .32, .8], [PI, .76], [PI + .32, .8]], .006, VY.md);
  // small dark camera on a thin strap on the chest
  for (const sg of [-1, 1]) seg(B, sg * .3, .86, sg * .24, .57, .011, '#1c1c1e', 5);
  B.spot(0, .5, cc => { const w = .068, h = .041; cc.lineJoin = 'round';
    cc.beginPath(); cc.roundRect(-w * .45, h * .7, w * .6, h * .55, .006); cc.fillStyle = VY.cam; cc.fill(); cc.lineWidth = .007; cc.strokeStyle = OUT; cc.stroke();
    cc.beginPath(); cc.roundRect(-w, -h, 2 * w, 2 * h, .012); cc.fillStyle = VY.cam; cc.fill(); cc.lineWidth = .008; cc.stroke();
    cc.fillStyle = VY.camd; cc.fillRect(-w + .006, -h + .006, w * .32, 2 * h - .012);
    cc.beginPath(); cc.arc(.006, -.002, .031, 0, TAU); cc.fillStyle = VY.camd; cc.fill(); cc.lineWidth = .006; cc.strokeStyle = OUT; cc.stroke();
    cc.beginPath(); cc.arc(.006, -.002, .019, 0, TAU); cc.fillStyle = VY.lens; cc.fill(); cc.beginPath(); cc.arc(.001, .004, .007, 0, TAU); cc.fillStyle = 'rgba(255,255,255,.85)'; cc.fill();
    cc.beginPath(); cc.arc(w * .72, h * .6, .007, 0, TAU); cc.fillStyle = '#c9ccd0'; cc.fill(); });
}
// flat messy hair (sheet C01): smooth cap with five pointed tufts (left, top-left, top, top-right, right) and a fringe with three points
const VY_TOP = [[1.0, .1], [1.1, .42], [1.08, .66], [1.3, .78, 1], [1.04, .86], [.86, 1.06], [1.02, 1.3, 1], [.6, 1.2], [.2, 1.27], [.02, 1.46, 1], [-.12, 1.27], [-.42, 1.22], [-.66, 1.46, 1], [-.72, 1.08], [-.98, .88], [-1.32, .9, 1], [-1.1, .64], [-1.1, .4], [-1.0, .1]];
const VY_FRINGE = [[-.93, .26], [-.74, .62], [-.5, .4, 1], [-.28, .67], [.02, .38, 1], [.24, .66], [.52, .41, 1], [.75, .62], [.93, .28]];
export const VOYAGEUR = {
  ...CYCLIST, name: 'voyageur', base: VY.j, hairCol: VY.h, brow: VY.hd, browMin: 1, capShade: .5, faceY: -.05,
  G: { ...CYCLIST.G, shW: .14 }, bodyW: 1.3, wp: egg(.36, .7),
  hair(Hd) { sideJ(Hd, -1, -.15, .7, .2, VY.h); sideJ(Hd, 1, -.15, .7, .2, VY.h); nape(Hd, VY.h, -.32, { colL: VY.hl }); },
  hairTop(Hd) { messyHair(Hd, VY_TOP, VY_FRINGE, VY.h, VY.hl, [[-.55, 1.0, -.15, 1.12], [.15, 1.1, .6, 1.0], [-.85, .7, -.7, .95], [.7, .72, .88, .9]]); },
  costume: voyageurCostume,
  hand: ['#f6f3ec'], mitten: mittW(VY.j), glove: undefined, boot: SNEAK_W,
  EX: {
    calm: { open: .78, browA: 1, browAsym: .9, browTilt: -.1, smile: .1, mw: .12, mouthX: .55 },                   // slightly puzzled: one brow up, crooked small mouth
    smile: { open: .7, browA: 1, smile: .9, mw: .19 },
    surprise: { wide: 1, browA: 1, browY: .2, browTilt: -.25, smile: 0, mopen: .85, mw: .13 },                    // big and readable
    worry: { wide: .95, cross: .35, browA: 1, browY: .13, browTilt: -.9, smile: -.85, mw: .15, sweat: 1 },
    effort: { open: .4, lidTilt: .55, squint: .3, browA: 1, browTilt: .7, smile: -.2, mopen: .42, teeth: 2, mw: .23, sweat: .6 },
  },
};

// ══════════════════════════════════════════════════════════════════════════════════════════════════════════════════
// SERVEUR [DRIVER_STACHE / ENGINEER] cook and waiter (sheet C02): hair #2f2f2f, indigo #41466a, apron #f2eace, towel #f3f5f8 (measured)
// ══════════════════════════════════════════════════════════════════════════════════════════════════════════════════
const SV = { j: '#41466a', jl: '#5f6592', jd: '#272a45', col: '#363a5c', under: '#f6f4ee', ap: '#f2eace', apl: '#fffaea', apd: '#cdbf98', tw: '#f3f5f8', twd: '#b9c1cc', h: '#2f2f2f', hl: '#5c5c66', hd: '#161618' };
function serveurCostume(B) {
  const c = B.c;
  B.band(0, 1, SV.j); B.hline(.03, .008, SV.jd);
  B.vline(PI, .05, .86, .006, 'rgba(10,12,40,.45)'); for (const sg of [-1, 1]) B.vline(sg * 1.5, .05, .86, .006, 'rgba(10,12,40,.4)');
  // collar band round the back of the neck (v above ~.86 is hidden by the head; v must stay ≤ 1)
  B.panel(.85, PI, .82, 1, SV.col, 10); B.panel(-PI, -.85, .82, 1, SV.col, 10); B.hline(.82, .007, OUT, .85, PI); B.hline(.82, .007, OUT, -PI, -.85);
  // white undershirt in the V, then the crossed collar: the wearer's right panel under, the left panel over it (left over right)
  B.poly([[-.4, .97], [.4, .97], [-.04, .56]], SV.under, null);
  B.poly([[-.5, .97], [-.32, .97], [.08, .56], [-.06, .52]], SV.col, OUT, .007);
  B.poly([[.26, .97], [.44, .97], [-.62, .36], [-.8, .36]], SV.col, OUT, .007);
  B.curve([[.35, .95], [-.71, .38]], .004, 'rgba(160,170,220,.35)');
  // apron from the waist down: panel in front, strings round the waist, bow at the front, knot at the back
  B.panel(-1.25, 1.25, 0, .41, SV.ap, 24); for (const sg of [-1, 1]) B.vline(sg * 1.25, 0, .41, .009, OUT);
  B.hline(.014, .014, SV.apd, -1.25, 1.25); for (const p of [-.62, .12, .7]) B.vline(p, .03, .36, .004, 'rgba(150,130,90,.5)');
  B.band(.38, .44, SV.ap); B.hline(.38, .006, 'rgba(60,50,30,.75)'); B.hline(.44, .006, 'rgba(60,50,30,.75)');
  const bow = (cc, tails) => { cc.lineJoin = 'round'; cc.lineCap = 'round';
    if (tails) for (const [x0, x1, y1] of [[-.008, -.026, -.1], [.008, .03, -.094]]) { cc.beginPath(); cc.moveTo(x0, -.008); cc.quadraticCurveTo(x0 + (x1 - x0) * .2, y1 * .5, x1, y1); cc.lineWidth = .012; cc.strokeStyle = OUT; cc.stroke(); cc.lineWidth = .006; cc.strokeStyle = SV.ap; cc.stroke(); }
    for (const sg of [-1, 1]) { cc.beginPath(); cc.ellipse(sg * .032, .006, .03, .015, sg * .35, 0, TAU); cc.fillStyle = SV.ap; cc.fill(); cc.lineWidth = .005; cc.strokeStyle = OUT; cc.stroke(); }
    cc.beginPath(); cc.arc(0, 0, .012, 0, TAU); cc.fillStyle = SV.apl; cc.fill(); cc.lineWidth = .005; cc.strokeStyle = OUT; cc.stroke(); };
  B.spot(0, .41, cc => bow(cc, true)); B.spot(PI, .41, cc => bow(cc, true));
  // white towel over his left shoulder: front piece, over the shoulder, back piece
  B.panel(.46, PI - .44, .84, 1, SV.tw, 14); B.hline(.84, .007, OUT, .46, PI - .44);
  B.poly([[.46, .99], [.8, .99], [.82, .5], [.66, .45], [.48, .51]], SV.tw, OUT, .007);
  for (const p of [.58, .7]) B.curve([[p, .96], [p + .01, .52]], .006, SV.twd);
  B.poly([[PI - .78, .99], [PI - .44, .99], [PI - .46, .56], [PI - .62, .52], [PI - .8, .57]], SV.tw, OUT, .007);
  B.curve([[PI - .6, .96], [PI - .61, .56]], .006, SV.twd);
}
const SV_HAIR = hairDo('short', SV.h, SV.hl, { y0: -.05, hl: [[-.6, .98, -.15, 1.05], [.15, 1.02, .6, .98]] });
export const SERVEUR = {
  ...DRIVER_STACHE, name: 'serveur', base: SV.j, hairCol: SV.h, brow: SV.hd, browMin: 1, mouthY: -.52, eyeY: -.08, faceY: -.1, capShade: .55,
  G: { ...DRIVER_STACHE.G, TL: .58 }, bodyW: 1.36, top: .9, flare: 1.05,
  hairBack(Hd) { hachimaki(Hd, -1); },
  hair: SV_HAIR.hair,
  hairTop(Hd) { SV_HAIR.hairTop(Hd); hachimaki(Hd, 1); },
  face: undefined,
  costume: serveurCostume,
  hand: ['#f6f3ec'], mitten: mittW(SV.j), glove: undefined, boot: SHOE_BLK,
  EX: {
    calm: { open: .5, browA: 1, smile: .62, mw: .16 },                                                             // polite small smile
    smile: { open: .45, browA: 1, smile: 1, mw: .2 },
    surprise: { wide: 1, browA: 1, browY: .12, browTilt: -.2, smile: 0, mopen: .6, mw: .1 },
    worry: { wide: .9, browA: 1, browY: .08, browTilt: -.75, smile: -.6, mw: .13, sweat: 1 },
    proud: { open: .45, browA: 1, browY: .04, smile: .95, mw: .2, mouthX: .3 },
  },
};

// ══════════════════════════════════════════════════════════════════════════════════════════════════════════════════
// OUVRIERE [NURSE] egg grading plant worker (sheet C03): cap #d2e9ea, collar and gloves #9dbad5, buttons #81919f, placket line #8897a5 (measured)
// ══════════════════════════════════════════════════════════════════════════════════════════════════════════════════
const OV = { w: '#fbfbf9', wd: '#e2e7ed', ln: '#8897a5', bl: '#9dbad5', bll: '#c4d8ea', bld: '#6c8cae', bt: '#81919f', cap: '#d2e9ea', capD: '#8fb2b8', capL: '#eef9f9', h: '#2b2a30', hl: '#5a5966', gl: '#9ab8d3', glc: '#86a6c4' };
function ouvriereCostume(B) {
  const c = B.c;
  B.band(0, 1, OV.w);
  B.hline(.03, .008, OV.ln); for (const sg of [-1, 1]) B.vline(sg * 1.5, .05, .84, .005, 'rgba(120,135,150,.5)');
  B.vline(.05, .03, .74, .012, OV.ln);                                                                                          // placket edge
  for (const v of [.16, .32, .48, .64]) B.spot(.12, v, cc => { cc.beginPath(); cc.ellipse(0, 0, .009, .017, 0, 0, TAU); cc.fillStyle = OV.bt; cc.fill(); });   // pale blue-grey buttons
  // back: centre seam and a half-belt with two buttons
  B.vline(PI, .05, .4, .005, 'rgba(120,135,150,.5)'); B.panel(PI - .62, PI + .62, .44, .5, OV.wd, 10); B.hline(.44, .006, OV.ln, PI - .62, PI + .62); B.hline(.5, .006, OV.ln, PI - .62, PI + .62);
  for (const s of [-1, 1]) B.spot(PI + s * .5, .47, cc => { cc.beginPath(); cc.arc(0, 0, .011, 0, TAU); cc.fillStyle = OV.bt; cc.fill(); });
  // pale blue collar: stand round the neck, wings in front, light V
  B.band(.8, 1, OV.bl); B.hline(.8, .006, OV.bld, .5, PI); B.hline(.8, .006, OV.bld, -PI, -.5);
  B.poly([[-.19, .96], [.19, .96], [0, .7]], OV.bll, null);
  for (const sg of [-1, 1]) B.poly([[sg * .01, .7], [sg * .2, .92], [sg * .54, .9], [sg * .48, .76]], OV.bl, OV.bld, .007);
}
export const OUVRIERE = {
  ...NURSE, name: 'ouvriere', base: OV.w, hairCol: null, brow: OV.h, browMin: 1, capShade: .5, faceY: -.12,
  G: { ...NURSE.G, shW: .14, bootK: 1.12 }, bodyW: 1.45, top: .74, flare: 1.16,
  hat: undefined, hairBack: undefined,
  hair(Hd) {   // black fringe parted in the middle, under the cap rim (fades from behind); stops above the brows (face lowered with faceY)
    if (Hd.back > .98) return; const fx = Hd.fx, cx = fx * .3, hw = .98 - .4 * Math.abs(fx);
    Hd.frame(c => { c.globalAlpha = 1 - Hd.back; c.beginPath(); c.moveTo(cx - hw * .97, -.04); c.quadraticCurveTo(cx - hw * .46, .3, cx - .06, .47); c.lineTo(cx, .56); c.lineTo(cx + .06, .47); c.quadraticCurveTo(cx + hw * .46, .3, cx + hw * .97, -.04);
      c.lineTo(cx + hw * 1.1, 1.2); c.lineTo(cx - hw * 1.1, 1.2); c.closePath(); c.fillStyle = OV.h; c.fill();
      c.strokeStyle = OV.hl; c.lineWidth = .035; c.lineCap = 'round'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(cx + s * .14, .5); c.quadraticCurveTo(cx + s * .42, .42, cx + s * .7, .2); c.stroke(); } c.globalAlpha = 1; });
  },
  hairTop(Hd) { bouffant(Hd, { col: OV.cap, colD: OV.capD, colL: OV.capL }); },
  face: undefined,
  costume: ouvriereCostume,
  hand: [OV.gl], mitten: undefined, glove: { col: OV.gl, cuff: OV.glc, flare: .3 }, boot: { col: '#f4f3ef', sole: '#c4c2bd', lace: null },
  EX: {
    calm: { open: .72, browA: 1, browTilt: .3, browY: -.02, smile: 0, mw: .1 },                                    // concentrated: flat mouth, brows a little down
    smile: { open: .6, browA: 1, smile: .8, mw: .17 },
    surprise: { wide: 1, browA: 1, browY: .14, browTilt: -.15, smile: 0, mopen: .55, mw: .1 },
    worry: { wide: .9, browA: 1, browY: .1, browTilt: -.75, smile: -.6, mw: .12, sweat: 1 },
    deadpan: { open: .5, browA: 1, smile: 0, mw: .1 },
  },
};

// ══════════════════════════════════════════════════════════════════════════════════════════════════════════════════
// SALARYMAN [DRIVER_STACHE without the moustache] office worker at breakfast (no sheet)
// ══════════════════════════════════════════════════════════════════════════════════════════════════════════════════
const SM = { s: '#3b3e48', sl: '#5c6070', sd: '#1f2128', sh: '#f6f4ee', tie: '#c8283a', tied: '#7a1016', tiek: '#a82030', h: '#1d1c22', hl: '#4f4e5c' };
function salarymanCostume(B) {
  const c = B.c;
  B.band(0, 1, SM.s); B.hline(.04, .007, 'rgba(120,124,150,.4)');
  B.vline(.03, 0, .42, .01, SM.sd);                                                                                   // front opening below the lapels
  B.vline(PI, 0, .18, .009, SM.sd); B.vline(PI, .18, .9, .005, 'rgba(10,10,20,.45)');                                  // back vent and seam
  B.panel(.8, PI, .84, 1, SM.sl, 10); B.panel(-PI, -.8, .84, 1, SM.sl, 10); B.panel(.8, PI, .92, 1, SM.sh, 10); B.panel(-PI, -.8, .92, 1, SM.sh, 10);   // collar, shirt collar (v ≤ 1)
  B.poly([[-.12, .98], [.12, .98], [.2, .42], [0, .37], [-.2, .42]], SM.sh, null);                                     // shirt
  B.poly([[-.025, .81], [.028, .81], [.036, .45], [0, .39], [-.034, .45]], SM.tie, SM.tied, .006);                     // narrow red tie and knot (below the head line)
  B.poly([[-.042, .87], [.047, .87], [.032, .8], [-.027, .8]], SM.tiek, OUT, .005);
  for (const sg of [-1, 1]) { B.poly([[sg * .08, .42], [sg * .36, .6], [sg * .44, .8], [sg * .5, .98], [sg * .14, .98]], SM.sl, OUT, .007);
    B.poly([[sg * .045, .9], [sg * .17, .9], [sg * .1, .79]], SM.sh, OUT, .004); }
  for (const v of [.3, .17]) button(B, .06, v, .014, '#16171c', '#5c6070');
  B.poly([[.52, .7], [.76, .7], [.76, .73], [.52, .73]], null, SM.sd, .006); B.poly([[.58, .73], [.64, .77], [.7, .73]], '#fbfaf6', OUT, .004);   // breast pocket with a pocket square
  for (const sg of [-1, 1]) B.poly([[sg * .45, .22], [sg * .82, .22], [sg * .82, .26], [sg * .45, .26]], SM.s, SM.sd, .006);                        // pocket flaps
}
const SM_HAIR = hairDo('parted', SM.h, SM.hl, { hl: [[-.42, .62, -.3, 1.1], [-.1, .8, .55, .95], [.05, .98, .62, 1.05]] });
export const SALARYMAN = {
  ...DRIVER_STACHE, name: 'salaryman', base: SM.s, hairCol: SM.h, brow: SM.h, browMin: 1, mouthY: -.58, eyeY: -.08,
  G: { ...DRIVER_STACHE.G, TL: .6 }, bodyW: 1.26, top: .86, flare: 1.02,
  hair: SM_HAIR.hair, hairTop: SM_HAIR.hairTop,
  face(c) { spectacles(c, SALARYMAN, { kind: 'rect', col: '#26262c', lw: .038, r: .19 }); },
  costume: salarymanCostume,
  hand: ['#f6f3ec'], mitten: mittW(SM.s), glove: undefined, boot: SHOE_BLK,
  EX: {
    calm: { open: .32, browA: 1, browY: .02, smile: .62, mw: .14 },                                                // content, lids half closed
    smile: { open: .4, browA: 1, smile: 1, mw: .2 },
    surprise: { wide: 1, browA: 1, browY: .16, browTilt: -.2, smile: 0, mopen: .55, mw: .1 },
    worry: { wide: .9, browA: 1, browY: .1, browTilt: -.75, smile: -.6, mw: .13, sweat: 1 },
  },
};

// ══════════════════════════════════════════════════════════════════════════════════════════════════════════════════
// OBASAN [GRANNY, new colours and details] elderly lady (no sheet)
// ══════════════════════════════════════════════════════════════════════════════════════════════════════════════════
const OB = { p: '#7b3a6e', pl: '#a8679a', pd: '#4c1f45', bl: '#f1e6cc', bld: '#b9a77a', sk: '#3a3446', skd: '#211d2a', h: '#b9b6b1', hl: '#e4e2de', hd: '#86827c', wood: '#c9955a', woodd: '#6b4220' };
function obasanCostume(B) {
  const c = B.c;
  B.band(0, .3, OB.sk); for (let p = -PI; p < PI; p += .52) B.vline(p + .2, 0, .29, .006, OB.skd); B.hline(.3, .008, OB.skd);   // dark pleated skirt
  B.band(.28, 1, OB.bl);                                                                                                // cream blouse
  B.vline(0, .3, .86, .006, OB.bld); for (const v of [.42, .56, .7]) B.spot(.03, v, cc => { cc.beginPath(); cc.arc(0, 0, .009, 0, TAU); cc.fillStyle = '#fffdf6'; cc.fill(); cc.lineWidth = .003; cc.strokeStyle = OB.bld; cc.stroke(); });
  // open cardigan (two contiguous halves so the front gap stays open), ribbed hem and front bands
  B.panel(.24, PI, .26, 1, OB.p, 24); B.panel(-PI, -.24, .26, 1, OB.p, 24);
  ribs(B, -PI, PI, .26, 1, .09, .003, 'rgba(40,10,40,.22)');
  B.band(.26, .33, OB.pd); B.panel(-.24, .24, .26, .33, OB.bl, 6); ribs(B, -PI, PI, .26, .33, .05, .004, 'rgba(255,220,250,.18)');
  for (const sg of [-1, 1]) { B.vline(sg * .26, .3, .98, .03, OB.pl); B.vline(sg * .24, .3, .98, .007, OB.pd); }
  for (const v of [.4, .52, .64]) button(B, -.29, v, .015, OB.wood, OB.woodd);
  for (const sg of [-1, 1]) patchPocket(B, sg * .78, .5, .14, .12, OB.p, OB.pd);
  // round blouse collar over the cardigan neck (v ≤ 1; the head hides v > .86)
  B.panel(.6, PI, .84, 1, OB.pd, 8); B.panel(-PI, -.6, .84, 1, OB.pd, 8);
  for (const sg of [-1, 1]) B.poly([[sg * .02, .74], [sg * .05, .9], [sg * .4, .9], [sg * .44, .82], [sg * .32, .74], [sg * .14, .72]], OB.bl, OB.bld, .007);
  B.spot(0, .7, cc => { cc.beginPath(); cc.ellipse(0, 0, .016, .02, 0, 0, TAU); cc.fillStyle = '#d9c4a0'; cc.fill(); cc.lineWidth = .005; cc.strokeStyle = '#8a6a3a'; cc.stroke(); });   // small cameo brooch
}
export const OBASAN = {
  ...GRANNY, name: 'obasan', base: OB.p, hairCol: OB.h, brow: OB.hd, browMin: 1, mouthY: -.56,
  G: { ...GRANNY.G }, bodyW: 1.3, top: .82, flare: 1.18,
  hairBack(Hd) { if (Hd.back <= .5) lowBun(OB.h, OB.hl)(Hd); },
  hair(Hd) { sideJ(Hd, -1, -.3, .55, .2, OB.h); sideJ(Hd, 1, -.3, .55, .2, OB.h); nape(Hd, OB.h, -.3, { colL: OB.hl }); },
  hairTop(Hd) { blob(Hd, TOPS.centre, OB.h, [[-.05, .7, -.7, .95], [.05, .7, .7, .95], [-.1, .9, -.5, 1.1], [.1, .9, .5, 1.1]], OB.hl);
    if (Hd.back < .6) Hd.frame(c => { c.globalAlpha = 1 - Hd.back; c.beginPath(); c.moveTo(0, .66); c.quadraticCurveTo(.02, .9, 0, 1.12); c.lineWidth = .035; c.strokeStyle = OB.hd; c.lineCap = 'round'; c.stroke(); c.globalAlpha = 1; });
    if (Hd.back > .5) lowBun(OB.h, OB.hl)(Hd); },
  face(c, E) {   // small round silver glasses, crow's feet, soft cheeks
    for (const sg of [-1, 1]) { c.beginPath(); c.ellipse(sg * .52, -.34, .11, .065, 0, 0, TAU); c.fillStyle = 'rgba(236,140,150,.22)'; c.fill();
      c.strokeStyle = 'rgba(110,96,140,.55)'; c.lineWidth = .022; c.lineCap = 'round'; for (const a of [-.25, .12]) { c.beginPath(); c.moveTo(sg * .56, -.06 + a * .3); c.lineTo(sg * .7, -.06 + a * .75); c.stroke(); } }
    spectacles(c, OBASAN, { kind: 'round', col: '#8a8f9a', lw: .032, r: .17 }); },
  costume: obasanCostume,
  hand: ['#f6f3ec'], glove: { col: '#f6f3ec', cuff: OB.p, flare: .1 }, mitten: undefined, boot: { col: '#4a3b3f', sole: '#1a1416', lace: null },
  EX: {
    calm: { open: .45, browA: 1, browY: .03, browTilt: -.2, smile: .55, mw: .13 },                                  // kind, eyes a little narrowed
    smile: { squint: .9, browA: 1, browTilt: -.2, smile: 1, mw: .18 },
    worry: { wide: .85, browA: 1, browY: .1, browTilt: -.8, smile: -.55, mw: .12, sweat: .8 },
    surprise: { wide: 1, browA: 1, browY: .14, browTilt: -.2, smile: 0, mopen: .5, mw: .09 },
  },
};

// ══════════════════════════════════════════════════════════════════════════════════════════════════════════════════
// ETUDIANT [CYCLIST slim, a little shorter] student (no sheet)
// ══════════════════════════════════════════════════════════════════════════════════════════════════════════════════
const ET = { n: '#22305a', nl: '#3e5089', nd: '#131b36', g: '#e2b24a', gd: '#8a6418', sh: '#fbfaf6', tr: '#7d818b', trd: '#50535c', tie: '#7e2234', tied: '#4a1020', h: '#1c1b21', hl: '#4d4c58' };
function etudiantCostume(B) {
  const c = B.c;
  trousers(B, .17, ET.tr, ET.trd);
  B.band(.15, 1, ET.n); B.hline(.15, .008, ET.nd);
  B.vline(.04, .15, .52, .01, ET.nd); B.vline(PI, .15, .3, .008, ET.nd); B.vline(PI, .3, .9, .005, 'rgba(0,0,0,.4)');
  B.panel(.8, PI, .84, 1, ET.nl, 10); B.panel(-PI, -.8, .84, 1, ET.nl, 10); B.panel(.8, PI, .92, 1, ET.sh, 10); B.panel(-PI, -.8, .92, 1, ET.sh, 10);   // v ≤ 1
  B.poly([[-.12, .98], [.12, .98], [.18, .58], [0, .53], [-.18, .58]], ET.sh, null);                                   // white shirt
  B.poly([[-.03, .82], [.032, .82], [.042, .6], [0, .55], [-.04, .6]], ET.tie, ET.tied, .006);                          // maroon tie with gold stripes
  for (const v of [.63, .69, .75]) B.curve([[-.03, v], [.03, v + .025]], .006, ET.g);
  B.poly([[-.045, .87], [.05, .87], [.035, .81], [-.03, .81]], ET.tie, OUT, .005);
  for (const sg of [-1, 1]) { B.poly([[sg * .04, .53], [sg * .3, .7], [sg * .44, .86], [sg * .48, .98], [sg * .14, .98]], ET.nl, OUT, .007);
    B.poly([[sg * .045, .9], [sg * .17, .9], [sg * .1, .79]], ET.sh, OUT, .004); }
  for (const v of [.44, .3]) button(B, .08, v, .018, ET.g, ET.gd);
  B.poly([[.5, .6], [.76, .6], [.76, .63], [.5, .63]], null, ET.nd, .006);                                              // breast pocket with a gold crest
  B.spot(.63, .68, cc => { cc.beginPath(); cc.moveTo(-.02, .022); cc.lineTo(.02, .022); cc.lineTo(.02, -.004); cc.quadraticCurveTo(.018, -.02, 0, -.028); cc.quadraticCurveTo(-.018, -.02, -.02, -.004); cc.closePath();
    cc.fillStyle = ET.g; cc.fill(); cc.lineWidth = .004; cc.strokeStyle = ET.gd; cc.stroke(); cc.beginPath(); cc.arc(0, .002, .007, 0, TAU); cc.fillStyle = ET.n; cc.fill(); });
  for (const sg of [-1, 1]) B.poly([[sg * .45, .3], [sg * .8, .3], [sg * .8, .34], [sg * .45, .34]], ET.n, ET.nd, .006);
}
export const ETUDIANT = {
  ...CYCLIST, name: 'etudiant', base: ET.n, hairCol: ET.h, brow: ET.h, browMin: 1, capShade: .5, faceY: -.07, mouthY: -.5,
  G: { ...CYCLIST.G, TL: .55, th: .34, sh: .34, ua: .3, fa: .29 }, bodyW: 1.12, top: .84, flare: 1.0,
  hair(Hd) { sideJ(Hd, -1, -.14, .6, .22, ET.h); sideJ(Hd, 1, -.14, .6, .22, ET.h); nape(Hd, ET.h, -.25, { colL: ET.hl }); },
  hairTop(Hd) { blob(Hd, TOPS.bowl, ET.h, [[-.6, 1.0, -.1, 1.12], [.1, 1.12, .6, 1.0], [-.75, .55, -.55, .9]], ET.hl); },
  costume: etudiantCostume,
  hand: ['#f6f3ec'], mitten: mittW(ET.n), glove: undefined, boot: SNEAK_W,
  EX: {
    calm: { open: .8, browA: 1, smile: .3, mw: .13 },
    smile: { open: .7, browA: 1, smile: .95, mw: .2 },
    surprise: { wide: 1, browA: 1, browY: .14, browTilt: -.2, smile: 0, mopen: .7, mw: .11 },
    worry: { wide: .9, browA: 1, browY: .1, browTilt: -.8, smile: -.7, mw: .13, sweat: 1 },
  },
};

export const CAST_OEUFS = { voyageur: VOYAGEUR, serveur: SERVEUR, ouvriere: OUVRIERE, salaryman: SALARYMAN, obasan: OBASAN, etudiant: ETUDIANT };
export default CAST_OEUFS;
