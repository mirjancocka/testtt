"use client";

/*
 * Signature field: draw with mouse, finger or pen on a canvas. The result is
 * put into a hidden input as a PNG data URL. People who cannot draw (keyboard,
 * screen reader) can switch to "use my typed name", which renders the name in
 * a handwriting-like style into the same PNG format.
 */
import { useCallback, useEffect, useRef, useState } from "react";

const HEIGHT = 180;
const INK = "#2b2119";

export function SignaturePad({ name, typedName, inputName = "signature" }: { name?: string; typedName: string; inputName?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const last = useRef<{ x: number; y: number } | null>(null);
  const [mode, setMode] = useState<"drawn" | "typed">("drawn");
  const [hasInk, setHasInk] = useState(false);
  const [dataUrl, setDataUrl] = useState("");

  const setup = useCallback(() => {
    const c = canvasRef.current;
    if (!c) return;
    const ratio = Math.max(1, Math.min(window.devicePixelRatio || 1, 3));
    const w = c.clientWidth;
    c.width = Math.round(w * ratio);
    c.height = Math.round(HEIGHT * ratio);
    const ctx = c.getContext("2d")!;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = INK;
    ctx.fillStyle = INK;
    ctx.lineWidth = 2.4;
    setHasInk(false);
    setDataUrl("");
  }, []);

  useEffect(() => {
    if (mode !== "drawn") return;
    setup();
    // resizing clears the canvas (the bitmap is rebuilt), so start over
    let w = canvasRef.current?.clientWidth;
    const onResize = () => {
      if (canvasRef.current && canvasRef.current.clientWidth !== w) {
        w = canvasRef.current.clientWidth;
        setup();
      }
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [mode, setup]);

  // typed mode: render the name in a script-like style
  useEffect(() => {
    if (mode !== "typed") return;
    const n = typedName.trim();
    if (n.length < 2) {
      setDataUrl("");
      return;
    }
    const c = document.createElement("canvas");
    c.width = 900;
    c.height = 240;
    const ctx = c.getContext("2d")!;
    let size = 96;
    const font = (s: number) => `italic 500 ${s}px "Fraunces Variable", Georgia, serif`;
    ctx.font = font(size);
    while (ctx.measureText(n).width > 820 && size > 30) ctx.font = font((size -= 4));
    ctx.fillStyle = INK;
    ctx.textBaseline = "middle";
    ctx.fillText(n, 40, 125);
    setDataUrl(c.toDataURL("image/png"));
  }, [mode, typedName]);

  function point(e: React.PointerEvent<HTMLCanvasElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }

  function down(e: React.PointerEvent<HTMLCanvasElement>) {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    drawing.current = true;
    const p = point(e);
    last.current = p;
    const ctx = e.currentTarget.getContext("2d")!;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 1.2, 0, Math.PI * 2);
    ctx.fill();
  }

  function move(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!drawing.current || !last.current) return;
    const ctx = e.currentTarget.getContext("2d")!;
    const events = e.nativeEvent.getCoalescedEvents?.() ?? [e.nativeEvent];
    const r = e.currentTarget.getBoundingClientRect();
    ctx.beginPath();
    ctx.moveTo(last.current.x, last.current.y);
    for (const ev of events) {
      const p = { x: ev.clientX - r.left, y: ev.clientY - r.top };
      ctx.lineTo(p.x, p.y);
      last.current = p;
    }
    ctx.stroke();
    if (!hasInk) setHasInk(true);
  }

  function up() {
    if (!drawing.current) return;
    drawing.current = false;
    last.current = null;
    if (canvasRef.current) {
      setHasInk(true);
      setDataUrl(trimmedPng(canvasRef.current));
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <span id="signature-label" className="field-label mb-0">Unterschrift</span>
        <button
          type="button"
          className="text-sm font-medium text-terracotta underline underline-offset-4"
          onClick={() => setMode(mode === "drawn" ? "typed" : "drawn")}
        >
          {mode === "drawn" ? "Stattdessen Namen als Unterschrift verwenden" : "Lieber von Hand unterschreiben"}
        </button>
      </div>
      <input type="hidden" name={inputName} value={dataUrl} />
      <input type="hidden" name={`${inputName}Kind`} value={mode} />
      {mode === "drawn" ? (
        <div className="relative mt-2">
          <canvas
            ref={canvasRef}
            role="img"
            aria-labelledby="signature-label"
            aria-describedby="signature-hint"
            data-testid="signature-canvas"
            className="block w-full cursor-crosshair touch-none rounded-xl border-2 border-dashed border-sand bg-white"
            style={{ height: HEIGHT }}
            onPointerDown={down}
            onPointerMove={move}
            onPointerUp={up}
            onPointerCancel={up}
            onPointerLeave={up}
          />
          <span aria-hidden="true" className="pointer-events-none absolute inset-x-6 bottom-10 border-b border-ink/30" />
          {!hasInk && <span aria-hidden="true" className="pointer-events-none absolute inset-0 grid place-items-center text-ink-soft/70">Hier mit Maus oder Finger unterschreiben</span>}
          <div className="mt-2 flex items-center justify-between gap-3">
            <p id="signature-hint" className="field-hint mt-0">{name ? `${name}, ` : ""}{new Date().toLocaleDateString("de-DE")}</p>
            {hasInk && (
              <button type="button" className="text-sm font-medium text-ink-soft underline underline-offset-4" onClick={setup}>
                Unterschrift löschen
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="mt-2 rounded-xl border-2 border-dashed border-sand bg-white px-5 py-4" aria-live="polite">
          {typedName.trim().length >= 2 ? (
            <p className="font-display text-4xl italic text-ink" data-testid="signature-typed">{typedName.trim()}</p>
          ) : (
            <p className="text-ink-soft">Bitte oben Ihren Namen eingeben.</p>
          )}
          <p className="field-hint">Ihr eingegebener Name gilt als Unterschrift.</p>
        </div>
      )}
    </div>
  );
}

/** PNG of the inked area only, with a small margin – keeps the stored image small. */
function trimmedPng(c: HTMLCanvasElement): string {
  const ctx = c.getContext("2d")!;
  const { width, height } = c;
  const data = ctx.getImageData(0, 0, width, height).data;
  let minX = width, minY = height, maxX = -1, maxY = -1;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (data[(y * width + x) * 4 + 3] > 0) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX < 0) return "";
  const pad = 12;
  minX = Math.max(0, minX - pad);
  minY = Math.max(0, minY - pad);
  maxX = Math.min(width - 1, maxX + pad);
  maxY = Math.min(height - 1, maxY + pad);
  const out = document.createElement("canvas");
  // cap the stored resolution
  const scale = Math.min(1, 900 / (maxX - minX + 1));
  out.width = Math.round((maxX - minX + 1) * scale);
  out.height = Math.round((maxY - minY + 1) * scale);
  out.getContext("2d")!.drawImage(c, minX, minY, maxX - minX + 1, maxY - minY + 1, 0, 0, out.width, out.height);
  return out.toDataURL("image/png");
}
