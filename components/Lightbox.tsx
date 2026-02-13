"use client";

import Image from "next/image";
import { useEffect, useCallback, useState } from "react";
import { type Photo } from "@/data/photos";

interface LightboxProps {
  photos: Photo[];
  currentIndex: number;
  onClose: () => void;
  onNavigate: (index: number) => void;
}

export default function Lightbox({
  photos,
  currentIndex,
  onClose,
  onNavigate,
}: LightboxProps) {
  const photo = photos[currentIndex];
  const hasPrev = currentIndex > 0;
  const hasNext = currentIndex < photos.length - 1;
  const [showCritique, setShowCritique] = useState(false);

  const goToPrev = useCallback(() => {
    if (hasPrev) onNavigate(currentIndex - 1);
  }, [hasPrev, currentIndex, onNavigate]);

  const goToNext = useCallback(() => {
    if (hasNext) onNavigate(currentIndex + 1);
  }, [hasNext, currentIndex, onNavigate]);

  useEffect(() => {
    setShowCritique(false);
  }, [currentIndex]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (showCritique) {
          setShowCritique(false);
        } else {
          onClose();
        }
      }
      if (e.key === "ArrowLeft") goToPrev();
      if (e.key === "ArrowRight") goToNext();
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose, goToPrev, goToNext, showCritique]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/90"
      onClick={onClose}
    >
      {/* Close button */}
      <button
        onClick={onClose}
        className="absolute top-4 right-4 text-white/70 hover:text-white transition-colors z-10"
        aria-label="Close"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="currentColor"
          className="w-8 h-8"
        >
          <path
            fillRule="evenodd"
            d="M5.47 5.47a.75.75 0 011.06 0L12 10.94l5.47-5.47a.75.75 0 111.06 1.06L13.06 12l5.47 5.47a.75.75 0 11-1.06 1.06L12 13.06l-5.47 5.47a.75.75 0 01-1.06-1.06L10.94 12 5.47 6.53a.75.75 0 010-1.06z"
            clipRule="evenodd"
          />
        </svg>
      </button>

      {/* Prev button */}
      {hasPrev && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            goToPrev();
          }}
          className="absolute left-4 text-white/70 hover:text-white transition-colors z-10"
          aria-label="Previous photo"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="currentColor"
            className="w-10 h-10"
          >
            <path
              fillRule="evenodd"
              d="M7.72 12.53a.75.75 0 010-1.06l7.5-7.5a.75.75 0 111.06 1.06L9.31 12l6.97 6.97a.75.75 0 11-1.06 1.06l-7.5-7.5z"
              clipRule="evenodd"
            />
          </svg>
        </button>
      )}

      {/* Image */}
      <div
        className="relative max-w-[90vw] max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <Image
          src={photo.src}
          alt={photo.alt}
          width={photo.width}
          height={photo.height}
          className="max-w-[90vw] max-h-[90vh] object-contain"
          sizes="90vw"
          priority
        />
      </div>

      {/* Next button */}
      {hasNext && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            goToNext();
          }}
          className="absolute right-4 text-white/70 hover:text-white transition-colors z-10"
          aria-label="Next photo"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="currentColor"
            className="w-10 h-10"
          >
            <path
              fillRule="evenodd"
              d="M16.28 11.47a.75.75 0 010 1.06l-7.5 7.5a.75.75 0 01-1.06-1.06L14.69 12 7.72 5.03a.75.75 0 011.06-1.06l7.5 7.5z"
              clipRule="evenodd"
            />
          </svg>
        </button>
      )}

      {/* Counter + EXIF + Critique button */}
      <div
        className="absolute bottom-4 text-center"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="text-white/50 text-sm">
          {currentIndex + 1} / {photos.length}
        </div>
        {photo.exif && (
          <div className="mt-1 flex flex-wrap justify-center gap-x-3 gap-y-0.5 text-white/40 text-xs">
            {photo.exif.camera && <span>{photo.exif.camera}</span>}
            {photo.exif.lens && <span>{photo.exif.lens}</span>}
            {photo.exif.focalLength && <span>{photo.exif.focalLength}</span>}
            {photo.exif.aperture && <span>{photo.exif.aperture}</span>}
            {photo.exif.shutterSpeed && <span>{photo.exif.shutterSpeed}</span>}
            {photo.exif.iso && <span>ISO {photo.exif.iso}</span>}
          </div>
        )}
        {photo.critique && (
          <button
            onClick={() => setShowCritique(true)}
            className="mt-2 px-3 py-1 text-xs text-white/60 hover:text-white border border-white/20 hover:border-white/40 rounded-full transition-colors"
          >
            AI 크리틱
          </button>
        )}
      </div>

      {/* Critique panel */}
      {showCritique && photo.critique && (
        <div
          className="absolute inset-0 z-20 flex items-center justify-center"
          onClick={(e) => {
            e.stopPropagation();
            setShowCritique(false);
          }}
        >
          <div
            className="relative max-w-lg w-full mx-4 max-h-[70vh] bg-black/80 backdrop-blur-md border border-white/10 rounded-xl p-6 overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setShowCritique(false)}
              className="absolute top-3 right-3 text-white/50 hover:text-white transition-colors"
              aria-label="Close critique"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="currentColor"
                className="w-5 h-5"
              >
                <path
                  fillRule="evenodd"
                  d="M5.47 5.47a.75.75 0 011.06 0L12 10.94l5.47-5.47a.75.75 0 111.06 1.06L13.06 12l5.47 5.47a.75.75 0 11-1.06 1.06L12 13.06l-5.47 5.47a.75.75 0 01-1.06-1.06L10.94 12 5.47 6.53a.75.75 0 010-1.06z"
                  clipRule="evenodd"
                />
              </svg>
            </button>
            <h3 className="text-white/80 text-sm font-medium mb-3">AI 크리틱</h3>
            <p className="text-white/70 text-sm leading-relaxed whitespace-pre-line">
              {photo.critique}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
