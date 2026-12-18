"use client";
import katex from "katex";
import { useMemo } from "react";
import { cn } from "@/lib/utils";

function render(tex: string, display = false) {
  try {
    return katex.renderToString(tex, { throwOnError: false, displayMode: display, strict: "ignore", output: "html" });
  } catch {
    return tex.replace(/[<>&]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;" })[c]!);
  }
}
const esc = (s: string) => s.replace(/[<>&]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;" })[c]!);

// Text with inline LaTeX between $...$; **bold** supported.
export function MathText({ text, className, as: Tag = "span" }: { text: string; className?: string; as?: "span" | "p" | "div" }) {
  const html = useMemo(() => {
    const parts = (text || "").split(/(\$[^$]+\$)/g);
    return parts
      .map((p) =>
        p.startsWith("$") && p.endsWith("$") && p.length > 2
          ? render(p.slice(1, -1))
          : esc(p).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>"),
      )
      .join("");
  }, [text]);
  return <Tag className={className} dangerouslySetInnerHTML={{ __html: html }} />;
}

export function MathBlock({ tex, className }: { tex: string; className?: string }) {
  const html = useMemo(() => render(tex.replace(/^\$+|\$+$/g, ""), true), [tex]);
  return <div className={cn("overflow-x-auto no-scrollbar", className)} dangerouslySetInnerHTML={{ __html: html }} />;
}
