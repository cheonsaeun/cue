"use client";

import Image from "next/image";
import { ArrowDownToLine, Check, ChevronLeft, ChevronRight, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { PointerEvent } from "react";
import { assets } from "@/data/makguksu/assets";
import type { AssetId, Region } from "@/data/makguksu/model";
import { frameBackground, photoFrame, type PhotoRatio } from "./photo-format";
import { usePanZoom } from "./pan-zoom";
import "./full-photo.css";

type SlideDirection = -1 | 1;

type Props = {
  id: AssetId;
  onClose: () => void;
  navigation?: {
    position: number;
    total: number;
    previous?: AssetId;
    next?: AssetId;
    move: (direction: SlideDirection) => void;
  };
  onSave?: () => void;
  initialRegion?: Region;
  photoRatio?: PhotoRatio;
  onRegion?: (region: Region) => void;
};

export function FullPhoto({ id, onClose, navigation, onSave, initialRegion, photoRatio, onRegion }: Props) {
  const asset = assets[id];
  const frame = photoFrame(asset, photoRatio);
  const surface = useRef<HTMLDivElement>(null);
  const settling = useRef<SlideDirection | undefined>(undefined);
  const transitionTimer = useRef<number | undefined>(undefined);
  const [slide, setSlide] = useState({ offset: 0, transition: false });

  function followSwipe(offset: number | null) {
    if (settling.current) return;
    if (offset === null) {
      setSlide({ offset: 0, transition: true });
      return;
    }
    const neighbor = offset < 0 ? navigation?.next : navigation?.previous;
    const limit = Math.max(0, (surface.current?.clientWidth ?? 0) - 1);
    setSlide({ offset: Math.sign(offset) * Math.min(Math.abs(offset) * (neighbor ? 1 : .24), limit), transition: false });
  }

  function finishSwipe() {
    if (transitionTimer.current) window.clearTimeout(transitionTimer.current);
    const direction = settling.current;
    settling.current = undefined;
    if (direction) navigation?.move(direction);
  }

  function settleSwipe(direction: SlideDirection) {
    if (settling.current || !navigation) return;
    const neighbor = direction < 0 ? navigation.previous : navigation.next;
    if (!neighbor) { followSwipe(null); return; }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      navigation.move(direction);
      return;
    }
    settling.current = direction;
    setSlide({ offset: -direction * (surface.current?.clientWidth ?? 0), transition: true });
    transitionTimer.current = window.setTimeout(finishSwipe, 230);
  }

  const { view, handlers, reset } = usePanZoom({
    initialScale: 1, minScale: 1, maxScale: 5, panAtMinimum: false,
    onSwipe: navigation ? settleSwipe : undefined,
    onSwipeDrag: navigation ? followSwipe : undefined,
  });
  const [region, setRegion] = useState(initialRegion);
  const start = useRef<{ pointerId: number; x: number; y: number } | undefined>(undefined);

  useEffect(() => {
    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape" && !document.querySelector("dialog[open]")) onClose();
      if (settling.current) return;
      if (event.key === "ArrowLeft") navigation?.move(-1);
      if (event.key === "ArrowRight") navigation?.move(1);
    }
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [navigation, onClose]);

  useEffect(() => () => window.clearTimeout(transitionTimer.current), []);

  function point(event: PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const clamp = (value: number) => Math.max(0, Math.min(1, value));
    return { x: clamp((event.clientX - box.left) / box.width), y: clamp((event.clientY - box.top) / box.height) };
  }

  function begin(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0 || start.current) return;
    start.current = { pointerId: event.pointerId, ...point(event) };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function draw(event: PointerEvent<HTMLDivElement>, finish = false) {
    const origin = start.current;
    if (!origin || origin.pointerId !== event.pointerId) return;
    const end = point(event);
    const w = Math.abs(end.x - origin.x);
    const h = Math.abs(end.y - origin.y);
    if (w > 0.02 && h > 0.02) {
      setRegion([Math.min(end.x, origin.x), Math.min(end.y, origin.y), w, h]);
    } else if (finish) {
      setRegion([Math.max(0, Math.min(.8, end.x - .1)), Math.max(0, Math.min(.8, end.y - .1)), .2, .2]);
    }
    if (finish) start.current = undefined;
  }

  return <main className="me-full-photo" aria-label={onRegion ? "수정 영역 추가" : "사진 크게 보기"} data-asset={id}>
    <button className="me-full-button me-full-close" aria-label="사진 크게 보기 닫기" type="button" autoFocus onClick={onClose}><X size={23} /></button>
    {onSave && <button className="me-full-button me-full-save" aria-label="이미지 저장" type="button" onClick={onSave}><ArrowDownToLine size={21} /></button>}
    <div ref={surface} className="me-full-photo-surface" {...(!onRegion && handlers)} onDoubleClick={() => { if (!onRegion && !settling.current) reset(view.scale > 1 ? 1 : 2); }}>
      <div className={`me-full-track ${slide.transition ? "is-settling" : ""}`}
        style={navigation ? { transform: `translateX(${slide.offset}px)` } : undefined}
        onTransitionEnd={(event) => { if (event.target === event.currentTarget && settling.current) finishSwipe(); }}>
        {navigation && ([navigation.previous, navigation.next] as const).map((neighborId, index) => {
          if (!neighborId) return null;
          const neighbor = assets[neighborId];
          return <div key={index} aria-hidden="true" className={`me-full-image me-full-neighbor ${index === 0 ? "is-previous" : "is-next"}`}>
            <Image src={neighbor.src} alt="" width={neighbor.width} height={neighbor.height} loading="eager" draggable={false} />
          </div>;
        })}
        <div className={`me-full-image ${onRegion ? "me-full-region" : ""} ${photoRatio ? "me-full-framed" : ""}`}
          style={{
            maxWidth: onRegion ? `calc(68dvh * ${frame.width / frame.height})` : undefined,
            aspectRatio: photoRatio ? `${frame.width} / ${frame.height}` : undefined,
            background: photoRatio ? frameBackground : undefined,
            transform: onRegion ? undefined : `translate(${view.x}px, ${view.y}px) scale(${view.scale})`,
          }}
          onPointerDown={onRegion ? begin : undefined}
          onPointerMove={onRegion ? (event) => draw(event) : undefined}
          onPointerUp={onRegion ? (event) => draw(event, true) : undefined}
          onPointerCancel={() => { start.current = undefined; }}>
          <Image src={asset.src} alt="작업 이미지" width={asset.width} height={asset.height} priority draggable={false} />
          {onRegion && region && <div className="me-full-region-box" style={{ left: `${region[0] * 100}%`, top: `${region[1] * 100}%`, width: `${region[2] * 100}%`, height: `${region[3] * 100}%` }} />}
        </div>
      </div>
    </div>
    {onRegion ? <footer className="me-full-footer">
      <p>수정할 부분을 누르거나 드래그하세요.</p>
      <button type="button" disabled={!region} onClick={() => { if (region) onRegion(region); }}><Check size={18} /> 영역 추가</button>
    </footer> : navigation && navigation.total > 1 && <footer className="me-full-navigation" aria-label="이미지 기록">
      <button type="button" className="me-full-button" disabled={navigation.position === 1} aria-label="이전 이미지" onClick={() => { if (!settling.current) navigation.move(-1); }}><ChevronLeft size={22} /></button>
      <span aria-live="polite">{navigation.position} / {navigation.total}</span>
      <button type="button" className="me-full-button" disabled={navigation.position === navigation.total} aria-label="다음 이미지" onClick={() => { if (!settling.current) navigation.move(1); }}><ChevronRight size={22} /></button>
    </footer>}
  </main>;
}
