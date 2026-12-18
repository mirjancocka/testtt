import data from "@/content/subject-examples.json";

// Content of the public subject pages (/chemistry, /physics). The worked examples are
// real Snapsolve output (scripts/solve-subject-examples.mts), answers checked by hand.

export type SubjectId = "chemistry" | "physics";
type Step = { title: string; explanation: string; math?: string };
export type WorkedExample = {
  id: string;
  image: string;
  title: string;
  topic: string;
  problem: string;
  answer: string;
  steps: Step[];
  check: string;
  tip: string;
};

export type Subject = {
  id: SubjectId;
  name: string;
  metaTitle: string;
  metaDescription: string;
  label: string;
  h1: [string, string];
  sub: string;
  topicsTitle: string;
  topics: { t: string; d: string }[];
  faq: { q: string; a: string }[];
  other: SubjectId;
};

// "$$x$$" from the model becomes "$x$" so inline math renders everywhere.
const tidy = (s: string) => (s || "").replace(/\$\$/g, "$");
const clean = (x: WorkedExample): WorkedExample => ({
  ...x,
  problem: tidy(x.problem),
  answer: tidy(x.answer),
  check: tidy(x.check),
  tip: tidy(x.tip),
  steps: x.steps.map((s) => ({ ...s, title: tidy(s.title), explanation: tidy(s.explanation), math: s.math ? s.math.replace(/^\$+|\$+$/g, "") : s.math })),
});
export const examplesFor = (id: SubjectId): WorkedExample[] => ((data as Record<string, WorkedExample[]>)[id] ?? []).map(clean);

export const SUBJECTS: Record<SubjectId, Subject> = {
  chemistry: {
    id: "chemistry",
    name: "Chemistry",
    metaTitle: "Chemistry Solver: AI Chemistry Homework Help, Step by Step",
    metaDescription:
      "Snap a chemistry exercise and get the answer with every step: balancing equations, stoichiometry, moles, molarity, gas laws and pH, explained in plain words.",
    label: "Chemistry homework help",
    h1: ["The chemistry solver", "that shows every step."],
    sub: "Snap any chemistry exercise: balancing equations, stoichiometry, molarity, gas laws, pH. Snapsolve finds the method and explains each step in plain words, units included.",
    topicsTitle: "The chemistry you actually get as homework.",
    topics: [
      { t: "Balancing equations", d: "Combustion, synthesis, redox: atoms counted on both sides, coefficients explained." },
      { t: "Stoichiometry & moles", d: "Grams → moles → grams, with the mole ratio from the balanced equation." },
      { t: "Molarity & solutions", d: "Concentration, dilution (M₁V₁ = M₂V₂), mL to L without losing a zero." },
      { t: "Gas laws", d: "Boyle, Charles, PV = nRT, with temperatures in kelvin every time." },
      { t: "Acids, bases & pH", d: "pH, pOH, [H⁺], strong vs weak, step by step." },
      { t: "Limiting reagent & yield", d: "Which reactant runs out first, theoretical and percent yield." },
      { t: "Empirical & molecular formulas", d: "From percent composition to the formula, ratios rounded the right way." },
      { t: "Thermochemistry", d: "q = mcΔT, enthalpy, Hess's law." },
    ],
    faq: [
      { q: "Can Snapsolve balance chemical equations?", a: "Yes. Snap the unbalanced equation and Snapsolve counts the atoms of each element on both sides, picks the coefficients, and explains why, like the propane example above." },
      { q: "Does it do stoichiometry and mole conversions?", a: "Yes. It writes the balanced equation first, converts grams to moles with the molar mass, uses the mole ratio, and converts back, showing the units at every step." },
      { q: "Can I use it for AP Chemistry or college chemistry?", a: "Yes, from intro chemistry to AP and first-year college: equilibrium, kinetics, thermochemistry and acid–base problems included. Always check your class's rounding and significant-figure rules." },
      { q: "Does it work with handwritten exercises and worksheets?", a: "Yes. It reads printed worksheets, textbook pages and handwriting, including subscripts and arrows. If a photo is too blurry, it tells you what to retake." },
      { q: "Is Snapsolve free for chemistry?", a: "You can try it free: 3 exercises a day, with the method and the first step shown. A plan unlocks every step, the final answer, \"Explain again\" and practice exercises." },
    ],
    other: "physics",
  },
  physics: {
    id: "physics",
    name: "Physics",
    metaTitle: "Physics Solver: AI Physics Homework Help, Step by Step",
    metaDescription:
      "Snap a physics problem and get the answer with every step: kinematics, forces, projectiles, energy, momentum and circuits, explained in plain words.",
    label: "Physics homework help",
    h1: ["The physics solver", "that shows every step."],
    sub: "Snap any physics problem: kinematics, forces, projectiles, energy, circuits. Snapsolve picks the right equation, explains why, and walks you to the answer with the units.",
    topicsTitle: "The physics you actually get as homework.",
    topics: [
      { t: "Kinematics", d: "Distance, velocity, acceleration: which of the 4 equations to use, and why." },
      { t: "Forces & Newton's laws", d: "Free-body diagrams in words, net force, friction, F = ma." },
      { t: "Projectile motion", d: "Horizontal and vertical split cleanly, time of flight first." },
      { t: "Work, energy & power", d: "Kinetic and potential energy, conservation of energy, efficiency." },
      { t: "Momentum & collisions", d: "Elastic and inelastic collisions, impulse." },
      { t: "Circular motion & gravity", d: "Centripetal force, orbits, g on other planets." },
      { t: "Electric circuits", d: "Ohm's law, series and parallel resistors, power." },
      { t: "Waves & optics", d: "v = fλ, reflection, refraction, lenses." },
    ],
    faq: [
      { q: "Can Snapsolve solve physics word problems?", a: "Yes. It lists what is given and what is asked, picks the equation that connects them, and solves step by step with the units, like the three problems above." },
      { q: "Which physics topics does it cover?", a: "High school physics, AP Physics 1 and 2, and intro college physics: kinematics, forces, projectiles, energy, momentum, circular motion, circuits and waves." },
      { q: "Does it explain which formula to use?", a: "Yes, that is the point: each step says why that equation fits (for example, \"starts from rest, so the initial velocity is 0\"), so you can pick it yourself on the test." },
      { q: "Does it work with diagrams?", a: "It reads the text and numbers of the problem, including labels on simple diagrams. For complex diagrams, make sure the key values are written in the photo." },
      { q: "Is Snapsolve free for physics?", a: "You can try it free: 3 problems a day, with the method and the first step shown. A plan unlocks every step, the final answer, \"Explain again\" and practice problems." },
    ],
    other: "chemistry",
  },
};
