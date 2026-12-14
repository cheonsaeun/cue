"use client";

import { ArrowDownToLine } from "lucide-react";
import { useEffect, useRef } from "react";
import { assets } from "@/data/makguksu/assets";
import type { AssetId } from "@/data/makguksu/model";
import type { PhotoPoint } from "./mobile-canvas";

export type PhotoSaveTarget = PhotoPoint & { id: AssetId };

export function PhotoSavePopover({ target, onClose }: { target: PhotoSaveTarget; onClose: () => void }) {
  const element = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const dismiss = (event: PointerEvent) => {
      if (!element.current?.contains(event.target as Node)) onClose();
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") { event.preventDefault(); event.stopPropagation(); onClose(); }
    };
    document.addEventListener("pointerdown", dismiss, true);
    document.addEventListener("keydown", escape, true);
    return () => {
      document.removeEventListener("pointerdown", dismiss, true);
      document.removeEventListener("keydown", escape, true);
    };
  }, [onClose]);

  const { src } = assets[target.id];
  return <div className="me-photo-popover" ref={element} style={{
    left: `clamp(8px, ${target.x}px, calc(100vw - 126px))`,
    top: `clamp(8px, ${target.y}px, calc(100dvh - 58px))`,
  }}>
    <a href={src} download={src.split("/").at(-1)} onClick={onClose}><ArrowDownToLine size={16} />이미지 저장</a>
  </div>;
}
