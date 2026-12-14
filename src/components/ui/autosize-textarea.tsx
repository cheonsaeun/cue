"use client";

import { useLayoutEffect, useRef, type ComponentPropsWithoutRef } from "react";

type Props = Omit<ComponentPropsWithoutRef<"textarea">, "rows">;

function fitText(textarea: HTMLTextAreaElement) {
  if (!textarea.value) {
    textarea.style.height = "";
    return;
  }
  textarea.style.height = "0px";
  const borderHeight = textarea.offsetHeight - textarea.clientHeight;
  textarea.style.height = `${textarea.scrollHeight + borderHeight}px`;
}

export function AutosizeTextarea({ value, style, ...props }: Props) {
  const ref = useRef<HTMLTextAreaElement>(null);

  useLayoutEffect(() => {
    if (ref.current) fitText(ref.current);
  }, [value]);

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;

    let width = element.getBoundingClientRect().width;
    const observer = new ResizeObserver(([entry]) => {
      const nextWidth = entry.borderBoxSize?.[0]?.inlineSize ?? element.getBoundingClientRect().width;
      if (nextWidth === width) return;
      width = nextWidth;
      fitText(element);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return <textarea {...props} ref={ref} rows={1} value={value} style={{ ...style, overflowY: "hidden", resize: "none" }} />;
}
