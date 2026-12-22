import type { CapacitorConfig } from "@capacitor/cli";

// The store apps load the live site (one codebase, every fix ships instantly)
// and add native powers on top: camera, haptics, share, splash, status bar.
const config: CapacitorConfig = {
  appId: "com.snapsolve.homework",
  appName: "Snapsolve",
  webDir: "mobile/www",
  server: {
    url: "https://www.snapsolve.info",
    errorPath: "offline.html",
    allowNavigation: ["www.snapsolve.info", "snapsolve.info", "fitcv-33.vercel.app", "*.supabase.co"],
  },
  appendUserAgent: "SnapsolveApp",
  backgroundColor: "#FAF8F3",
  plugins: {
    SplashScreen: { launchShowDuration: 1200, launchAutoHide: true, backgroundColor: "#FAF8F3", showSpinner: false },
    StatusBar: { style: "LIGHT", backgroundColor: "#FAF8F3", overlaysWebView: false },
  },
  android: { allowMixedContent: false },
  ios: { contentInset: "never", scrollEnabled: true },
};

export default config;
