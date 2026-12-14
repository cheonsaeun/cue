"use client";

import { ArrowBigUp, CornerDownLeft, Delete, Globe2 } from "lucide-react";
import "./demo-keyboard.css";

const rows = [
  ["ㅂ", "ㅈ", "ㄷ", "ㄱ", "ㅅ", "ㅛ", "ㅕ", "ㅑ", "ㅐ", "ㅔ"],
  ["ㅁ", "ㄴ", "ㅇ", "ㄹ", "ㅎ", "ㅗ", "ㅓ", "ㅏ", "ㅣ"],
  ["ㅋ", "ㅌ", "ㅊ", "ㅍ", "ㅠ", "ㅜ", "ㅡ"],
];

export function DemoKeyboard({ onType, onClose, inputLabel = "가상 키보드로 예시 프롬프트 입력" }: { onType: () => void; onClose: () => void; inputLabel?: string }) {
  return <div className="me-demo-keyboard">
    <button type="button" className="me-keyboard-keys" onClick={onType} aria-label={inputLabel}>
      {rows.map((row, index) => <span className="me-key-row" key={row[0]} aria-hidden="true">
        {index === 2 && <b className="me-key-control"><ArrowBigUp size={14} /></b>}
        {row.map((key) => <b key={key}>{key}</b>)}
        {index === 2 && <b className="me-key-control"><Delete size={14} /></b>}
      </span>)}
      <span className="me-key-row" aria-hidden="true"><b className="me-key-control">123</b><b className="me-key-control"><Globe2 size={14} /></b><b className="me-key-space">한국어</b><b className="me-key-control"><CornerDownLeft size={14} /></b></span>
    </button>
    <button className="me-link me-keyboard-close" type="button" onClick={onClose}>키보드 닫기</button>
  </div>;
}
