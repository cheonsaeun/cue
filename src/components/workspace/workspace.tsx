"use client";

import Image from "next/image";
import Link from "next/link";
import {
  Aperture, ArrowDownToLine, ArrowRight, ArrowUp, ArrowUpRight, ChevronDown, ChevronLeft,
  CircleHelp, ClipboardList, Columns2, Ellipsis, GitBranch, ImagePlus, Layers2, Plus, ScanLine, Sparkles, Undo2, X,
} from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { assets, initialPrompt, menuPrompt } from "@/data/makguksu/assets";
import type { AIReview, AlternativeGroup, AssetId, ImageVersion } from "@/data/makguksu/model";
import { categoryLabel } from "@/data/makguksu/reviews";
import { mockProvider } from "@/lib/ai/mock-provider";
import { loadSample, useWorkspace } from "@/store/workspace-store";
import { ImageCanvas } from "./image-canvas";

type DialogName = "brief" | "reference" | "compare" | "history" | "menu-check" | "reset";
const reviewActions = {
  "confirm-menu": "메뉴 구성 확인",
  professional: "촬영 스타일 적용",
  cleanup: "배경 소품 정리",
  texture: "다른 질감 탐색",
  lighting: "다른 조명 탐색",
};
const compareLabels: Partial<Record<AssetId, string>> = { G01: "최초 생성", S00: "실제 메뉴 사진" };
const noReviews: AIReview[] = [];

function Thumbnail({ id, className = "" }: { id: AssetId; className?: string }) {
  return <span className={`thumbnail ${className}`}><Image src={assets[id].src} alt="" fill sizes="(min-width: 900px) 180px, 120px" /></span>;
}

function Modal({ title, children, onClose, wide = false }: { title: string; children: ReactNode; onClose: () => void; wide?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => { ref.current?.showModal(); }, []);
  return (
    <dialog ref={ref} aria-labelledby={titleId} className={`modal ${wide ? "modal-wide" : ""}`} onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <div className="modal-inner">
        <div className="modal-header"><h2 id={titleId}>{title}</h2><button type="button" className="icon-button" onClick={onClose} aria-label="닫기"><X size={19} /></button></div>
        {children}
      </div>
    </dialog>
  );
}

export function Workspace({ sample }: { sample: boolean }) {
  const workspace = useWorkspace();
  const [ready, setReady] = useState(false);
  const [activeReview, setActiveReview] = useState<string>();
  const [group, setGroup] = useState<AlternativeGroup>();
  const [preview, setPreview] = useState<AssetId>();
  const [dialog, setDialog] = useState<DialogName>();
  const [mode, setMode] = useState<"review" | "compose">("review");
  const [prompt, setPrompt] = useState("");
  const [notice, setNotice] = useState("");
  const [compareTarget, setCompareTarget] = useState<AssetId>();
  const [menu, setMenu] = useState(false);
  const composer = useRef<HTMLTextAreaElement>(null);
  const initialized = useRef(false);

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;
    const name = sample ? "guided-creative-workspace-sample-v1" : "guided-creative-workspace-v1";
    useWorkspace.persist.setOptions({ name });
    const hasSession = localStorage.getItem(name) !== null;
    void Promise.resolve(useWorkspace.persist.rehydrate()).then(() => {
      if (!hasSession) {
        if (sample) loadSample();
        else useWorkspace.getState().reset();
      }
      setReady(true);
    });
  }, [sample]);

  const { versions, selectedId, composition, brief, busy } = workspace;
  const selected = versions.find(({ id }) => id === selectedId);
  const image = selected ? assets[selected.assetId] : undefined;
  const currentReviews = selected ? mockProvider.review(selected.assetId) : noReviews;
  const focused = currentReviews.find(({ id }) => id === activeReview) ?? currentReviews[0];
  const displayAsset = preview ? assets[preview] : image;
  const texture = versions.find(({ id }) => id === composition.textureId);
  const lighting = versions.find(({ id }) => id === composition.lightingId);
  const compareIds = Array.from(new Set(versions.map(({ assetId }) => assetId))).filter((id) => id !== image?.id);
  if (composition.product) compareIds.push(composition.product);
  const compared = compareTarget && compareIds.includes(compareTarget) ? compareTarget : compareIds[0];
  const alternatives = group ? mockProvider.getAlternatives(group) : [];
  const close = () => setDialog(undefined);

  function clearFocus() {
    setActiveReview(undefined);
    setGroup(undefined);
    setPreview(undefined);
    setNotice("");
  }

  function chooseVersion(id: string) {
    workspace.select(id);
    clearFocus();
    setMode("review");
  }

  function selectReview(id: string) {
    setActiveReview(id);
    setMode("review");
    requestAnimationFrame(() => document.getElementById(`card-${id}`)?.scrollIntoView({ block: "nearest" }));
  }

  function usePrompt(value: string) {
    setPrompt(value);
    composer.current?.focus();
  }

  async function generate(value: string, clearInput = false) {
    setNotice("");
    if (await workspace.generate(value)) {
      clearFocus();
      setMode("review");
      if (clearInput) setPrompt("");
    }
  }

  function submitPrompt(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void generate(prompt, true);
  }

  function act(review: AIReview) {
    switch (review.action) {
      case "confirm-menu": setDialog("menu-check"); break;
      case "professional": void generate("더 전문적으로 보이도록"); break;
      case "cleanup": void generate("뒤에 있는 다른 컵이랑 반찬은 지워"); break;
      case "texture": case "lighting": setGroup(review.action); setPreview(undefined); break;
    }
  }

  function applyAlternative(save: boolean) {
    if (!preview || !selected) return;
    workspace.add(preview, [selected.id], save);
    clearFocus();
    if (save) {
      setMode("compose");
      setNotice("원하는 속성을 조합에 추가했어요.");
    }
  }

  function saveSource(version: ImageVersion) {
    const slot = version.attributes.texture ? "textureId" : "lightingId";
    workspace.setSlot(slot, version.id);
    setMode("compose");
    setNotice("원하는 속성을 조합에 추가했어요.");
  }

  return (
    <main className="workspace" aria-busy={!ready}>
      <header className="workspace-header">
        <Link href="/" className="brand"><span className="brand-icon"><Aperture size={19} strokeWidth={1.6} /></span><span>Guided Creative<br />Workspace</span></Link>
        <span className="header-divider" />
        <div className="project-name"><span>프로젝트</span><strong>{brief.title}</strong></div>
        <nav className="header-actions" aria-label="프로젝트 도구">
          <button type="button" className="header-button" onClick={() => setDialog("brief")}><ClipboardList size={16} /> 프로젝트 브리프</button>
          <button type="button" className="header-button" onClick={() => setDialog("reference")}><Layers2 size={16} /> 레퍼런스{composition.product && <span className="status-dot" />}</button>
          <span className="header-divider" />
          <button type="button" className="icon-button" disabled={!workspace.past.length || busy} onClick={() => { workspace.undo(); clearFocus(); }} title="실행 취소" aria-label="실행 취소"><Undo2 size={17} /></button>
          <button type="button" className="header-button" disabled={!image || !compareIds.length || busy} onClick={() => setDialog("compare")}><Columns2 size={16} /> 비교</button>
          {image ? <a className="primary export-button" href={image.src} download={image.src.split("/").at(-1)}><ArrowDownToLine size={15} /> 내보내기</a> : <button className="primary export-button" disabled><ArrowDownToLine size={15} /> 내보내기</button>}
          <div className="menu-wrap">
            <button type="button" className="icon-button" onClick={() => setMenu(!menu)} aria-expanded={menu} aria-label="데모 메뉴"><Ellipsis size={21} /></button>
            {menu && <div className="popover"><Link href="/">데모 선택 <ArrowUpRight size={14} /></Link><button type="button" disabled={busy} onClick={() => { setDialog("reset"); setMenu(false); }}>작업 초기화</button></div>}
          </div>
        </nav>
      </header>

      <aside className="history-pane" aria-label="Creative History">
        <div className="pane-heading"><span className="section-icon"><GitBranch size={17} /></span><div><h2>Creative History</h2><p>이미지 작업 기록</p></div>
          <button type="button" className="icon-button pane-heading-action" onClick={() => setDialog("history")} title="작업 기록 펼치기" aria-label="작업 기록 펼치기"><ArrowUpRight size={17} /></button>
        </div>
        <div className="history-label"><span>이미지 버전</span><span>{versions.length}</span></div>
        <div className="history-list">
          {!versions.length && <p className="history-empty">첫 이미지를 만들면 여기에 작업 기록이 쌓여요.</p>}
          {versions.map((version, index) => {
            const item = assets[version.assetId];
            const parentIndex = versions.findIndex(({ id }) => id === version.parentVersionIds[0]);
            const branched = parentIndex >= 0 && parentIndex !== index - 1;
            return (
              <div className={`history-entry ${version.id === selectedId ? "current" : ""}`} key={version.id}>
                <span className="timeline-dot" />
                <button type="button" disabled={busy} className="history-card" aria-current={version.id === selectedId ? "true" : undefined} onClick={() => chooseVersion(version.id)}>
                  <Thumbnail id={version.assetId} />
                  <span className="history-text"><small>{item.id}{branched && <GitBranch size={10} />}</small><strong>{item.title}</strong><span>{item.description}</span></span>
                </button>
              </div>
            );
          })}
        </div>
        <button type="button" className="history-reference" onClick={() => setDialog("reference")}><ImagePlus size={17} /><span>{composition.product ? "실제 메뉴 사진" : "실제 메뉴 사진 추가"}</span><ChevronDown size={14} /></button>
      </aside>

      <div className="center-pane">
        <ImageCanvas key={displayAsset?.id ?? "empty"} asset={displayAsset} reviews={currentReviews} active={focused?.id} onReview={selectReview} preview={!!preview} busy={busy} onExample={usePrompt} />
        <div className="composer-area">
          <form className="composer" onSubmit={submitPrompt}>
            <textarea ref={composer} rows={1} aria-label="이미지 생성 또는 수정 요청" value={prompt} onChange={(event) => setPrompt(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing && event.keyCode !== 229) {
                  event.preventDefault();
                  if (prompt.trim() && !busy && ready) void generate(prompt, true);
                }
              }} placeholder={image ? "어떤 부분을 바꾸고 싶나요?" : "만들고 싶은 메뉴 사진을 설명해 주세요"} />
            <div className="composer-tools">
              <button type="button" className="icon-button" title="실제 메뉴 사진 추가" aria-label="실제 메뉴 사진 추가" onClick={() => setDialog("reference")}><Plus size={18} /></button>
              <button type="button" className="prompt-example" onClick={() => image ? setMode("review") : usePrompt(initialPrompt)}><Sparkles size={14} /> {image ? "AI 제안 보기" : "예시 요청"}</button>
              <button className="primary send-button" disabled={!prompt.trim() || busy || !ready} type="submit" aria-label="요청 보내기"><ArrowUp size={17} /></button>
            </div>
          </form>
          {workspace.error ? <p className="composer-note error" role="alert">{workspace.error}</p> : <p className="composer-note"><CircleHelp size={13} /> {image ? "자연어로 요청하거나 이미지 위 주석에서 수정 방향을 살펴보세요." : "첫 이미지는 비빔막국수 메뉴 사진 요청으로 시작할 수 있어요."}</p>}
        </div>
      </div>

      <aside className="director-pane" aria-label="AI Art Director">
        <div className="pane-heading"><span className="director-icon"><Sparkles size={18} /></span><div><h2>AI Art Director</h2><p>이미지 검토와 수정 방향</p></div></div>
        <div className="director-tabs">
          <button type="button" className={mode === "review" ? "selected" : ""} aria-pressed={mode === "review"} onClick={() => setMode("review")}>이미지 검토 {currentReviews.length > 0 && <span>{currentReviews.length}</span>}</button>
          <button type="button" className={mode === "compose" ? "selected" : ""} aria-pressed={mode === "compose"} onClick={() => setMode("compose")}>속성 조합</button>
        </div>
        <div className="director-content">
          {mode === "compose" ? (
            <>
              <h3>원하는 요소를 한 장에</h3>
              <p className="director-intro">실제 메뉴 사진에 이전 버전에서 고른 질감과 조명을 조합해요.</p>
              {([
                ["product", "실제 메뉴 사진", composition.product],
                ["textureId", "질감", texture?.assetId],
                ["lightingId", "조명", lighting?.assetId],
              ] as const).map(([slot, title, id]) => (
                <div className="compose-slot" key={slot}>
                  {id ? <Thumbnail id={id} /> : <span className="slot-icon"><Plus size={16} /></span>}
                  <div><small>{title}</small><strong>{id ? assets[id].title : "선택 필요"}</strong></div>
                  {id ? <button type="button" className="icon-button" aria-label={`${title} 제거`} onClick={() => workspace.setSlot(slot)} disabled={busy}><X size={15} /></button>
                    : slot === "product" && <button type="button" className="text-button" onClick={() => setDialog("reference")}>추가</button>}
                </div>
              ))}
              <button type="button" className="primary full-button" disabled={!composition.product || !texture || !lighting || busy} onClick={async () => {
                if (await workspace.compose()) { clearFocus(); setMode("review"); }
              }}><Sparkles size={15} /> 조합 이미지 만들기</button>
              {notice && <p role="status" className="director-intro">{notice}</p>}
            </>
          ) : group ? (
            <>
              <button type="button" className="text-button back-button" onClick={() => { setGroup(undefined); setPreview(undefined); }}><ChevronLeft size={15} /> 이미지 검토</button>
              <h3>{group === "texture" ? "질감 대안" : "조명 대안"}</h3>
              <p className="director-intro">이미지를 선택해 캔버스에서 크게 비교해 보세요.</p>
              <div className="alternative-grid">{alternatives.map((id) => <button type="button" key={id} className={preview === id ? "selected" : ""} aria-pressed={preview === id} onClick={() => setPreview(id)}>
                <Thumbnail id={id} /><strong>{assets[id].title}</strong><small>{assets[id].description}</small>
              </button>)}</div>
              <button type="button" className="primary full-button" disabled={!preview || busy} onClick={() => applyAlternative(false)}>이 방향 적용 <ArrowRight size={15} /></button>
              <button type="button" className="secondary full-button" disabled={!preview || busy} onClick={() => applyAlternative(true)}>속성 조합에 담기</button>
            </>
          ) : image ? (
            <>
              <div className="review-heading"><div className="eyebrow">{image.id} / {image.title}</div><h3>{image.id.startsWith("F") ? "최종 이미지 확인" : "살펴볼 부분"}</h3></div>
              <p className="director-intro">이미지 위 번호를 누르면 해당 영역의 피드백을 볼 수 있어요.</p>
              {currentReviews.map((review, index) => {
                const isActive = focused?.id === review.id;
                const action = review.action;
                return <article id={`card-${review.id}`} key={review.id} className={`review-card ${isActive ? "active" : ""}`}>
                  <button type="button" className="review-select" aria-expanded={isActive} onClick={() => selectReview(review.id)}>
                    <span className="card-number">{index + 1}</span>
                    <span><small>{categoryLabel[review.category]}{review.priority === "needs-confirmation" ? " · 확인 필요" : ""}</small><strong>{review.title}</strong></span>
                    <ChevronDown size={14} />
                  </button>
                  {isActive && <div className="review-detail"><p>{review.description}</p>{action && <button type="button" className="review-action" disabled={busy} onClick={() => act(review)}>{reviewActions[action]} <ArrowRight size={14} /></button>}</div>}
                </article>;
              })}
              {selected && (selected.attributes.texture || selected.attributes.lighting) && <button type="button" className="secondary full-button" onClick={() => saveSource(selected)}>이 속성을 조합에 담기 <ArrowRight size={14} /></button>}
              {image.id.startsWith("F") && <button type="button" className="secondary full-button" onClick={() => setDialog("compare")}>최초 · 실제 · 최종 비교 <Columns2 size={15} /></button>}
            </>
          ) : (
            <div className="director-empty"><ScanLine size={24} /><h3>첫 이미지를 기다리고 있어요</h3><p>이미지를 만들면 메뉴판에 맞는 구도와 개선 방향을 여기에서 살펴볼 수 있어요.</p></div>
          )}
        </div>
        <div className="director-footer"><span className="status-dot" /> {busy ? "작업 중" : "메뉴판 프로젝트"}</div>
      </aside>

      {dialog === "brief" && <Modal title="프로젝트 브리프" onClose={close}>
        <form className="brief-form" onSubmit={(event) => {
          event.preventDefault();
          const values = new FormData(event.currentTarget);
          workspace.updateBrief({ ...brief, intendedUse: String(values.get("use")).trim() || brief.intendedUse, desiredStyle: String(values.get("style")).trim() || brief.desiredStyle });
          close();
        }}>
          <label>제작 목적<input name="use" defaultValue={brief.intendedUse} /></label>
          <label>원하는 느낌<input name="style" defaultValue={brief.desiredStyle} /></label>
          <div><strong>확인한 메뉴 조건</strong><p>{brief.confirmedMenuDetails.length ? [...brief.confirmedMenuDetails, ...brief.excludedIngredients.map((item) => `${item} 제외`), ...brief.constraints].join(" · ") : "아직 확인한 메뉴 조건이 없어요."}</p></div>
          <div><strong>실제 상품 사진</strong><p>{composition.product ? "실제 메뉴 사진을 추가했어요." : "미첨부"}</p></div>
          <button type="submit" className="primary full-button">저장</button>
        </form>
      </Modal>}
      {dialog === "reference" && <Modal title="레퍼런스" onClose={close}>
        <div className="reference-detail"><Thumbnail id="S00" /><div><h3>실제 비빔막국수</h3><p>메밀면, 비빔 양념, 열무김치, 반쪽 달걀과 제공량을 참고해요. 조명, 배경, 그릇은 스타일링할 수 있어요.</p></div></div>
        <button type="button" className="primary full-button" disabled={busy} onClick={() => { workspace.setSlot("product", composition.product ? undefined : "S00"); close(); }}>{composition.product ? "레퍼런스 제거" : "실제 메뉴 사진 추가"}</button>
      </Modal>}
      {dialog === "menu-check" && <Modal title="실제 메뉴 구성 확인" onClose={close}>
        <p className="modal-copy">열무김치와 반쪽 달걀을 사용하고, 오이와 김가루를 제외합니다. 그릇 전체가 보이도록 구도를 조정합니다.</p>
        <button type="button" className="primary full-button" disabled={busy} onClick={() => { close(); void generate(menuPrompt); }}>확인하고 수정하기 <ArrowRight size={15} /></button>
      </Modal>}
      {dialog === "reset" && <Modal title="작업을 초기화할까요?" onClose={close}>
        <p className="modal-copy">{sample ? "예시가 처음 제공된 네 가지 버전으로 돌아갑니다." : "현재 작업의 기록과 선택이 초기화됩니다."}</p>
        <button type="button" className="primary full-button" disabled={busy} onClick={() => { if (sample) loadSample(); else workspace.reset(); clearFocus(); setMode("review"); setPrompt(""); close(); }}>작업 초기화</button>
      </Modal>}
      {dialog === "history" && <Modal title="Creative History" onClose={close} wide>
        {versions.length ? <div className="history-gallery">{versions.map((version) => <button key={version.id} type="button" className={version.id === selectedId ? "selected" : ""} onClick={() => { chooseVersion(version.id); close(); }}>
          <Thumbnail id={version.assetId} /><strong>{assets[version.assetId].title}</strong><small>{version.parentVersionIds.map((id) => versions.find((parent) => parent.id === id)?.assetId).filter(Boolean).join(" + ") || "시작"} → {version.assetId}</small>
        </button>)}</div> : <p className="modal-copy">아직 생성된 이미지가 없어요.</p>}
      </Modal>}
      {dialog === "compare" && image && <Modal title="이미지 비교" onClose={close} wide>
        {image.id.startsWith("F") && composition.product && compareIds.includes("G01") ? (
          <div className="compare-grid triple">{(["G01", "S00", image.id] as const).map((id) => <div key={id}><Thumbnail id={id} /><strong>{compareLabels[id] ?? assets[id].title}</strong></div>)}</div>
        ) : (
          <>
            <label className="compare-picker">비교 버전 <select value={compared ?? ""} onChange={(event) => setCompareTarget(event.target.value as AssetId)}>{compareIds.map((id) => <option key={id} value={id}>{assets[id].title}</option>)}</select></label>
            <div className="compare-grid">{[compared, image.id].map((id) => id && <div key={id}><Thumbnail id={id} /><strong>{assets[id].title}</strong></div>)}</div>
          </>
        )}
      </Modal>}
    </main>
  );
}
