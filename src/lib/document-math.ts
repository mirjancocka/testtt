/* Shared by the admin editor (live totals), the server and the PDF. */

export const VAT_RATES = [7, 19, 0] as const;
export type VatRate = (typeof VAT_RATES)[number];

export type DocItem = {
  description: string;
  quantity: number;
  unit: string;
  /** net or gross, depending on the document's prices_gross flag */
  unitPriceCents: number;
  vatRate: VatRate;
};

export type VatGroup = { rate: VatRate; netCents: number; vatCents: number; grossCents: number };
export type Totals = { lineTotals: number[]; groups: VatGroup[]; netCents: number; vatCents: number; grossCents: number };

export const lineTotal = (it: DocItem) => Math.round(it.quantity * it.unitPriceCents);

/**
 * VAT is calculated once per rate on the summed line totals (not per line), which
 * is how German invoices are usually expected to add up. With `smallBusiness`
 * (§ 19 UStG) no VAT is charged and prices are final amounts.
 */
export function computeTotals(items: DocItem[], pricesGross: boolean, smallBusiness: boolean): Totals {
  const lineTotals = items.map(lineTotal);
  const sum = lineTotals.reduce((a, b) => a + b, 0);
  if (smallBusiness) return { lineTotals, groups: [], netCents: sum, vatCents: 0, grossCents: sum };
  const groups: VatGroup[] = [];
  for (const rate of VAT_RATES) {
    const base = items.reduce((acc, it, i) => (it.vatRate === rate ? acc + lineTotals[i] : acc), 0);
    if (!items.some((it) => it.vatRate === rate)) continue;
    if (pricesGross) {
      const vat = Math.round((base * rate) / (100 + rate));
      groups.push({ rate, grossCents: base, vatCents: vat, netCents: base - vat });
    } else {
      const vat = Math.round((base * rate) / 100);
      groups.push({ rate, netCents: base, vatCents: vat, grossCents: base + vat });
    }
  }
  const t = (k: "netCents" | "vatCents" | "grossCents") => groups.reduce((a, g) => a + g[k], 0);
  return { lineTotals, groups, netCents: t("netCents"), vatCents: t("vatCents"), grossCents: t("grossCents") };
}

export const euroDe = (cents: number) =>
  new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" }).format(cents / 100);

export const qtyDe = (q: number) => new Intl.NumberFormat("de-DE", { maximumFractionDigits: 2 }).format(q);

/** "1.234,50" / "1234.5" / "12" → cents (negative allowed for cancellations). */
export function parseEuro(v: string): number {
  const t = v.trim().replace(/\s|€/g, "");
  const neg = t.startsWith("-");
  const body = neg ? t.slice(1) : t;
  const normalized = body.includes(",") ? body.replace(/\./g, "").replace(",", ".") : body;
  if (!/^\d+(\.\d{1,2})?$/.test(normalized)) return NaN;
  const cents = Math.round(Number(normalized) * 100);
  return neg ? -cents : cents;
}

export const centsToInput = (c: number) => (c / 100).toFixed(2).replace(".", ",");

export const DOC_KIND_LABEL = { offer: "Angebot", invoice: "Rechnung" } as const;
export const DOC_STATUS_LABEL: Record<string, string> = {
  draft: "Entwurf",
  open: "Offen",
  accepted: "Angenommen",
  declined: "Abgelehnt",
  paid: "Bezahlt",
  cancelled: "Storniert",
};
