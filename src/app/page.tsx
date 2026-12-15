import { ArrowUpRight } from "lucide-react";
import { ResetDemoSession } from "@/components/demo/reset-demo-session";
import "@/components/demo/demo.css";

const versions = [
  { id: "A", description: "채팅 기반 이미지 제작" },
  { id: "B", description: "AI 가이드 기반 이미지 제작" },
] as const;

export default function Home() {
  return (
    <main className="demo-landing">
      <ResetDemoSession />
      <div className="demo-landing-inner">
        <header className="demo-landing-intro">
          <p className="demo-eyebrow">CREATIVE CAPSTONE PROJECT 2026</p>
          <h1>AI Image Creation Experience</h1>
          <p>두 가지 AI 이미지 제작 방식을 경험해 보세요.</p>
        </header>
        <section className="demo-task" aria-labelledby="demo-task-title">
          <p className="demo-eyebrow">Common Task</p>
          <h2 id="demo-task-title">비빔막국수 메뉴 사진 만들기</h2>
          <p>식당 사장님이 되어 메뉴판에 사용할 먹음직스럽고 자연스러운 음식 사진을 만들어 보세요.</p>
        </section>
        <div className="demo-versions">
          {versions.map(({ id, description }) => (
            <a href={`/demo/${id.toLowerCase()}`} className="demo-version" key={id}>
              <strong>Version {id}</strong>
              <span className="demo-version-description">{description}</span>
              <span className="demo-version-cta">{id} 버전 시작하기 <ArrowUpRight size={16} aria-hidden="true" /></span>
            </a>
          ))}
        </div>
        <p className="demo-disclosure">두 버전은 준비된 이미지로 동작하는 시연용 프로토타입입니다. Version A는 실제 OpenAI 서비스와 연결되어 있지 않습니다.</p>
      </div>
    </main>
  );
}
