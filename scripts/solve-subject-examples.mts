// Solves the subject-page example photos with the real engine (lib/ai.ts) and saves
// the results to content/subject-examples.json (shown on /chemistry and /physics).
// run: NODE_USE_ENV_PROXY=1 npx tsx --conditions=react-server --env-file=.env.local scripts/solve-subject-examples.mts
import { readFile, writeFile } from "node:fs/promises";
import { solveImage } from "../lib/ai.ts";

const EXAMPLES = [
  ["chemistry", "balance", "public/examples/chemistry.jpg"],
  ["chemistry", "stoichiometry", "public/examples/subjects/stoichiometry.jpg"],
  ["chemistry", "molarity", "public/examples/subjects/molarity.jpg"],
  ["physics", "kinematics", "public/examples/physics.jpg"],
  ["physics", "newton", "public/examples/subjects/newton.jpg"],
  ["physics", "projectile", "public/examples/subjects/projectile.jpg"],
] as const;

const out: Record<string, unknown[]> = { chemistry: [], physics: [] };
for (const [subject, id, file] of EXAMPLES) {
  const t0 = Date.now();
  // the free Gemini key allows only a few requests a minute: wait and retry
  let sol;
  for (let i = 0; i < 6 && !sol; i++) {
    try {
      sol = await solveImage(await readFile(file), "image/jpeg", { grade: "9-12", style: "detailed", need: "understand" });
    } catch {
      console.log("  busy, retrying in 30 s");
      await new Promise((r) => setTimeout(r, 30000));
    }
  }
  if (!sol) throw new Error(`could not solve ${id}`);
  console.log(subject, id, `${Date.now() - t0} ms`, sol.title, "→", sol.answer);
  out[subject].push({ id, image: "/" + file.replace(/^public\//, ""), ...sol });
}
await writeFile("content/subject-examples.json", JSON.stringify(out, null, 2) + "\n");
console.log("saved content/subject-examples.json");
