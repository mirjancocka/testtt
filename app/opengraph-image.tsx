import { ogCard, OG_SIZE } from "@/lib/og";

export const alt = "Snapsolve: snap your homework, get every step";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogCard({ kicker: "Homework help", title: "I did my homework in 10 minutes.", answer: "Every step, explained.", footer: "Snap the exercise. Get the answer and every step in plain words." });
}
