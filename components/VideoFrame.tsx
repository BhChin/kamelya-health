'use client';

import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MOTION_ANY, MOTION_POINTER, dur, ease, qaReduced } from '@/lib/motion';
import { PlayIcon } from './icons';

/** Privacy-friendlier embed URLs; nothing loads until the visitor clicks play. */
function toEmbed(url: string): { kind: 'file' | 'iframe'; src: string } {
  if (/\.(mp4|webm|mov)(\?|$)/i.test(url)) return { kind: 'file', src: url };
  const yt = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([\w-]{6,})/);
  if (yt) return { kind: 'iframe', src: `https://www.youtube-nocookie.com/embed/${yt[1]}?autoplay=1&rel=0` };
  const vimeo = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vimeo) return { kind: 'iframe', src: `https://player.vimeo.com/video/${vimeo[1]}?autoplay=1&dnt=1` };
  return { kind: 'iframe', src: url };
}

type Props = { url: string | null; title: string; children: ReactNode };

/**
 * Poster first, player on click. Without JS the play button is a plain link
 * to the video. Without a confirmed URL the button is inert. With motion the
 * play button's ring spreads once as the frame enters; on pointer devices the
 * button grows to 1.08 and the poster to 1.03 under the pointer.
 */
export function VideoFrame({ url, title, children }: Props) {
  const [playing, setPlaying] = useState(false);
  const wrapRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap || playing || qaReduced()) return;
    const frame = wrap.parentElement;
    const btn = wrap.querySelector<HTMLElement>('.play-btn');
    const ring = wrap.querySelector<HTMLElement>('.play-ring');
    const poster = frame?.querySelector<HTMLElement>(':scope > img');
    if (!frame || !btn || !ring) return;
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    mm.add(MOTION_ANY, () => {
      gsap.fromTo(
        ring,
        { scale: 1, opacity: 0.7 },
        { scale: 1.9, opacity: 0, duration: dur.reveal * 1.5, ease: ease.soft, scrollTrigger: { trigger: frame, start: 'top 70%', toggleActions: 'play none none none' } },
      );
    });
    mm.add(MOTION_POINTER, () => {
      const enter = () => {
        gsap.to(btn, { scale: 1.08, duration: 0.8, ease: ease.soft, overwrite: 'auto' });
        if (poster) gsap.to(poster, { scale: 1.03, duration: 0.8, ease: ease.soft, overwrite: 'auto' });
      };
      const leave = () => {
        gsap.to(btn, { scale: 1, duration: 0.8, ease: ease.soft, overwrite: 'auto' });
        if (poster) gsap.to(poster, { scale: 1, duration: 0.8, ease: ease.soft, overwrite: 'auto' });
      };
      wrap.addEventListener('pointerenter', enter);
      wrap.addEventListener('pointerleave', leave);
      return () => {
        wrap.removeEventListener('pointerenter', enter);
        wrap.removeEventListener('pointerleave', leave);
      };
    });
    return () => mm.revert();
  }, [playing]);

  if (playing && url) {
    const embed = toEmbed(url);
    return embed.kind === 'file' ? (
      <video src={embed.src} controls autoPlay playsInline preload="none" className="absolute inset-0 h-full w-full bg-ink object-contain" />
    ) : (
      <iframe
        src={embed.src}
        title={title}
        allow="autoplay; fullscreen; picture-in-picture"
        allowFullScreen
        className="absolute inset-0 h-full w-full border-0 bg-ink"
      />
    );
  }

  const button = (
    <span className="play-btn relative grid h-24 w-24 place-items-center rounded-full bg-accent text-white">
      <span aria-hidden="true" className="play-ring absolute inset-0 rounded-full border-2 border-accent opacity-0" />
      <PlayIcon width={40} height={40} />
    </span>
  );

  return (
    <>
      {children}
      {url ? (
        <a
          ref={wrapRef as unknown as RefObject<HTMLAnchorElement>}
          href={url}
          onClick={(e) => {
            e.preventDefault();
            setPlaying(true);
          }}
          className="absolute inset-0 z-10 grid place-items-center rounded-[inherit]"
        >
          {button}
          <span className="sr-only">Play video: {title}</span>
        </a>
      ) : (
        <span ref={wrapRef} className="absolute inset-0 z-10 grid place-items-center" aria-hidden="true">
          {button}
        </span>
      )}
    </>
  );
}
