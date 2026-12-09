import "server-only";

// The only file that talks to the AI. Google Gemini, newest Flash model.
// Newest Flash first; when Google answers 503/429 (overloaded), fall back to the next one.
const MODELS = [process.env.GEMINI_MODEL || "gemini-3.8-flash", "gemini-3.5-flash", "gemini-3.5-flash-lite"];
const URL_BASE = "https://generativelanguage.googleapis.com/v1beta/models";

export type Step = { title: string; explanation: string; math?: string };
export type Solution = {
  readable: boolean;
  subject: string; // Algebra, Geometry, Calculus, Chemistry, Physics, Biology, Statistics, English, History, Other
  topic: string; // "Solving a quadratic equation"
  title: string; // short title of the exercise
  problem: string; // the exercise as read, LaTeX allowed between $...$
  answer: string; // final answer, LaTeX allowed between $...$
  steps: Step[];
  check: string; // how to check the answer
  tip: string; // one tip for the test
};
export type Practice = { problem: string; hint: string; answer: string; steps: Step[] };

const stepSchema = {
  type: "OBJECT",
  properties: {
    title: { type: "STRING" },
    explanation: { type: "STRING" },
    math: { type: "STRING" },
  },
  required: ["title", "explanation"],
};

const solutionSchema = {
  type: "OBJECT",
  properties: {
    readable: { type: "BOOLEAN" },
    subject: { type: "STRING" },
    topic: { type: "STRING" },
    title: { type: "STRING" },
    problem: { type: "STRING" },
    answer: { type: "STRING" },
    steps: { type: "ARRAY", items: stepSchema },
    check: { type: "STRING" },
    tip: { type: "STRING" },
  },
  required: ["readable", "subject", "topic", "title", "problem", "answer", "steps", "check", "tip"],
};

const practiceSchema = {
  type: "OBJECT",
  properties: {
    problem: { type: "STRING" },
    hint: { type: "STRING" },
    answer: { type: "STRING" },
    steps: { type: "ARRAY", items: stepSchema },
  },
  required: ["problem", "hint", "answer", "steps"],
};

export type Profile = { grade?: string; need?: string; style?: string };

function profileLine(p?: Profile) {
  if (!p) return "";
  const parts = [];
  if (p.grade) parts.push(`The student is in ${p.grade}.`);
  if (p.need === "test") parts.push("They are studying for a test: highlight the method they must remember.");
  if (p.need === "check") parts.push("They want to check their own work: make the final answer and the check very clear.");
  if (p.need === "understand") parts.push("They want to really understand: explain the why of each step.");
  if (p.style === "short") parts.push("Keep each explanation to one or two short sentences.");
  if (p.style === "detailed") parts.push("Give detailed explanations with the reasoning behind each move.");
  return parts.join(" ");
}

const RULES = `You are Snapsolve, a patient tutor for US high-school and college students.
Write in plain American English a 12-year-old understands. Be kind, never judgmental.
Math: ALL math (in problem, answer, titles, explanations) is LaTeX between single dollar signs ($2x^2-5x-3=0$), never plain-text math like x^2 or ×; the "math" field of a step is pure LaTeX with no dollar signs (the key line of that step), or empty.
Each step: a short title (3-6 words), an explanation (1-3 sentences) that says WHAT you do and WHY.
Use 3 to 8 steps. Never skip a step a student would get stuck on. Get the answer right: double-check arithmetic.`;

async function call(parts: unknown[], schema: unknown, timeoutMs = 52000): Promise<unknown> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("GEMINI_API_KEY missing");
  const body = {
    contents: [{ role: "user", parts }],
    generationConfig: {
      responseMimeType: "application/json",
      responseSchema: schema,
      temperature: 0.2,
      thinkingConfig: { thinkingLevel: "low" },
    },
  };
  const started = Date.now();
  const attempt = async (model: string, cap: number, signal?: AbortSignal) => {
    const t0 = Date.now();
    try {
      const res = await fetch(`${URL_BASE}/${model}:generateContent`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify(body),
        signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(cap)]) : AbortSignal.timeout(cap),
      });
      if (!res.ok) throw new Error(`Gemini ${res.status}: ${(await res.text()).slice(0, 200)}`);
      const data = await res.json();
      const text: string | undefined = data?.candidates?.[0]?.content?.parts
        ?.filter((p: { text?: string; thought?: boolean }) => p.text && !p.thought)
        .map((p: { text: string }) => p.text)
        .join("");
      if (!text) throw new Error("Gemini returned no text");
      const out = JSON.parse(text);
      console.log(`[ai] ${model} ok in ${Date.now() - t0} ms`);
      return out as unknown;
    } catch (e) {
      console.warn(`[ai] ${model} failed after ${Date.now() - t0} ms:`, e instanceof Error ? e.message.slice(0, 160) : e);
      throw e;
    }
  };

  // Hedged call: the newest model starts first; if it has not answered after
  // 4 s (busy models often hang instead of refusing), the stable one starts too.
  // The first good answer wins and the other request is cancelled.
  const stop = new AbortController();
  const hedge = new Promise<void>((resolve) => {
    const t = setTimeout(resolve, 4000);
    stop.signal.addEventListener("abort", () => clearTimeout(t));
  });
  let primaryFailed: () => void = () => {};
  const primaryDown = new Promise<void>((r) => (primaryFailed = r));
  try {
    const out = await Promise.any([
      attempt(MODELS[0], 30000, stop.signal).catch((e) => {
        primaryFailed();
        throw e;
      }),
      Promise.race([hedge, primaryDown]).then(() => attempt(MODELS[1], 30000, stop.signal)),
    ]);
    stop.abort();
    return out;
  } catch {
    stop.abort();
  }
  // Last resort: the light model with whatever time is left.
  const left = timeoutMs - (Date.now() - started);
  if (left < 4000) throw new Error("Gemini timed out");
  return attempt(MODELS[2], left);
}

function clean(s: Solution): Solution {
  return {
    ...s,
    steps: (s.steps || []).filter((x) => x && x.title).slice(0, 10),
    subject: (s.subject || "Other").slice(0, 40),
    topic: (s.topic || "").slice(0, 120),
    title: (s.title || "Your exercise").slice(0, 120),
  };
}

export async function solveImage(image: Buffer, mime: string, profile?: Profile): Promise<Solution> {
  const out = (await call(
    [
      { inlineData: { mimeType: mime, data: image.toString("base64") } },
      {
        text: `${RULES}\n${profileLine(profile)}\nRead the homework exercise in this photo and solve it step by step.
If the photo has several questions, solve the first complete one.
If there is no readable exercise, set readable=false, explain kindly in "tip" what to retake (light, focus, framing), and leave steps empty.
subject is one of: Algebra, Geometry, Calculus, Trigonometry, Statistics, Chemistry, Physics, Biology, Economics, English, History, Other.`,
      },
    ],
    solutionSchema,
  )) as Solution;
  return clean(out);
}

export async function explainSimpler(sol: Solution, profile?: Profile): Promise<Step[]> {
  const out = (await call(
    [
      {
        text: `${RULES}\n${profileLine(profile)}\nThe student did not get this explanation. Explain the same solution again in much simpler words,
with an everyday comparison when it helps, smaller steps, and no jargon. Same final answer.
Exercise: ${sol.problem}\nAnswer: ${sol.answer}\nCurrent steps: ${JSON.stringify(sol.steps)}`,
      },
    ],
    { type: "OBJECT", properties: { steps: { type: "ARRAY", items: stepSchema } }, required: ["steps"] },
  )) as { steps: Step[] };
  return (out.steps || []).filter((s) => s && s.title).slice(0, 12);
}

export async function makePractice(sol: Pick<Solution, "problem" | "topic" | "subject">, profile?: Profile): Promise<Practice> {
  const out = (await call(
    [
      {
        text: `${RULES}\n${profileLine(profile)}\nWrite ONE new exercise that practices exactly the same method as this one, with different numbers or context,
same difficulty. Give a one-sentence hint, the final answer, and the full steps.
Topic: ${sol.topic} (${sol.subject})\nOriginal exercise: ${sol.problem}`,
      },
    ],
    practiceSchema,
  )) as Practice;
  return { ...out, steps: (out.steps || []).slice(0, 10) };
}
