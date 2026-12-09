export const euro = (cents: number) =>
  new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" }).format(cents / 100);

export const dateDe = (value: string | Date | null | undefined) => {
  if (!value) return "–";
  const d = typeof value === "string" ? new Date(value.length === 10 ? `${value}T12:00:00` : value) : value;
  return d.toLocaleDateString("de-DE", { weekday: "short", day: "2-digit", month: "2-digit", year: "numeric", timeZone: "Europe/Berlin" });
};

export const dateTimeDe = (value: string | Date) =>
  new Date(value).toLocaleString("de-DE", { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/Berlin" });

export function siteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL ?? "https://alsolecatering.de").replace(/\/$/, "");
}

export function telHref(phone: string) {
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}

export function waHref(phone: string) {
  return `https://wa.me/${phone.replace(/[^\d]/g, "").replace(/^0/, "49")}`;
}
