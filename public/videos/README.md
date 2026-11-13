# Hero videos

The home page hero plays short clips as "stories" — each runs for 10 seconds, then the next starts.

- `hero-new.mp4` (+ `hero-new.jpg`) is the SS27 product film: the Nest Bra Tank over the Soar Flare Leggings,
  cycling through black, brown, green and stone blue. It plays first and has no remote fallback.

- `npm run videos:download` saves the mock clips here (`hero-1.mp4` … `hero-3.mp4` + `.jpg` posters).
- Or drop in your own footage with the same names. Tips: 9:16 or 4:5 framing works best on phones,
  keep each clip ≈10 s, no audio, 720p, H.264 with `-movflags +faststart`, under ~4 MB.
- Files placed here are picked up automatically at build time (see `src/lib/hero.ts`).
  Without them, the site streams the mock clips from Mixkit's CDN.
