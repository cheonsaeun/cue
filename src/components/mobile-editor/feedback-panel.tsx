"use client";

import { ImagePlus, Pencil, Plus, ScanLine, Trash2 } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import type { AIReview, AssetId, Lighting } from "@/data/makguksu/model";
import { referenceParts, type ReferencePart } from "@/data/makguksu/refinement";
import type { FeedbackNote } from "@/store/workspace-store";
import { Thumb } from "./mobile-canvas";
import { LightingSelectionPreview } from "./lighting-library";

function FeedbackChoice({ id, title, checked, onChange, children, numbers, thumbnail }: {
  id: string; title: string; checked: boolean; onChange: () => void; children?: ReactNode; numbers?: number[]; thumbnail?: ReactNode;
}) {
  return <div className="me-feedback-entry" id={`feedback-${id}`}>
    <label className="me-feedback-choice">
      <input type="checkbox" checked={checked} onChange={onChange} />
      {thumbnail}
      <span>{title}</span>
      {numbers && <span className="me-feedback-numbers" aria-hidden="true">{numbers.map((n) => <b key={n}>{n}</b>)}</span>}
    </label>
    {children}
  </div>;
}

export function LightingChoices({ lighting, onLighting }: {
  lighting?: Lighting; onLighting: (lighting: Lighting) => void;
}) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setReady(true), 2400);
    return () => window.clearTimeout(timer);
  }, []);
  return <fieldset className="me-light-directions" aria-label="조명과 분위기 옵션" disabled={!ready} aria-busy={!ready}>
    {!ready && <span role="status" className="me-sr-only">미리보기 생성 중</span>}
    <div>{([
      { mode: "clean", asset: "L01", label: "밝고 정갈하게", description: "고른 빛으로 재료가 또렷하게 보여요." },
      { mode: "warm", asset: "L02", label: "따뜻한 자연광", description: "부드러운 빛으로 아늑한 느낌을 더해요." },
    ] as const).map((option) => (
      <label key={option.mode}>
        <input type="radio" name="lighting" aria-label={option.label} aria-describedby={`lighting-${option.mode}-description`} checked={lighting === option.mode} onChange={() => onLighting(option.mode)} />
        {ready ? <Thumb id={option.asset} /> : <span className="me-light-loading" aria-hidden="true">미리보기 생성 중</span>}
        <span className="me-light-option-copy">
          <strong>{option.label}</strong>
          <small id={`lighting-${option.mode}-description`}>{option.description}</small>
        </span>
      </label>
    ))}</div>
  </fieldset>;
}

export function FeedbackPanel({ asset, reviews, active, checked, toggle, lighting, onLighting, notes, onAddNote, onEditNote, onRemove, onMenuInfo, onReference, loading = false, generating = false, onOpenLighting, busy = false }: {
  asset: AssetId;
  reviews: AIReview[];
  active?: string;
  checked: Set<string>;
  toggle: (id: string) => void;
  lighting?: Lighting;
  onLighting: (lighting: Lighting) => void;
  notes: FeedbackNote[];
  onAddNote: () => void;
  onEditNote: (note: FeedbackNote) => void;
  onRemove: (id: string) => void;
  onMenuInfo: () => void;
  onReference: () => void;
  loading?: boolean;
  generating?: boolean;
  onOpenLighting?: () => void;
  busy?: boolean;
}) {
  return <section className="me-feedback" aria-label="이미지 수정 피드백">
    <div className="me-feedback-heading"><ScanLine size={18} aria-hidden="true" /><h2>AI 피드백</h2>
      {(loading || generating) && <span className="me-feedback-loading" role="status">생성 중입니다<span aria-hidden="true"><i /><i /><i /></span></span>}
    </div>
    {!loading && (asset === "G04" ? <>
      <FeedbackChoice numbers={[1, 2, 3]} id="G04-food" checked={checked.has("G04-food")} title="인위적인 질감 표현이 감지되었어요." onChange={() => toggle("G04-food")}>
        <ul className="me-evidence">
          {reviews.slice(0, 3).map((review, index) => <li className={review.id === active ? "is-highlighted" : ""} key={review.id}><span>{index + 1}</span>{review.title}</li>)}
        </ul>
        <div className="me-reference-invite">
          <p>실제 사진을 첨부해 주시면 더 현실적인 표현이 가능해요</p>
          <button className="me-link" type="button" onClick={onReference}><ImagePlus size={16} />참고 사진 직접 추가하기</button>
        </div>
      </FeedbackChoice>
      <div className={active === "G04-light" ? "me-feedback-highlight" : ""}>
        <FeedbackChoice numbers={[4]} id="G04-light" checked={checked.has("G04-light")} title="조명과 분위기 바꿔 보기" onChange={() => toggle("G04-light")}>
          <p>빛의 방향과 밝기를 바꾸면 분위기를 더 정갈하거나 아늑하게 연출할 수 있어요</p>
          {checked.has("G04-light") && (onOpenLighting ? (
            lighting ? <LightingSelectionPreview lighting={lighting} onOpen={onOpenLighting} /> :
              <button type="button" className="me-link me-reference-link" onClick={onOpenLighting}>조명 선택</button>
          ) : <LightingChoices lighting={lighting} onLighting={onLighting} />)}
        </FeedbackChoice>
      </div>
    </> : asset === "F01" || asset === "F02" ? (
      <FeedbackChoice numbers={[1]} id="final-sharpen" checked={checked.has("final-sharpen")} title="음식이 더 선명하게 보이도록 보정하기" onChange={() => toggle("final-sharpen")}>
        <p>지금 조명은 유지하고 면발과 고명의 디테일을 또렷하게 표현할 수 있어요.</p>
      </FeedbackChoice>
    ) : asset === "F03" || asset === "F04" ? (
      <div className="me-feedback-entry" id={reviews[0] ? `feedback-${reviews[0].id}` : undefined}><strong><b className="me-feedback-number">1</b> 준비된 마지막 수정이 완료됐어요.</strong><p>완성된 이미지를 저장하거나, 이전 작업에서 다른 선택을 해볼 수 있어요.</p></div>
    ) : (
      reviews.map((review, index) => review.action ? (
        <div className={active === review.id ? "me-feedback-highlight" : ""} key={review.id}>
          <FeedbackChoice numbers={[index + 1]} id={review.id} checked={checked.has(review.id)} title={review.title} onChange={() => toggle(review.id)}>
            {review.id === "G01-toppings" ? <div className="me-reference-invite">
              <p>{review.description}</p>
              <button className="me-link" type="button" onClick={onMenuInfo}><Pencil size={16} />정보 직접 추가하기</button>
            </div> : <p>{review.description}</p>}
          </FeedbackChoice>
        </div>
      ) : <div className="me-feedback-entry" id={`feedback-${review.id}`} key={review.id}><strong><b className="me-feedback-number">{index + 1}</b> {review.title}</strong><p>{review.description}</p></div>)
    ))}
    {notes.map((note) => (
      <div className="me-user-feedback" key={note.id}>
        <FeedbackChoice id={note.id} title={note.text || (note.photo ? "참고 사진" : "수정 영역")} checked={checked.has(note.id)} onChange={() => toggle(note.id)}
          thumbnail={note.photo && <Thumb id={note.photo} className="me-note-thumbnail" />}>
          {(note.region || (note.photo && note.text)) && <p>{[note.photo && "참고 사진", note.region && "수정 영역"].filter(Boolean).join(" · ")}</p>}
        </FeedbackChoice>
        <button className="me-icon" type="button" aria-label="내 피드백 편집" onClick={() => onEditNote(note)}><Pencil size={16} /></button>
        <button className="me-icon" type="button" aria-label="내 피드백 삭제" onClick={() => onRemove(note.id)}><Trash2 size={16} /></button>
      </div>
    ))}
    {!loading && asset !== "F03" && asset !== "F04" && <button className="me-link me-add-feedback" type="button" disabled={busy} onClick={onAddNote}><Plus size={17} />피드백 직접 추가하기</button>}
  </section>;
}

export function ReferenceChoices({ parts, onChange }: { parts: readonly ReferencePart[]; onChange: (part: ReferencePart) => void }) {
  return <fieldset className="me-reference-parts"><legend>사진에서 참고할 부분</legend>
    <div className="me-reference-parts-grid">
      {referenceParts.map((part) => (
        <label key={part}><input type="checkbox" checked={parts.includes(part)} onChange={() => onChange(part)} />{part}</label>
      ))}
    </div>
  </fieldset>;
}

