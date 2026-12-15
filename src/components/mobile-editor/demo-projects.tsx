"use client";

import { useDemoProjects } from "@/components/demo/use-demo-projects";
import { MobileEditor } from "./mobile-editor";

export function DemoProjects() {
  const project = useDemoProjects("b");
  if (!project) return <div className="me-loading" role="status">작업을 불러오는 중</div>;
  return <MobileEditor key={project.number} demoProject={project} />;
}
