'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

/** Playback speed of the background film. */
export const PLAYBACK_RATE = 1;

const PAUSED_KEY = 'kamelya:hero-video-paused';
const PRELOADED_KEY = 'kamelya:preloaded';
/** Viewports this wide or wider get the 1440p MP4; narrower ones WebM, then the 1080p MP4. */
const WIDE_PX = 2000;

type Sources = { src: string; type: string }[];

/**
 * The looping background film of the hero, in video mode only. The mode is
 * decided before first paint by the inline gate in Hero.tsx, which puts
 * `data-hero="video" | "photo"` on <html>; this component reads it and, in
 * video mode, mounts the <video> and its sources from script, so photo mode
 * never downloads a video file. The poster is the layer's CSS background
 * (app/globals.css), so it shows from the first paint; the video fades in
 * over it across 0.6s once it can play.
 *
 * Playback starts on `preloader:done`, or at once when the preloader has
 * already run this session. It pauses out of view (and, from 768px, once the
 * statement has risen over the whole held hero) and in a hidden tab, and
 * the round button (portalled into the hero's control slot, next to the card)
 * lets the visitor pause it, remembered for the session.
 */
export function HeroVideo() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [sources, setSources] = useState<Sources | null>(null);
  const [slot, setSlot] = useState<HTMLElement | null>(null);
  const [ready, setReady] = useState(false);
  const [userPaused, setUserPaused] = useState(false);

  // Mount: mode, sources and the remembered pause state. Nothing here runs on the server.
  useEffect(() => {
    if (document.documentElement.dataset.hero !== 'video') return;
    const wide = window.innerWidth >= WIDE_PX;
    setSources(
      wide
        ? [{ src: '/video/hero-1440.mp4', type: 'video/mp4' }]
        : [
            { src: '/video/hero-1080.webm', type: 'video/webm' },
            { src: '/video/hero-1080.mp4', type: 'video/mp4' },
          ],
    );
    setSlot(document.querySelector<HTMLElement>('#hero [data-hero-controls]'));
    try {
      setUserPaused(sessionStorage.getItem(PAUSED_KEY) === '1');
    } catch {
      /* storage blocked: it simply plays */
    }
  }, []);

  // Playback: gated on the preloader, the viewport, the tab and the visitor's choice.
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !sources) return;
    video.playbackRate = PLAYBACK_RATE;

    let started = false;
    let inView = true;
    /** The statement has risen over the whole (held) hero. */
    let covered = false;
    const html = document.documentElement;
    let preloaded = html.classList.contains('no-preloader') || !document.getElementById('preloader');
    try {
      preloaded ||= sessionStorage.getItem(PRELOADED_KEY) === '1';
    } catch {
      /* ignore */
    }

    const sync = () => {
      const shouldPlay = started && inView && !covered && !document.hidden && !userPaused;
      if (shouldPlay && video.paused) video.play().catch(() => {});
      else if (!shouldPlay && !video.paused) video.pause();
    };
    const start = () => {
      started = true;
      sync();
    };
    // A replayed preloader: back to the first frame, then play again on the next `preloader:done`.
    const rearm = () => {
      started = false;
      video.pause();
      video.currentTime = 0;
      window.addEventListener('preloader:done', start, { once: true });
    };

    if (preloaded) start();
    else window.addEventListener('preloader:done', start, { once: true });
    window.addEventListener('preloader:replay', rearm);
    document.addEventListener('visibilitychange', sync);

    const section = document.getElementById('hero');
    const io =
      section && 'IntersectionObserver' in window
        ? new IntersectionObserver(
            (entries) => {
              inView = entries.some((e) => e.isIntersecting);
              sync();
            },
            { threshold: 0 },
          )
        : null;
    if (section) io?.observe(section);
    // From 768px the hero holds in place under the rising statement, so it stays
    // "in view" while hidden. [data-hero-end] (no height, at the statement's top
    // edge) crossing the top of the screen means the hero is fully covered.
    const end = document.querySelector('[data-hero-end]');
    const coverIo =
      end && 'IntersectionObserver' in window
        ? new IntersectionObserver(
            (entries) => {
              const e = entries[entries.length - 1];
              if (!e) return;
              // Read from the transition itself: a marker resting exactly on the
              // top edge still counts as intersecting, and no callback follows.
              covered = !e.isIntersecting;
              sync();
            },
            { rootMargin: '0px 0px 1000000px 0px', threshold: 0 },
          )
        : null;
    if (end) coverIo?.observe(end);

    return () => {
      window.removeEventListener('preloader:done', start);
      window.removeEventListener('preloader:replay', rearm);
      document.removeEventListener('visibilitychange', sync);
      io?.disconnect();
      coverIo?.disconnect();
    };
  }, [sources, userPaused]);

  const toggle = () => {
    const next = !userPaused;
    setUserPaused(next);
    try {
      sessionStorage.setItem(PAUSED_KEY, next ? '1' : '0');
    } catch {
      /* ignore */
    }
  };

  const onReady = () => setReady(true);

  return (
    <div className="hero-video-layer absolute inset-0" aria-hidden="true" data-hero-video>
      {sources && (
        <video
          ref={videoRef}
          className={`hero-video${ready ? ' is-ready' : ''}`}
          muted
          loop
          playsInline
          preload="metadata"
          disablePictureInPicture
          onCanPlay={onReady}
          onPlaying={onReady}
          tabIndex={-1}
        >
          {sources.map((s) => (
            <source key={s.src} src={s.src} type={s.type} />
          ))}
        </video>
      )}
      {sources &&
        slot &&
        createPortal(
          <button
            type="button"
            className="hero-video-toggle"
            onClick={toggle}
            aria-pressed={userPaused}
            aria-label={userPaused ? 'Play background video' : 'Pause background video'}
          >
            {userPaused ? (
              <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
                <path d="M5 3.5v11l9-5.5z" fill="currentColor" />
              </svg>
            ) : (
              <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
                <path d="M4.5 3.5h3v11h-3zM10.5 3.5h3v11h-3z" fill="currentColor" />
              </svg>
            )}
          </button>,
          slot,
        )}
    </div>
  );
}
