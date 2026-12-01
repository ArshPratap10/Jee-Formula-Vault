"use client";

import React, { useCallback, useRef, useState } from "react";
import {
  Crop,
  Eraser,
  PlusSquare,
  ScanText,
  Sparkles,
  ZoomIn,
  ZoomOut,
} from "lucide-react";

interface NormBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface FormulaCropperProps {
  imageUrl: string;
  pageLabel?: string;
  isExtracting?: boolean;
  onCropExtract: (croppedDataUrl: string) => void;
  onCropManual: (croppedDataUrl: string) => void;
  onScanFullPage: () => void;
}

export function FormulaCropper({
  imageUrl,
  pageLabel,
  isExtracting = false,
  onCropExtract,
  onCropManual,
  onScanFullPage,
}: FormulaCropperProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const [naturalSize, setNaturalSize] = useState({ w: 0, h: 0 });
  const [box, setBox] = useState<NormBox | null>(null);
  const [dragStart, setDragStart] = useState<{ x: number; y: number } | null>(
    null
  );
  const [zoom, setZoom] = useState<number>(1);

  const getRelativePoint = useCallback(
    (clientX: number, clientY: number): { x: number; y: number } | null => {
      const el = containerRef.current;
      if (!el) return null;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return null;
      const x = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      const y = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));
      return { x, y };
    },
    []
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    const pt = getRelativePoint(e.clientX, e.clientY);
    if (!pt) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragStart(pt);
    setBox({ x: pt.x, y: pt.y, w: 0, h: 0 });
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStart) return;
    const pt = getRelativePoint(e.clientX, e.clientY);
    if (!pt) return;
    const x = Math.min(dragStart.x, pt.x);
    const y = Math.min(dragStart.y, pt.y);
    const w = Math.abs(pt.x - dragStart.x);
    const h = Math.abs(pt.y - dragStart.y);
    setBox({ x, y, w, h });
  };

  const handlePointerUp = () => {
    setDragStart(null);
    setBox((prev) => {
      if (!prev || prev.w < 0.015 || prev.h < 0.015) return null;
      return prev;
    });
  };

  const generateCroppedDataUrl = useCallback((): string | null => {
    const img = imgRef.current;
    if (!img || !box || box.w < 0.015 || box.h < 0.015) return null;

    const srcX = Math.floor(box.x * img.naturalWidth);
    const srcY = Math.floor(box.y * img.naturalHeight);
    const srcW = Math.max(20, Math.floor(box.w * img.naturalWidth));
    const srcH = Math.max(20, Math.floor(box.h * img.naturalHeight));

    const maxDim = 1280;
    const scale = srcW > maxDim ? maxDim / srcW : 1;
    const outW = Math.round(srcW * scale);
    const outH = Math.round(srcH * scale);

    const canvas = document.createElement("canvas");
    canvas.width = outW;
    canvas.height = outH;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, outW, outH);
    ctx.drawImage(img, srcX, srcY, srcW, srcH, 0, 0, outW, outH);
    return canvas.toDataURL("image/jpeg", 0.9);
  }, [box]);

  const hasValidBox = Boolean(box && box.w >= 0.015 && box.h >= 0.015);
  const pixelWidth = hasValidBox && box ? Math.round(box.w * naturalSize.w) : 0;
  const pixelHeight = hasValidBox && box ? Math.round(box.h * naturalSize.h) : 0;

  return (
    <div className="flex flex-col gap-3">
      {/* Cropper Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/[0.08] bg-[#111114] px-3 py-2.5">
        <div className="flex items-center gap-2 text-xs text-zinc-300">
          <Crop className="h-4 w-4 text-[#e2a93b]" />
          <span className="font-medium">
            {hasValidBox
              ? `Selected region: ${pixelWidth} × ${pixelHeight} px`
              : "Drag across any formula or diagram to crop"}
          </span>
          {pageLabel && (
            <span className="hidden rounded bg-white/[0.06] px-2 py-0.5 font-[family-name:var(--font-jetbrains)] text-[11px] text-zinc-400 sm:inline">
              {pageLabel}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center rounded-lg border border-white/[0.1] bg-[#0c0c0e] p-0.5">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.75, +(z - 0.15).toFixed(2)))}
              className="rounded p-1 text-zinc-400 transition-colors hover:bg-white/[0.08] hover:text-white cursor-pointer"
              title="Zoom out"
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </button>
            <span className="px-2 font-[family-name:var(--font-jetbrains)] text-[11px] text-zinc-300 tabular-nums">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(2, +(z + 0.15).toFixed(2)))}
              className="rounded p-1 text-zinc-400 transition-colors hover:bg-white/[0.08] hover:text-white cursor-pointer"
              title="Zoom in"
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </button>
          </div>

          {hasValidBox && (
            <button
              type="button"
              onClick={() => setBox(null)}
              className="inline-flex items-center gap-1 rounded-lg border border-white/[0.1] bg-[#0c0c0e] px-2.5 py-1.5 text-xs font-medium text-zinc-300 transition-colors hover:border-white/[0.2] cursor-pointer"
            >
              <Eraser className="h-3.5 w-3.5" />
              Clear
            </button>
          )}

          <button
            type="button"
            disabled={!hasValidBox || isExtracting}
            onClick={() => {
              const dataUrl = generateCroppedDataUrl();
              if (dataUrl) onCropManual(dataUrl);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/40 bg-amber-400/12 px-3 py-1.5 text-xs font-medium text-amber-200 transition-colors hover:bg-amber-400/20 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
          >
            <PlusSquare className="h-3.5 w-3.5" />
            Save Crop as Card
          </button>

          <button
            type="button"
            disabled={!hasValidBox || isExtracting}
            onClick={() => {
              const dataUrl = generateCroppedDataUrl();
              if (dataUrl) onCropExtract(dataUrl);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#f4f1ea] px-3 py-1.5 text-xs font-semibold text-[#09090b] transition-colors hover:bg-white disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5" />
            {isExtracting ? "Extracting..." : "Crop & AI Extract"}
          </button>

          <button
            type="button"
            disabled={isExtracting}
            onClick={onScanFullPage}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.12] bg-[#0c0c0e] px-3 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:border-white/[0.25] disabled:opacity-40 cursor-pointer"
          >
            <ScanText className="h-3.5 w-3.5" />
            Scan Full Page
          </button>
        </div>
      </div>

      {/* Scrollable Canvas Stage */}
      <div className="max-h-[72vh] overflow-auto rounded-xl border border-white/[0.08] bg-[#0c0c0e] p-3">
        <div
          className="mx-auto flex justify-center"
          style={{ width: `${Math.round(zoom * 100)}%`, minWidth: "100%" }}
        >
          <div
            ref={containerRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            className="relative inline-block cursor-crosshair select-none touch-none overflow-hidden rounded-lg bg-white shadow-xl"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              ref={imgRef}
              src={imageUrl}
              alt="Uploaded formula sheet"
              draggable={false}
              onLoad={(e) => {
                const img = e.currentTarget;
                setNaturalSize({ w: img.naturalWidth, h: img.naturalHeight });
              }}
              className="block max-w-full h-auto select-none"
            />

            {/* Dimmed backdrop + Interactive selection box */}
            {box && box.w > 0 && box.h > 0 && (
              <>
                <div
                  className="pointer-events-none absolute left-0 right-0 top-0 bg-black/55"
                  style={{ height: `${box.y * 100}%` }}
                />
                <div
                  className="pointer-events-none absolute bottom-0 left-0 right-0 bg-black/55"
                  style={{ top: `${(box.y + box.h) * 100}%` }}
                />
                <div
                  className="pointer-events-none absolute left-0 bg-black/55"
                  style={{
                    top: `${box.y * 100}%`,
                    height: `${box.h * 100}%`,
                    width: `${box.x * 100}%`,
                  }}
                />
                <div
                  className="pointer-events-none absolute right-0 bg-black/55"
                  style={{
                    top: `${box.y * 100}%`,
                    height: `${box.h * 100}%`,
                    left: `${(box.x + box.w) * 100}%`,
                  }}
                />

                <div
                  className="pointer-events-none absolute border-2 border-[#e2a93b]"
                  style={{
                    left: `${box.x * 100}%`,
                    top: `${box.y * 100}%`,
                    width: `${box.w * 100}%`,
                    height: `${box.h * 100}%`,
                  }}
                >
                  <span className="absolute -left-1 -top-1 h-2.5 w-2.5 rounded-sm bg-[#e2a93b]" />
                  <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-sm bg-[#e2a93b]" />
                  <span className="absolute -bottom-1 -left-1 h-2.5 w-2.5 rounded-sm bg-[#e2a93b]" />
                  <span className="absolute -bottom-1 -right-1 h-2.5 w-2.5 rounded-sm bg-[#e2a93b]" />
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
