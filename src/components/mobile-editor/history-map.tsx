"use client";

import { Focus, Minus, Plus } from "lucide-react";
import { useLayoutEffect, useRef, useState } from "react";
import { historyInputsFor, type HistoryInput } from "@/data/makguksu/history-inputs";
import type { AssetId, ImageVersion } from "@/data/makguksu/model";
import { EditorSheet } from "./editor-sheet";
import { Thumb, usePhotoMenu } from "./mobile-canvas";
import { usePanZoom } from "./pan-zoom";
import type { PhotoRatio } from "./photo-format";
import { PhotoSavePopover, type PhotoSaveTarget } from "./photo-save";

type Node = { id: string; x: number; y: number; width: number; height: number };
const laneWidth = 258;
const photoWidth = 152;
const photoHeight = 114;
const noteHeight = 65;
const step = 79;

function buildLayout(versions: ImageVersion[]) {
  const levels = new Map<string, number>();
  const rows: ImageVersion[][] = [];
  const byId = new Map(versions.map((version) => [version.id, version]));
  for (const version of versions) {
    const depth = Math.max(-1, ...version.parentVersionIds.map((id) => levels.get(id) ?? -1)) + 1;
    (rows[depth] ??= []).push(version);
    levels.set(version.id, depth);
  }

  const inputsFor = (version: ImageVersion) => historyInputsFor(version, version.parentVersionIds.flatMap((id) => {
    const parent = byId.get(id);
    return parent ? [parent] : [];
  }));

  const width = Math.max(300, ...rows.map((row) => row.length * laneWidth + 24));
  const photos: { node: Node; version: ImageVersion; index: number }[] = [];
  const inputs: { node: Node; input: HistoryInput }[] = [];
  const edges: { from: string; to: string; reference?: boolean }[] = [];
  let top = 17;
  for (const row of rows) {
    const groups = row.map(inputsFor);
    const slots = Math.max(0, ...groups.map((group) => Math.ceil(group.length / 2)));
    const left = (width - row.length * laneWidth) / 2;
    row.forEach((version, index) => {
      const middle = left + laneWidth * (index + .5);
      const photo = { id: version.id, x: middle - photoWidth / 2, y: top + slots * step, width: photoWidth, height: photoHeight };
      photos.push({ node: photo, version, index: versions.indexOf(version) });
      const group = groups[index];
      group.forEach((input, n) => {
        const wide = group.length === 1;
        const node = { id: input.id, x: wide ? middle - 101 : middle + (n % 2 === 0 ? -120 : 4),
          y: top + Math.floor(n / 2) * step, width: wide ? 202 : 116, height: noteHeight };
        inputs.push({ input, node });
        version.parentVersionIds.forEach((parent) => edges.push({ from: parent, to: node.id }));
        edges.push({ from: node.id, to: photo.id, reference: !!input.photo });
      });
      if (!group.length) version.parentVersionIds.forEach((parent) => edges.push({ from: parent, to: photo.id }));
    });
    top += slots * step + photoHeight + 34;
  }

  const positions = new Map([...photos, ...inputs].map(({ node }) => [node.id, node]));
  return { width, height: top, photos, inputs, edges, positions };
}

function PhotoNode({ id, label, active, onSelect, onSave }: {
  id: AssetId;
  label: string;
  active?: boolean;
  onSelect?: () => void;
  onSave: (target: PhotoSaveTarget) => void;
}) {
  const menu = usePhotoMenu((point) => onSave({ id, ...point }));
  return <button type="button" className="me-map-photo" aria-label={label} aria-current={active ? "true" : undefined} {...menu} onClick={onSelect}>
    <Thumb id={id} />
  </button>;
}

export function HistoryMap({ versions, selected, onSelect, photoRatio }: {
  photoRatio?: PhotoRatio;
  versions: ImageVersion[];
  selected?: string;
  onSelect: (id: string) => void;
}) {
  const viewport = useRef<HTMLDivElement>(null);
  const [photoMenu, setPhotoMenu] = useState<PhotoSaveTarget>();
  const [details, setDetails] = useState<HistoryInput>();
  const layout = buildLayout(versions);
  const { width, height } = layout;
  const { view, handlers, zoomBy, reset } = usePanZoom({ initialScale: 0, minScale: .015, maxScale: 3 });
  const resetRef = useRef(reset);
  resetRef.current = reset;
  const [fit, setFit] = useState(0);

  useLayoutEffect(() => {
    const surface = viewport.current;
    if (!surface) return;
    const observer = new ResizeObserver(([{ contentRect }]) => {
      const next = Math.max(.015, Math.min(1, (contentRect.width - 20) / width, (contentRect.height - 20) / height));
      setFit(next);
      resetRef.current(next);
    });
    observer.observe(surface);
    return () => observer.disconnect();
  }, [width, height]);

  const place = (node: Node) => ({ left: node.x, top: node.y, width: node.width, height: node.height });

  return <>
    <div className="me-map-tools">
      <button type="button" className="me-icon" aria-label="전체 기록에 맞추기" onClick={() => reset(fit)}><Focus size={18} /></button>
      <button type="button" className="me-icon" aria-label="기록 지도 축소" onClick={() => zoomBy(.8)}><Minus size={17} /></button>
      <span>{Math.round(100 * view.scale)}%</span>
      <button type="button" className="me-icon" aria-label="기록 지도 확대" onClick={() => zoomBy(1.25)}><Plus size={17} /></button>
    </div>
    <div className="me-map-viewport" ref={viewport} aria-label="이미지 작업 분기 지도" {...handlers}>
      <div className="me-map-canvas" style={{ width, height, transform: `translate(-50%, -50%) translate(${view.x}px, ${view.y}px) scale(${view.scale})` }}>
        <svg width={width} height={height} aria-hidden="true">
          <defs><marker id="history-arrow" markerWidth="5" markerHeight="5" refX="4" refY="2.5" orient="auto"><path d="M0,0 L5,2.5 L0,5 z" className="me-map-arrow" /></marker></defs>
          {layout.edges.map(({ from, to, reference }) => {
            const a = layout.positions.get(from);
            const b = layout.positions.get(to);
            if (!a || !b) return null;
            const x = a.x + a.width / 2;
            const y = a.y + a.height;
            const tx = b.x + b.width / 2;
            const ty = b.y - 4;
            const middle = (y + ty) / 2;
            return <path key={`${from}:${to}`} className={reference ? "me-map-ref-edge" : undefined}
              d={`M${x} ${y} C${x} ${middle} ${tx} ${middle} ${tx} ${ty}`} markerEnd="url(#history-arrow)" />;
          })}
        </svg>
        {layout.inputs.map(({ node, input }) => <div className={`me-map-note ${input.photo ? "is-reference" : ""}`} key={node.id} style={place(node)}>
          {input.photo && <PhotoNode id={input.photo} label="첨부한 실제 메뉴 사진" onSave={setPhotoMenu} />}
          <button type="button" className="me-map-input-detail" onClick={() => setDetails(input)}>
            <strong>{input.fromDemo ? `예시 ${input.kind}` : input.kind}</strong><span>{input.text}</span>
          </button>
        </div>)}
        {layout.photos.map(({ node, version, index }) => <div className="me-map-position" key={node.id} style={place(node)}>
          <PhotoNode id={version.assetId} label={`작업 이미지 ${index + 1}`} active={version.id === selected}
            onSelect={() => onSelect(version.id)} onSave={setPhotoMenu} />
        </div>)}
      </div>
    </div>
    {details && <EditorSheet title={details.fromDemo ? `예시 ${details.kind}` : details.kind} variant="center" onClose={() => setDetails(undefined)}>
      {details.photo && <Thumb className="me-map-detail-photo" id={details.photo} />}
      <p className="me-map-detail-text">{details.text}</p>
      {details.fromDemo && <p className="me-copy">이전 버전에서 저장되지 않은 입력은 데모의 알려진 수정 경로를 표시합니다.</p>}
    </EditorSheet>}
    {photoMenu && <PhotoSavePopover target={photoMenu} photoRatio={photoRatio} onClose={() => setPhotoMenu(undefined)} />}
  </>;
}
