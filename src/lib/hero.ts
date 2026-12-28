import "server-only";
import { existsSync } from "node:fs";
import path from "node:path";

/**
 * Hero "story" clips — each plays for up to 10 seconds, then the next one starts.
 *
 * Mock footage: free Mixkit clips (Mixkit Stock Video Free License — commercial use OK).
 * Clips without a `remote` are committed to /public/videos (MP4 + JPG poster) and always used.
 * For the rest, `npm run videos:download` saves local copies, used when the files are found.
 */

export type HeroClip = {
  id: string;
  src: string;
  poster?: string;
  label: string;
  /** Stock footage page, kept for licensing reference. */
  source?: string;
};

type ClipConfig = {
  id: string;
  file: string;
  label: string;
  /** Fallback when the file isn't in /public/videos. Leave out for clips committed to the repo. */
  remote?: string;
  remotePoster?: string;
  source?: string;
};

export const HERO_CLIPS: ClipConfig[] = [
  {
    // Mixkit clip 44426: figure slimmed, logo composited on the clothes and box, studio photo behind her.
    id: "lunge",
    file: "hero-lunge",
    label: "Strong — dumbbell lunges",
  },
  {
    // Three Mixkit takes of the same runner (52139, 52122, 52133) cut together and sped up 1.25x; logo and black jacket graded in.
    id: "run",
    file: "hero-run",
    label: "Run — full stride",
    source: "https://mixkit.co/free-stock-video/a-young-woman-jogging-in-the-early-morning-at-the-52139/",
  },
  {
    id: "stretch",
    file: "hero-3",
    label: "Stretch — studio session",
    remote: "https://assets.mixkit.co/videos/48566/48566-720.mp4",
    remotePoster: "https://assets.mixkit.co/videos/48566/48566-thumb-720-0.jpg",
    source: "https://mixkit.co/free-stock-video/young-woman-exercising-48566/",
  },
];

const publicFile = (name: string) => existsSync(path.join(process.cwd(), "public", "videos", name));

export function getHeroClips(): HeroClip[] {
  return HERO_CLIPS.map((clip) => {
    // The deployed Worker has no /public folder on disk, so committed clips must not depend on a file check.
    const local = !clip.remote;
    return {
      id: clip.id,
      label: clip.label,
      source: clip.source,
      src: local || publicFile(`${clip.file}.mp4`) ? `/videos/${clip.file}.mp4` : clip.remote!,
      poster: local || publicFile(`${clip.file}.jpg`) ? `/videos/${clip.file}.jpg` : clip.remotePoster,
    };
  });
}
