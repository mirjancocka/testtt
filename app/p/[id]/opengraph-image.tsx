import { getShared } from "@/lib/share";
import { ogCard, OG_SIZE, plain } from "@/lib/og";

export const alt = "A homework solution on Snapsolve";
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const s = await getShared((await params).id);
  if (!s) return ogCard({ kicker: "Homework help", title: "Snap your homework, get every step.", footer: "snapsolve" });
  return ogCard({
    kicker: s.subject,
    title: plain(s.title).slice(0, 80),
    answer: s.answer ? plain(s.answer).slice(0, 40) : null,
    footer: `${s.stepCount} steps, explained in plain words · I did it in 10 minutes`,
  });
}
