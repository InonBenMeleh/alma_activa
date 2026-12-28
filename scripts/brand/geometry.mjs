// Alma Activa brand geometry — the ribbon mark and the "ΛLMΛ ΛCTIVΛ" logotype.
// Pure functions that return SVG path data, so every asset (favicon, header logo,
// product prints, OG image) is generated from the same source of truth.

const f = (v) => +v.toFixed(2);

/** Signed area: > 0 means clockwise on screen (y down). */
const area = (pts) =>
  pts.reduce((a, [x1, y1], i) => {
    const [x2, y2] = pts[(i + 1) % pts.length];
    return a + x1 * y2 - x2 * y1;
  }, 0);

// ---------------------------------------------------------------------------
// Mark: two slanted ribbons that flow into a closing leg. Drawn in a 100×100 box, centred.
// Traced from the approved logo drawing: the diagonals are straight, everything else is
// curvature-continuous, and the only corners are the ribbon tips. Each shape is a start
// point followed by cubic Béziers (c1x, c1y, c2x, c2y, x, y).

const MARK = [
  [
    1.5, 56.2, 1.82, 58.33, 2.41, 60.41, 3.21, 62.48, 4.02, 64.54, 5.04, 66.59, 6.23, 68.64, 7.42, 70.68, 8.77,
    72.71, 10.43, 74.33, 12.1, 75.94, 14.07, 77.14, 16.18, 77.5, 18.29, 77.87, 20.54, 77.41, 22.28, 76.24,
    24.03, 75.07, 25.27, 73.18, 26.5, 71.28, 32.56, 61.71, 38.62, 52.14, 44.67, 42.58, 45.88, 40.66, 47.08,
    38.73, 48.51, 37.15, 49.94, 35.57, 51.59, 34.32, 53.53, 33.96, 55.47, 33.6, 57.7, 34.12, 60.21, 35.67,
    59.28, 33.87, 58.2, 32.08, 57.01, 30.26, 55.83, 28.44, 54.54, 26.61, 53.15, 24.88, 51.75, 23.16, 50.26,
    21.55, 48.49, 20.5, 46.72, 19.46, 44.66, 18.99, 42.62, 19.15, 40.59, 19.31, 38.57, 20.11, 36.99, 21.41,
    35.4, 22.72, 34.25, 24.53, 33.11, 26.35, 27.41, 35.44, 21.71, 44.53, 16.02, 53.62, 14.87, 55.44, 13.73,
    57.26, 12.24, 58.5, 10.75, 59.74, 8.92, 60.41, 7.06, 60.11, 5.2, 59.82, 3.31, 58.55, 1.5, 56.2,
  ],
  [
    32.9, 61.34, 33.41, 63.38, 34.17, 65.43, 35.13, 67.5, 36.09, 69.58, 37.24, 71.68, 38.58, 73.65, 39.92,
    75.63, 41.43, 77.48, 43.24, 78.72, 45.04, 79.95, 47.13, 80.58, 49.25, 80.43, 51.36, 80.29, 53.51, 79.39,
    55.21, 77.98, 56.9, 76.57, 58.15, 74.66, 59.39, 72.74, 65.57, 63.12, 71.75, 53.49, 77.93, 43.87, 79.16,
    41.94, 80.4, 40.02, 81.87, 38.59, 83.34, 37.16, 85.04, 36.23, 86.9, 36.42, 88.77, 36.61, 90.79, 37.91,
    92.95, 40.43, 92.28, 38.4, 91.47, 36.35, 90.56, 34.29, 89.65, 32.22, 88.64, 30.14, 87.49, 28.16, 86.34,
    26.17, 85.04, 24.29, 83.34, 22.94, 81.63, 21.58, 79.52, 20.74, 77.29, 20.54, 75.06, 20.34, 72.72, 20.77,
    70.89, 21.88, 69.06, 23, 67.75, 24.79, 66.49, 26.61, 65.22, 28.44, 64.01, 30.3, 62.78, 32.16, 57.91, 39.59,
    53.03, 47.03, 48.15, 54.47, 46.94, 56.33, 45.73, 58.21, 44.42, 59.9, 43.12, 61.6, 41.72, 63.12, 39.86,
    63.54, 38, 63.95, 35.68, 63.26, 32.9, 61.34,
  ],
  [
    68.92, 58.36, 69.51, 61.37, 70.46, 64.13, 71.73, 66.81, 73, 69.49, 74.57, 72.1, 76.45, 74.58, 78.32, 77.06,
    80.51, 79.4, 83.17, 80.36, 85.84, 81.32, 88.99, 80.89, 91.68, 79.51, 94.38, 78.12, 96.62, 75.78, 97.67,
    73.06, 98.72, 70.35, 98.58, 67.25, 98.31, 64.21, 98.04, 61.18, 97.65, 58.21, 97.06, 55.3, 96.48, 52.39,
    95.7, 49.55, 94.74, 46.68, 92.57, 49.03, 90.4, 51.37, 88.23, 53.72, 87.13, 54.88, 86.03, 56.03, 84.91,
    57.18, 83.8, 58.32, 82.67, 59.45, 81.36, 60.45, 80.05, 61.45, 78.57, 62.31, 77.07, 62.51, 75.58, 62.71,
    74.07, 62.25, 72.72, 61.43, 71.36, 60.61, 70.15, 59.43, 68.92, 58.36,
  ],
];

/** Content bounds of the mark inside its 100×100 box (for tight placement in the logotype). */
export const MARK_BOUNDS = { x: 1.5, y: 19.12, w: 97, h: 61.76 };

/** The Alma Activa mark as path data. `scale`, `dx`, `dy` place it (box units → output units). */
export function markPath({ scale = 1, dx = 0, dy = 0 } = {}) {
  return MARK.map((shape) => {
    const p = shape.map((v, i) => f((i % 2 ? dy : dx) + v * scale));
    let d = `M${p[0]} ${p[1]}`;
    for (let i = 2; i < p.length; i += 6) d += `C${p.slice(i, i + 6).join(' ')}`;
    return `${d}Z`;
  }).join('');
}

// ---------------------------------------------------------------------------
// Logotype: geometric capitals with round stroke ends, so they sit happily next
// to the rounded ribbons. Cap height = 100 units; strokes are capsules unioned under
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
 * Mark + wordmark, centred on each other. The mark is a little taller than the capitals.
 * Returns { d, width, height } for viewBox="0 0 width height".
 */
export function logotype({ height = 116, markHeight = 106, markGap = 32 } = {}) {
  const s = markHeight / MARK_BOUNDS.h;
  const markW = MARK_BOUNDS.w * s;
  const mark = markPath({ scale: s, dx: -MARK_BOUNDS.x * s, dy: (height - markHeight) / 2 - MARK_BOUNDS.y * s });
  const wm = wordmark({ x0: markW + markGap, y0: (height - 100) / 2 });
  return { d: mark + wm.d, width: f(markW + markGap + wm.width), height: f(height) };
}
