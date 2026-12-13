import { DOC_STATUS_LABEL } from "@/lib/document-math";

const TONE: Record<string, string> = {
  draft: "bg-linen text-ink-soft",
  open: "bg-saffron/25 text-ink",
  accepted: "bg-olive text-cream",
  paid: "bg-olive text-cream",
  declined: "bg-[#a3261a]/10 text-[#7d1c12]",
  cancelled: "bg-ink/10 text-ink-soft line-through",
};

export function DocStatus({ status }: { status: string }) {
  return <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${TONE[status] ?? "bg-linen"}`}>{DOC_STATUS_LABEL[status] ?? status}</span>;
}
