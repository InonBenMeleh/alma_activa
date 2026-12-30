"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { PauseIcon, PlayIcon } from "@/components/ui/icons";
import type { HeroClip } from "@/lib/hero";
import styles from "./hero-stories.module.css";

/** Each clip plays for at most this many seconds before the next one starts. */
const CLIP_SECONDS = 10;

type Props = { clips: HeroClip[]; children: ReactNode };

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
function subscribeReducedMotion(onChange: () => void) {
  const mq = window.matchMedia(REDUCED_MOTION);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

/**
 * Story-style hero: muted, looping 10-second clips with progress bars.
 * Tap the right side to skip, the left side to go back. Pauses when off-screen,
 * when the tab is hidden, and by default for people who prefer reduced motion.
 */
export function HeroStories({ clips, children }: Props) {
  const count = clips.length;
  const [index, setIndex] = useState(0);
  // Paused by default for people who prefer reduced motion, until they press play.
  const prefersReducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(REDUCED_MOTION).matches,
    () => false,
  );
  const [userPaused, setUserPaused] = useState<boolean | null>(null);
  const paused = userPaused ?? prefersReducedMotion;
  const [inView, setInView] = useState(true);
  const [failed, setFailed] = useState<Record<number, boolean>>({});

  const rootRef = useRef<HTMLElement | null>(null);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const barRefs = useRef<(HTMLSpanElement | null)[]>([]);

  const playing = !paused && inView && count > 0;

  const go = useCallback(
    (delta: number) => {
      if (count === 0) return;
      setIndex((i) => (i + delta + count) % count);
    },
    [count],
  );

  // Pause when the hero scrolls away or the tab is hidden.
  useEffect(() => {
    const node = rootRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting && !document.hidden), {
      threshold: 0.25,
    });
    observer.observe(node);
    const onVisibility = () => setInView(!document.hidden && node.getBoundingClientRect().bottom > 0);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  // Rewind the clip that just became active.
  useEffect(() => {
    const video = videoRefs.current[index];
    const bar = barRefs.current[index];
    if (bar) bar.dataset.elapsed = "0";
    if (video) {
      try {
        video.currentTime = 0;
      } catch {
        // not seekable yet
      }
    }
  }, [index]);

  // Play the active clip, pause the rest.
  useEffect(() => {
    videoRefs.current.forEach((video, i) => {
      if (!video) return;
      if (i === index && playing) {
        video.muted = true;
        const attempt = video.play();
        if (attempt) attempt.catch(() => undefined);
      } else {
        video.pause();
      }
    });
  }, [index, playing]);

  // Drive the progress bars and advance after 10 seconds (or when a clip ends early).
  useEffect(() => {
    if (!playing) return;
    let frame = 0;
    // Wall-clock timing is the fallback while a clip is still loading or failed to load.
    let resumeFrom = performance.now();
    let offset = Number(barRefs.current[index]?.dataset.elapsed ?? "0") || 0;

    const tick = () => {
      const video = videoRefs.current[index];
      const usable = Boolean(video) && !failed[index] && (video?.readyState ?? 0) >= 2;
      const duration = video?.duration ?? NaN;
      const limit = usable && Number.isFinite(duration) && duration > 0 ? Math.min(CLIP_SECONDS, duration) : CLIP_SECONDS;
      const elapsed = usable && video ? video.currentTime : offset + (performance.now() - resumeFrom) / 1000;
      const progress = Math.min(elapsed / limit, 1);

      barRefs.current.forEach((bar, i) => {
        if (!bar) return;
        bar.style.transform = `scaleX(${i < index ? 1 : i === index ? progress : 0})`;
        if (i === index) bar.dataset.elapsed = String(elapsed);
      });

      if (progress >= 1 || (usable && video?.ended)) {
        if (count > 1) {
          go(1);
          return;
        }
        // Single clip: loop it.
        if (video) video.currentTime = 0;
        offset = 0;
        resumeFrom = performance.now();
      }
      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [index, playing, failed, go, count]);

  return (
    <section
      ref={rootRef}
      className={styles.hero}
      data-tone={clips[index]?.tone ?? "dark"}
      aria-label="Alma Activa in motion"
    >
      <div className={styles.media} aria-hidden="true">
        <div className={styles.fallback} />
        {clips.map((clip, i) => (
          <video
            key={clip.id}
            ref={(node) => {
              videoRefs.current[i] = node;
            }}
            className={`${styles.video} ${i === index ? styles.videoActive : ""}`}
            src={clip.src}
            poster={clip.poster}
            muted
            playsInline
            preload={i === index || i === (index + 1) % count ? "auto" : "metadata"}
            tabIndex={-1}
            onError={() => setFailed((f) => ({ ...f, [i]: true }))}
          />
        ))}
      </div>
      <div className={styles.shade} />
      <div className={`${styles.shade} ${styles.shadeLight}`} />

      {count > 1 ? (
        <div className={styles.bars}>
          {clips.map((clip, i) => (
            <button
              key={clip.id}
              type="button"
              className={styles.bar}
              onClick={() => setIndex(i)}
              aria-label={`Play clip ${i + 1} of ${count}: ${clip.label}`}
              aria-current={i === index ? "true" : undefined}
            >
              <span
                ref={(node) => {
                  barRefs.current[i] = node;
                }}
                className={styles.barFill}
              />
            </button>
          ))}
        </div>
      ) : null}

      <div className={styles.topRow}>
        <p className={styles.label} aria-live="off">
          <span className={styles.counter}>
            {String(index + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
          </span>
          {clips[index]?.label}
        </p>
        <button
          type="button"
          className={styles.control}
          onClick={() => setUserPaused(!paused)}
          aria-label={paused ? "Play video" : "Pause video"}
          aria-pressed={paused}
        >
          {paused ? <PlayIcon size={18} /> : <PauseIcon size={18} />}
        </button>
      </div>

      {count > 1 ? (
        <>
          <button type="button" className={styles.tapPrev} onClick={() => go(-1)} aria-label="Previous clip" tabIndex={-1} />
          <button type="button" className={styles.tapNext} onClick={() => go(1)} aria-label="Next clip" tabIndex={-1} />
        </>
      ) : null}

      <div className={styles.content}>{children}</div>
    </section>
  );
}
