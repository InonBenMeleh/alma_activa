// Flat-lay product illustrations for the launch collection, drawn as SVG.
// Every garment carries the Alma Activa bird-on-a-branch mark, printed in a contrasting colour.
// Canvas: 800 × 1000 (4:5). Rendered to JPEG by scripts/generate-assets.mjs.

import { markPath } from './geometry.mjs';

export const PALETTES = {
  black: {
    base: '#1D1D20',
    deep: '#060607',
    glow: '#FFFFFF',
    glowOpacity: 0.09,
    shadeOpacity: 0.55,
    seam: '#34343A',
    stitch: 'rgba(255,255,255,0.17)',
    print: '#F2F1EC',
    outline: null,
  },
  blue: {
    base: '#2E5AA5',
    deep: '#0F2C5E',
    glow: '#FFFFFF',
    glowOpacity: 0.13,
    shadeOpacity: 0.5,
    seam: '#244C8F',
    stitch: 'rgba(255,255,255,0.24)',
    print: '#F5F5F1',
    outline: null,
  },
  // Tech-pack colours for the SS27 range (Pantone 19-4201 / 19-0914 / 17-0112 / 16-4114).
  brown: {
    base: '#583D31',
    deep: '#24160F',
    glow: '#FFF4EC',
    glowOpacity: 0.12,
    shadeOpacity: 0.55,
    seam: '#4A3228',
    stitch: 'rgba(255,240,230,0.2)',
    print: '#F2EDE6',
    outline: null,
  },
  green: {
    base: '#7E8872',
    deep: '#3A4234',
    glow: '#FBFFF4',
    glowOpacity: 0.14,
    shadeOpacity: 0.5,
    seam: '#6D7762',
    stitch: 'rgba(255,255,245,0.26)',
    print: '#F5F5EE',
    outline: null,
  },
  stone: {
    base: '#809CA7',
    deep: '#3D5560',
    glow: '#FFFFFF',
    glowOpacity: 0.16,
    shadeOpacity: 0.48,
    seam: '#6F8B96',
    stitch: 'rgba(255,255,255,0.3)',
    print: '#F7F8F6',
    outline: null,
  },
  white: {
    base: '#FBFBF8',
    deep: '#A9A8A0',
    glow: '#FFFFFF',
    glowOpacity: 0.9,
    shadeOpacity: 0.32,
    seam: '#DDDCD5',
    stitch: 'rgba(0,0,0,0.16)',
    print: '#1D1D20',
    outline: '#D3D2CB',
  },
};

// ---------------------------------------------------------------------------
// Shapes. Each returns outline + seams + stitches + light/shadow strokes + logo.
// Coordinates are hand-tuned on the 800×1000 canvas.
// ---------------------------------------------------------------------------

const WAISTBAND = {
  seams: ['M251 238 Q400 256 549 238', 'M400 249 C401 330 401 400 400 452'],
  stitches: ['M263 153 Q400 173 537 153', 'M253 228 Q400 246 547 228'],
  glow: [{ d: 'M262 186 Q400 204 538 186', w: 22 }],
  shade: [{ d: 'M256 246 Q400 264 544 246', w: 14, o: 0.5 }],
};

const leggings = {
  bbox: { x: 225, y: 140, w: 350, h: 806 },
  scale: 1.04,
  outline:
    'M258 140 Q400 160 542 140 L549 238 C561 292 573 342 575 402 C577 472 567 562 553 652 C543 722 533 802 513 942 L437 946 C433 802 423 602 405 464 Q400 452 395 464 C377 602 367 802 363 946 L287 942 C267 802 257 722 247 652 C233 562 223 472 225 402 C227 342 239 292 251 238 Z',
  seams: [...WAISTBAND.seams],
  stitches: [...WAISTBAND.stitches, 'M289 929 L362 932', 'M438 932 L511 929'],
  glow: [
    ...WAISTBAND.glow,
    { d: 'M298 300 C292 450 306 700 320 925', w: 30 },
    { d: 'M502 300 C508 450 494 700 480 925', w: 30 },
    { d: 'M276 664 Q306 652 338 666', w: 6, o: 0.8 },
    { d: 'M462 666 Q494 652 524 664', w: 6, o: 0.8 },
  ],
  shade: [
    ...WAISTBAND.shade,
    { d: 'M395 470 C379 600 370 780 366 944', w: 34, o: 0.55 },
    { d: 'M405 470 C421 600 430 780 434 944', w: 34, o: 0.55 },
    { d: 'M230 400 C228 480 238 570 252 652 C262 724 272 804 290 940', w: 26, o: 0.4 },
    { d: 'M570 400 C572 480 562 570 548 652 C538 724 528 804 510 940', w: 26, o: 0.4 },
    { d: 'M400 448 C392 470 392 490 400 500 C408 490 408 470 400 448 Z', w: 16, o: 0.6 },
    { d: 'M270 690 Q304 676 340 692', w: 5, o: 0.45 },
    { d: 'M460 692 Q496 676 530 690', w: 5, o: 0.45 },
    { d: 'M284 878 Q322 868 360 882', w: 4, o: 0.4 },
    { d: 'M287 904 Q323 896 361 908', w: 4, o: 0.35 },
    { d: 'M440 882 Q478 868 516 878', w: 4, o: 0.4 },
    { d: 'M439 908 Q477 896 513 904', w: 4, o: 0.35 },
  ],
  logo: { cx: 488, cy: 304, size: 46 },
};

const bikerShorts = {
  bbox: { x: 210, y: 140, w: 380, h: 518 },
  scale: 1.16,
  outline:
    'M258 140 Q400 160 542 140 L549 238 C561 292 573 342 577 402 C581 472 585 560 590 632 L424 658 C418 590 410 520 405 466 Q400 454 395 466 C390 520 382 590 376 658 L210 632 C215 560 219 472 223 402 C227 342 239 292 251 238 Z',
  seams: [...WAISTBAND.seams],
  stitches: [...WAISTBAND.stitches, 'M425 644 L588 618', 'M425 637 L587 611', 'M375 644 L212 618', 'M375 637 L213 611'],
  glow: [
    ...WAISTBAND.glow,
    { d: 'M296 296 C291 420 294 540 300 622', w: 30 },
    { d: 'M504 296 C509 420 506 540 500 622', w: 30 },
  ],
  shade: [
    ...WAISTBAND.shade,
    { d: 'M396 472 C390 530 384 600 378 656', w: 30, o: 0.55 },
    { d: 'M404 472 C410 530 416 600 422 656', w: 30, o: 0.55 },
    { d: 'M228 400 C224 480 220 560 214 630', w: 24, o: 0.38 },
    { d: 'M572 400 C576 480 580 560 586 630', w: 24, o: 0.38 },
    { d: 'M400 450 C392 470 392 490 400 500 C408 490 408 470 400 450 Z', w: 16, o: 0.6 },
    { d: 'M382 506 Q362 534 352 566', w: 4, o: 0.35 },
    { d: 'M418 506 Q438 534 448 566', w: 4, o: 0.35 },
    { d: 'M214 624 L376 650', w: 10, o: 0.3 },
    { d: 'M424 650 L586 624', w: 10, o: 0.3 },
  ],
  logo: { cx: 532, cy: 584, size: 44 },
};

const ellipse = (cx, cy, rx, ry) => `M${cx - rx} ${cy} A${rx} ${ry} 0 1 0 ${cx + rx} ${cy} A${rx} ${ry} 0 1 0 ${cx - rx} ${cy} Z`;

const sportsBra = {
  bbox: { x: 200, y: 248, w: 400, h: 406 },
  scale: 1.2,
  outline:
    'M268 250 L340 248 L346 300 C350 380 372 422 400 422 C428 422 450 380 454 300 L460 248 L532 250 L538 300 C544 370 568 418 600 432 C602 470 598 520 588 556 L580 640 Q400 654 220 640 L212 556 C202 520 198 470 200 432 C232 418 256 370 262 300 Z',
  seams: ['M212 556 Q400 580 588 556'],
  stitches: [
    'M331 258 L337 302 C341 390 370 434 400 434 C430 434 459 390 463 302 L469 258',
    'M277 258 L272 304 C266 378 242 428 208 442',
    'M523 258 L528 304 C534 378 558 428 592 442',
    'M215 567 Q400 591 585 567',
    'M222 630 Q400 643 578 630',
  ],
  glow: [
    { d: ellipse(324, 478, 46, 36), fill: true, o: 0.5 },
    { d: ellipse(476, 478, 46, 36), fill: true, o: 0.5 },
    { d: 'M290 258 L286 300', w: 10, o: 0.6 },
    { d: 'M510 258 L514 300', w: 10, o: 0.6 },
    { d: 'M238 604 Q400 622 562 604', w: 16, o: 0.55 },
  ],
  shade: [
    { d: 'M400 438 L400 552', w: 20, o: 0.5 },
    { d: 'M218 550 Q400 576 582 550', w: 18, o: 0.5 },
    { d: 'M206 440 C202 490 206 530 214 552', w: 22, o: 0.45 },
    { d: 'M594 440 C598 490 594 530 586 552', w: 22, o: 0.45 },
    { d: 'M218 562 L224 636', w: 16, o: 0.4 },
    { d: 'M582 562 L576 636', w: 16, o: 0.4 },
    { d: 'M262 304 C256 372 234 418 206 432', w: 12, o: 0.4 },
    { d: 'M538 304 C544 372 566 418 594 432', w: 12, o: 0.4 },
    { d: 'M226 638 Q400 652 574 638', w: 8, o: 0.3 },
  ],
  logo: { cx: 400, cy: 604, size: 42 },
};

// ---------------------------------------------------------------------------
// SS27 range — outlines traced from the tech-pack production sketches (PDF points),
// mapped onto the canvas with fromSketch().
// ---------------------------------------------------------------------------

/** Map every absolute coordinate pair of an M/C/L path from sketch space to the canvas. */
function fromSketch(d, { x0, y0, k, X = 400, Y = 250 }) {
  const nums = d.trim().split(/[\s,]+/);
  const out = [];
  let pair = [];
  for (const tok of nums) {
    if (/^[MCLZ]$/i.test(tok)) {
      out.push(tok);
      continue;
    }
    pair.push(Number(tok));
    if (pair.length === 2) {
      out.push(`${+(X + (pair[0] - x0) * k).toFixed(1)} ${+(Y + (pair[1] - y0) * k).toFixed(1)}`);
      pair = [];
    }
  }
  return out.join(' ').replace(/ ?Z ?M[^Z]*$/, ' Z');
}

// Tank top with built-in bra — SS27-0007. Fitted, cropped, curved hem with coverstitching,
// higher back neck (its self-fabric facing shows inside the front scoop).
const TANK_SKETCH = { x0: 293.36, y0: 156, k: 2.9 };
const T = (d) => fromSketch(d, TANK_SKETCH);
const tankBack =
  'M 293.36 347.14 C 327.25 347.14 340.41 332.49 360.3 329.18 C 360.3 329.18 359.94 318.49 361.41 308.18 C 362.88 297.86 375.41 251.7 375.41 251.7 C 361.75 247.9 352.57 231.56 351.83 214.61 C 351.09 197.67 358.09 158.62 358.09 158.62 L 341.52 156.04 C 341.52 156.04 333.78 192.52 327.89 202.46 C 322 212.41 307.52 214.1 293.36 214.1 C 279.21 214.1 264.73 212.41 258.83 202.46 C 252.94 192.52 245.2 156.04 245.2 156.04 L 228.63 158.62 C 228.63 158.62 235.63 197.67 234.89 214.61 C 234.15 231.56 224.96 247.9 211.31 251.7 C 211.31 251.7 223.84 297.86 225.31 308.18 C 226.78 318.49 226.41 329.18 226.41 329.18 C 246.3 332.49 259.47 347.14 293.36 347.14 Z';
const tankFront =
  'M 293.36 347.14 C 327.25 347.14 340.41 332.49 360.3 329.18 C 360.3 329.18 359.94 318.49 361.41 308.18 C 362.88 297.86 375.41 251.7 375.41 251.7 C 361.75 247.9 352.57 231.56 351.83 214.61 C 351.09 197.67 358.09 158.62 358.09 158.62 L 341.52 156.04 C 341.52 156.04 333.78 205.77 327.89 215.72 C 322 225.66 307.52 227.36 293.36 227.36 C 279.21 227.36 264.73 225.66 258.83 215.72 C 252.94 205.77 245.2 156.04 245.2 156.04 L 228.63 158.62 C 228.63 158.62 235.63 197.67 234.89 214.61 C 234.15 231.56 224.96 247.9 211.31 251.7 C 211.31 251.7 223.84 297.86 225.31 308.18 C 226.78 318.49 226.41 329.18 226.41 329.18 C 246.3 332.49 259.47 347.14 293.36 347.14 Z';
const hemCurve = (dy) =>
  T(`M 226.41 ${323.39 + dy} C 246.3 ${326.7 + dy} 259.47 ${341.35 + dy} 293.36 ${341.35 + dy} C 327.25 ${341.35 + dy} 340.41 ${326.7 + dy} 360.3 ${323.39 + dy}`);

const tank = {
  bbox: { x: 163, y: 250, w: 476, h: 555 },
  scale: 1,
  sheen: 1.5, // shiny finish
  under: T(tankBack),
  underShade: T('M 258.83 203 C 264.73 213 279.21 214.6 293.36 214.6 C 307.52 214.6 322 213 327.89 203'),
  outline: T(tankFront),
  seams: [],
  stitches: [hemCurve(0), hemCurve(-1.65)],
  glow: [
    { d: ellipse(...T('M 265 266').match(/[\d.]+/g).map(Number), 70, 56), fill: true, o: 0.16 },
    { d: ellipse(...T('M 321.7 266').match(/[\d.]+/g).map(Number), 70, 56), fill: true, o: 0.16 },
    { d: T('M 236 162 C 241 190 241 215 236 236'), w: 10, o: 0.5 },
    { d: T('M 350.7 162 C 345.7 190 345.7 215 350.7 236'), w: 10, o: 0.5 },
    { d: T('M 252 168 C 258 196 268 222 293.36 224.8 C 318.7 222 328.7 196 334.7 168'), w: 5, o: 0.55 },
    // broad sheen across the shiny interlock
    { d: T('M 246 236 C 258 270 268 300 276 340'), w: 46, o: 0.32 },
    { d: T('M 334 250 C 330 280 326 310 322 340'), w: 20, o: 0.18 },
  ],
  shade: [
    { d: T('M 236 305 C 260 309 326 309 350.7 305'), w: 7, o: 0.18 }, // built-in bra underband
    { d: T('M 216 254 C 226 290 229 310 229 328'), w: 22, o: 0.42 },
    { d: T('M 370.7 254 C 360.7 290 357.7 310 357.7 328'), w: 26, o: 0.48 },
    { d: T('M 229 252 C 236 240 238 226 237 214'), w: 10, o: 0.4 },
    { d: T('M 357.7 252 C 350.7 240 348.7 226 349.7 214'), w: 10, o: 0.4 },
    { d: T('M 262 232 C 276 236 310 236 324.7 232'), w: 6, o: 0.2 },
    { d: hemCurve(4.6), w: 9, o: 0.28 },
  ],
  logo: { ...Object.fromEntries(['cx', 'cy'].map((key, i) => [key, Number(T('M 323.5 252.5').match(/[\d.]+/g)[i])])), size: 50 },
};

// Flare leggings — SS27-0001. High-waisted, folded double-layer waistband with a flatlock
// seam, seamless front and sides, flatlocked inseam, flared leg, laser-cut bonded hem.
const FLARE_SKETCH = { x0: 189.09, y0: 125.57, k: 2.16, Y: 128 };
const F = (d) => fromSketch(d, FLARE_SKETCH);
const flareBack =
  'M 236.96 327.18 C 236.96 327.18 238.43 308.04 238.81 288.91 C 239.2 269.77 246.67 189.75 245.97 167.35 C 245.28 144.95 236.96 125.57 236.96 125.57 L 141.21 125.57 C 141.21 125.57 132.89 144.95 132.2 167.35 C 131.5 189.75 138.98 269.77 139.36 288.91 C 139.75 308.04 141.21 327.18 141.21 327.18 L 132.16 502.54 C 132.16 502.54 138.12 508.8 159.34 508.8 C 180.56 508.8 183.35 503.58 183.35 503.58 C 183.35 503.58 179.17 341.79 179.17 322.66 C 179.17 303.52 181.26 218.97 189.09 218.97 C 196.92 218.97 199 303.52 199 322.66 C 199 341.79 194.82 503.58 194.82 503.58 C 194.82 503.58 197.61 508.8 218.83 508.8 C 240.06 508.8 246.01 502.54 246.01 502.54 Z';
const flareFront =
  'M 236.96 327.18 C 236.96 327.18 238.43 308.04 238.81 288.91 C 239.2 269.77 246.67 189.75 245.97 167.35 C 245.28 144.95 236.96 125.57 236.96 125.57 C 236.96 125.57 211.82 128.43 189.09 128.43 C 166.35 128.43 141.21 125.57 141.21 125.57 C 141.21 125.57 132.89 144.95 132.2 167.35 C 131.5 189.75 138.98 269.77 139.36 288.91 C 139.75 308.04 141.21 327.18 141.21 327.18 L 132.16 502.54 C 132.16 502.54 138.12 508.8 159.34 508.8 C 180.56 508.8 183.35 503.58 183.35 503.58 C 183.35 503.58 179.17 341.79 179.17 322.66 C 179.17 303.52 181.26 218.97 189.09 218.97 C 196.92 218.97 199 303.52 199 322.66 C 199 341.79 194.82 503.58 194.82 503.58 C 194.82 503.58 197.61 508.8 218.83 508.8 C 240.06 508.8 246.01 502.54 246.01 502.54 Z';
const waistSeam = (dy = 0) => F(`M 133.6 ${153.4 + dy} C 152 ${155.4 + dy} 170 ${157.2 + dy} 189.09 ${157.4 + dy} C 208 ${157.2 + dy} 226 ${155.4 + dy} 244.5 ${153.4 + dy}`);

const flareLeggings = {
  bbox: { x: 271, y: 128, w: 249, h: 828 },
  scale: 1,
  sheen: 0.65, // matte finish
  under: F(flareBack),
  underShade: F('M 141.21 125.9 C 166.35 128.6 211.82 128.6 236.96 125.9'),
  outline: F(flareFront),
  seams: [waistSeam(0)],
  stitches: [
    waistSeam(-1.1),
    waistSeam(1.1),
    F('M 181.4 502.6 C 181.4 502.6 177.3 341.8 177.3 322.66 C 177.3 303.5 179.4 220.9 189.09 220.9 C 198.8 220.9 200.9 303.5 200.9 322.66 C 200.9 341.8 196.8 502.6 196.8 502.6'),
    F('M 182.9 502.6 C 182.9 502.6 178.7 341.8 178.7 322.66 C 178.7 304 180.8 222.3 189.09 222.3 C 197.4 222.3 199.5 304 199.5 322.66 C 199.5 341.8 195.3 502.6 195.3 502.6'),
  ],
  glow: [
    { d: F('M 137 132 C 160 136 218 136 241 132'), w: 7, o: 0.5 },
    { d: F('M 160 175 C 156 240 158 300 159 340 C 160 400 158 460 158 500'), w: 16 },
    { d: F('M 218 175 C 222 240 220 300 219 340 C 218 400 220 460 220 500'), w: 16 },
    { d: F('M 146 352 Q 156 346 168 352'), w: 3, o: 0.7 },
    { d: F('M 210 352 Q 222 346 232 352'), w: 3, o: 0.7 },
    { d: F('M 150 452 C 148 470 146 486 145 500'), w: 4, o: 0.6 },
    { d: F('M 228 452 C 230 470 232 486 233 500'), w: 4, o: 0.6 },
  ],
  shade: [
    { d: waistSeam(2.6), w: 6, o: 0.4 },
    { d: F('M 186.5 224 C 182 290 181 330 181 360 C 181 420 183 470 184 503'), w: 14, o: 0.55 },
    { d: F('M 191.7 224 C 196 290 197 330 197 360 C 197 420 195 470 194 503'), w: 14, o: 0.55 },
    { d: F('M 134.8 160 C 134 200 137 250 139.6 290 C 141 320 140 360 138.5 400 C 137 440 135 480 133.5 500'), w: 12, o: 0.42 },
    { d: F('M 243.4 160 C 244 200 241 250 238.6 290 C 237 320 238 360 239.5 400 C 241 440 243 480 244.6 500'), w: 12, o: 0.42 },
    { d: F('M 148 358 Q 157 353 168 358'), w: 2.5, o: 0.4 },
    { d: F('M 210 358 Q 221 353 231 358'), w: 2.5, o: 0.4 },
    { d: F('M 156 455 C 154 475 154 490 155 506'), w: 5, o: 0.3 },
    { d: F('M 222 455 C 224 475 224 490 223 506'), w: 5, o: 0.3 },
    { d: F('M 133 503.5 C 140 507.6 176 507.6 183 503.8'), w: 4, o: 0.35 },
    { d: F('M 195 503.8 C 202 507.6 238 507.6 245 503.5'), w: 4, o: 0.35 },
  ],
  logo: { ...Object.fromEntries(['cx', 'cy'].map((key, i) => [key, Number(F('M 222.5 177').match(/[\d.]+/g)[i])])), size: 40 },
};

export const GARMENTS = {
  leggings,
  'biker-shorts': bikerShorts,
  'sports-bra': sportsBra,
  tank,
  'flare-leggings': flareLeggings,
};

// ---------------------------------------------------------------------------

/** Returns the transform that centres and scales a garment on the canvas. */
function placement(g) {
  const cx = g.bbox.x + g.bbox.w / 2;
  const cy = g.bbox.y + g.bbox.h / 2;
  return { transform: `translate(400 ${500 + 10}) scale(${g.scale}) translate(${-cx} ${-cy})`, cx, cy };
}

/** Where the logo lands on the final canvas (used to crop the detail shot). */
export function logoCanvasPosition(kind) {
  const g = GARMENTS[kind];
  const { cx, cy } = placement(g);
  return {
    x: 400 + (g.logo.cx - cx) * g.scale,
    y: 510 + (g.logo.cy - cy) * g.scale,
    size: g.logo.size * g.scale,
  };
}

/** `transparent: true` leaves out the studio backdrop (for compositing, e.g. product videos). */
export function garmentSvg(kind, colorKey, { width = 800, height = 1000, transparent = false } = {}) {
  const g = GARMENTS[kind];
  const p = PALETTES[colorKey];
  if (!g || !p) throw new Error(`Unknown garment ${kind}/${colorKey}`);
  const { transform } = placement(g);
  const id = `${kind}-${colorKey}`;
  const strokes = (list, color, opacityScale) =>
    list
      .map((s) => {
        const opacity = ((s.o ?? 1) * opacityScale).toFixed(3);
        return s.fill
          ? `<path d="${s.d}" fill="${color}" opacity="${opacity}"/>`
          : `<path d="${s.d}" fill="none" stroke="${color}" stroke-width="${s.w}" stroke-linecap="round" stroke-linejoin="round" opacity="${opacity}"/>`;
      })
      .join('');
  const m = g.logo;
  const logo = `<g transform="translate(${m.cx - m.size / 2} ${m.cy - m.size / 2}) scale(${m.size / 100})"><path d="${markPath({
    weight: 1.05,
  })}" fill="${p.print}" opacity="0.96"/></g>`;
  const sheen = g.sheen ?? 1;
  const silhouette = g.under ?? g.outline;
  // The inside of the garment seen through an opening (e.g. a higher back neck or the
  // inner back waistband): same fabric, in shadow.
  const under = g.under
    ? `<path d="${g.under}" fill="${p.base}"/><path d="${g.under}" fill="${p.deep}" opacity="${colorKey === 'white' ? 0.18 : 0.42}"/>` +
      (g.underShade
        ? `<clipPath id="under-${id}"><path d="${g.under}"/></clipPath><g clip-path="url(#under-${id})"><path d="${g.underShade}" fill="none" stroke="${p.deep}" stroke-width="12" stroke-linecap="round" opacity="0.35" filter="url(#soft-${id})"/></g>`
        : '')
    : '';

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 800 1000">
  <defs>
    <radialGradient id="bg-${id}" cx="50%" cy="46%" r="75%">
      <stop offset="0" stop-color="#F4F3EF"/>
      <stop offset="1" stop-color="#E8E7E1"/>
    </radialGradient>
    <linearGradient id="fall-${id}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#FFFFFF" stop-opacity="${colorKey === 'white' ? 0.0 : 0.06}"/>
      <stop offset="1" stop-color="#000000" stop-opacity="${colorKey === 'white' ? 0.06 : 0.18}"/>
    </linearGradient>
    <clipPath id="clip-${id}"><path d="${g.outline}"/></clipPath>
    <filter id="soft-${id}" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="9"/></filter>
    <filter id="drop-${id}" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="16"/></filter>
    <filter id="knit-${id}" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.85 0.55" numOctaves="2" seed="7" result="n"/>
      <feColorMatrix in="n" type="matrix" values="0 0 0 0 ${colorKey === 'white' ? 0 : 1}  0 0 0 0 ${colorKey === 'white' ? 0 : 1}  0 0 0 0 ${colorKey === 'white' ? 0 : 1}  0 0 0 0.9 -0.36"/>
    </filter>
  </defs>
  ${transparent ? '' : `<rect width="800" height="1000" fill="url(#bg-${id})"/>`}
  <g transform="${transform}">
    <path d="${silhouette}" fill="#2B2A26" opacity="0.22" transform="translate(0 16)" filter="url(#drop-${id})"/>
    ${under}
    <path d="${g.outline}" fill="${p.base}"/>
    <g clip-path="url(#clip-${id})">
      <rect x="0" y="0" width="800" height="1000" fill="url(#fall-${id})"/>
      <g filter="url(#soft-${id})">
        ${strokes(g.shade, p.deep, p.shadeOpacity)}
        ${strokes(g.glow, p.glow, p.glowOpacity * sheen)}
      </g>
      <rect x="0" y="0" width="800" height="1000" filter="url(#knit-${id})" opacity="${colorKey === 'white' ? 0.05 : 0.07}"/>
      ${g.seams.map((d) => `<path d="${d}" fill="none" stroke="${p.seam}" stroke-width="2.2" stroke-linecap="round"/>`).join('')}
      ${g.stitches
        .map((d) => `<path d="${d}" fill="none" stroke="${p.stitch}" stroke-width="1.6" stroke-dasharray="5 4" stroke-linecap="round"/>`)
        .join('')}
      ${logo}
    </g>
    ${p.outline ? `<path d="${g.outline}" fill="none" stroke="${p.outline}" stroke-width="2"/>` : ''}
  </g>
</svg>`;
}
