"use client";

import { Play } from "lucide-react";
import { useState } from "react";

const SRC = "/Videos/how-pennyplan-works-v2.mp4";

/**
 * "How PennyPlan works" in 1 minute 26. It costs nothing until it is wanted: the page holds only this card (no video bytes, no
 * poster picture); the file (about 8 MB) is fetched when someone taps play, and then starts at once because they asked for it.
 * No autoplay, so nobody on mobile data or a small phone pays for a video they did not choose. The words are already in the video.
 */
export function HowVideo() {
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);

  return (
    <div className="mx-auto mt-14 max-w-[960px]">
      <div className="relative aspect-video w-full overflow-hidden rounded-3xl bg-slate-900">
        {playing && !failed ? (
          <video src={SRC} controls autoPlay playsInline preload="auto" className="size-full bg-black object-contain" onError={() => setFailed(true)}>
            Your browser cannot play this video.
          </video>
        ) : (
          <button
            type="button"
            onClick={() => {
              setFailed(false);
              setPlaying(true);
            }}
            aria-label="Play the video: how PennyPlan works, 1 minute 26 seconds"
            className="group absolute inset-0 flex flex-col items-center justify-center gap-5 bg-[radial-gradient(ellipse_at_center,#1E3A5F_0%,#0F172A_70%)] px-6 text-center text-white"
          >
            <span className="flex size-20 items-center justify-center rounded-full bg-orange-600 shadow-lg transition-transform group-hover:scale-105 group-focus-visible:scale-105">
              <Play aria-hidden className="ml-1 size-9 fill-white" strokeWidth={0} />
            </span>
            <span className="font-display text-[clamp(1.25rem,3vw,2rem)] font-extrabold leading-tight">See how PennyPlan works</span>
            <span className="text-sm text-slate-300">
              {failed ? "The video needs a connection. Check your network and tap to try again." : "1 min 26 sec · tap to play"}
            </span>
          </button>
        )}
      </div>
    </div>
  );
}
