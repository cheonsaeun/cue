"use client";

import { ArrowDownToLine, Focus } from "lucide-react";
import { useEffect, useRef } from "react";
import { assets } from "@/data/makguksu/assets";
import type { AssetId } from "@/data/makguksu/model";
import type { PhotoPoint } from "./mobile-canvas";
import { frameBackground, photoFrame, type PhotoRatio } from "./photo-format";

export type PhotoSaveTarget = PhotoPoint & { id: AssetId };

export function PhotoDownload({ id, photoRatio, className, iconOnly, onSave }: {
  id: AssetId; photoRatio?: PhotoRatio; className?: string; iconOnly?: boolean; onSave?: () => void;
}) {
  const asset = assets[id];
  const filename = asset.src.split("/").at(-1);

  return <a href={asset.src} download={filename} aria-label="이미지 저장" title={iconOnly ? "이미지 저장" : undefined}
    className={className} onClick={async (event) => {
      if (!photoRatio) { onSave?.(); return; }
      event.preventDefault();
      const photo = new window.Image();
      photo.src = asset.src;
      try {
        await photo.decode();
        const frame = photoFrame(asset, photoRatio);
        const canvas = document.createElement("canvas");
        canvas.width = frame.width;
        canvas.height = frame.height;
        const context = canvas.getContext("2d");
        if (!context) throw new Error("Canvas context unavailable");
        context.fillStyle = frameBackground;
        context.fillRect(0, 0, frame.width, frame.height);
        context.drawImage(photo, frame.x * frame.width, frame.y * frame.height, frame.photoWidth * frame.width, frame.photoHeight * frame.height);
        const download = document.createElement("a");
        download.href = canvas.toDataURL("image/png");
        download.download = filename ?? "cue.png";
        download.click();
        onSave?.();
      } catch {
        window.alert("이미지를 저장하지 못했어요.");
      }
    }}><ArrowDownToLine size={iconOnly ? 19 : 16} aria-hidden="true" />{!iconOnly && "이미지 저장"}</a>;
}

export function PhotoSavePopover({ target, photoRatio, onClose, onRegion }: {
  target: PhotoSaveTarget; photoRatio?: PhotoRatio; onClose: () => void; onRegion?: () => void;
}) {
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

  return <div className="me-photo-popover" ref={element} style={{
    left: `clamp(8px, ${target.x}px, calc(100vw - 154px))`,
    top: `clamp(8px, ${target.y}px, calc(100dvh - ${onRegion ? 100 : 58}px))`,
  }}>
    {onRegion && <button type="button" onClick={onRegion}><Focus size={16} />수정 영역 추가</button>}
    <PhotoDownload id={target.id} photoRatio={photoRatio} onSave={onClose} />
  </div>;
}
