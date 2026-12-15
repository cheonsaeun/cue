"use client";

import {
  ArrowRight, ArrowUp, ArrowUpRight,
  Check, ChevronRight, ClipboardList, Ellipsis, Focus, History, ImagePlus, LoaderCircle, Menu, Plus,
  RotateCcw, SlidersHorizontal, Trash2,
} from "lucide-react";
import Link from "next/link";
import { AutosizeTextarea } from "@/components/ui/autosize-textarea";
import { Logo } from "@/components/brand/logo";
import { MenuFooter } from "@/components/demo/menu-footer";
import { demoProjectPart, demoSessionId, readDemoSession, writeDemoSession } from "@/lib/demo/session";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { useStore } from "zustand";
import { assets, initialPrompt, menuPrompt } from "@/data/makguksu/assets";
import type { AIReview, AssetId, ImageVersion, Lighting, Region } from "@/data/makguksu/model";
import { canUseFoodReference, feedbackFor, foodReferenceParts, reviewChoiceId, type ReferencePart } from "@/data/makguksu/refinement";
import { createDemoWorkspace, loadSample, useWorkspace, type FeedbackNote } from "@/store/workspace-store";
import { PhotoStage, Thumb, usePhotoMenu } from "./mobile-canvas";
import type { PhotoPoint } from "./mobile-canvas";
import { FullPhoto } from "./full-photo";
import { PhotoPicker, SourceOptions, type PickerScreen } from "./photo-screens";
import { PhotoSavePopover, type PhotoSaveTarget } from "./photo-save";
import { DemoKeyboard } from "./demo-keyboard";
import { EditorSheet } from "./editor-sheet";
import { HistoryMap } from "./history-map";
import { FeedbackPanel, ReferenceChoices } from "./feedback-panel";
import { PilotReviewStage } from "./pilot-review-stage";
import { LightingLibrary } from "./lighting-library";
import type { PhotoRatio } from "./photo-format";
import "./mobile-editor.css";

type Sheet = "project-menu" | "note" | "history" | "photo-source" | "tools" | "prompt" | "brief" | "lighting";
type NoteGuide = "menu" | "reference";
type DemoEditorSession = {
  checkedByVersion: Record<string, string[]>;
  lightingByVersion: Record<string, Lighting | undefined>;
  prompt: string;
  photoRatio?: PhotoRatio;
  seenReviewVersions?: string[];
  lightingRecommendationsSeen?: boolean;
  note?: { versionId: string; text: string; photo: boolean; parts: ReferencePart[]; region?: Region; editingId?: string; guide?: NoteGuide };
};
const noReviews: AIReview[] = [];
type SavedProject = { id: string; title: string };
type DemoProjectControls = {
  number: number;
  title: string;
  projects: SavedProject[];
  hiddenExamples: string[];
  onCreate: () => void;
  onRecordState: (number: number, hasImages: boolean) => void;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
  onHideExample: (title: string) => void;
};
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

export function MobileEditor({ sample = false, projectId, demoProject }: {
  sample?: boolean; projectId?: string; demoProject?: DemoProjectControls;
}) {
  const demo = !!demoProject;
  const projectNumber = demoProject?.number ?? 0;
  const draftPart = demoProjectPart("b-editor", projectNumber);
  const [demoStore] = useState(() => demo ? createDemoWorkspace() : undefined);
  const store = demoStore ?? useWorkspace;
  const router = useRouter();
  const [pastProjects, setPastProjects] = useState<SavedProject[]>([]);
  const [hiddenExamples, setHiddenExamples] = useState<string[]>([]);
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget>();
  const workspace = useStore(store);
  const [checkedByVersion, setCheckedByVersion] = useState<Record<string, Set<string>>>({});
  const [lightingByVersion, setLightingByVersion] = useState<Record<string, Lighting | undefined>>({});
  const [seenReviewVersions, setSeenReviewVersions] = useState<string[]>([]);
  const [lightingRecommendationsSeen, setLightingRecommendationsSeen] = useState(false);
  const markLightingRecommendationsSeen = useCallback(() => setLightingRecommendationsSeen(true), []);
  const [noteGuide, setNoteGuide] = useState<NoteGuide>();
  const [draftRegion, setDraftRegion] = useState<Region>();
  const [regionScreen, setRegionScreen] = useState<{ id: AssetId; initial?: Region }>();
  const [draftParts, setDraftParts] = useState<ReferencePart[]>([...foodReferenceParts]);
  const [noteDraft, setNoteDraft] = useState("");
  const [editingNote, setEditingNote] = useState<string>();
  const [photoAction, setPhotoAction] = useState<PhotoSaveTarget & { versionId?: string; canvas?: boolean }>();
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
  const [ready, setReady] = useState(false);
  const [demoSession, setDemoSession] = useState<string>();
  const [sheet, setSheet] = useState<Sheet>();
  const [active, setActive] = useState<string>();
  const [prompt, setPrompt] = useState("");
  const [photoRatio, setPhotoRatio] = useState<PhotoRatio>();
  const initialized = useRef(false);
  const film = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (demoStore) {
      const session = demoSessionId();
      const disconnect = demoStore.connectSession(session, projectNumber);
      const restored = readDemoSession<DemoEditorSession>(draftPart);
      setSeenReviewVersions(restored?.seenReviewVersions ?? demoStore.getState().versions.map(({ id }) => id));
      if (restored) {
        setCheckedByVersion(Object.fromEntries(Object.entries(restored.checkedByVersion).map(([id, values]) => [id, new Set(values)])));
        setLightingByVersion(restored.lightingByVersion);
        setLightingRecommendationsSeen(restored.lightingRecommendationsSeen ?? Object.values(restored.lightingByVersion).some(Boolean));
        setPrompt(restored.prompt);
        setPhotoRatio(demoStore.getState().versions.length ? restored.photoRatio : undefined);
        const note = restored.note;
        if (note && note.versionId === demoStore.getState().selectedId) {
          setNoteDraft(note.text);
          setDraftPhoto(note.photo);
          setDraftParts(note.parts);
          setDraftRegion(note.region);
          setEditingNote(note.editingId);
          setNoteGuide(note.guide);
          setSheet("note");
        }
      }
      setDemoSession(session);
      setReady(true);
      return disconnect;
    }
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
  }, [sample, projectId, demoStore, projectNumber, draftPart]);

  const { versions, selectedId, brief, busy } = workspace;
  const markReviewSeen = useCallback(() => {
    if (!selectedId) return;
    setSeenReviewVersions((seen) => seen.includes(selectedId) ? seen : [...seen, selectedId]);
  }, [selectedId]);
  const recordDemoProject = demoProject?.onRecordState;
  const hasImages = versions.length > 0;
  useEffect(() => {
    if (ready) recordDemoProject?.(projectNumber, hasImages);
  }, [ready, recordDemoProject, projectNumber, hasImages]);
  useEffect(() => {
    if (demoSession === undefined) return;
    const current: DemoEditorSession = {
      checkedByVersion: Object.fromEntries(Object.entries(checkedByVersion).map(([id, values]) => [id, [...values]])),
      lightingByVersion,
      prompt, photoRatio, seenReviewVersions, lightingRecommendationsSeen,
      note: selectedId && (sheet === "note" || sheet === "photo-source" || picker || regionScreen) ? {
        versionId: selectedId, text: noteDraft, photo: draftPhoto, parts: draftParts, region: draftRegion, editingId: editingNote, guide: noteGuide,
      } : undefined,
    };
    writeDemoSession(draftPart, current, demoSession);
  }, [demoSession, draftPart, checkedByVersion, lightingByVersion, prompt, photoRatio, seenReviewVersions, lightingRecommendationsSeen, selectedId, sheet, picker, regionScreen, noteDraft,
    draftPhoto, draftParts, draftRegion, editingNote, noteGuide]);
  const selected = ready ? versions.find(({ id }) => id === selectedId) : undefined;
  const image = selected && assets[selected.assetId];
  const reviews = image ? feedbackFor(image.id) : noReviews;
  const notes = selected ? workspace.notes[selected.id] ?? [] : [];
  const defaultChecks = new Set(demo && image ? [
    ...reviews.flatMap((review) => reviewChoiceId(image.id, review) ?? []),
    ...notes.map(({ id }) => id),
  ] : []);
  const checked = (selectedId && checkedByVersion[selectedId]) || defaultChecks;
  const selectedLight = selectedId ? lightingByVersion[selectedId] : undefined;
  const selectedNotes = notes.filter(({ id }) => checked.has(id));
  const finalImage = image?.id === "F03" || image?.id === "F04";
  const hasSelectedText = selectedNotes.some(({ text }) => text.trim());
  const needsMenuNote = image?.id === "G01" && checked.has("G01-toppings") && !hasSelectedText;
  const needsGarnishNote = image?.id === "G02" && !hasSelectedText;
  const needsPhoto = image?.id === "G04" && checked.has("G04-food") && !selectedNotes.some(({ photo }) => photo);
  const needsLight = image?.id === "G04" && checked.has("G04-light") && !selectedLight;

  function setChecked(next: Set<string>) {
    if (selectedId) setCheckedByVersion((current) => ({ ...current, [selectedId]: next }));
  }

  function chooseLighting(value?: Lighting) {
    if (selectedId) setLightingByVersion((current) => ({ ...current, [selectedId]: value }));
    setFlowError("");
  }

  function clearReviewSession() {
    setCheckedByVersion({});
    setLightingByVersion({});
    setSeenReviewVersions([]);
    setLightingRecommendationsSeen(false);
  }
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
    if (!demoProject) {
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
      setCheckedByVersion((current) => {
        const previous = current[versionId];
        if (!previous?.has(id)) return current;
        const next = new Set(previous);
        next.delete(id);
        return { ...current, [versionId]: next };
      });
      setFlowError("");
    } else if (deleteTarget.kind === "example") {
      if (demoProject) demoProject.onHideExample(deleteTarget.title);
      else {
        const next = Array.from(new Set([...readHiddenExamples(), deleteTarget.title]));
        localStorage.setItem(hiddenExamplesStorage, JSON.stringify(next));
        setHiddenExamples(next);
      }
    } else if (deleteTarget.kind === "project" && demoProject) {
      if (busy && deleteTarget.id === String(projectNumber)) return;
      demoProject.onDelete(deleteTarget.id);
    } else {
      const state = store.getState();
      const currentProject = deleteTarget.kind === "project" && !sample && deleteTarget.id === (projectId ?? "");
      if ((currentProject || deleteTarget.kind === "reset") && state.busy) return;
      if (currentProject || deleteTarget.kind === "reset") {
        if (demoStore) demoStore.resetSession();
        else if (sample) loadSample();
        else state.reset();
        setPrompt("");
        setPhotoRatio(undefined);
        setKeyboardOpen(false);
        clearReviewSession();
        resetView();
      }
      if (deleteTarget.kind === "project") {
        localStorage.removeItem(projectStorageName(deleteTarget.id));
        setSheet("project-menu");
        setPastProjects(readSavedProjects());
      }
    }
    setDeleteTarget(undefined);
  }

  function newProject() {
    if (demoProject) {
      if (busy) return;
      setSheet(undefined);
      demoProject.onCreate();
      return;
    }
    const id = Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8);
    setSheet(undefined);
    router.push(`/demo/workspace?project=${id}`);
  }

  function resetView() {
    if (!demo) clearReviewSession();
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
      const entry = document.getElementById(`feedback-${target}`);
      entry?.scrollIntoView({ block: "nearest", behavior: "instant" });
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
    if (!demo) requestAnimationFrame(() => keyboard.current?.scrollIntoView({ block: "nearest" }));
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
      if (id === "G04-light") chooseLighting(undefined);
    } else {
      next.add(id);
      if (!demo && id === "G01-toppings") openNote(notes.find((note) => next.has(note.id) && !!note.text));
      if (!demo && id === "G04-food") openNote(notes.find((note) => next.has(note.id) && !!note.photo), false, "reference");
    }
    setChecked(next);
  }

  function openNote(note?: FeedbackNote, showKeyboard = false, guide?: NoteGuide) {
    setNoteGuide(guide);
    setDraftRegion(note?.region);
    setNoteKeyboardOpen(showKeyboard);
    setEditingNote(note?.id);
    setNoteDraft(note?.text ?? "");
    setDraftPhoto(!!note?.photo);
    setDraftParts(note?.referenceParts ?? [...foodReferenceParts]);
    setSheet("note");
  }

  function openMenuInfo() {
    setChecked(new Set([...checked, "G01-toppings"]));
    openNote(notes.find((note) => checked.has(note.id) && !!note.text), demo, demo ? "menu" : undefined);
  }

  function openReference() {
    setChecked(new Set([...checked, "G04-food"]));
    openNote(notes.find((note) => checked.has(note.id) && !!note.photo), false, "reference");
  }

  function openLighting() {
    setChecked(new Set([...checked, "G04-light"]));
    setSheet("lighting");
  }

  function addRegionFromPhoto(target: NonNullable<typeof photoAction>) {
    if (target.versionId && target.versionId !== selectedId) selectVersion(target.versionId);
    const bounds = target.canvas ? editorScroll.current?.querySelector(".mobile-photo")?.getBoundingClientRect() : undefined;
    const makeStart = (position: number) => Math.max(0, Math.min(.8, position - .1));
    const initial: Region | undefined = bounds && [makeStart((target.x - bounds.left) / bounds.width), makeStart((target.y - bounds.top) / bounds.height), .2, .2];
    setPhotoAction(undefined);
    openNote();
    setRegionScreen({ id: target.id, initial });
  }

  function saveNote(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selected || (!noteDraft.trim() && !draftPhoto && !draftRegion)) return;
    const item: FeedbackNote = {
      id: editingNote ?? `note-${Date.now()}`, text: noteDraft.trim(),
      photo: draftPhoto ? "S00" : undefined, region: draftRegion, referenceParts: draftPhoto && image?.id === "G04" ? draftParts : undefined,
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
    const selectedText = selectedNotes.flatMap(({ text }) => text ? [text] : []);
    const usesReference = image.id !== "G04" || checked.has("G04-food");
    const reference = usesReference ? selectedNotes.find(({ photo }) => photo) : undefined;
    if (image.id === "G01" && (!checked.has("G01-toppings") || !selectedText.length)) {
      setFlowError("고명 확인 피드백을 선택하고, 오이 대신 열무김치를 쓴다는 내용을 추가해 주세요.");
      if (checked.has("G01-toppings")) openMenuInfo();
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
    if (image.id === "G04" && ((!demo && (!checked.has("G04-food") || !checked.has("G04-light"))) ||
      (checked.has("G04-food") && (!reference?.photo || !canUseFoodReference(reference.referenceParts ?? []))) ||
      (checked.has("G04-light") && !selectedLight))) {
      setFlowError("실제 사진의 음식 표현 네 항목과 조명 하나를 골라 주세요.");
      if (checked.has("G04-food") && !reference?.photo) openReference();
      return;
    }
    setFlowError("");
    if (await workspace.refine({
      feedback: [...checked].filter((id) => !id.startsWith("note-")),
      regions: selectedNotes.flatMap(({ region }) => region ? [region] : []),
      notes: selectedText, lighting: checked.has("G04-light") ? selectedLight : undefined, referenceParts: image.id === "G04" ? reference?.referenceParts : undefined, referenceAssetId: reference?.photo,
    })) {
      resetView();
      requestAnimationFrame(() => document.querySelector(".me-app")?.scrollTo(0, 0));
    }
  }

  if (fullPhoto) return <FullPhoto id={fullPhoto} photoRatio={photoRatio} onClose={closeFullscreen} />;
  if (regionScreen) return <FullPhoto id={regionScreen.id} photoRatio={photoRatio} initialRegion={regionScreen.initial}
    onClose={() => setRegionScreen(undefined)}
    onRegion={(region) => { setDraftRegion(region); setRegionScreen(undefined); }} />;
  if (picker) return <PhotoPicker mode={picker} light={demo}
    onBack={() => {
      if (picker === "camera-preview") setPicker("camera");
      else { setPicker(undefined); setSheet("photo-source"); }
    }}
    onCapture={() => setPicker("camera-preview")}
    onSelect={() => { setDraftPhoto(true); setDraftParts([...foodReferenceParts]); setNoteGuide((current) => current === "reference" ? undefined : current); setPicker(undefined); setSheet("note"); }} />;

  return (
    <main className={`me-presentation ${demo ? "me-pilot" : ""}`}>
      <div ref={editorScroll} className={`me-app ${!image ? "me-start-app" : "me-feedback-app"}`} aria-busy={!ready || busy}>
        <header className="me-header">
          <button className="me-icon me-back" type="button" aria-label="프로젝트 메뉴" onClick={openProjectMenu}><Menu size={21} /></button>
          <span className="me-header-logo"><Logo width={46} theme={demo ? "light" : "dark"} /></span>
          {(!demo || image) && <div className="me-header-title">
            <h1>{demoProject?.title ?? brief.title}</h1>
          </div>}
          {image && <button className="me-icon me-more" type="button" aria-label="편집 옵션" onClick={() => setSheet("tools")}><Ellipsis size={21} /></button>}
        </header>

        {!ready ? <div className="me-loading">작업을 불러오는 중</div> : !image ? (
          <section className="me-start">
            <div className="me-start-intro">
              <h2>어떤 사진을<br />만들어 볼까요?</h2>
              <p>원하는 사진을 만들고, AI 피드백과 함께 완성도를 높여보세요.</p>
            </div>
            <form className={`me-prompt-form me-start-composer ${demo ? "me-start-inline" : ""}`} onSubmit={submitPrompt}>
              {demo && <button className="me-icon me-start-add" type="button" aria-label="사진 첨부" disabled><Plus size={21} /></button>}
              <label htmlFor="mobile-initial-prompt" className="me-sr-only">만들고 싶은 사진</label>
              <AutosizeTextarea id="mobile-initial-prompt" value={prompt} readOnly onFocus={openKeyboard} onClick={openKeyboard}
                placeholder="만들고 싶은 사진을 설명해 주세요" />
              {!demo && workspace.error && <p role="alert" className="me-error">{workspace.error}</p>}
              {demo ? <button className="me-icon me-start-send" type="submit" disabled={busy || !prompt.trim()} aria-label={busy ? "사진 만드는 중…" : "사진 만들기"}>
                {busy ? <LoaderCircle className="me-start-spinner" size={21} /> : <ArrowUp size={21} />}
              </button> :
                <Button type="submit" disabled={busy || !prompt.trim()}>{busy ? "사진 만드는 중…" : "사진 만들기"}<ArrowRight size={18} /></Button>}
              {demo && workspace.error && <p role="alert" className="me-error">{workspace.error}</p>}
            </form>
            {keyboardOpen && <div ref={keyboard} className={demo ? "me-start-keyboard-overlay" : undefined}>
              <DemoKeyboard onType={() => setPrompt(initialPrompt)} onClose={() => setKeyboardOpen(false)} />
            </div>}
          </section>
        ) : (
          <>
            <section className="me-history" aria-label="작업 기록 필름스트립">
              {demo ? <h2 className="me-sr-only">작업 기록</h2> :
                <div className="me-history-head"><h2>작업 기록 <span>{versions.length}</span></h2><button className="me-link" type="button" onClick={() => setSheet("history")}>전체 보기 <ArrowUpRight size={14} /></button></div>}
              <div className="me-filmstrip" ref={film}>
                {versions.map((version, index) => <FilmItem key={version.id} version={version} number={index + 1} current={version.id === selectedId} busy={busy}
                  onSelect={() => selectVersion(version.id)} onPhotoMenu={(point) => setPhotoAction({ ...point, id: version.assetId, versionId: version.id })} />)}
              </div>
              {demo && <button className="me-link me-history-all" type="button" aria-label="전체 작업 기록 보기" onClick={() => setSheet("history")}>전체 기록 <ArrowUpRight size={14} /></button>}
            </section>
            {demo ? <PilotReviewStage key={selected.id} asset={image} reviews={reviews} active={active} onReview={selectReview} photoRatio={photoRatio}
              visited={seenReviewVersions.includes(selected.id)} onVisited={markReviewSeen}
              onOpen={() => openFullscreen(image.id)} onPhotoMenu={(point) => setPhotoAction({ ...point, id: image.id, versionId: selected.id, canvas: true })}
              regions={selectedNotes.flatMap(({ region }) => region ? [region] : [])}
              busy={busy} renderFeedback={(loading) =>
                <FeedbackPanel asset={image.id} reviews={reviews} active={active} checked={checked} toggle={toggleFeedback}
                  lighting={selectedLight} onLighting={chooseLighting} notes={notes} loading={loading} generating={busy} busy={busy}
                  onOpenLighting={openLighting} onAddNote={() => openNote(undefined, true)} onEditNote={(note) => openNote(note)}
                  onRemove={requestNoteDeletion} onMenuInfo={openMenuInfo} onReference={openReference} />} /> :
              <section className="me-stage" aria-label="이미지 캔버스">
                <PhotoStage asset={image} reviews={reviews} active={active} onReview={selectReview}
                  onOpen={() => openFullscreen(image.id)} onPhotoMenu={(point) => setPhotoAction({ ...point, id: image.id })} />
                {busy && <div className="me-stage-busy" role="status"><span />이미지 준비 중</div>}
              </section>}

            {!demo && <FeedbackPanel key={selectedId} asset={image.id} reviews={reviews} active={active} checked={checked} toggle={toggleFeedback}
              lighting={selectedLight} onLighting={chooseLighting} notes={notes}
              onAddNote={() => openNote()} onEditNote={(note) => openNote(note)} onRemove={requestNoteDeletion}
              onMenuInfo={openMenuInfo} onReference={openReference} />}
            <div className="me-refine-bar" hidden={demo && finalImage}>
              {(flowError || workspace.error) && <p className="me-error" role="alert">{flowError || workspace.error}</p>}
              {demo && needsGarnishNote && <p className="me-refine-thought" role="status">
                아직 김가루가 남아있네, 피드백을 직접 추가해줘야겠다
              </p>}
              {(!demo || !finalImage) && <Button disabled={!checked.size || busy || finalImage} onClick={() => {
                if (demo && needsGarnishNote) return;
                if (demo && needsMenuNote) openMenuInfo();
                else if (demo && needsPhoto) openReference();
                else if (demo && needsLight) openLighting();
                else void refineSelection();
              }}>
                {busy ? "수정하는 중…" : "수정하기"}<ArrowRight size={17} />
              </Button>}
            </div>


          </>
        )}


        {sheet === "history" && <EditorSheet title="전체 작업 기록" variant="full" onClose={() => setSheet(undefined)}>
          <HistoryMap versions={versions} selected={selectedId} onSelect={selectVersion} photoRatio={photoRatio} />
        </EditorSheet>}

        {sheet === "lighting" && <EditorSheet title="조명 선택" variant="full" onClose={() => setSheet(undefined)}>
          <LightingLibrary lighting={selectedLight} ready={lightingRecommendationsSeen} onSearchComplete={markLightingRecommendationsSeen}
            onConfirm={(value) => { chooseLighting(value); setSheet(undefined); }} />
        </EditorSheet>}

        {sheet === "photo-source" && <EditorSheet title="이미지를 어디에서 가져올까요?" onClose={() => setSheet("note")}>
          <SourceOptions onPick={(source) => { setSheet(undefined); setPicker(source); }} />
        </EditorSheet>}

        {sheet === "project-menu" && <EditorSheet title={demo ? "메뉴" : "프로젝트"} variant="drawer" onClose={() => setSheet(undefined)}>
          <div className="me-project-menu">
            <button className="me-new-project" type="button" disabled={demo && busy} onClick={newProject}><Plus size={18} />새 이미지 만들기</button>
            <h3>작업 목록</h3>
            {(demoProject?.projects ?? pastProjects).map(({ id, title }) => (
              <div className="me-project-row" key={id}>
                {demoProject ? <button className="me-project-example" type="button" aria-current={id === String(projectNumber)}
                  disabled={busy && id !== String(projectNumber)} onClick={() => { setSheet(undefined); demoProject.onSelect(id); }}>{title}</button> :
                  <Link href={id ? `/demo/workspace?project=${id}` : "/demo/workspace"} onClick={() => setSheet(undefined)}>
                    {title}{id && <small>{new Date(parseInt(id.split("-")[0], 36)).toLocaleString("ko-KR", { month: "numeric", day: "numeric", hour: "2-digit" })}</small>}
                  </Link>}
                <button className="me-icon me-list-delete" type="button" disabled={busy && !sample && id === (demo ? String(projectNumber) : projectId ?? "")}
                  aria-label={`${title} 삭제`} onClick={() => setDeleteTarget({ kind: "project", id, title })}><Trash2 size={17} /></button>
              </div>
            ))}
            {exampleProjects.filter((title) => !(demoProject?.hiddenExamples ?? hiddenExamples).includes(title)).map((title) => (
              <div className="me-project-row" key={title}>
                <button className="me-project-example" type="button" onClick={() => {
                  setNoticeDialog({ title, description: "이 작업은 현재 프로토타입에서 열 수 없어요." });
                }}>{title}</button>
                <button className="me-icon me-list-delete" type="button" aria-label={`${title} 삭제`}
                  onClick={() => setDeleteTarget({ kind: "example", title })}><Trash2 size={17} /></button>
              </div>
            ))}
            <MenuFooter />
          </div>
        </EditorSheet>}

        {sheet === "note" && <EditorSheet title={editingNote ? "내 피드백 편집" : "피드백 직접 추가하기"} onClose={() => setSheet(undefined)}>
          <form className={`me-prompt-form ${demo ? "me-pilot-note" : ""}`} onSubmit={saveNote}>
            <label className="me-sr-only" htmlFor="mobile-note">피드백 입력</label>
            {demo && noteGuide && <p id="mobile-note-guide" className="me-copy">
              {noteGuide === "menu" ? "선택하신 피드백대로 수정하기 위해서는 실제 메뉴의 고명 정보가 필요해요"
                : "선택하신 피드백대로 수정하기 위해서는 참고용 사진 추가가 필요해요"}
            </p>}
            <AutosizeTextarea id="mobile-note" value={noteDraft} inputMode="none" placeholder="피드백을 입력해 주세요"
              aria-describedby={demo && noteGuide === "menu" ? "mobile-note-guide" : undefined}
              onFocus={!demo || noteGuide !== "reference" ? openNoteKeyboard : undefined} onClick={openNoteKeyboard} onChange={(event) => setNoteDraft(event.target.value)} />
            {draftPhoto && <>
              <div className="me-note-attachment"><Thumb id="S00" /><span>참고 사진</span><button type="button" className="me-link" onClick={() => setDraftPhoto(false)}>제거</button></div>
              {!demo && image?.id === "G04" && <>
                <ReferenceChoices parts={draftParts} onChange={(part) => setDraftParts(draftParts.includes(part) ? draftParts.filter((value) => value !== part) : [...draftParts, part])} />
                {!canUseFoodReference(draftParts) && <p className="me-copy">이 데모에서 지원하는 참고 항목은 면발, 소스, 계란, 야채예요.</p>}
              </>}
            </>}
            <div className="me-note-tools">
              {!draftPhoto && <button className={`me-link me-source-trigger ${demo && noteGuide === "reference" ? "me-photo-guide" : ""}`} type="button" aria-describedby={demo && noteGuide === "reference" ? "mobile-note-guide" : undefined}
                onClick={() => { setNoteKeyboardOpen(false); setSheet("photo-source"); }}><ImagePlus size={17} />참고용 사진 추가</button>}
              {demo && image && <button className="me-link me-source-trigger" type="button" onClick={() => { setNoteKeyboardOpen(false); setRegionScreen({ id: image.id, initial: draftRegion }); }}><Focus size={17} />{draftRegion ? "수정 영역 변경" : "수정 영역 추가"}</button>}
              {demo && draftRegion && <button className="me-link" type="button" onClick={() => setDraftRegion(undefined)}>영역 제거</button>}
            </div>
            <Button type="submit" disabled={(!noteDraft.trim() && !draftPhoto && !draftRegion) || (draftPhoto && image?.id === "G04" && !canUseFoodReference(draftParts))}>{editingNote ? "변경 저장" : "피드백 추가"} <Check size={17} /></Button>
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

        {photoAction && <PhotoSavePopover target={photoAction} photoRatio={photoRatio} onClose={() => setPhotoAction(undefined)}
          onRegion={demo && !busy && photoAction.id !== "F03" && photoAction.id !== "F04" ? () => addRegionFromPhoto(photoAction) : undefined} />}
      </div>
    </main>
  );
}
