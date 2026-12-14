import Link from "next/link";
import { ArrowUpRight, Aperture, ImageIcon, MessageSquare } from "lucide-react";

export default function Home() {
  return (
    <main className="launcher">
      <div className="launcher-mark"><Aperture size={28} /></div>
      <div className="eyebrow">CREATIVE CAPSTONE DESIGN PROJECT</div>
      <h1>Guided Creative<br />Workspace</h1>
      <p>비빔막국수 메뉴 사진을 만들고, 이미지 위에서 수정 방향을 탐색하는 AI 창작 도구 프로토타입입니다. 사전 제작된 이미지와 응답을 사용합니다.</p>
      <div className="launcher-options">
        <Link href="/demo/workspace"><ImageIcon /><span><strong>모바일 이미지 편집기</strong><small>시작 또는 이어서 작업</small></span><ArrowUpRight size={18} /></Link>
        <div className="launcher-soon"><MessageSquare /><span><strong>대화형 비교 데모</strong><small>후속 구현 예정</small></span></div>
      </div>
    </main>
  );
}
