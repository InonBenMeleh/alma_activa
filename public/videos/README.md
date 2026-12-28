# Hero videos

The home page hero plays short clips as "stories": each runs for up to 10 seconds, then the next starts.

- `hero-lunge.mp4` (+ `.jpg`): dumbbell lunges in a studio. Mixkit footage with the logo and studio background added.
- `hero-jog.mp4` (+ `.jpg`): a jog in a long jacket and leggings. Coverr footage, cropped and graded.
- `npm run videos:download` saves the other two clips here (`hero-2.mp4`, `hero-3.mp4` + `.jpg` posters).
  Without them, the site streams those from Mixkit's CDN.

To use your own footage, replace a file and keep its name. Keep her near the centre so phones show her, about
10 s, no audio, H.264 with `-movflags +faststart`, under ~4 MB. Labels and sources are in `src/lib/hero.ts`.
