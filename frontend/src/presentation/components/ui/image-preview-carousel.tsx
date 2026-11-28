"use client";

import { useState, type KeyboardEvent } from "react";
import Image from "next/image";
import { cn } from "@/presentation/lib/cn";

export interface PreviewImage {
  src: string;
  alt: string;
}

export interface ImagePreviewCarouselProps {
  images: PreviewImage[];
  className?: string;
}

/**
 * Mantém o índice dentro do intervalo disponível. Derivamos esse valor na
 * renderização (em vez de corrigir o estado num efeito) para que remover a foto
 * atual nunca deixe a prévia "em branco".
 */
export function normalizePreviewIndex(index: number, length: number): number {
  if (length === 0) return 0;
  return Math.min(Math.max(index, 0), length - 1);
}

/** Navegação circular: depois da última foto volta à primeira, e vice-versa. */
export function movePreviewIndex(index: number, length: number, delta: number): number {
  if (length === 0) return 0;
  const current = normalizePreviewIndex(index, length);
  return (current + delta + length) % length;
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

function CarouselSlide({ image }: { image: PreviewImage }) {
  const [isLoaded, setIsLoaded] = useState(false);

  return (
    <Image
      src={image.src}
      alt={image.alt}
      fill
      unoptimized
      sizes="280px"
      onLoad={() => setIsLoaded(true)}
      className={cn(
        "object-cover transition-opacity duration-200",
        isLoaded ? "opacity-100" : "opacity-0",
      )}
    />
  );
}

/**
 * Prévia das fotos selecionadas no cadastro de produto.
 *
 * Recebe as URLs já resolvidas pelo formulário (blob: no navegador). Sem
 * imagens, mostra o estado vazio; com uma única imagem, não exibe controles
 * desnecessários; com duas ou mais, oferece botões, indicadores e setas do
 * teclado para percorrer todas as fotos antes da publicação.
 */
export function ImagePreviewCarousel({ images, className }: ImagePreviewCarouselProps) {
  const [requestedIndex, setRequestedIndex] = useState(0);
  const currentIndex = normalizePreviewIndex(requestedIndex, images.length);
  const hasMultipleImages = images.length > 1;
  const currentImage = images[currentIndex];

  const move = (delta: number) => {
    setRequestedIndex((index) => movePreviewIndex(index, images.length, delta));
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!hasMultipleImages) return;

    if (event.key === "ArrowLeft") {
      event.preventDefault();
      move(-1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      move(1);
    }
  };

  return (
    <div
      className={cn(
        "relative h-48 w-full overflow-hidden rounded-xl bg-slate-50",
        hasMultipleImages && "focus-visible:ring-brand-500 focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:outline-none",
        className,
      )}
      role="region"
      aria-roledescription="carrossel"
      aria-label="Prévia das fotos do produto"
      tabIndex={hasMultipleImages ? 0 : undefined}
      onKeyDown={handleKeyDown}
    >
      {currentImage?.src ? (
        <>
          <div
            key={currentImage.src}
            role="group"
            aria-roledescription="slide"
            aria-label={`Foto ${currentIndex + 1} de ${images.length}`}
            className="absolute inset-0"
          >
            <CarouselSlide image={currentImage} />
          </div>

          {hasMultipleImages ? (
            <>
              <button
                type="button"
                onClick={() => move(-1)}
                aria-label="Foto anterior"
                className="absolute top-1/2 left-2 flex size-7 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-slate-700 shadow-sm transition hover:bg-white hover:text-brand-600 focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:outline-none"
              >
                <ChevronIcon direction="left" />
              </button>

              <button
                type="button"
                onClick={() => move(1)}
                aria-label="Próxima foto"
                className="absolute top-1/2 right-2 flex size-7 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-slate-700 shadow-sm transition hover:bg-white hover:text-brand-600 focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:outline-none"
              >
                <ChevronIcon direction="right" />
              </button>

              <span className="absolute top-2 right-2 rounded-full bg-slate-900/60 px-2 py-0.5 text-[10px] font-medium text-white" aria-hidden="true">
                {currentIndex + 1} / {images.length}
              </span>

              <div className="absolute inset-x-0 bottom-2 flex items-center justify-center gap-1.5">
                {images.map((image, index) => (
                  <button
                    key={`${image.src}-${index}`}
                    type="button"
                    onClick={() => setRequestedIndex(index)}
                    aria-label={`Ir para a foto ${index + 1} de ${images.length}`}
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
                Foto {currentIndex + 1} de {images.length}
              </span>
            </>
          ) : null}
        </>
      ) : (
        <div className="flex h-full flex-col items-center justify-center p-4 text-center text-slate-300">
          <svg className="size-12" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
            />
          </svg>
          <span className="mt-2 text-[11px] font-medium text-slate-400">
            Envie uma foto para ver a prévia
          </span>
        </div>
      )}
    </div>
  );
}
