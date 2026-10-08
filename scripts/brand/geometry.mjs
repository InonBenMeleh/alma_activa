// Vayo brand geometry — the wavy-circle mark and the "VΛYO" logotype.
// Pure functions that return SVG path data, so every asset (favicon, header logo,
// product prints, OG image) is generated from the same source of truth.

const f = (v) => +v.toFixed(2);

/** Polar samples of a circle whose radius undulates: r(θ) = R + A·sin(nθ + φ). A crest sits at 12 o'clock. */
export function wavyPoints(cx, cy, R, A, n, samples = n * 10) {
  const phase = Math.PI / 2 + (n * Math.PI) / 2;
  const pts = [];
  for (let i = 0; i < samples; i++) {
    const th = -Math.PI / 2 + (i / samples) * Math.PI * 2;
    const r = R + A * Math.sin(n * th + phase);
    pts.push([cx + r * Math.cos(th), cy + r * Math.sin(th)]);
  }
  return pts;
}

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

/** A wavy ring as one compound filled path (outer clockwise, inner counter-clockwise). */
export function wavyRing(cx, cy, R, A, n, t) {
  const outer = wavyPoints(cx, cy, R + t / 2, A, n);
  const inner = wavyPoints(cx, cy, R - t / 2, A, n).reverse();
  return smoothClosed(outer) + smoothClosed(inner);
}

/** The Vayo mark in a 100×100 box. `weight` thickens it for tiny sizes (favicons). */
export function markPath({ weight = 1, waves = 8, amp = 0.05 } = {}) {
  const t = 12 * weight;
  const outerR = 47;
  const A = outerR * amp;
  const R = outerR - t / 2 - A;
  return wavyRing(50, 50, R, A, waves, t);
}

function polygon(pts) {
  // Force clockwise winding so overlapping strokes union under the nonzero fill rule.
  let area = 0;
  for (let i = 0; i < pts.length; i++) {
    const [x1, y1] = pts[i];
    const [x2, y2] = pts[(i + 1) % pts.length];
    area += x1 * y2 - x2 * y1;
  }
  const ordered = area < 0 ? pts.slice().reverse() : pts;
  return `M${ordered.map(([x, y]) => `${f(x)} ${f(y)}`).join('L')}Z`;
}

/** A straight stroke of thickness t from (xa,y0) to (xb,y1), cut flat at both ends. */
function stroke(xa, y0, xb, y1, t) {
  const hw = (t / 2) * Math.sqrt(1 + ((xb - xa) / (y1 - y0)) ** 2);
  return polygon([
    [xa - hw, y0],
    [xa + hw, y0],
    [xb + hw, y1],
    [xb - hw, y1],
  ]);
}

/**
 * "VΛYO" logotype with the wavy ring as the O. Cap height = 100 units.
 * Returns { d, width } so callers can set viewBox="0 0 width 100".
 */
export function logotype({ t = 12, gap = 17, waves = 8, amp = 0.04 } = {}) {
  const parts = [];
  let x = 0;
  const halfWidth = (dx, dy = 100) => (t / 2) * Math.sqrt(1 + (dx / dy) ** 2);

  // V
  {
    const W = 70;
    const hw = halfWidth(W / 2);
    parts.push(stroke(x + hw, 0, x + W / 2, 100, t), stroke(x + W - hw, 0, x + W / 2, 100, t));
    x += W + gap - 4;
  }
  // Λ
  {
    const W = 70;
    const hw = halfWidth(W / 2);
    parts.push(stroke(x + W / 2, 0, x + hw, 100, t), stroke(x + W / 2, 0, x + W - hw, 100, t));
    x += W + gap;
  }
  // Y
  {
    const W = 66;
    const yj = 54;
    const hw = halfWidth(W / 2, yj);
    parts.push(stroke(x + hw, 0, x + W / 2, yj, t), stroke(x + W - hw, 0, x + W / 2, yj, t));
    parts.push(
      polygon([
        [x + W / 2 - hw, yj - 0.5],
        [x + W / 2 + hw, yj - 0.5],
        [x + W / 2 + hw, 100],
        [x + W / 2 - hw, 100],
      ]),
    );
    x += W + gap + 2;
  }
  // O — the wavy ring (with a touch of optical overshoot)
  {
    const outerR = 50.5;
    const tt = t * 0.9;
    const A = outerR * amp;
    const R = outerR - tt / 2 - A;
    parts.push(wavyRing(x + outerR, 50, R, A, waves, tt));
    x += outerR * 2;
  }
  return { d: parts.join(''), width: f(x) };
}
