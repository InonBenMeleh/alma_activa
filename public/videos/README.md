# Hero videos

The home page hero plays short clips as "stories": each runs for up to 10 seconds, then the next starts.

- `hero-lunge.mp4` (+ `.jpg`): bodyweight lunges in a black sports bra and leggings. Real Mixkit footage, regraded, with the logo added on the wall.
- `hero-run.mp4` (+ `.jpg`): a run in a black sports bra and short bike shorts, shown as three panels. Real Mixkit footage; phones see the centre panel.
- `npm run videos:download` saves the third clip here (`hero-3.mp4` + `.jpg` poster).
  Without it, the site streams that clip from Mixkit's CDN.

To use your own footage, replace a file and keep its name. Keep her near the centre so phones show her, about
10 s, no audio, H.264 with `-movflags +faststart`, under ~6 MB. Labels and sources are in `src/lib/hero.ts`.
