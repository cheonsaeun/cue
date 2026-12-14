"use client";

import {
  ArrowRight, ArrowUpRight,
  Check, ChevronRight, ClipboardList, Ellipsis, History, ImagePlus, Menu, Plus,
  RotateCcw, Settings, SlidersHorizontal, Trash2, UserRound,
} from "lucide-react";
import Link from "next/link";
import { AutosizeTextarea } from "@/components/ui/autosize-textarea";
import { Logo } from "@/components/brand/logo";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { useStore } from "zustand";
import { assets, initialPrompt, menuPrompt } from "@/data/makguksu/assets";
import type { AIReview, AssetId, ImageVersion, Lighting } from "@/data/makguksu/model";
import { canUseFoodReference, feedbackFor, foodReferenceParts, type ReferencePart } from "@/data/makguksu/refinement";
import { createDemoWorkspace, loadSample, useWorkspace, type FeedbackNote } from "@/store/workspace-store";
import { PhotoStage, Thumb, usePhotoMenu } from "./mobile-canvas";
import type { PhotoPoint } from "./mobile-canvas";
import { FullPhoto, PhotoPicker, SourceOptions, type PickerScreen } from "./photo-screens";
import { PhotoSavePopover, type PhotoSaveTarget } from "./photo-save";
import { DemoKeyboard } from "./demo-keyboard";
import { EditorSheet } from "./editor-sheet";
import { HistoryMap } from "./history-map";
import { FeedbackPanel, ReferenceChoices } from "./feedback-panel";
import "./mobile-editor.css";

type Sheet = "project-menu" | "note" | "history" | "photo-source" | "tools" | "prompt" | "brief";
const noReviews: AIReview[] = [];
type SavedProject = { id: string; title: string };
type DeleteTarget =
  | { kind: "project"; id: string; title: string }
  | { kind: "example"; title: string }
  | { kind: "feedback"; id: string; versionId: string }
  | { kind: "reset" };
const exampleProjects = ["육개장 메뉴판 사진", "맛있어 보이는 와플 사진", "깔끔한 커피 이미지"];

function Button({ children, onClick, disabled, variant = "primary", type = "button" }: {
  children: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  variant?: "primary" | "secondary" | "quiet" | "danger";
  type?: "button" | "submit";
}) {
  return <button className={`me-action me-${variant}`} type={type} disabled={disabled} onClick={onClick}>{children}</button>;
}

function FilmItem({ version, number, current, busy, onSelect, onPhotoMenu }: {
  version: ImageVersion; number: number; current: boolean; busy: boolean; onSelect: () => void; onPhotoMenu: (point: PhotoPoint) => void;
}) {
  const photoMenu = usePhotoMenu(onPhotoMenu);
  return <button type="button" className="me-film-item" aria-current={current ? "true" : undefined}
    disabled={busy} aria-label={`작업 이미지 ${number}`} {...photoMenu} onClick={onSelect}>
    <span className="me-film-frame"><Thumb id={version.assetId} /></span>
  </button>;
}

const projectStoragePrefix = "guided-creative-workspace-project-";
const projectStorageSuffix = "-v1";
const defaultProjectStorage = "guided-creative-workspace-v1";
const hiddenExamplesStorage = "guided-creative-workspace-hidden-examples-v1";

function projectStorageName(id?: string) {
  return id ? `${projectStoragePrefix}${id}${projectStorageSuffix}` : defaultProjectStorage;
}

function readSavedProjects(): SavedProject[] {
  const projects: SavedProject[] = [];
  for (const key of Object.keys(localStorage)) {
    const isDefault = key === defaultProjectStorage;
    if (!isDefault && !(key.startsWith(projectStoragePrefix) && key.endsWith(projectStorageSuffix))) continue;
    const id = isDefault ? "" : key.slice(projectStoragePrefix.length, -projectStorageSuffix.length);
    try {
      const project = JSON.parse(localStorage.getItem(key) ?? "{}").state;
      if (project?.versions?.length) projects.push({ id, title: project.brief?.title ?? "비빔막국수 메뉴 사진" });
    } catch { /* Skip unreadable entries. */ }
  }
  return projects.sort((first, second) => second.id.localeCompare(first.id));
}

function readHiddenExamples(): string[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(hiddenExamplesStorage) ?? "[]");
    return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];
  } catch { return []; }
}

function demoFeedback(asset?: AssetId) {
  if (asset === "G01") return menuPrompt;
  if (asset === "G02") return "김가루도 없애줘";
  return "사진을 더 자연스럽게 다듬어줘";
}

export function MobileEditor({ sample = false, projectId, demo = false }: { sample?: boolean; projectId?: string; demo?: boolean }) {
  const [demoStore] = useState(() => demo ? createDemoWorkspace() : undefined);
  const store = demoStore ?? useWorkspace;
  const router = useRouter();
  const [pastProjects, setPastProjects] = useState<SavedProject[]>([]);
  const [hiddenExamples, setHiddenExamples] = useState<string[]>([]);
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget>();
  const workspace = useStore(store);
  const [checked, setChecked] = useState<Set<string>>(() => new Set());
  const [selectedLight, setSelectedLight] = useState<Lighting>();
  const [draftParts, setDraftParts] = useState<ReferencePart[]>([...foodReferenceParts]);
  const [noteDraft, setNoteDraft] = useState("");
  const [editingNote, setEditingNote] = useState<string>();
  const [photoAction, setPhotoAction] = useState<PhotoSaveTarget>();
  const [fullPhoto, setFullPhoto] = useState<AssetId>();
  const [picker, setPicker] = useState<PickerScreen>();
  const [draftPhoto, setDraftPhoto] = useState(false);
  const [noticeDialog, setNoticeDialog] = useState<{ title: string; description: string }>();
  const [keyboardOpen, setKeyboardOpen] = useState(false);
  const keyboard = useRef<HTMLDivElement>(null);
  const [noteKeyboardOpen, setNoteKeyboardOpen] = useState(false);
  const noteKeyboard = useRef<HTMLDivElement>(null);
  const editorScroll = useRef<HTMLDivElement>(null);
  const scrollBeforeFullscreen = useRef(0);
  const [flowError, setFlowError] = useState("");
  const [ready, setReady] = useState(demo);
  const [sheet, setSheet] = useState<Sheet>();
  const [active, setActive] = useState<string>();
  const [prompt, setPrompt] = useState("");
  const initialized = useRef(false);
  const film = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (demoStore) return () => demoStore.endSession();
    if (initialized.current) return;
    initialized.current = true;
    const name = sample ? "guided-creative-workspace-sample-v1" : projectStorageName(projectId);
    useWorkspace.persist.setOptions({ name });
    const hasSession = localStorage.getItem(name) !== null;
    void Promise.resolve(useWorkspace.persist.rehydrate()).then(() => {
      if (!hasSession) {
        if (sample) loadSample();
        else useWorkspace.getState().reset();
      }
      setReady(true);
    });
  }, [sample, projectId, demoStore]);

  const { versions, selectedId, brief, busy } = workspace;
  const selected = ready ? versions.find(({ id }) => id === selectedId) : undefined;
  const image = selected && assets[selected.assetId];
  const reviews = image ? feedbackFor(image.id) : noReviews;
  const notes = selected ? workspace.notes[selected.id] ?? [] : [];
  useEffect(() => {
    const track = film.current;
    const item = track?.querySelector("[aria-current='true']");
    if (item instanceof HTMLElement && track) {
      const itemBounds = item.getBoundingClientRect();
      const trackBounds = track.getBoundingClientRect();
      if (itemBounds.left < trackBounds.left || itemBounds.right > trackBounds.right) {
        track.scrollLeft += itemBounds.left - trackBounds.left - 12;
      }
    }
  }, [selectedId]);

  function openProjectMenu() {
    if (demo) {
      setPastProjects(versions.length ? [{ id: "", title: brief.title }] : []);
    } else {
      setPastProjects(readSavedProjects());
      setHiddenExamples(readHiddenExamples());
    }
    setSheet("project-menu");
  }

  function confirmDelete() {
    if (!deleteTarget) return;
    if (deleteTarget.kind === "feedback") {
      const { id, versionId } = deleteTarget;
      const state = store.getState();
      const items = state.notes[versionId] ?? [];
      state.setNotes(versionId, items.filter((note) => note.id !== id));
      if (selectedId === versionId) setChecked((items) => new Set([...items].filter((item) => item !== id)));
      setFlowError("");
    } else if (deleteTarget.kind === "example") {
      const next = Array.from(new Set([...(demo ? hiddenExamples : readHiddenExamples()), deleteTarget.title]));
      if (!demo) localStorage.setItem(hiddenExamplesStorage, JSON.stringify(next));
      setHiddenExamples(next);
    } else {
      const state = store.getState();
      const currentProject = deleteTarget.kind === "project" && !sample && deleteTarget.id === (projectId ?? "");
      if ((currentProject || deleteTarget.kind === "reset") && state.busy) return;
      if (currentProject || deleteTarget.kind === "reset") {
        if (demoStore) demoStore.resetSession();
        else if (sample) loadSample();
        else state.reset();
        setPrompt("");
        setKeyboardOpen(false);
        resetView();
      }
      if (deleteTarget.kind === "project") {
        if (demo) setPastProjects([]);
        else localStorage.removeItem(projectStorageName(deleteTarget.id));
        setSheet("project-menu");
        if (!demo) setPastProjects(readSavedProjects());
      }
    }
    setDeleteTarget(undefined);
  }

  function newProject() {
    if (demoStore) {
      demoStore.resetSession();
      setPrompt("");
      setKeyboardOpen(false);
      resetView();
      return;
    }
    const id = Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8);
    setSheet(undefined);
    router.push(`/demo/workspace?project=${id}`);
  }

  function resetView() {
    setChecked(new Set());
    setSelectedLight(undefined);
    setFlowError("");
    setActive(undefined);
    setSheet(undefined);
  }

  function selectVersion(id: string) {
    workspace.select(id);
    resetView();
  }

  function selectReview(id: string) {
    setActive(id === active ? undefined : id);
    if (id !== active) {
      const target = image?.id === "G04" && id !== "G04-light" ? "G04-food" : image?.id === "F01" || image?.id === "F02" ? "final-sharpen" : id;
      document.getElementById(`feedback-${target}`)?.scrollIntoView({ block: "nearest", behavior: "instant" });
    }
  }

  async function generate(text: string) {
    if (await workspace.generate(text)) {
      setPrompt("");
      setKeyboardOpen(false);
      resetView();
    }
  }

  function submitPrompt(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void generate(prompt);
  }

  function openKeyboard() {
    setKeyboardOpen(true);
    requestAnimationFrame(() => keyboard.current?.scrollIntoView({ block: "nearest" }));
  }

  function openFullscreen(id: AssetId) {
    scrollBeforeFullscreen.current = editorScroll.current?.scrollTop ?? 0;
    setPhotoAction(undefined);
    setFullPhoto(id);
  }

  function closeFullscreen() {
    setFullPhoto(undefined);
    requestAnimationFrame(() => editorScroll.current?.scrollTo(0, scrollBeforeFullscreen.current));
  }

  function toggleFeedback(id: string) {
    setFlowError("");
    const next = new Set(checked);
    if (next.has(id)) {
      next.delete(id);
      if (id === "G04-light") setSelectedLight(undefined);
    } else {
      next.add(id);
      if (id === "G01-toppings") openNote(notes.find((note) => next.has(note.id) && !!note.text));
      if (id === "G04-food") openNote(notes.find((note) => next.has(note.id) && !!note.photo));
    }
    setChecked(next);
  }

  function openNote(note?: FeedbackNote, showKeyboard = false) {
    setNoteKeyboardOpen(showKeyboard);
    setEditingNote(note?.id);
    setNoteDraft(note?.text ?? "");
    setDraftPhoto(!!note?.photo);
    setDraftParts(note?.referenceParts ?? [...foodReferenceParts]);
    setSheet("note");
  }

  function saveNote(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selected || (!noteDraft.trim() && !draftPhoto)) return;
    const item: FeedbackNote = {
      id: editingNote ?? `note-${Date.now()}`, text: noteDraft.trim(),
      photo: draftPhoto ? "S00" : undefined, referenceParts: draftPhoto && image?.id === "G04" ? draftParts : undefined,
    };
    workspace.setNotes(selected.id, editingNote ? notes.map((note) => note.id === editingNote ? item : note) : [...notes, item]);
    setFlowError("");
    if (!editingNote) setChecked(new Set([...checked, item.id]));
    setSheet(undefined);
  }

  function requestNoteDeletion(id: string) {
    if (selected) setDeleteTarget({ kind: "feedback", id, versionId: selected.id });
  }

  function openNoteKeyboard() {
    setNoteKeyboardOpen(true);
    requestAnimationFrame(() => noteKeyboard.current?.scrollIntoView({ block: "nearest" }));
  }

  async function refineSelection() {
    if (!image || busy) return;
    const selectedNotes = notes.filter(({ id }) => checked.has(id));
    const selectedText = selectedNotes.flatMap(({ text }) => text ? [text] : []);
    const reference = selectedNotes.find(({ photo }) => photo);
    if (image.id === "G01" && (!checked.has("G01-toppings") || !selectedText.length)) {
      setFlowError("고명 확인 피드백을 선택하고, 오이 대신 열무김치를 쓴다는 내용을 추가해 주세요.");
      if (checked.has("G01-toppings")) openNote();
      return;
    }
    if (image.id === "G02" && (!checked.has("G02-rim") || !checked.has("G02-style") || !selectedText.length)) {
      setFlowError("그릇과 촬영 분위기 피드백을 선택하고, 김가루를 빼 달라는 내용을 추가해 주세요.");
      return;
    }
    if (image.id === "G03" && (!checked.has("G03-cup") || !checked.has("G03-sides"))) {
      setFlowError("준비된 수정 예시는 컵과 반찬을 함께 지워요. 두 항목을 모두 골라 주세요.");
      return;
    }
    if (image.id === "G04" && (!checked.has("G04-food") || !reference?.photo || !selectedLight || !canUseFoodReference(reference.referenceParts ?? []))) {
      setFlowError("실제 사진의 음식 표현 네 항목과 조명 하나를 골라 주세요.");
      if (checked.has("G04-food") && !reference?.photo) openNote();
      return;
    }
    setFlowError("");
    if (await workspace.refine({
      feedback: [...checked].filter((id) => !id.startsWith("note-")),
      notes: selectedText, lighting: selectedLight, referenceParts: image.id === "G04" ? reference?.referenceParts : undefined, referenceAssetId: reference?.photo,
    })) {
      resetView();
      requestAnimationFrame(() => document.querySelector(".me-app")?.scrollTo(0, 0));
    }
  }

  useEffect(() => {
    if (!fullPhoto) return;
    const escape = (event: KeyboardEvent) => { if (event.key === "Escape") closeFullscreen(); };
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, [fullPhoto]);

  if (fullPhoto) return <FullPhoto id={fullPhoto} onClose={closeFullscreen} />;
  if (picker) return <PhotoPicker mode={picker}
    onBack={() => {
      if (picker === "camera-preview") setPicker("camera");
      else { setPicker(undefined); setSheet("photo-source"); }
    }}
    onCapture={() => setPicker("camera-preview")}
    onSelect={() => { setDraftPhoto(true); setPicker(undefined); setSheet("note"); }} />;

  return (
    <main className="me-presentation">
      <div ref={editorScroll} className={`me-app ${!image ? "me-start-app" : "me-feedback-app"}`} aria-busy={!ready || busy}>
        <header className="me-header">
          <button className="me-icon me-back" type="button" aria-label="프로젝트 메뉴" onClick={openProjectMenu}><Menu size={21} /></button>
          <span className="me-header-logo"><Logo width={46} theme="dark" /></span>
          {(!demo || image) && <div className="me-header-title">
            <h1>{brief.title}</h1>
          </div>}
          {image && <button className="me-icon me-more" type="button" aria-label="편집 옵션" onClick={() => setSheet("tools")}><Ellipsis size={21} /></button>}
        </header>

        {!ready ? <div className="me-loading">작업을 불러오는 중</div> : !image ? (
          <section className="me-start">
            <div className="me-start-intro">
              <h2>어떤 사진을<br />만들어 볼까요?</h2>
              <p>메뉴판과 홍보물에 어울리는 자연스러운 사진을 만들어 보세요.</p>
            </div>
            <form className="me-prompt-form me-start-composer" onSubmit={submitPrompt}>
              <label htmlFor="mobile-initial-prompt" className="me-sr-only">만들고 싶은 사진</label>
              <AutosizeTextarea id="mobile-initial-prompt" value={prompt} readOnly onFocus={openKeyboard} onClick={openKeyboard}
                placeholder="만들고 싶은 메뉴 사진을 설명해 주세요" />
              {workspace.error && <p role="alert" className="me-error">{workspace.error}</p>}
              <Button type="submit" disabled={busy || !prompt.trim()}>{busy ? "사진 만드는 중…" : "사진 만들기"}<ArrowRight size={18} /></Button>
            </form>
            {keyboardOpen && <div ref={keyboard}><DemoKeyboard onType={() => setPrompt(initialPrompt)} onClose={() => setKeyboardOpen(false)} /></div>}
          </section>
        ) : (
          <>
            <section className="me-history" aria-label="작업 기록 필름스트립">
              <div className="me-history-head"><h2>작업 기록 <span>{versions.length}</span></h2><button className="me-link" type="button" onClick={() => setSheet("history")}>전체 보기 <ArrowUpRight size={14} /></button></div>
              <div className="me-filmstrip" ref={film}>
                {versions.map((version, index) => <FilmItem key={version.id} version={version} number={index + 1} current={version.id === selectedId} busy={busy}
                  onSelect={() => selectVersion(version.id)} onPhotoMenu={(point) => setPhotoAction({ ...point, id: version.assetId })} />)}
              </div>
            </section>
            <section className="me-stage" aria-label="이미지 캔버스">
              <PhotoStage asset={image} reviews={reviews} active={active} onReview={selectReview}
                onOpen={() => openFullscreen(image.id)}
                onPhotoMenu={(point) => setPhotoAction({ ...point, id: image.id })} />
              {busy && <div className="me-stage-busy" role="status"><span />이미지 준비 중</div>}
            </section>

            <FeedbackPanel key={selectedId} asset={image.id} reviews={reviews} active={active} checked={checked} toggle={toggleFeedback}
              lighting={selectedLight} onLighting={(choice) => {
                setSelectedLight(choice);
                setFlowError("");
              }}
              notes={notes} onAddNote={() => openNote(undefined, demo)} onEditNote={openNote} onRemove={requestNoteDeletion}
              onMenuInfo={() => {
                setChecked((current) => new Set([...current, "G01-toppings"]));
                openNote(notes.find((note) => checked.has(note.id) && !!note.text));
              }}
              onReference={() => openNote()} />
            <div className="me-refine-bar">
              {(flowError || workspace.error) && <p className="me-error" role="alert">{flowError || workspace.error}</p>}
              <Button disabled={!checked.size || busy || image.id === "F03" || image.id === "F04"} onClick={() => void refineSelection()}>
                {busy ? "수정하는 중…" : "수정하기"}<ArrowRight size={17} />
              </Button>
            </div>


          </>
        )}


        {sheet === "history" && <EditorSheet title="전체 작업 기록" variant="full" onClose={() => setSheet(undefined)}>
          <HistoryMap versions={versions} selected={selectedId} onSelect={selectVersion} />
        </EditorSheet>}

        {sheet === "photo-source" && <EditorSheet title="이미지를 어디에서 가져올까요?" onClose={() => setSheet("note")}>
          <SourceOptions onPick={(source) => { setSheet(undefined); setPicker(source); }} />
        </EditorSheet>}

        {sheet === "project-menu" && <EditorSheet title="프로젝트" variant="drawer" onClose={() => setSheet(undefined)}>
          <div className="me-project-menu">
            <button className="me-new-project" type="button" onClick={newProject}><Plus size={18} />새 이미지 만들기</button>
            <h3>작업 목록</h3>
            {pastProjects.map(({ id, title }) => (
              <div className="me-project-row" key={id}>
                <Link href={demo ? "/demo/b" : id ? `/demo/workspace?project=${id}` : "/demo/workspace"} onClick={(event) => { if (demo) event.preventDefault(); setSheet(undefined); }}>
                  {title}{id && <small>{new Date(parseInt(id.split("-")[0], 36)).toLocaleString("ko-KR", { month: "numeric", day: "numeric", hour: "numeric", minute: "2-digit" })}</small>}
                </Link>
                <button className="me-icon me-list-delete" type="button" disabled={busy && !sample && id === (projectId ?? "")}
                  aria-label={`${title} 삭제`} onClick={() => setDeleteTarget({ kind: "project", id, title })}><Trash2 size={17} /></button>
              </div>
            ))}
            {exampleProjects.filter((title) => !hiddenExamples.includes(title)).map((title) => (
              <div className="me-project-row" key={title}>
                <button className="me-project-example" type="button" onClick={() => {
                  setNoticeDialog({ title, description: "이 작업은 현재 프로토타입에서 열 수 없어요." });
                }}>{title}</button>
                <button className="me-icon me-list-delete" type="button" aria-label={`${title} 삭제`}
                  onClick={() => setDeleteTarget({ kind: "example", title })}><Trash2 size={17} /></button>
              </div>
            ))}
            <div className="me-project-menu-footer"><button className="me-icon" type="button" disabled aria-label="계정"><UserRound size={20} /></button>
              <button className="me-icon" type="button" disabled aria-label="설정"><Settings size={20} /></button></div>
          </div>
        </EditorSheet>}

        {sheet === "note" && <EditorSheet title={editingNote ? "내 피드백 편집" : "피드백 직접 추가하기"} onClose={() => setSheet(undefined)}>
          <form className="me-prompt-form" onSubmit={saveNote}>
            <label className="me-sr-only" htmlFor="mobile-note">피드백 입력</label>
            <AutosizeTextarea id="mobile-note" value={noteDraft} inputMode="none" placeholder="피드백을 입력해 주세요"
              onFocus={openNoteKeyboard} onClick={openNoteKeyboard} onChange={(event) => setNoteDraft(event.target.value)} />
            {draftPhoto ? <>
              <div className="me-note-attachment"><Thumb id="S00" /><span>참고 사진</span><button type="button" className="me-link" onClick={() => setDraftPhoto(false)}>제거</button></div>
              {image?.id === "G04" && <>
                <ReferenceChoices parts={draftParts} onChange={(part) => setDraftParts(draftParts.includes(part) ? draftParts.filter((value) => value !== part) : [...draftParts, part])} />
                {!canUseFoodReference(draftParts) && <p className="me-copy">이 데모에서 지원하는 참고 항목은 면발, 소스, 계란, 야채예요.</p>}
              </>}
            </> : <button className="me-link me-source-trigger" type="button" onClick={() => { setNoteKeyboardOpen(false); setSheet("photo-source"); }}><ImagePlus size={17} />참고용 사진 추가</button>}
            <Button type="submit" disabled={(!noteDraft.trim() && !draftPhoto) || (draftPhoto && image?.id === "G04" && !canUseFoodReference(draftParts))}>{editingNote ? "변경 저장" : "피드백 추가"} <Check size={17} /></Button>
          </form>
          {noteKeyboardOpen && <div className="me-note-keyboard" ref={noteKeyboard}>
            <DemoKeyboard inputLabel="가상 키보드로 예시 피드백 입력" onType={() => setNoteDraft(demoFeedback(image?.id))} onClose={() => setNoteKeyboardOpen(false)} />
          </div>}
        </EditorSheet>}

        {sheet === "tools" && <EditorSheet title="편집 옵션" onClose={() => setSheet(undefined)}>
          <div className="me-tools">
            <button type="button" onClick={() => setSheet("brief")}><ClipboardList size={18} />메뉴 조건 보기<ChevronRight size={16} /></button>
            <button type="button" onClick={() => setSheet("prompt")}><SlidersHorizontal size={18} />말로 수정 요청하기<ChevronRight size={16} /></button>
            <button type="button" disabled={!workspace.past.length || busy} onClick={() => { workspace.undo(); resetView(); }}><RotateCcw size={18} />실행 취소<ChevronRight size={16} /></button>
            <button type="button" disabled={busy} onClick={() => setDeleteTarget({ kind: "reset" })}><History size={18} />작업 초기화<ChevronRight size={16} /></button>
          </div>
        </EditorSheet>}

        {sheet === "brief" && <EditorSheet title="메뉴 조건" description={`${brief.intendedUse} · ${brief.desiredStyle}`} onClose={() => setSheet(undefined)}>
          {brief.confirmedMenuDetails.length ? <ul className="me-checklist">
            {[...brief.confirmedMenuDetails, ...brief.excludedIngredients.map((ingredient) => `${ingredient} 제외`), ...brief.constraints]
              .map((item) => <li key={item}><Check size={16} />{item}</li>)}
          </ul> : <p className="me-copy">아직 확인한 메뉴 조건이 없어요.</p>}
        </EditorSheet>}

        {sheet === "prompt" && <EditorSheet title="말로 수정 요청하기" onClose={() => setSheet(undefined)}>
          <form className="me-prompt-form" onSubmit={submitPrompt}>
            <label htmlFor="mobile-edit-prompt" className="me-sr-only">수정할 내용</label>
            <AutosizeTextarea id="mobile-edit-prompt" value={prompt} onChange={(event) => setPrompt(event.target.value)} placeholder="어떤 부분을 바꾸고 싶나요?" />
            {workspace.error && <p role="alert" className="me-error">{workspace.error}</p>}
            <Button type="submit" disabled={busy || !prompt.trim()}>{busy ? "수정하는 중…" : "수정 요청 보내기"} <ArrowRight size={17} /></Button>
          </form>
        </EditorSheet>}

        {deleteTarget && <EditorSheet title="정말 삭제하시겠습니까?" variant="center"
          description={deleteTarget.kind === "feedback" ? "이 피드백을 목록에서 삭제합니다."
            : deleteTarget.kind === "reset" ? "이 작업의 이미지 기록과 피드백을 초기화합니다."
            : deleteTarget.kind === "project" ? `${deleteTarget.title}의 이미지 기록과 피드백을 삭제합니다.`
            : `${deleteTarget.title}을 작업 목록에서 삭제합니다.`}
          onClose={() => setDeleteTarget(undefined)}>
          <div className="me-confirm-actions">
            <Button variant="secondary" onClick={() => setDeleteTarget(undefined)}>취소</Button>
            <Button variant="danger" onClick={confirmDelete}>삭제</Button>
          </div>
        </EditorSheet>}

        {noticeDialog && <EditorSheet title={noticeDialog.title} description={noticeDialog.description} variant="center" onClose={() => setNoticeDialog(undefined)}>
          <Button onClick={() => setNoticeDialog(undefined)}>확인</Button>
        </EditorSheet>}

        {photoAction && <PhotoSavePopover target={photoAction} onClose={() => setPhotoAction(undefined)} />}
      </div>
    </main>
  );
}
