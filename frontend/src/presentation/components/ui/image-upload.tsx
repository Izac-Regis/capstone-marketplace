"use client";

import { useEffect, useMemo, useRef, useState, type DragEvent } from "react";
import Image from "next/image";
import { cn } from "@/presentation/lib/cn";
import { formatFileSize } from "@/presentation/lib/format";
import {
  ACCEPTED_IMAGE_TYPES,
  MAX_IMAGE_FILE_SIZE_BYTES,
  MAX_PRODUCT_IMAGES,
} from "@/presentation/validation/product";

export interface ImageUploadProps {
  id?: string;
  label?: string;
  hint?: string;
  files: File[];
  onChange: (files: File[]) => void;
  error?: string;
  disabled?: boolean;
  maxFiles?: number;
  maxSizeBytes?: number;
}

const ACCEPT_ATTRIBUTE = [...ACCEPTED_IMAGE_TYPES, ".jpg", ".jpeg", ".png", ".webp"].join(",");

export function ImageUpload({
  id = "product-images",
  label = "Fotos do produto",
  hint,
  files,
  onChange,
  error,
  disabled = false,
  maxFiles = MAX_PRODUCT_IMAGES,
  maxSizeBytes = MAX_IMAGE_FILE_SIZE_BYTES,
}: ImageUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  // A lista começa vazia (SSR e primeira renderização), então não há divergência
  // de hidratação: as URLs só aparecem depois que o vendedor seleciona arquivos.
  const previews = useMemo(
    () =>
      files.map((file) =>
        typeof window === "undefined" ? "" : URL.createObjectURL(file),
      ),
    [files],
  );

  useEffect(() => {
    return () => {
      previews.forEach((url) => {
        if (url) URL.revokeObjectURL(url);
      });
    };
  }, [previews]);

  useEffect(() => {
    if (files.length === 0 && inputRef.current) {
      inputRef.current.value = "";
    }
  }, [files.length]);

  const describedBy =
    [error ? `${id}-error` : null, hint ? `${id}-hint` : null]
      .filter(Boolean)
      .join(" ") || undefined;

  const addFiles = (incoming: FileList | File[]) => {
    if (disabled) return;

    const selected = Array.from(incoming);
    if (selected.length === 0) return;

    const next = [...files];
    for (const file of selected) {
      const isDuplicate = next.some(
        (current) =>
          current.name === file.name &&
          current.size === file.size &&
          current.lastModified === file.lastModified,
      );
      if (!isDuplicate) next.push(file);
    }

    onChange(next);
  };

  const handleDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setIsDragging(false);
    addFiles(event.dataTransfer.files);
  };

  const handleDragOver = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    if (!disabled) setIsDragging(true);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <label htmlFor={id} className="text-sm font-medium text-slate-700">
          {label}
        </label>
        <span className="text-xs text-slate-500">
          {files.length}/{maxFiles} {files.length === 1 ? "imagem" : "imagens"}
        </span>
      </div>

      <input
        ref={inputRef}
        id={id}
        name={id}
        type="file"
        accept={ACCEPT_ATTRIBUTE}
        multiple
        disabled={disabled}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className="peer sr-only"
        onChange={(event) => {
          addFiles(event.target.files ?? []);
          event.target.value = "";
        }}
      />

      <label
        htmlFor={id}
        onDragOver={handleDragOver}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={cn(
          "flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-4 py-8 text-center transition-colors",
          "peer-focus-visible:ring-brand-500 peer-focus-visible:ring-2 peer-focus-visible:ring-offset-2",
          isDragging
            ? "border-brand-500 bg-brand-50"
            : error
              ? "border-red-300 bg-red-50/40"
              : "border-slate-300 bg-slate-50 hover:border-brand-400 hover:bg-brand-50/40",
          disabled && "cursor-not-allowed opacity-60",
        )}
      >
        <span className="flex size-11 items-center justify-center rounded-full bg-white text-brand-600 shadow-xs">
          <svg className="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
            />
          </svg>
        </span>
        <span className="text-sm text-slate-700">
          Arraste as fotos aqui ou{" "}
          <span className="text-brand-600 font-semibold underline decoration-brand-300 underline-offset-2">
            escolha arquivos
          </span>
        </span>
        <span className="text-[11px] text-slate-500">
          JPG, PNG ou WebP · até {formatFileSize(maxSizeBytes)} cada · até {maxFiles} imagens
        </span>
      </label>

      {hint && !error ? (
        <p id={`${id}-hint`} className="text-xs text-slate-500">
          {hint}
        </p>
      ) : null}

      {error ? (
        <p id={`${id}-error`} role="alert" className="text-xs font-medium text-red-600">
          {error}
        </p>
      ) : null}

      {files.length > 0 ? (
        <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {files.map((file, index) => (
            <li
              key={`${file.name}-${file.size}-${file.lastModified}-${index}`}
              className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white p-2"
            >
              <span className="relative size-10 shrink-0 overflow-hidden rounded-md bg-slate-100">
                {previews[index] ? (
                  <Image
                    src={previews[index]}
                    alt=""
                    fill
                    unoptimized
                    sizes="40px"
                    className="object-cover"
                  />
                ) : (
                  <span className="flex size-full items-center justify-center text-slate-300">
                    <svg className="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.75}
                        d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                      />
                    </svg>
                  </span>
                )}
              </span>

              <span className="min-w-0 flex-1">
                <span className="block truncate text-xs font-medium text-slate-700">
                  {file.name}
                </span>
                <span className="block text-[11px] text-slate-500">
                  {formatFileSize(file.size)}
                </span>
              </span>

              <button
                type="button"
                onClick={() => onChange(files.filter((_, fileIndex) => fileIndex !== index))}
                disabled={disabled}
                aria-label={`Remover ${file.name}`}
                title={`Remover ${file.name}`}
                className="rounded-md p-1 text-slate-400 transition hover:bg-red-50 hover:text-red-600 focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:outline-none disabled:opacity-50"
              >
                <svg className="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
