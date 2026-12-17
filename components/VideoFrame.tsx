'use client';

import { useState, type ReactNode } from 'react';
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
 * to the video. Without a confirmed URL the button is inert.
 */
export function VideoFrame({ url, title, children }: Props) {
  const [playing, setPlaying] = useState(false);

  if (playing && url) {
    const embed = toEmbed(url);
    return embed.kind === 'file' ? (
      <video src={embed.src} controls autoPlay playsInline className="absolute inset-0 h-full w-full bg-ink object-contain" />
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
    <span className="grid h-24 w-24 place-items-center rounded-full bg-accent text-white">
      <PlayIcon width={40} height={40} />
    </span>
  );

  return (
    <>
      {children}
      {url ? (
        <a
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
        <span className="absolute inset-0 z-10 grid place-items-center" aria-hidden="true">
          {button}
        </span>
      )}
    </>
  );
}
