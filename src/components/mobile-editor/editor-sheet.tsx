"use client";

import { X } from "lucide-react";
import { useEffect, useId, useRef } from "react";
import type { ReactNode } from "react";

export function EditorSheet({ title, description, children, onClose, variant }: {
  title: string;
  description?: string;
  children: ReactNode;
  onClose: () => void;
  variant?: "drawer" | "full" | "center";
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const backdropPress = useRef(false);
  useEffect(() => {
    const sheet = dialog.current;
    if (!sheet) return;
    sheet.showModal();

    const viewport = window.visualViewport;
    const update = () => {
      if (!viewport) return;
      sheet.style.setProperty("--keyboard-inset", `${Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop)}px`);
      sheet.style.setProperty("--visible-height", `${viewport.height}px`);
    };
    update();
    viewport?.addEventListener("resize", update);
    viewport?.addEventListener("scroll", update);
    return () => {
      sheet.close();
      viewport?.removeEventListener("resize", update);
      viewport?.removeEventListener("scroll", update);
    };
  }, []);

  return (
    <dialog ref={dialog} className={`me-dialog ${variant ? `me-dialog-${variant}` : ""}`} aria-labelledby={titleId}
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onPointerDown={(event) => { backdropPress.current = event.target === event.currentTarget; }}
      onClick={(event) => {
        if (backdropPress.current && event.target === event.currentTarget) onClose();
        backdropPress.current = false;
      }}>
      <section className="me-dialog-panel">
        {variant !== "center" && <span className="me-sheet-handle" aria-hidden="true" />}
        <div className="me-dialog-heading">
          <h2 id={titleId}>{title}</h2>
          <button className="me-icon" type="button" aria-label="닫기" onClick={onClose}><X size={20} /></button>
        </div>
        {description && <p className="me-copy">{description}</p>}
        {children}
      </section>
    </dialog>
  );
}
