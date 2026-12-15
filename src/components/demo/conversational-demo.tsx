"use client";

import Image from "next/image";
import { ArrowDownToLine, ArrowLeft, ArrowUp, Camera, Check, Copy, Expand, ImagePlus, Menu, Plus, Send, Trash2, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { assets } from "@/data/makguksu/assets";
import { chatAttachmentStep, chatGallery, chatImages, chatPrompt, chatThought } from "@/data/makguksu/chat-scenario";
import type { AssetId } from "@/data/makguksu/model";
import { demoChatPart, demoSessionId, readDemoSession, writeDemoSession } from "@/lib/demo/session";
import { AutosizeTextarea } from "@/components/ui/autosize-textarea";
import { FullPhoto } from "@/components/mobile-editor/full-photo";
import { DemoKeyboard } from "@/components/mobile-editor/demo-keyboard";
import { MenuFooter } from "./menu-footer";
import { useDemoProjects } from "./use-demo-projects";
import "./conversational-demo.css";

type Turn = { prompt: string; attachments: AssetId[]; images: readonly AssetId[] };
type ChatSession = { turns: Turn[]; draft: string; attachments: AssetId[]; saved: AssetId[] };
type Layer = "source" | "gallery" | "camera" | "camera-preview";
const galleryCellCount = 9;

function Photo({ id, label = "" }: { id: AssetId; label?: string }) {
  const { src, width, height } = assets[id];
  return <Image src={src} alt={label} width={width} height={height} sizes="(min-width: 430px) 408px, 95vw" draggable={false} />;
}

function ChatDialog({ title, onClose, children, className = "" }: {
  title: string; onClose: () => void; children: ReactNode; className?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const element = ref.current;
    element?.showModal();
    return () => element?.close();
  }, []);
  return <dialog className={`ca-dialog ${className}`} aria-label={title} ref={ref}
    onCancel={(event) => { event.preventDefault(); onClose(); }}>
    <section className="ca-dialog-inner">
      <header><h2>{title}</h2><button type="button" className="ca-icon" onClick={onClose} aria-label="닫기"><X size={20} /></button></header>
      {children}
    </section>
  </dialog>;
}

export function ConversationalDemo() {
  const project = useDemoProjects("a");
  if (!project) return <div className="ca-app" role="status">작업을 불러오는 중</div>;
  return <Conversation key={project.number} project={project} />;
}

function Conversation({ project }: { project: NonNullable<ReturnType<typeof useDemoProjects>> }) {
  const { number, onRecordState } = project;
  const part = demoChatPart(number);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [pending, setPending] = useState<Omit<Turn, "images">>();
  const [draft, setDraft] = useState("");
  const [attachments, setAttachments] = useState<AssetId[]>([]);
  const [saved, setSaved] = useState<AssetId[]>([]);
  const [picked, setPicked] = useState<AssetId[]>([]);
  const [layer, setLayer] = useState<Layer>();
  const [viewPhoto, setViewPhoto] = useState<{ id: AssetId; index: number }>();
  const [menuOpen, setMenuOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<string>();
  const [saveConfirmation, setSaveConfirmation] = useState(false);
  const [keyboard, setKeyboard] = useState(false);
  const [notice, setNotice] = useState("");
  const activeRequest = useRef<symbol | undefined>(undefined);
  const transcript = useRef<HTMLDivElement>(null);
  const [session, setSession] = useState<string>();
  const step = turns.length;
  const photoHistory = turns.flatMap(({ images }) => images);
  function movePhoto(direction: -1 | 1) {
    if (!viewPhoto || saveConfirmation || viewPhoto.index < 0) return;
    const index = viewPhoto.index + direction;
    const id = photoHistory[index];
    if (id) setViewPhoto({ id, index });
  }
  const last = turns.at(-1)?.images.at(-1);
  const offered = chatPrompt(step, last, attachments, saved);
  const thought = pending ? undefined : chatThought(step);
  const complete = step > 9 && !offered;
  const attachmentStep = chatAttachmentStep(step);
  const gallery = chatGallery(step, saved);
  const cameraAvailable = attachmentStep?.source === "reference";

  useEffect(() => {
    const restored = readDemoSession<ChatSession>(part);
    if (restored) {
      setTurns(restored.turns);
      setDraft(restored.draft);
      setAttachments(restored.attachments);
      setSaved(restored.saved);
    }
    setSession(demoSessionId());
    return () => { activeRequest.current = undefined; };
  }, [part]);

  useEffect(() => {
    if (session !== undefined) writeDemoSession(part, { turns, draft, attachments, saved }, session);
  }, [session, part, turns, draft, attachments, saved]);

  const hasImages = turns.length > 0;
  useEffect(() => {
    if (session !== undefined) onRecordState(number, hasImages);
  }, [session, number, hasImages, onRecordState]);
  useEffect(() => {
    const node = transcript.current;
    if (node && (turns.length || pending)) node.scrollTop = node.scrollHeight;
  }, [turns.length, pending, keyboard, draft]);

  function openKeyboard() {
    if (pending || complete || !offered) return;
    setKeyboard(true);
    setNotice("");
  }

  function openPhotoSource() {
    if (!attachmentStep || pending || complete) return;
    setKeyboard(false);
    setLayer("source");
  }

  function tapComposer() {
    if (attachmentStep && !offered) openPhotoSource();
    else openKeyboard();
  }

  function changeAttachments(values: AssetId[]) {
    setAttachments(values);
    setDraft("");
    setKeyboard(false);
    setNotice("");
  }

  function openGallery() {
    setPicked(gallery.filter((id) => attachments.includes(id)));
    setLayer("gallery");
  }

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (activeRequest.current || !draft || draft !== offered) return;
    const request = Symbol();
    activeRequest.current = request;
    const item = { prompt: draft, attachments };
    setKeyboard(false);
    setNotice("");
    setPending(item);
    const images = await chatImages(step, last, item.prompt, item.attachments, saved);
    if (activeRequest.current !== request) return;
    activeRequest.current = undefined;
    setPending(undefined);
    if (!images) { setNotice("첨부와 요청을 확인해 주세요."); return; }
    setTurns((current) => [...current, { ...item, images }]);
    setDraft("");
    setAttachments([]);
  }

  function saveImage(id: AssetId) {
    setSaved((current) => current.includes(id) ? current : [...current, id]);
    setSaveConfirmation(true);
  }

  async function copyRequest(prompt: string) {
    try {
      await navigator.clipboard.writeText(prompt);
      setNotice("요청을 복사했어요.");
    } catch {
      setNotice("이 브라우저에서 복사할 수 없어요.");
    }
  }

  function renderRequest(item: Omit<Turn, "images">) {
    return <div className="ca-outgoing">
      {!!item.attachments.length && <div className="ca-message-attachments">{item.attachments.map((id) =>
        <button key={id} type="button" onClick={() => setViewPhoto({ id, index: photoHistory.indexOf(id) })} aria-label={`첨부 이미지 · ${assets[id].title}`}><Photo id={id} /></button>
      )}</div>}
      <p>{item.prompt}</p>
    </div>;
  }

  return (
    <main className="ca-app">
      <header className="ca-header" inert={!!viewPhoto}>
        <button type="button" className="ca-icon" aria-label="메뉴 열기" aria-haspopup="dialog" onClick={() => setMenuOpen(true)}><Menu size={21} /></button>
        <h1>Conversational AI</h1>
      </header>
      <div className="ca-scroll" ref={transcript} aria-label="채팅 기록" inert={!!viewPhoto}>
        {!turns.length && !pending && <div className="ca-empty"><h2>무엇을 만들어 볼까요?</h2></div>}
        {turns.map((turn, index) => (
          <article className="ca-turn" key={index}>
            {renderRequest(turn)}
            <div className={`ca-results ${turn.images.length === 2 ? "ca-results-pair" : ""}`}>
              {turn.images.map((id, photoIndex) => (
                <div className="ca-result" key={id} data-asset={id}>
                  <button type="button" className="ca-result-image" aria-label={`이미지 크게 보기 · ${assets[id].title}`} onClick={() => setViewPhoto({ id, index: turns.slice(0, index).reduce((count, turn) => count + turn.images.length, 0) + photoIndex })}>
                    <Photo id={id} label={assets[id].title} /><span><Expand size={16} /></span>
                  </button>
                </div>
              ))}
            </div>
            <div className="ca-result-actions">
              {turn.images.map((id) => (
                <button key={id} type="button" className="ca-icon" aria-label={`이미지 저장 · ${assets[id].title}`} onClick={() => saveImage(id)}><ArrowDownToLine size={17} /></button>
              ))}
              <button className="ca-icon" type="button" aria-label="요청 복사" onClick={() => void copyRequest(turn.prompt)}><Copy size={15} /></button>
            </div>
          </article>
        ))}
        {pending && <article className="ca-turn">{renderRequest(pending)}<div className="ca-pending" role="status"><span />이미지를 준비하고 있어요</div></article>}
      </div>
      <footer className="ca-bottom" inert={!!viewPhoto}>
        {thought && <p className="ca-thought" aria-live="polite">{thought}</p>}
        {notice && <p className="ca-hint" role="status">{notice}</p>}
        {complete ? <div className="ca-completion">
          <strong>A 버전에서 준비된 마지막 수정이 완료됐어요.</strong>
          <p><a href="/">홈으로 돌아가서</a> B 버전을 체험해 볼 수 있어요.</p>
        </div> : <form className="ca-composer" onSubmit={send}>
          {!!attachments.length && <div className="ca-draft-attachments" aria-label="첨부한 사진">
            {attachments.map((id) => <div key={id}><Photo id={id} label={assets[id].title} /><button type="button" aria-label={`첨부 제거 · ${assets[id].title}`}
              onClick={() => changeAttachments(attachments.filter((asset) => asset !== id))}><X size={13} /></button></div>)}
          </div>}
          <div className="ca-compose-row">
            <button className="ca-icon ca-add" type="button" aria-label="이미지 첨부" disabled={!!pending || complete || !attachmentStep} onClick={openPhotoSource}><Plus size={22} /></button>
            <AutosizeTextarea aria-label="메시지 입력" readOnly inputMode="none" value={draft}
              placeholder="메시지를 입력하세요" onFocus={openKeyboard} onClick={tapComposer} />
            <button type="submit" className="ca-send" aria-label="전송" disabled={!draft || !!pending}><ArrowUp size={20} /></button>
          </div>
        </form>}
        {keyboard && <DemoKeyboard onType={() => setDraft(offered)} onClose={() => setKeyboard(false)} />}
      </footer>

      {menuOpen && <ChatDialog title="메뉴" className="ca-menu" onClose={() => setMenuOpen(false)}>
        <div className="ca-menu-items">
          <button type="button" className="ca-new-chat" disabled={!!pending} onClick={() => {
            setMenuOpen(false);
            project.onCreate();
          }}><Plus size={18} />새 대화</button>
          <h3>작업 목록</h3>
          {project.projects.map(({ id, title }) => (
            <div className="ca-project-row" key={id}>
              <button type="button" aria-current={id === String(number)} disabled={!!pending && id !== String(number)}
                onClick={() => { setMenuOpen(false); project.onSelect(id); }}>{title}</button>
              <button type="button" className="ca-project-delete" aria-label={`${title} 삭제`} disabled={!!pending && id === String(number)}
                onClick={() => setDeleteTarget(id)}><Trash2 size={17} /></button>
            </div>
          ))}
        </div>
        <MenuFooter />
      </ChatDialog>}

      {deleteTarget !== undefined && <ChatDialog title="정말 삭제하시겠습니까?" className="ca-save-confirmation" onClose={() => setDeleteTarget(undefined)}>
        <p>선택한 대화와 이미지 기록을 삭제합니다.</p>
        <div className="ca-delete-actions">
          <button type="button" className="ca-cancel" onClick={() => setDeleteTarget(undefined)}>취소</button>
          <button type="button" className="ca-confirm" onClick={() => {
            project.onDelete(deleteTarget);
            setDeleteTarget(undefined);
          }}>삭제</button>
        </div>
      </ChatDialog>}

      {layer && <ChatDialog title={layer === "source" ? "사진 첨부" : layer === "gallery" ? "갤러리" : layer === "camera" ? "카메라" : "촬영한 사진 확인"}
        onClose={() => setLayer(undefined)} className={layer === "source" ? "" : "ca-media"}>
        {layer === "source" && <div className="ca-pick-source">
          <button type="button" onClick={openGallery}><ImagePlus size={20} />갤러리</button>
          <button type="button" disabled={!cameraAvailable} onClick={() => setLayer("camera")}><Camera size={20} />카메라</button>
        </div>}
        {layer === "gallery" && <>
          <button type="button" className="ca-return" onClick={() => setLayer("source")}><ArrowLeft size={16} />사진 첨부</button>
          <div className="ca-gallery">
            {gallery.map((id) => (
              <button type="button" key={id} aria-label={assets[id].title} aria-pressed={picked.includes(id)} onClick={() => setPicked((current) => current.includes(id) ? current.filter((asset) => asset !== id) : [...current, id])}>
                <Photo id={id} /><span>{picked.includes(id) && <Check size={15} />}</span>
              </button>
            ))}
            {Array.from({ length: galleryCellCount - gallery.length }, (_, index) => (
              <div key={index} className="ca-gallery-placeholder" aria-hidden="true" />
            ))}
          </div>
          <button className="ca-confirm" type="button" disabled={!picked.length} onClick={() => {
            changeAttachments(picked);
            setLayer(undefined);
          }}>사진 {picked.length}장 첨부 <Send size={16} /></button>
        </>}
        {(layer === "camera" || layer === "camera-preview") && <>
          <div className="ca-camera"><Photo id="S00" label="실제 메뉴 사진" /></div>
          {layer === "camera" ? <button type="button" className="ca-shutter" aria-label="셔터" onClick={() => setLayer("camera-preview")}><Camera size={22} /></button> :
            <div className="ca-camera-actions"><button type="button" className="ca-return" onClick={() => setLayer("camera")}>다시 촬영</button>
              <button type="button" className="ca-confirm" onClick={() => { changeAttachments(["S00"]); setLayer(undefined); }}>사진 사용 <Check size={17} /></button></div>}
        </>}
      </ChatDialog>}

      {viewPhoto && <FullPhoto key={viewPhoto.index} id={viewPhoto.id} onClose={() => setViewPhoto(undefined)}
        navigation={viewPhoto.index >= 0 ? {
          position: viewPhoto.index + 1, total: photoHistory.length,
          previous: photoHistory[viewPhoto.index - 1], next: photoHistory[viewPhoto.index + 1], move: movePhoto,
        } : undefined}
        onSave={() => saveImage(viewPhoto.id)} />}

      {saveConfirmation && <ChatDialog title="저장 완료" className="ca-save-confirmation" onClose={() => setSaveConfirmation(false)}>
        <p>이미지를 저장했어요.</p>
        <button type="button" className="ca-confirm" onClick={() => setSaveConfirmation(false)}>확인</button>
      </ChatDialog>}
    </main>
  );
}
