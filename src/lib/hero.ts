import "server-only";
import { existsSync } from "node:fs";
import path from "node:path";

/**
 * Hero "story" clips — each plays for up to 10 seconds, then the next one starts.
 *
 * Mock footage: free Mixkit clips (Mixkit Stock Video Free License — commercial use OK).
 * Run `npm run videos:download` to self-host them in /public/videos, or drop your own
 * 10-second MP4s there as hero-1.mp4, hero-2.mp4, hero-3.mp4 (+ optional hero-N.jpg posters).
 * Local files are picked up automatically at build time.
 */

export type HeroClip = {
  id: string;
  src: string;
  poster?: string;
  label: string;
  /** Mixkit page, kept for licensing reference. */
  source?: string;
};

type ClipConfig = {
  id: string;
  file: string;
  label: string;
  remote: string;
  remotePoster: string;
  source: string;
};

export const HERO_CLIPS: ClipConfig[] = [
  {
    id: "flow",
    file: "hero-1",
    label: "Flow — morning yoga",
    remote: "https://assets.mixkit.co/videos/892/892-720.mp4",
    remotePoster: "https://assets.mixkit.co/videos/892/892-thumb-720-0.jpg",
    source: "https://mixkit.co/free-stock-video/upward-and-downward-facing-dog-892/",
  },
  {
    id: "rise",
    file: "hero-2",
    label: "Rise — box jumps",
    remote: "https://assets.mixkit.co/videos/40246/40246-720.mp4",
    remotePoster: "https://assets.mixkit.co/videos/40246/40246-thumb-720-0.jpg",
    source: "https://mixkit.co/free-stock-video/young-fitness-woman-jumping-a-box-in-her-workout-40246/",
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
    const hasVideo = publicFile(`${clip.file}.mp4`);
    const hasPoster = publicFile(`${clip.file}.jpg`);
    return {
      id: clip.id,
      label: clip.label,
      source: clip.source,
      src: hasVideo ? `/videos/${clip.file}.mp4` : clip.remote,
      poster: hasPoster ? `/videos/${clip.file}.jpg` : clip.remotePoster,
    };
  });
}
