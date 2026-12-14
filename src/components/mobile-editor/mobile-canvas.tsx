"use client";

import Image from "next/image";
import { ArrowDownToLine, Maximize } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { reviewNumber } from "@/data/makguksu/refinement";
import { assets } from "@/data/makguksu/assets";
import type { AIReview, AssetId, ImageAsset } from "@/data/makguksu/model";

export interface PhotoPoint { x: number; y: number }

export function usePhotoMenu(open?: (point: PhotoPoint) => void) {
  const press = useRef<{ x: number; y: number; timer: number } | undefined>(undefined);
  const wasHeld = useRef(false);
  const [pressed, setPressed] = useState(false);

  function clear() {
    if (press.current) window.clearTimeout(press.current.timer);
    press.current = undefined;
    setPressed(false);
  }
  useEffect(() => () => { if (press.current) window.clearTimeout(press.current.timer); }, []);

  return {
    "data-photo-pressed": pressed || undefined,
    onPointerDown: (event: React.PointerEvent) => {
      wasHeld.current = false;
      if (!open || (event.target as Element).closest(".mobile-hotspot, .mobile-photo-actions")) return;
      clear();
      if (event.button === 2) { setPressed(true); return; }
      if (event.pointerType === "mouse") return;
      const point = { x: event.clientX, y: event.clientY };
      setPressed(true);
      press.current = { ...point, timer: window.setTimeout(() => {
        wasHeld.current = true;
        open(point);
      }, 480) };
    },
    onPointerMove: (event: React.PointerEvent) => {
      if (press.current && Math.hypot(press.current.x - event.clientX, press.current.y - event.clientY) > 10) clear();
    },
    onPointerCancel: clear,
    onPointerUp: clear,
    onPointerLeave: clear,
    onClickCapture: (event: React.MouseEvent) => {
      if (wasHeld.current) { event.preventDefault(); event.stopPropagation(); wasHeld.current = false; }
    },
    onContextMenu: (event: React.MouseEvent) => {
      if (!open || (event.target as Element).closest(".mobile-hotspot, .mobile-photo-actions")) return;
      event.preventDefault();
      if (press.current) window.clearTimeout(press.current.timer);
      if (!wasHeld.current) {
        wasHeld.current = true;
        open({ x: event.clientX, y: event.clientY });
      }
    },
  };
}

export function PhotoStage({ asset, reviews, active, onReview, onOpen, onPhotoMenu }: {
  asset: ImageAsset;
  reviews: AIReview[];
  active?: string;
  onReview: (id: string) => void;
  onOpen: () => void;
  onPhotoMenu: (point: PhotoPoint) => void;
}) {
  const photoMenu = usePhotoMenu(onPhotoMenu);
  const selected = reviews.find((review) => review.id === active);
  const region = selected?.annotation;

  return (
    <div className="mobile-photo" data-asset={asset.id} style={{ aspectRatio: `${asset.width} / ${asset.height}` }} {...photoMenu}>
      <button type="button" className="mobile-photo-open" aria-label="이미지를 전체 화면으로 열기" onClick={onOpen}>
        <Image src={asset.src} alt="" fill sizes="430px" priority draggable={false} />
      </button>
      <div className="mobile-photo-actions">
        <a className="me-icon mobile-photo-control" aria-label="이미지 저장" title="이미지 저장" href={asset.src} download={asset.src.split("/").at(-1)}>
          <ArrowDownToLine size={19} aria-hidden="true" />
        </a>
        <button className="me-icon mobile-photo-control" type="button" aria-label="사진 크게 보기" title="사진 크게 보기" onClick={onOpen}>
          <Maximize size={18} aria-hidden="true" />
        </button>
      </div>
      {region && <svg className="mobile-lens-outline" viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true">
        <rect x={region[0] * 1000} y={region[1] * 1000} width={region[2] * 1000} height={region[3] * 1000}
          rx="16" fill="#c5aeff23" stroke="#e3d8ff" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
      </svg>}
      {reviews.map((review, index) => {
        const [x, y, w, h] = review.annotation;
        return <button type="button" key={review.id}
          className={`mobile-hotspot ${selected ? review.id === active ? "is-active" : "is-muted" : ""}`}
          style={{ left: `${(x + w * .5) * 100}%`, top: `${(y + h * .5) * 100}%` }}
          aria-label={`${reviewNumber(asset.id, index)}. ${review.title}`} aria-pressed={review.id === active} onClick={() => onReview(review.id)}>
          <span>{reviewNumber(asset.id, index)}</span>
        </button>;
      })}
    </div>
  );
}

export function Thumb({ id, className = "" }: { id: AssetId; className?: string }) {
  return <span className={`mobile-thumb ${className}`}><Image src={assets[id].src} alt="" fill sizes="(min-width: 520px) 200px, 34vw" draggable={false} /></span>;
}
