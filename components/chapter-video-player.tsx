"use client";

import dynamic from "next/dynamic";
import { Loader2, VideoOff } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

// Mux's player stamps a per-render `player-init-time` attribute, so the
// server HTML never matches the browser's and React reports a hydration
// error. It can't play anything before JavaScript loads anyway, so render it
// in the browser only; the spinner below covers the gap.
const MuxPlayer = dynamic(() => import("@mux/mux-player-react"), { ssr: false });

interface ChapterVideoPlayerProps {
  playbackId?: string | null;
  /** The file the teacher uploaded, played directly when Mux has no copy. */
  videoUrl?: string | null;
  title?: string;
  autoPlay?: boolean;
  onEnded?: () => void;
}

/**
 * Plays a chapter's Mux stream and falls back to the original upload when Mux
 * can't serve it (asset deleted, never created, or still processing).
 * Fills its nearest positioned parent. Give it a `key` that changes with the
 * video, so a new video starts from a clean state.
 */
export const ChapterVideoPlayer = ({
  playbackId,
  videoUrl,
  title,
  autoPlay,
  onEnded,
}: ChapterVideoPlayerProps) => {
  const [isReady, setIsReady] = useState(false);
  const [muxFailed, setMuxFailed] = useState(false);
  const [originalFailed, setOriginalFailed] = useState(false);

  if (playbackId && !muxFailed) {
    return (
      <>
        {!isReady && (
          <div className="absolute inset-0 flex items-center justify-center bg-neutral-800">
            <Loader2 className="h-8 w-8 animate-spin text-white" aria-label="Loading video" />
          </div>
        )}
        <MuxPlayer
          className={cn("h-full w-full", !isReady && "hidden")}
          onCanPlay={() => setIsReady(true)}
          onLoadedMetadata={() => setIsReady(true)}
          onError={() => {
            // An error before anything loaded; later hiccups are the player's to handle.
            if (!isReady) setMuxFailed(true);
          }}
          playbackId={playbackId}
          autoPlay={autoPlay}
          onEnded={onEnded}
          title={title}
        />
      </>
    );
  }

  if (videoUrl && !originalFailed) {
    return (
      <video
        className="absolute inset-0 h-full w-full bg-black"
        src={videoUrl}
        aria-label={title}
        controls
        playsInline
        preload="metadata"
        autoPlay={autoPlay}
        onEnded={onEnded}
        onError={() => setOriginalFailed(true)}
      />
    );
  }

  return (
    <div className="absolute inset-0 flex items-center justify-center flex-col gap-y-2 sm:gap-y-3 bg-neutral-800 px-6 text-center">
      <VideoOff className="h-8 w-8 sm:h-12 sm:w-12 text-yellow-300" />
      <p className="text-base sm:text-xl font-bold text-white">The video couldn&apos;t be loaded</p>
      <p className="text-base text-neutral-300">Check your connection and reload the page.</p>
    </div>
  );
};
