"use client";

import { ArrowLeft } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { demoSessionId } from "@/lib/demo/session";
import "./demo.css";

export function DemoFrame({ version, children }: { version: "A" | "B"; children: ReactNode }) {
  const [visit, setVisit] = useState(0);

  useEffect(() => {
    let session = demoSessionId();
    function restore(event: PageTransitionEvent) {
      if (!event.persisted) return;
      const next = demoSessionId();
      if (next === session) return;
      session = next;
      setVisit((current) => current + 1);
    }
    window.addEventListener("pageshow", restore);
    return () => window.removeEventListener("pageshow", restore);
  }, []);

  return (
    <div className={`demo-site ${version === "B" ? "demo-site-light" : ""}`}>
      <div className="demo-device">
        <nav className="demo-bar" aria-label="데모 내비게이션">
          <a href="/"><ArrowLeft size={15} aria-hidden="true" /> Demo Home</a>
          <span>Version {version}</span>
        </nav>
        <div className="demo-content" key={visit}>{children}</div>
      </div>
    </div>
  );
}
