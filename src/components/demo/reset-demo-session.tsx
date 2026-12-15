"use client";

import { useEffect } from "react";
import { resetDemoSession } from "@/lib/demo/session";

export function ResetDemoSession() {
  useEffect(() => {
    resetDemoSession();
    function onRestore(event: PageTransitionEvent) {
      if (event.persisted) resetDemoSession();
    }
    window.addEventListener("pageshow", onRestore);
    return () => window.removeEventListener("pageshow", onRestore);
  }, []);

  return null;
}
