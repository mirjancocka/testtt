import fs from "node:fs";
import path from "node:path";

// The public pages, read from the app/ folder: every static page.tsx, unless it or one of its layouts says
// `index: false` (sign-in, the app, account, checkout…). Used by sitemap.xml, so a new public page gets in by itself.
const APP = path.join(process.cwd(), "app");
const SKIP = new Set(["api", "auth"]);

const read = (f: string) => (fs.existsSync(f) ? fs.readFileSync(f, "utf8") : "");
const noindex = (src: string) => /index:\s*false/.test(src);
const pageFile = (dir: string) => ["page.tsx", "page.ts", "page.jsx", "page.js", "page.mdx"].map((f) => path.join(dir, f)).find(fs.existsSync);

export function publicRoutes(dir = APP, route = "", hidden = false): string[] {
  const layout = ["layout.tsx", "layout.ts", "layout.jsx", "layout.js"].map((f) => read(path.join(dir, f))).join("\n");
  const blocked = hidden || noindex(layout);
  const out: string[] = [];
  const page = pageFile(dir);
  if (page && !blocked && !noindex(read(page))) out.push(route || "/");
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (!e.isDirectory()) continue;
    const n = e.name;
    // Dynamic ([id]), private (_x), parallel (@x) and API folders have no fixed public URL.
    if (n.startsWith("[") || n.startsWith("_") || n.startsWith("@") || SKIP.has(n)) continue;
    const seg = n.startsWith("(") && n.endsWith(")") ? "" : `/${n}`; // (group) folders add no segment
    out.push(...publicRoutes(path.join(dir, n), route + seg, blocked));
  }
  return out;
}

