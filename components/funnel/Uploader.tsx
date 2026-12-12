"use client";
import { haptic, isNative, nativePhoto } from "@/lib/native";
import { Camera, FlaskConical, ImageUp, Sigma, Gauge } from "lucide-react";
import { useRef, useState } from "react";
import { cn } from "@/lib/utils";

export const EXAMPLES = [
  { id: "algebra", label: "Algebra", icon: Sigma },
  { id: "chemistry", label: "Chemistry", icon: FlaskConical },
  { id: "physics", label: "Physics", icon: Gauge },
] as const;

// Shrinks big phone photos before upload (faster, cheaper). Falls back to the original file.
export async function shrink(file: File): Promise<Blob> {
  if (!file.type.startsWith("image/") || /hei[cf]/.test(file.type)) return file;
  try {
    const bmp = await createImageBitmap(file);
    const max = 1600;
    const s = Math.min(1, max / Math.max(bmp.width, bmp.height));
    if (s === 1 && file.size < 1.5e6) return file;
    const c = document.createElement("canvas");
    c.width = Math.round(bmp.width * s);
    c.height = Math.round(bmp.height * s);
    c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
    const blob: Blob | null = await new Promise((r) => c.toBlob(r, "image/jpeg", 0.86));
    return blob ?? file;
  } catch {
    return file;
  }
}

export function Uploader({
  onFile,
  onExample,
  compact,
  disabled,
}: {
  onFile: (f: File) => void;
  onExample: (id: string) => void;
  compact?: boolean;
  disabled?: boolean;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);

  // Store app: the native camera sheet. Website: the file input (camera on phones).
  async function pick() {
    if (isNative()) {
      haptic();
      const f = await nativePhoto();
      if (f) onFile(f);
      return;
    }
    input.current?.click();
  }

  return (
    <div className="w-full">
      <div
        role="button"
        tabIndex={0}
        data-testid="dropzone"
        onClick={() => !disabled && pick()}
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && pick()}
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          const f = e.dataTransfer.files?.[0];
          if (f) onFile(f);
        }}
        className={cn(
          "notebook group relative cursor-pointer overflow-hidden rounded-[22px] border-2 border-dashed transition-all duration-300",
          over ? "scale-[1.01] border-indigo bg-indigo-soft" : "border-ink/15 hover:border-ink/35",
          compact ? "px-6 py-8 pl-12" : "px-6 py-10 pl-12 sm:py-14",
        )}
      >
        {/* scan-frame corners */}
        {["left-3 top-3 border-l-2 border-t-2 rounded-tl-lg", "right-3 top-3 border-r-2 border-t-2 rounded-tr-lg", "left-3 bottom-3 border-l-2 border-b-2 rounded-bl-lg", "right-3 bottom-3 border-r-2 border-b-2 rounded-br-lg"].map((c) => (
          <span key={c} className={cn("absolute h-6 w-6 border-indigo/70 transition-all duration-300 group-hover:scale-110", c)} />
        ))}
        <div className="relative flex flex-col items-center text-center">
          <span className="grid h-16 w-16 place-items-center rounded-2xl bg-ink text-paper shadow-[0_10px_30px_-10px_rgba(17,17,17,.6)] transition-transform duration-300 group-hover:-rotate-3 group-hover:scale-105">
            <Camera className="h-7 w-7" />
          </span>
          <p className="mt-4 text-[20px] font-bold tracking-[-0.02em] sm:text-[22px]">Snap your exercise</p>
          <p className="mt-1 text-[15px] text-muted">
            <span className="sm:hidden">Take a photo or pick one</span>
            <span className="hidden sm:inline">Drop a photo here, or click to pick one</span>
          </p>
          <span className="mt-4 inline-flex items-center gap-2 rounded-full bg-card px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-muted ring-1 ring-rule">
            <ImageUp className="h-3.5 w-3.5" /> JPG · PNG · HEIC
          </span>
        </div>
        <input
          ref={input}
          type="file"
          accept="image/*"
          capture="environment"
          className="sr-only"
          aria-label="Photo of your exercise"
          tabIndex={-1}
          data-testid="file-input"
          onChange={(e) => {
            const f = e.target.files?.[0];
            e.target.value = "";
            if (f) onFile(f);
          }}
        />
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
        <span className="text-[14px] text-muted">No photo handy? Try one:</span>
        {EXAMPLES.map((x) => (
          <button
            key={x.id}
            disabled={disabled}
            data-testid={`example-${x.id}`}
            onClick={() => onExample(x.id)}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-rule bg-card px-3.5 text-[14px] font-semibold transition hover:-translate-y-0.5 hover:border-ink/30 active:scale-95"
          >
            <x.icon className="h-4 w-4 text-indigo" />
            {x.label}
          </button>
        ))}
      </div>
    </div>
  );
}
