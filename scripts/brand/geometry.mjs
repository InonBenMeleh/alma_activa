// Alma Activa brand geometry — the bird-on-a-branch mark and the "ΛLMΛ ΛCTIVΛ" logotype.
// Pure functions that return SVG path data, so every asset (favicon, header logo,
// product prints, OG image) is generated from the same source of truth.

const f = (v) => +v.toFixed(2);

/** Closed Catmull-Rom spline through points, emitted as cubic Béziers. */
export function smoothClosed(pts) {
  const N = pts.length;
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 0; i < N; i++) {
    const p0 = pts[(i - 1 + N) % N];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % N];
    const p3 = pts[(i + 2) % N];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${f(c1[0])} ${f(c1[1])} ${f(c2[0])} ${f(c2[1])} ${f(p2[0])} ${f(p2[1])}`;
  }
  return `${d}Z`;
}

/** Signed area: > 0 means clockwise on screen (y down). */
const area = (pts) =>
  pts.reduce((a, [x1, y1], i) => {
    const [x2, y2] = pts[(i + 1) % pts.length];
    return a + x1 * y2 - x2 * y1;
  }, 0);
const wind = (pts, cw = true) => (area(pts) > 0 === cw ? pts : pts.slice().reverse());

/** Push every point of a clockwise outline outward along its normal by d. */
function offset(pts, d) {
  if (!d) return pts;
  const N = pts.length;
  return pts.map(([x, y], i) => {
    const [ax, ay] = pts[(i - 1 + N) % N];
    const [bx, by] = pts[(i + 1) % N];
    const tx = bx - ax;
    const ty = by - ay;
    const l = Math.hypot(tx, ty);
    return [x + (ty / l) * d, y - (tx / l) * d];
  });
}

/** Outline points of a straight stroke from (x0,y0) to (x1,y1) with round ends. */
function capsulePoints(x0, y0, x1, y1, r, n = 8) {
  const ang = Math.atan2(y1 - y0, x1 - x0);
  const steps = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / 8));
  const side = (k, s) => [x0 + (x1 - x0) * k + r * Math.cos(ang + s), y0 + (y1 - y0) * k + r * Math.sin(ang + s)];
  const pts = [];
  for (let i = 0; i <= n; i++) pts.push([x1 + r * Math.cos(ang - Math.PI / 2 + (i / n) * Math.PI), y1 + r * Math.sin(ang - Math.PI / 2 + (i / n) * Math.PI)]);
  for (let i = 1; i < steps; i++) pts.push(side(1 - i / steps, Math.PI / 2));
  for (let i = 0; i <= n; i++) pts.push([x0 + r * Math.cos(ang + Math.PI / 2 + (i / n) * Math.PI), y0 + r * Math.sin(ang + Math.PI / 2 + (i / n) * Math.PI)]);
  for (let i = 1; i < steps; i++) pts.push(side(i / steps, -Math.PI / 2));
  return pts;
}

// ---------------------------------------------------------------------------
// Mark: a plump, friendly bird perched on a gently rising branch with a sprouting
// leaf. Drawn in a 100×100 box. The wing is a negative-space outline.

const BIRD = [
  [81, 26.5], [75.5, 31], [73.2, 38], [73, 48], [69.5, 58], [61.5, 66.5], [51, 72], [40, 73.5],
  [31, 75], [22, 80], [15.5, 86], [11.5, 83.5], [17.5, 72], [27, 60], [33.5, 49], [40.5, 37],
  [48.5, 25.5], [57, 18.5], [66, 17], [74, 20.5],
];
const WING = [[65, 44.5], [59.5, 38.5], [49.5, 41.5], [40.5, 50.5], [32.5, 61], [23.5, 72.5], [33.5, 68.5], [45.5, 62.5], [56.5, 56.5], [63, 51]];
const LEAF = [[83, 66.5], [86.5, 59], [92, 54], [97, 52.5], [95.5, 58], [90.5, 64], [86, 67]];
const BRANCH = [5, 80.5, 95, 66.5];

/** Content bounds of the mark inside its 100×100 box (for tight placement in the logotype). */
export const MARK_BOUNDS = { x: 1.4, y: 16.5, w: 97.2, h: 70.5 };

/**
 * The Alma Activa mark. `weight` thickens it for tiny sizes (favicons) and drops the wing
 * detail there. `scale`, `dx`, `dy` place it (box units → output units).
 * Unknown options are ignored so older call sites keep working.
 */
export function markPath({ weight = 1, wing = weight < 1.45, scale = 1, dx = 0, dy = 0 } = {}) {
  const g = (weight - 1) * 5;
  const T = (pts) => pts.map(([x, y]) => [dx + x * scale, dy + y * scale]);
  const parts = [smoothClosed(T(offset(wind(BIRD), g)))];
  if (wing) {
    // A thin gap around the wing: an outward offset wound the other way punches a ring
    // out of the body, then the wing itself is filled back in.
    parts.push(smoothClosed(T(wind(offset(wind(WING), 3.4), false))));
    parts.push(smoothClosed(T(wind(WING))));
  }
  parts.push(smoothClosed(T(wind(capsulePoints(...BRANCH, 3.6 + g * 0.8)))));
  parts.push(smoothClosed(T(offset(wind(LEAF), g * 0.6))));
  return parts.join('');
}

// ---------------------------------------------------------------------------
// Logotype: geometric capitals with round stroke ends, so they sit happily next
// to the rounded bird. Cap height = 100 units; strokes are capsules unioned under
// the nonzero fill rule (every sub-path is wound clockwise).

/** A straight stroke from (x0,y0) to (x1,y1) with round ends of radius r, as M/L/A path data. */
function capsule(x0, y0, x1, y1, r) {
  const l = Math.hypot(x1 - x0, y1 - y0) || 1;
  let nx = -(y1 - y0) / l;
  let ny = (x1 - x0) / l;
  const quad = [
    [x0 + nx * r, y0 + ny * r],
    [x1 + nx * r, y1 + ny * r],
    [x1 - nx * r, y1 - ny * r],
    [x0 - nx * r, y0 - ny * r],
  ];
  if (area(quad) < 0) {
    nx = -nx;
    ny = -ny;
  }
  const P = (x, y) => `${f(x)} ${f(y)}`;
  return (
    `M${P(x0 + nx * r, y0 + ny * r)}L${P(x1 + nx * r, y1 + ny * r)}` +
    `A${r} ${r} 0 0 1 ${P(x1 - nx * r, y1 - ny * r)}L${P(x0 - nx * r, y0 - ny * r)}` +
    `A${r} ${r} 0 0 1 ${P(x0 + nx * r, y0 + ny * r)}Z`
  );
}

/** An open ring (the C) with round ends; the opening spans ±open° on the right. */
function openRing(cx, cy, R, r, open) {
  const a = (open * Math.PI) / 180;
  const P = (rad, th) => `${f(cx + rad * Math.cos(th))} ${f(cy + rad * Math.sin(th))}`;
  const Ro = R + r;
  const Ri = R - r;
  return (
    `M${P(Ro, a)}A${f(Ro)} ${f(Ro)} 0 1 1 ${P(Ro, -a)}` +
    `A${r} ${r} 0 0 1 ${P(Ri, -a)}` +
    `A${f(Ri)} ${f(Ri)} 0 1 0 ${P(Ri, a)}` +
    `A${r} ${r} 0 0 1 ${P(Ro, a)}Z`
  );
}

/** "ΛLMΛ ΛCTIVΛ" with its top-left at (x0, y0). Returns { d, width } for a cap height of 100. */
export function wordmark({ t = 12, gap = 17, space = 72, x0 = 0, y0 = 0 } = {}) {
  const r = t / 2;
  const top = y0 + r;
  const base = y0 + 100 - r;
  const parts = [];
  let x = x0;
  const glyphs = {
    A(W = 70) {
      parts.push(capsule(x + W / 2, top, x + r, base, r), capsule(x + W / 2, top, x + W - r, base, r));
      return W;
    },
    V(W = 70) {
      parts.push(capsule(x + r, top, x + W / 2, base, r), capsule(x + W - r, top, x + W / 2, base, r));
      return W;
    },
    L(W = 50) {
      parts.push(capsule(x + r, top, x + r, base, r), capsule(x + r, base, x + W - r, base, r));
      return W;
    },
    I() {
      parts.push(capsule(x + r, top, x + r, base, r));
      return t;
    },
    T(W = 62) {
      parts.push(capsule(x + r, top, x + W - r, top, r), capsule(x + W / 2, top, x + W / 2, base, r));
      return W;
    },
    M(W = 84, yM = 72) {
      parts.push(capsule(x + r, top, x + r, base, r), capsule(x + W - r, top, x + W - r, base, r));
      parts.push(capsule(x + r, top, x + W / 2, y0 + yM, r), capsule(x + W - r, top, x + W / 2, y0 + yM, r));
      return W;
    },
    C(open = 42) {
      parts.push(openRing(x + 50, y0 + 50, 50 - r, r, open));
      return 50 + 50 * Math.cos((open * Math.PI) / 180);
    },
  };
  // Optical spacing for specific pairs (negative = tighter).
  const kern = { AL: -4, LM: 2, CT: -6, TI: 2, IV: 2, VA: -6 };
  let prev = null;
  for (const ch of 'ALMA ACTIVA') {
    if (ch === ' ') {
      x += space - gap;
      prev = null;
      continue;
    }
    if (prev) x += gap + (kern[prev + ch] ?? 0);
    x += glyphs[ch]();
    prev = ch;
  }
  return { d: parts.join(''), width: f(x - x0) };
}

/**
 * Bird-on-branch + wordmark. The mark is a little taller than the capitals and its
 * branch sits on the baseline. Returns { d, width, height } for viewBox="0 0 width height".
 */
export function logotype({ markHeight = 116, markGap = 26 } = {}) {
  const s = markHeight / MARK_BOUNDS.h;
  const markW = MARK_BOUNDS.w * s;
  const height = markHeight;
  const capTop = height - 100 - 4; // capitals end just above the bottom of the branch
  const bird = markPath({ scale: s, dx: -MARK_BOUNDS.x * s, dy: -MARK_BOUNDS.y * s });
  const wm = wordmark({ x0: markW + markGap, y0: capTop });
  return { d: bird + wm.d, width: f(markW + markGap + wm.width), height: f(height) };
}
