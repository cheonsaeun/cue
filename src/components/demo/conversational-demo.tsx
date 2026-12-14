"use client";

import Image from "next/image";
import { ArrowDownToLine, ArrowLeft, ArrowUp, Camera, Check, Copy, Expand, History, ImagePlus, Menu, Plus, Send, Settings, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { assets } from "@/data/makguksu/assets";
import { chatGallery, chatImages, chatPrompt, chatThought } from "@/data/makguksu/chat-scenario";
import type { AssetId } from "@/data/makguksu/model";
import { AutosizeTextarea } from "@/components/ui/autosize-textarea";
import { DemoKeyboard } from "@/components/mobile-editor/demo-keyboard";
import "./conversational-demo.css";

type Turn = { prompt: string; attachments: AssetId[]; images: readonly AssetId[] };
type Layer = "source" | "gallery" | "camera" | "camera-preview";
const attachmentOrder: Partial<Record<AssetId, number>> = { S00: 0, T01: 1, L02: 2 };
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
  const [turns, setTurns] = useState<Turn[]>([]);
  const [pending, setPending] = useState<Omit<Turn, "images">>();
  const [draft, setDraft] = useState("");
  const [attachments, setAttachments] = useState<AssetId[]>([]);
  const [saved, setSaved] = useState<AssetId[]>([]);
  const [picked, setPicked] = useState<AssetId[]>([]);
  const [layer, setLayer] = useState<Layer>();
  const [viewPhoto, setViewPhoto] = useState<AssetId>();
  const [menuOpen, setMenuOpen] = useState(false);
  const [saveConfirmation, setSaveConfirmation] = useState(false);
  const [keyboard, setKeyboard] = useState(false);
  const [notice, setNotice] = useState("");
  const activeRequest = useRef<symbol | undefined>(undefined);
  const transcript = useRef<HTMLDivElement>(null);
  const step = turns.length;
  const last = turns.at(-1)?.images.at(-1);
  const offered = chatPrompt(step, last, attachments, saved);
  const thought = pending ? undefined : chatThought(step);
  const complete = step > 9 && !offered;
  const gallery = chatGallery(step, saved);

  useEffect(() => () => { activeRequest.current = undefined; }, []);
  useEffect(() => {
    const node = transcript.current;
    if (node && (turns.length || pending)) node.scrollTop = node.scrollHeight;
  }, [turns.length, pending, keyboard, draft]);

  function openKeyboard() {
    if (pending || complete || !offered) return;
    setKeyboard(true);
    setNotice("");
  }

  function changeAttachments(values: AssetId[]) {
    setAttachments(Array.from(new Set(values)).sort((a, b) => (attachmentOrder[a] ?? 3) - (attachmentOrder[b] ?? 3)));
    setDraft("");
    setKeyboard(false);
    setNotice("");
  }

  function openGallery() {
    const selected = gallery.filter((id) => attachments.includes(id));
    setPicked(step === 9 && !selected.length ? gallery : selected);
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
        <button key={id} type="button" onClick={() => setViewPhoto(id)} aria-label={`첨부 이미지 · ${assets[id].title}`}><Photo id={id} /></button>
      )}</div>}
      <p>{item.prompt}</p>
    </div>;
  }

  return (
    <main className="ca-app">
      <header className="ca-header">
        <button type="button" className="ca-icon" aria-label="메뉴 열기" aria-haspopup="dialog" onClick={() => setMenuOpen(true)}><Menu size={21} /></button>
        <h1>Conversational AI</h1>
      </header>
      <div className="ca-scroll" ref={transcript} aria-label="채팅 기록">
        {!turns.length && !pending && <div className="ca-empty"><h2>무엇을 만들어 볼까요?</h2></div>}
        {turns.map((turn, index) => (
          <article className="ca-turn" key={index}>
            {renderRequest(turn)}
            <div className={`ca-results ${turn.images.length === 2 ? "ca-results-pair" : ""}`}>
              {turn.images.map((id) => (
                <div className="ca-result" key={id} data-asset={id}>
                  <button type="button" className="ca-result-image" aria-label={`이미지 크게 보기 · ${assets[id].title}`} onClick={() => setViewPhoto(id)}>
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
      <footer className="ca-bottom">
        {thought && <p className="ca-thought" aria-live="polite">{thought}</p>}
        {notice && <p className="ca-hint" role="status">{notice}</p>}
        <form className="ca-composer" onSubmit={send}>
          {!!attachments.length && <div className="ca-draft-attachments" aria-label="첨부한 사진">
            {attachments.map((id) => <div key={id}><Photo id={id} label={assets[id].title} /><button type="button" aria-label={`첨부 제거 · ${assets[id].title}`}
              onClick={() => changeAttachments(attachments.filter((asset) => asset !== id))}><X size={13} /></button></div>)}
          </div>}
          <div className="ca-compose-row">
            <button className="ca-icon ca-add" type="button" aria-label="이미지 첨부" disabled={!!pending || complete} onClick={() => { setKeyboard(false); setLayer("source"); }}><Plus size={22} /></button>
            <AutosizeTextarea aria-label="메시지 입력" readOnly inputMode="none" value={draft}
              placeholder={complete ? "준비된 제작 흐름을 마쳤어요" : "메시지를 입력하세요"} onFocus={openKeyboard} onClick={openKeyboard} />
            <button type="submit" className="ca-send" aria-label="전송" disabled={!draft || !!pending}><ArrowUp size={20} /></button>
          </div>
        </form>
        {keyboard && <DemoKeyboard onType={() => setDraft(offered)} onClose={() => setKeyboard(false)} />}
      </footer>

      {menuOpen && <ChatDialog title="메뉴" className="ca-menu" onClose={() => setMenuOpen(false)}>
        <div className="ca-menu-items">
          <button type="button" disabled><Plus size={18} />새 대화</button>
          <button type="button" disabled><History size={18} />작업 기록</button>
          <button type="button" disabled><Settings size={18} />설정</button>
        </div>
      </ChatDialog>}

      {layer && <ChatDialog title={layer === "source" ? "사진 첨부" : layer === "gallery" ? "갤러리" : layer === "camera" ? "카메라" : "촬영한 사진 확인"}
        onClose={() => setLayer(undefined)} className={layer === "source" ? "" : "ca-media"}>
        {layer === "source" && <div className="ca-pick-source">
          <button type="button" onClick={openGallery}><ImagePlus size={20} />갤러리</button>
          <button type="button" onClick={() => setLayer("camera")}><Camera size={20} />카메라</button>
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
            changeAttachments([...attachments.filter((id) => id === "S00"), ...picked]);
            setLayer(undefined);
          }}>사진 {picked.length}장 첨부 <Send size={16} /></button>
        </>}
        {(layer === "camera" || layer === "camera-preview") && <>
          <div className="ca-camera"><Photo id="S00" label="실제 메뉴 사진" /></div>
          {layer === "camera" ? <button type="button" className="ca-shutter" aria-label="셔터" onClick={() => setLayer("camera-preview")}><Camera size={22} /></button> :
            <div className="ca-camera-actions"><button type="button" className="ca-return" onClick={() => setLayer("camera")}>다시 촬영</button>
              <button type="button" className="ca-confirm" onClick={() => { changeAttachments(["S00", ...attachments]); setLayer(undefined); }}>사진 사용 <Check size={17} /></button></div>}
        </>}
      </ChatDialog>}

      {viewPhoto && <ChatDialog title="사진 크게 보기" onClose={() => setViewPhoto(undefined)} className="ca-media ca-viewer">
        <Photo id={viewPhoto} label={assets[viewPhoto].title} />
        <button type="button" className="ca-confirm" onClick={() => saveImage(viewPhoto)}><ArrowDownToLine size={18} />이미지 저장</button>
      </ChatDialog>}

      {saveConfirmation && <ChatDialog title="저장 완료" className="ca-save-confirmation" onClose={() => setSaveConfirmation(false)}>
        <p>이미지를 저장했어요.</p>
        <button type="button" className="ca-confirm" onClick={() => setSaveConfirmation(false)}>확인</button>
      </ChatDialog>}
    </main>
  );
}
