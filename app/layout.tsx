import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, JetBrains_Mono, Kalam } from "next/font/google";
import "./globals.css";
import { MotionProvider } from "@/components/ui/MotionProvider";

// "optional": the title paints once, in its final font or the metric-matched fallback; no late re-paint (LCP).
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta", display: "optional" });
const jetbrains = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains", display: "swap", preload: false, weight: ["400", "500"] });
const kalam = Kalam({ subsets: ["latin"], variable: "--font-kalam", display: "swap", preload: false, weight: ["400", "700"] });

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: { default: "Snapsolve: AI Homework Helper & Photo Math Solver with Steps", template: "%s · Snapsolve" },
  description: "Snap your homework: Snapsolve's AI homework helper solves math, chemistry and physics from a photo, with every step explained in plain words.",
  keywords: ["ai homework helper", "photo math solver", "math solver with steps", "homework scanner", "chemistry solver", "physics solver"],
  applicationName: "Snapsolve",
  appleWebApp: { capable: true, title: "Snapsolve", statusBarStyle: "default" },
  openGraph: { type: "website", siteName: "Snapsolve" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#faf8f3" },
    { media: "(prefers-color-scheme: dark)", color: "#0f0f13" },
  ],
};

const themeScript = `try{var t=localStorage.getItem("ss_theme");if(t==="dark"||(!t&&false))document.documentElement.classList.add("dark")}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${jakarta.variable} ${jetbrains.variable} ${kalam.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-dvh">
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
