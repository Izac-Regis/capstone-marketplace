"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { ProductImage } from "@/presentation/components/product-image";
import {
  movePreviewIndex,
  normalizePreviewIndex,
} from "@/presentation/components/ui/image-preview-carousel";
import { cn } from "@/presentation/lib/cn";

interface ProductImageCarouselProps {
  images?: string[] | null;
  alt: string;
  label?: string;
  className?: string;
  imageClassName?: string;
  sizes?: string;
  showControls?: boolean;
  autoPlayOnHover?: boolean;
  autoPlayActive?: boolean;
  intervalMs?: number;
}

function ChevronIcon({ direction }: { direction: "left" | "right" }) {
  return (
    <svg
      className={cn("size-4", direction === "left" && "rotate-180")}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2.5}
      aria-hidden="true"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
    </svg>
  );
}

export function ProductImageCarousel({
  images,
  alt,
  label = "Produto",
  className,
  imageClassName = "object-cover",
  sizes = "(max-width: 768px) 100vw, 50vw",
  showControls = true,
  autoPlayOnHover = false,
  autoPlayActive,
  intervalMs = 900,
}: ProductImageCarouselProps) {
  const availableImages = (images ?? []).filter(Boolean);
  const [requestedIndex, setRequestedIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const currentIndex = normalizePreviewIndex(requestedIndex, availableImages.length);
  const hasMultipleImages = availableImages.length > 1;
  const isAutoPlaying = autoPlayOnHover && (autoPlayActive ?? isHovered) && hasMultipleImages;
  const previousAutoPlay = useRef(isAutoPlaying);
  const currentImage = availableImages[currentIndex];

  useEffect(() => {
    if (previousAutoPlay.current && !isAutoPlaying) setRequestedIndex(0);
    previousAutoPlay.current = isAutoPlaying;
  }, [isAutoPlaying]);

  useEffect(() => {
    if (!isAutoPlaying) return;

    const timer = window.setInterval(() => {
      setRequestedIndex((index) => movePreviewIndex(index, availableImages.length, 1));
    }, intervalMs);

    return () => window.clearInterval(timer);
  }, [isAutoPlaying, intervalMs, availableImages.length]);

  const move = (delta: number) => {
    setRequestedIndex((index) => movePreviewIndex(index, availableImages.length, delta));
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!hasMultipleImages || !showControls) return;

    if (event.key === "ArrowLeft") {
      event.preventDefault();
      move(-1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      move(1);
    }
  };

  const handleMouseEnter = () => {
    if (autoPlayOnHover && autoPlayActive === undefined) setIsHovered(true);
  };

  const handleMouseLeave = () => {
    if (!autoPlayOnHover || autoPlayActive !== undefined) return;
    setIsHovered(false);
  };

  return (
    <div
      className={cn("relative h-full w-full overflow-hidden", className)}
      role="region"
      aria-roledescription="carrossel"
      aria-label={`Fotos de ${alt}`}
      data-carousel-autoplay={autoPlayOnHover ? "true" : undefined}
      data-carousel-index={currentIndex}
      tabIndex={hasMultipleImages && showControls ? 0 : undefined}
      onKeyDown={handleKeyDown}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {currentImage ? (
        <div
          key={currentImage}
          role="group"
          aria-roledescription="slide"
          aria-label={`Foto ${currentIndex + 1} de ${availableImages.length}`}
          className="absolute inset-0"
        >
          <ProductImage
            src={currentImage}
            alt={`${alt} - foto ${currentIndex + 1}`}
            label={label}
            className={imageClassName}
            sizes={sizes}
          />
        </div>
      ) : (
        <ProductImage src={null} alt={alt} label={label} className={imageClassName} sizes={sizes} />
      )}

      {hasMultipleImages && showControls ? (
        <>
          <button
            type="button"
            onClick={() => move(-1)}
            aria-label="Foto anterior"
            className="absolute top-1/2 left-2 flex size-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-slate-700 shadow-sm transition hover:bg-white hover:text-brand-600 focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:outline-none"
          >
            <ChevronIcon direction="left" />
          </button>
          <button
            type="button"
            onClick={() => move(1)}
            aria-label="Próxima foto"
            className="absolute top-1/2 right-2 flex size-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-slate-700 shadow-sm transition hover:bg-white hover:text-brand-600 focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:outline-none"
          >
            <ChevronIcon direction="right" />
          </button>
        </>
      ) : null}

      {hasMultipleImages && (showControls || autoPlayOnHover) ? (
        <span
          className="absolute top-2 right-2 rounded-full bg-slate-900/60 px-2 py-0.5 text-[10px] font-medium text-white"
          aria-hidden="true"
        >
          {currentIndex + 1} / {availableImages.length}
        </span>
      ) : null}

      {hasMultipleImages && showControls ? (
        <>
          <div className="absolute inset-x-0 bottom-2 flex items-center justify-center gap-1.5">
            {availableImages.map((image, index) => (
              <button
                key={`${image}-${index}`}
                type="button"
                onClick={() => setRequestedIndex(index)}
                aria-label={`Ir para a foto ${index + 1} de ${availableImages.length}`}
                aria-current={index === currentIndex ? "true" : undefined}
                className={cn(
                  "h-2 rounded-full shadow-sm transition-all",
                  "focus-visible:ring-brand-500 focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:outline-none",
                  index === currentIndex ? "w-4 bg-brand-600" : "w-2 bg-white/80 hover:bg-white",
                )}
              />
            ))}
          </div>
          <span className="sr-only" aria-live="polite">
            Foto {currentIndex + 1} de {availableImages.length}
          </span>
        </>
      ) : null}
    </div>
  );
}
