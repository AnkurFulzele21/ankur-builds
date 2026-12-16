"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Play, Video, X } from "lucide-react";
import { PROJECT_31_CONFIG } from "@/lib/challenge/config";
import { Project31CoverArt } from "@/components/challenge/ChallengeCoverArt";

function toEmbedUrl(url: string): string | null {
  try {
    const parsed = new URL(url);
    if (parsed.hostname.includes("youtube.com")) {
      const v = parsed.searchParams.get("v");
      if (v) return `https://www.youtube.com/embed/${v}?autoplay=1`;
    }
    if (parsed.hostname === "youtu.be") {
      const id = parsed.pathname.slice(1);
      if (id) return `https://www.youtube.com/embed/${id}?autoplay=1`;
    }
    return null;
  } catch {
    return null;
  }
}

export function ChallengeLightboxModal({
  open,
  initialSlide = 0,
  onClose,
}: {
  open: boolean;
  initialSlide?: number;
  onClose: () => void;
}) {
  const [slide, setSlide] = useState(initialSlide);

  useEffect(() => {
    setSlide(initialSlide);
  }, [initialSlide, open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") setSlide((s) => (s === 0 ? 1 : 0));
      if (e.key === "ArrowRight") setSlide((s) => (s === 1 ? 0 : 1));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const videoUrl = PROJECT_31_CONFIG.heroVideoUrl;
  const ytEmbed = videoUrl ? toEmbedUrl(videoUrl) : null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 p-4 sm:p-10"
      onClick={onClose}
    >
      {/* Top counter */}
      <div className="pointer-events-none absolute top-5 left-1/2 -translate-x-1/2 text-[14px] font-medium tabular-nums text-white/80">
        {slide + 1}/2
      </div>

      {/* Close button */}
      <button
        type="button"
        onClick={onClose}
        aria-label="Close media viewer"
        className="absolute right-5 top-5 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
      >
        <X className="h-5 w-5" />
      </button>

      {/* Previous arrow */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setSlide((s) => (s === 0 ? 1 : 0));
        }}
        aria-label="Previous slide"
        className="absolute left-3 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25 sm:left-6"
      >
        <ChevronLeft className="h-5 w-5" />
      </button>

      {/* Media container */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative aspect-video w-full max-w-4xl overflow-hidden rounded-2xl bg-[#0D0D0F] shadow-2xl ring-1 ring-white/10"
      >
        {slide === 0 ? (
          videoUrl ? (
            ytEmbed ? (
              <iframe
                src={ytEmbed}
                title="Project 31 Kickoff Video"
                className="h-full w-full"
                allow="autoplay; encrypted-media; picture-in-picture"
                allowFullScreen
              />
            ) : (
              <div className="relative h-full w-full">
                <video
                  src={videoUrl}
                  controls
                  autoPlay
                  playsInline
                  className="h-full w-full bg-black object-contain"
                />
                <button
                  type="button"
                  onClick={() => setSlide(1)}
                  className="absolute right-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-black/75 px-3.5 py-1.5 text-[12px] font-semibold text-white ring-1 ring-white/20 backdrop-blur-xs transition hover:bg-black"
                >
                  <span>Poster (2/2) →</span>
                </button>
              </div>
            )
          ) : (
            <div className="relative flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#17171A] via-[#111113] to-[#09090B] px-6 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white/10 text-white ring-1 ring-white/20">
                <Play className="ml-0.5 h-7 w-7 fill-white text-white" />
              </div>
              <p className="mt-5 text-lg font-semibold text-white">
                Project 31 — Kickoff Video Placeholder
              </p>
              <p className="mt-1.5 max-w-md text-[13.5px] text-white/55">
                Ready for your launch video. Drop your MP4 or YouTube URL into{" "}
                <code className="rounded bg-white/10 px-1.5 py-0.5 text-[12px] text-white/85">
                  PROJECT_31_CONFIG.heroVideoUrl
                </code>{" "}
                when uploaded.
              </p>

              {/* Decorative video scrubber matching reference */}
              <div className="absolute inset-x-0 bottom-0 flex items-center gap-3 bg-gradient-to-t from-black/80 to-transparent px-5 pb-4 pt-8">
                <Video className="h-4 w-4 text-white/70" />
                <div className="h-1 flex-1 overflow-hidden rounded-full bg-white/20">
                  <div className="h-full w-1/3 rounded-full bg-[#FACC15]" />
                </div>
                <span className="text-[11px] tabular-nums text-white/60">0:00 / 1:45</span>
              </div>
            </div>
          )
        ) : (
          <div className="relative h-full w-full">
            {PROJECT_31_CONFIG.heroVideoPosterUrl ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={PROJECT_31_CONFIG.heroVideoPosterUrl}
                alt="Project 31 Is Live"
                className="h-full w-full bg-black object-cover"
              />
            ) : (
              <Project31CoverArt posterOnly />
            )}

            <button
              type="button"
              onClick={() => setSlide(0)}
              className="absolute bottom-4 left-4 inline-flex items-center gap-2 rounded-full bg-black/75 px-4 py-2 text-[12.5px] font-semibold text-white ring-1 ring-white/20 backdrop-blur-xs transition hover:bg-black"
            >
              <Play className="h-3.5 w-3.5 fill-white text-white" />
              <span>← Watch Video (1/2)</span>
            </button>
          </div>
        )}
      </div>

      {/* Next arrow */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setSlide((s) => (s === 1 ? 0 : 1));
        }}
        aria-label="Next slide"
        className="absolute right-3 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25 sm:right-6"
      >
        <ChevronRight className="h-5 w-5" />
      </button>
    </div>
  );
}
