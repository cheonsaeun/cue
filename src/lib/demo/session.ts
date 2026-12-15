const prefix = "cue-demo:";
const sessionIdKey = prefix + "session";
type ProjectPart = "b-workspace" | "b-editor";
type SessionPart = "a" | "a-projects" | "b-projects" | ProjectPart | `a:${number}` | `${ProjectPart}:${number}`;

export function demoChatPart(number: number): SessionPart {
  return number === 0 ? "a" : `a:${number}`;
}

export function demoProjectPart(part: ProjectPart, number: number): SessionPart {
  return number === 0 ? part : `${part}:${number}`;
}

export function demoSessionId() {
  try {
    return sessionStorage.getItem(sessionIdKey) ?? "";
  } catch {
    return "";
  }
}

export function readDemoSession<T>(part: SessionPart): T | undefined {
  try {
    const stored = sessionStorage.getItem(prefix + part);
    return stored ? JSON.parse(stored) as T : undefined;
  } catch {
    return undefined;
  }
}

export function writeDemoSession(part: SessionPart, value: unknown, session: string) {
  try {
    if (demoSessionId() === session) sessionStorage.setItem(prefix + part, JSON.stringify(value));
  } catch {
    // Continue in memory if browser storage is unavailable.
  }
}

export function removeDemoProject(version: "a" | "b", number: number, session: string) {
  try {
    if (demoSessionId() !== session) return;
    if (version === "a") sessionStorage.removeItem(prefix + demoChatPart(number));
    else {
      sessionStorage.removeItem(prefix + demoProjectPart("b-workspace", number));
      sessionStorage.removeItem(prefix + demoProjectPart("b-editor", number));
    }
  } catch {
    // The project is still removed from the in-memory list.
  }
}

export function resetDemoSession() {
  try {
    sessionStorage.setItem(sessionIdKey, `${Date.now()}-${Math.random()}`);
    for (const key of Object.keys(sessionStorage)) {
      if (key.startsWith(prefix) && key !== sessionIdKey) sessionStorage.removeItem(key);
    }
  } catch {
    // There is no stored demo session to clear.
  }
}
