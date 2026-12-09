import { STATUS_LABELS } from "@/lib/enquiry-schema";

const TONES: Record<string, string> = {
  new: "bg-terracotta text-white",
  contacted: "bg-saffron/30 text-ink",
  quoted: "bg-sea/15 text-sea",
  booked: "bg-olive text-cream",
  completed: "bg-sand text-ink",
  lost: "bg-linen text-ink-soft",
  spam: "bg-linen text-ink-soft line-through",
};

export function StatusBadge({ status }: { status: string }) {
  return <span className={`inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ${TONES[status] ?? "bg-linen"}`}>{STATUS_LABELS[status] ?? status}</span>;
}
