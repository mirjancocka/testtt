"use client";
import { useState } from "react";

/** Read-only text field with a copy button (used for the private calendar link). */
export function CopyField({ id, label, value }: { id: string; label: string; value: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div>
      <label htmlFor={id} className="field-label">{label}</label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input id={id} readOnly value={value} className="input flex-1 font-mono text-sm" onFocus={(e) => e.currentTarget.select()} />
        <button
          type="button"
          className="btn btn-secondary shrink-0 !min-h-11 !py-2.5"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(value);
            } catch {
              (document.getElementById(id) as HTMLInputElement | null)?.select();
              document.execCommand?.("copy");
            }
            setCopied(true);
            setTimeout(() => setCopied(false), 2500);
          }}
        >
          {copied ? "Kopiert ✓" : "Link kopieren"}
        </button>
      </div>
      <p className="sr-only" aria-live="polite">{copied ? "Link kopiert" : ""}</p>
    </div>
  );
}
