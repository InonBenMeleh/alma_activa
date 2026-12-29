# Hero videos

The home page hero plays short clips as "stories": each runs for up to 10 seconds, then the next starts.

- `hero-lunge.mp4` (+ `.jpg`): dumbbell lunges in a black set. Mixkit footage, recoloured, with the logo and a 3D-rendered studio added.
- `hero-run.mp4` (+ `.jpg`): a wide shot of a run on a track in a black top and leggings. Mixkit footage, recoloured, with the logo added.
- `npm run videos:download` saves the third clip here (`hero-3.mp4` + `.jpg` poster).
  Without it, the site streams that clip from Mixkit's CDN.

To use your own footage, replace a file and keep its name. Keep her near the centre so phones show her, about
10 s, no audio, H.264 with `-movflags +faststart`, under ~4 MB. Labels and sources are in `src/lib/hero.ts`.
