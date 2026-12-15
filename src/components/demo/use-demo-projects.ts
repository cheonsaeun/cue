"use client";

import { useCallback, useEffect, useState } from "react";
import { demoProjectPart, demoSessionId, readDemoSession, removeDemoProject, writeDemoSession } from "@/lib/demo/session";


type Projects = { active: number; next: number; completed: number[]; hiddenExamples: string[] };
type PreviousProjects = Omit<Projects, "completed"> & { numbers: number[] };
const initialProjects: Projects = { active: 0, next: 1, completed: [], hiddenExamples: [] };

function projectTitle(number: number) {
  return number === 0 ? "비빔막국수 메뉴 사진" : `비빔막국수 메뉴 사진 (${number})`;
}

function restoreProjects(part: "a-projects" | "b-projects"): Projects {
  const stored = readDemoSession<Projects | PreviousProjects>(part);
  if (!stored) return initialProjects;
  if ("completed" in stored) return stored;

  const completed = [...stored.numbers].reverse().filter((number) =>
    readDemoSession<{ versions: unknown[] }>(demoProjectPart("b-workspace", number))?.versions.length,
  );
  const next = stored.active === stored.next - 1 && !completed.includes(stored.active) ? stored.active : stored.next;
  return { active: stored.active, next: Math.max(1, next), completed, hiddenExamples: stored.hiddenExamples };
}

export function useDemoProjects(version: "a" | "b") {
  const part = version === "a" ? "a-projects" : "b-projects";
  const [projects, setProjects] = useState(initialProjects);
  const [session, setSession] = useState<string>();

  useEffect(() => {
    setProjects(restoreProjects(part));
    setSession(demoSessionId());
  }, [part]);

  useEffect(() => {
    if (session !== undefined) writeDemoSession(part, projects, session);
  }, [part, projects, session]);

  const recordProject = useCallback((number: number, hasImages: boolean) => {
    setProjects((current) => {
      if (current.active !== number || hasImages === current.completed.includes(number)) return current;
      return hasImages
        ? { ...current, next: Math.max(current.next, number + 1), completed: [number, ...current.completed] }
        : { ...current, completed: current.completed.filter((entry) => entry !== number) };
    });
  }, []);

  if (session === undefined) return undefined;

  return {
    number: projects.active,
    title: projectTitle(projects.active),
    projects: projects.completed.map((number) => ({ id: String(number), title: projectTitle(number) })),
    hiddenExamples: projects.hiddenExamples,
    onRecordState: recordProject,
    onCreate: () => setProjects((current) => current.completed.includes(current.active)
      ? { ...current, active: current.next }
      : current),
    onSelect: (id: string) => {
      const number = Number(id);
      setProjects((current) => number !== current.active && current.completed.includes(number)
        ? { ...current, active: number }
        : current);
    },
    onDelete: (id: string) => {
      const number = Number(id);
      removeDemoProject(version, number, session);
      setProjects((current) => {
        const remaining = current.completed.filter((entry) => entry !== number);
        return {
          ...current,
          active: number === current.active ? remaining[0] ?? current.next : current.active,
          completed: remaining,
        };
      });
    },
    onHideExample: (title: string) => setProjects((current) => ({ ...current, hiddenExamples: [...current.hiddenExamples, title] })),
  };
}
