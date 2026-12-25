"use client";

import React, { useEffect, useRef, useState } from "react";
import { X, ZoomIn, ZoomOut, RotateCcw, Check } from "lucide-react";

interface ImageCropModalProps {
  file: File | null;
  onCancel: () => void;
  onCropComplete: (croppedFile: File) => void;
}

const CROP_SIZE = 280;
const OUTPUT_SIZE = 600;

function ImageCropInner({
  file,
  onCancel,
  onCropComplete,
}: {
  file: File;
  onCancel: () => void;
  onCropComplete: (croppedFile: File) => void;
}) {
  const [imgSrc, setImgSrc] = useState<string | null>(null);
  const [imgDim, setImgDim] = useState<{ w: number; h: number } | null>(null);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const dragStartRef = useRef({ x: 0, y: 0, ox: 0, oy: 0 });
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    const url = URL.createObjectURL(file);
    const id = requestAnimationFrame(() => {
      setImgSrc(url);
    });
    return () => {
      cancelAnimationFrame(id);
      URL.revokeObjectURL(url);
    };
  }, [file]);

  if (!imgSrc) return null;

  const baseScale = imgDim
    ? Math.max(CROP_SIZE / imgDim.w, CROP_SIZE / imgDim.h)
    : 1;
  const effectiveScale = baseScale * zoom;

  const handlePointerDown = (e: React.PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      ox: offset.x,
      oy: offset.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!dragging) return;
    setOffset({
      x: dragStartRef.current.ox + (e.clientX - dragStartRef.current.x),
      y: dragStartRef.current.oy + (e.clientY - dragStartRef.current.y),
    });
  };

  const handlePointerUp = () => {
    setDragging(false);
  };

  const handleSaveCrop = () => {
    const img = imgRef.current;
    if (!img || !imgDim) return;

    const canvas = document.createElement("canvas");
    canvas.width = OUTPUT_SIZE;
    canvas.height = OUTPUT_SIZE;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, OUTPUT_SIZE, OUTPUT_SIZE);

    const ratio = OUTPUT_SIZE / CROP_SIZE;
    const drawW = imgDim.w * effectiveScale * ratio;
    const drawH = imgDim.h * effectiveScale * ratio;
    const drawX = OUTPUT_SIZE / 2 - drawW / 2 + offset.x * ratio;
    const drawY = OUTPUT_SIZE / 2 - drawH / 2 + offset.y * ratio;

    ctx.drawImage(img, drawX, drawY, drawW, drawH);

    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const baseName = file.name.replace(/\.[^/.]+$/, "");
        const cropped = new File([blob], `${baseName}-cropped.jpg`, {
          type: "image/jpeg",
        });
        onCropComplete(cropped);
      },
      "image/jpeg",
      0.92
    );
  };

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/65 backdrop-blur-xs p-4">
      <div className="w-full max-w-md rounded-2xl bg-white border border-[#E7D8C8] shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-gray-100 bg-[#FAF6F0]">
          <div>
            <h3 className="text-sm font-bold text-[#2B201A]">
              Crop &amp; Adjust Photo
            </h3>
            <p className="text-[11px] text-gray-500">
              Drag to reposition face &amp; use slider to zoom
            </p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="p-1.5 rounded-full text-gray-400 hover:text-gray-700 hover:bg-gray-200/60 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 flex flex-col items-center space-y-4">
          {/* Circular Crop Viewport */}
          <div
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            style={{ width: CROP_SIZE, height: CROP_SIZE }}
            className="relative rounded-full overflow-hidden border-4 border-[#7F160C]/30 bg-white shadow-inner cursor-grab active:cursor-grabbing touch-none select-none"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              ref={imgRef}
              src={imgSrc}
              alt="Crop preview"
              draggable={false}
              onLoad={(e) => {
                const el = e.currentTarget;
                setImgDim({ w: el.naturalWidth, h: el.naturalHeight });
              }}
              style={{
                position: "absolute",
                left: "50%",
                top: "50%",
                width: imgDim ? imgDim.w * effectiveScale : "auto",
                height: imgDim ? imgDim.h * effectiveScale : "auto",
                maxWidth: "none",
                maxHeight: "none",
                transform: `translate(calc(-50% + ${offset.x}px), calc(-50% + ${offset.y}px))`,
              }}
            />
          </div>

          {/* Zoom Controls */}
          <div className="w-full flex items-center gap-3 px-2">
            <ZoomOut className="w-4 h-4 text-gray-500 shrink-0" />
            <input
              type="range"
              min={1}
              max={2.8}
              step={0.05}
              value={zoom}
              onChange={(e) => setZoom(Number(e.target.value))}
              className="w-full accent-[#7F160C] cursor-pointer"
            />
            <ZoomIn className="w-4 h-4 text-gray-500 shrink-0" />
            <button
              type="button"
              onClick={() => {
                setZoom(1);
                setOffset({ x: 0, y: 0 });
              }}
              title="Reset"
              className="p-1.5 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 cursor-pointer shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="px-5 py-3.5 border-t border-gray-100 bg-gray-50 flex justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded-lg border border-gray-300 bg-white text-xs font-semibold text-gray-700 hover:bg-gray-100 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSaveCrop}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#7F160C] hover:bg-[#69120A] text-white text-xs font-bold cursor-pointer"
          >
            <Check className="w-3.5 h-3.5" />
            <span>Crop &amp; Upload</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default function ImageCropModal({
  file,
  onCancel,
  onCropComplete,
}: ImageCropModalProps) {
  if (!file) return null;
  return (
    <ImageCropInner
      key={`${file.name}-${file.size}-${file.lastModified}`}
      file={file}
      onCancel={onCancel}
      onCropComplete={onCropComplete}
    />
  );
}
