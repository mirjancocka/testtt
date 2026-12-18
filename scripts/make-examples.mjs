// Renders the 3 bundled example exercises as notebook-photo PNGs.
import { chromium } from "playwright";
const ex = [
  ["algebra", "Algebra 2 · HW 4.3", "#7", "Solve for x:", "2x² − 5x − 3 = 0"],
  ["chemistry", "Chemistry · Unit 5", "#3", "Balance the equation:", "C₃H₈ + O₂ → CO₂ + H₂O"],
  ["physics", "Physics · Kinematics", "#12", "A car starts from rest and speeds up at 3 m/s² for 8 s.", "How far does it travel?"],
  // subject pages (/chemistry, /physics)
  ["subjects/stoichiometry", "Chemistry · Unit 6", "#5", "4.0 g of H₂ reacts with excess O₂.", "How many grams of H₂O form?"],
  ["subjects/molarity", "Chemistry · Solutions", "#9", "29.2 g of NaCl is dissolved to make 500 mL.", "What is the molarity?"],
  ["subjects/newton", "Physics · Forces", "#4", "A 10 kg box is pushed with 50 N. Friction is 20 N.", "Find its acceleration."],
  ["subjects/projectile", "Physics · Projectiles", "#8", "A ball is thrown horizontally at 12 m/s off a 20 m cliff.", "How far from the base does it land?"],
];
const only = process.argv[2]; // e.g. "subjects/" to render only those
const b = await chromium.launch({ executablePath: process.env.PW_CHROME || "/opt/pw-browsers/chromium" });
const p = await b.newPage({ viewport: { width: 900, height: 620 }, deviceScaleFactor: 1 });
for (const [id, head, num, q1, q2] of ex.filter((e) => !only || e[0].startsWith(only))) {
  await p.setContent(`<html><head><link href="https://fonts.googleapis.com/css2?family=Kalam:wght@400;700&display=swap" rel="stylesheet">
  <style>body{margin:0;background:#cfc8b8}
  .pg{position:absolute;inset:26px 34px;transform:rotate(-1.4deg);background:#fdfcf7;
  background-image:repeating-linear-gradient(#fdfcf7 0 39px,#b9cde6 39px 40px);box-shadow:0 18px 40px rgba(0,0,0,.25);
  font-family:Kalam,cursive;color:#1f2a44;padding:34px 40px 0 110px}
  .pg:before{content:"";position:absolute;left:84px;top:0;bottom:0;width:2px;background:#e8a3a3}
  .h{font-size:24px;color:#556;line-height:40px}.q{font-size:34px;line-height:80px}.n{font-weight:700;margin-right:14px}
  .big{font-size:46px;font-weight:700;line-height:80px}</style></head>
  <body><div class=pg><div class=h>${head}</div><div class=q><span class=n>${num}</span>${q1}</div><div class=big>${q2}</div></div></body></html>`);
  await p.waitForTimeout(1200);
  await p.screenshot({ path: `public/examples/${id}.jpg`, type: "jpeg", quality: 82 });
}
await b.close();
