"use client";
// Inside the iPhone / Android app (Capacitor) the same web code gets native powers.
// On the website every helper here is a no-op, so nothing changes there.
import { Capacitor } from "@capacitor/core";

export const isNative = () => Capacitor.isNativePlatform();
export const platform = () => Capacitor.getPlatform(); // "ios" | "android" | "web"

/** Native camera sheet ("Take photo" / "Choose from library"). Returns null if cancelled. */
export async function nativePhoto(): Promise<File | null> {
  const { Camera, CameraResultType, CameraSource } = await import("@capacitor/camera");
  try {
    const p = await Camera.getPhoto({
      source: CameraSource.Prompt,
      resultType: CameraResultType.Uri,
      quality: 82,
      width: 1800,
      correctOrientation: true,
      promptLabelHeader: "Snap your exercise",
      promptLabelPhoto: "Choose from library",
      promptLabelPicture: "Take a photo",
    });
    if (!p.webPath) return null;
    const blob = await (await fetch(p.webPath)).blob();
    return new File([blob], `exercise.${p.format || "jpg"}`, { type: blob.type || "image/jpeg" });
  } catch {
    return null; // user cancelled or refused the camera
  }
}

export async function haptic(kind: "light" | "success" = "light") {
  if (!isNative()) return;
  const { Haptics, ImpactStyle, NotificationType } = await import("@capacitor/haptics");
  if (kind === "success") await Haptics.notification({ type: NotificationType.Success }).catch(() => null);
  else await Haptics.impact({ style: ImpactStyle.Light }).catch(() => null);
}

/**
 * Store apps can't sell the subscription inside the app with an outside checkout,
 * so the app opens the website, already logged in through a one-time link,
 * on the plans page with the chosen plan selected.
 */
export async function checkoutInBrowser(planName: string, period: "month" | "year"): Promise<boolean> {
  const r = await fetch("/api/app/handoff", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ plan: planName, period }),
  }).catch(() => null);
  const d = r?.ok ? await r.json().catch(() => null) : null;
  if (!d?.url) return false;
  const { Browser } = await import("@capacitor/browser");
  await Browser.open({ url: d.url, presentationStyle: "popover" });
  return true;
}

/** Runs `fn` every time the app comes back to the front (e.g. after paying in the browser). */
export async function onResume(fn: () => void): Promise<() => void> {
  if (!isNative()) return () => {};
  const { App } = await import("@capacitor/app");
  const { Browser } = await import("@capacitor/browser");
  const a = await App.addListener("resume", fn);
  const b = await Browser.addListener("browserFinished", fn);
  return () => {
    a.remove();
    b.remove();
  };
}
