"use client";

import Image from "next/image";
import { ArrowLeft, Camera, Check, Image as ImageIcon, X } from "lucide-react";
import { assets } from "@/data/makguksu/assets";
import type { AssetId } from "@/data/makguksu/model";
import { usePanZoom } from "./pan-zoom";

export type PickerScreen = "gallery" | "camera" | "camera-preview";

export function FullPhoto({ id, onClose }: { id: AssetId; onClose: () => void }) {
  const asset = assets[id];
  const { view, handlers, reset } = usePanZoom({ initialScale: 1, minScale: 1, maxScale: 5, panAtMinimum: false });
  return <main className="me-full-photo" aria-label="사진 크게 보기">
    <button className="me-icon me-full-close" aria-label="사진 크게 보기 닫기" type="button" autoFocus onClick={onClose}><X size={23} /></button>
    <div className="me-full-photo-surface" {...handlers} onDoubleClick={() => reset(view.scale > 1 ? 1 : 2)}>
      <Image src={asset.src} alt="작업 이미지" width={asset.width} height={asset.height} priority draggable={false}
        style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.scale})` }} />
    </div>
  </main>;
}

export function PhotoPicker({ mode, onBack, onCapture, onSelect }: {
  mode: PickerScreen; onBack: () => void; onCapture: () => void; onSelect: () => void;
}) {
  const asset = assets.S00;
  return <main className="me-presentation"><section className="me-app me-picker">
    <header className="me-picker-header">
      <button type="button" className="me-icon" aria-label="뒤로 가기" onClick={onBack}><ArrowLeft size={21} /></button>
      <h1>{mode === "gallery" ? "최근 사진" : mode === "camera" ? "카메라" : "촬영한 사진 확인"}</h1>
    </header>
    {mode === "gallery" ? <div className="me-gallery-grid">
      <button type="button" aria-label="최근 실제 메뉴 사진 선택" onClick={onSelect}>
        <Image src={asset.src} alt="" fill sizes="144px" />
      </button>
      {Array.from({ length: 14 }, (_, index) => <div key={index} aria-hidden="true" />)}
    </div> : <>
      <div className={`me-camera-image ${mode === "camera" ? "is-live" : ""}`}>
        <Image src={asset.src} alt="실제 메뉴 사진" fill sizes="430px" />
        {mode === "camera" && <div className="me-camera-focus" aria-hidden="true" />}
      </div>
      <footer className="me-camera-controls">
        {mode === "camera" ? <button type="button" className="me-shutter" aria-label="셔터" onClick={onCapture}><Camera size={22} /></button> :
          <><button type="button" className="me-icon" aria-label="다시 촬영" onClick={onBack}><Camera size={21} /></button>
            <button type="button" className="me-picker-confirm" onClick={onSelect}><Check size={18} />사진 사용</button></>}
      </footer>
    </>}
  </section></main>;
}

export function SourceOptions({ onPick }: { onPick: (source: "camera" | "gallery") => void }) {
  return <div className="me-source-options">
    <button type="button" onClick={() => onPick("camera")}><Camera size={21} />카메라</button>
    <button type="button" onClick={() => onPick("gallery")}><ImageIcon size={21} />갤러리</button>
  </div>;
}
