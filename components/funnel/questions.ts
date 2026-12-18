export type QOption = { value: string; label: string; line: string };
export type Question = { key: string; title: string; options: QOption[]; multi?: boolean };

export const AFTER_TRY: Question[] = [
  {
    key: "grade",
    title: "What grade are you in?",
    options: [
      { value: "middle school", label: "Middle school", line: "Got it. We'll keep every step short and simple." },
      { value: "9th or 10th grade", label: "9th or 10th grade", line: "Got it. Explanations at a freshman–sophomore level." },
      { value: "11th or 12th grade", label: "11th or 12th grade", line: "Got it. Ready for Algebra 2, Pre-calc, AP and SAT-style work." },
      { value: "college", label: "College", line: "Got it. We'll use the right terms and go deeper." },
    ],
  },
  {
    key: "need",
    title: "What do you need tonight?",
    options: [
      { value: "understand", label: "Understand how to do it", line: "Every step will say why, not just what." },
      { value: "check", label: "Check my answer", line: "Your answer and a quick way to check it, up top." },
      { value: "test", label: "Get ready for a test", line: "We'll flag the one method to remember for the test." },
    ],
  },
];

export const AFTER_PAY: Question[] = [
  {
    key: "subjects",
    multi: true,
    title: "Which classes do you want help with?",
    options: ["Algebra", "Geometry", "Calculus", "Chemistry", "Physics", "Biology", "Statistics"].map((s) => ({ value: s, label: s, line: "" })),
  },
  {
    key: "style",
    title: "How do you like your explanations?",
    options: [
      { value: "short", label: "Short and to the point", line: "One or two sentences per step." },
      { value: "detailed", label: "Detailed, with the why", line: "More reasoning behind every move." },
    ],
  },
];
