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

export const GARMENTS = { leggings, 'biker-shorts': bikerShorts, 'sports-bra': sportsBra };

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

export function garmentSvg(kind, colorKey, { width = 800, height = 1000 } = {}) {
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
  </defs>
  <rect width="800" height="1000" fill="url(#bg-${id})"/>
  <g transform="${transform}">
    <path d="${g.outline}" fill="#2B2A26" opacity="0.22" transform="translate(0 16)" filter="url(#drop-${id})"/>
    <path d="${g.outline}" fill="${p.base}"/>
    <g clip-path="url(#clip-${id})">
      <rect x="0" y="0" width="800" height="1000" fill="url(#fall-${id})"/>
      <g filter="url(#soft-${id})">
        ${strokes(g.shade, p.deep, p.shadeOpacity)}
        ${strokes(g.glow, p.glow, p.glowOpacity)}
      </g>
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
