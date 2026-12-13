import "server-only";
import type { EditorValues, PackageOption } from "@/components/admin/document-editor";
import { getEnquiry } from "./admin-queries";
import { getBilling } from "./billing";
import type { VatRate } from "./document-math";
import type { DocumentRow } from "./documents";
import { OCCASIONS, labelFor } from "./enquiry-schema";
import { getAllPackages } from "./packages";

const today = () => new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" });
const de = (iso: string) => new Date(`${iso}T12:00:00`).toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit", year: "numeric" });

export async function editorContext() {
  const [billing, pkgs] = await Promise.all([getBilling(), getAllPackages()]);
  const packages: PackageOption[] = pkgs.map((p) => ({ id: p.id, name: p.name, summary: p.summary, items: p.items, priceCents: p.price_per_person_cents }));
  return { billing, packages, defaultVat: billing.defaultVat as VatRate };
}

/** Initial values for a new offer / invoice, filled from an enquiry when given. */
export async function newDocumentValues(kind: "offer" | "invoice", enquiryId?: string) {
  const { billing, packages, defaultVat } = await editorContext();
  const v: EditorValues = {
    kind,
    enquiryId: null,
    customerName: "",
    customerCompany: "",
    customerStreet: "",
    customerPostalCode: "",
    customerCity: "",
    customerEmail: "",
    title: "",
    intro: kind === "offer" ? billing.offerIntro : billing.invoiceIntro,
    closing: kind === "offer" ? billing.offerClosing : billing.invoiceClosing,
    issueDate: today(),
    serviceDate: "",
    dueDate: "",
    validUntil: "",
    pricesGross: true,
    items: [],
  };
  let guests: number | null = null;
  const data = enquiryId ? await getEnquiry(enquiryId) : null;
  if (data) {
    const e = data.row;
    guests = e.guests;
    Object.assign(v, {
      enquiryId: e.id,
      customerName: e.name,
      customerCompany: e.company ?? "",
      customerPostalCode: e.postal_code ?? "",
      customerCity: e.city ?? "",
      customerEmail: e.email,
      pricesGross: !e.company,
      serviceDate: e.event_date ? de(e.event_date) : "",
      title: ["Catering", e.occasion ? labelFor(OCCASIONS, e.occasion) : null, e.event_date ? `am ${de(e.event_date)}` : null, e.guests ? `für ${e.guests} Personen` : null]
        .filter(Boolean)
        .join(" "),
    });
    const pkg = packages.find((p) => p.id === e.package_id);
    if (pkg) {
      v.items.push({
        description: [pkg.name, pkg.items.join(", ") || pkg.summary].filter(Boolean).join("\n"),
        quantity: e.guests ?? 1,
        unit: "Pers.",
        unitPriceCents: pkg.priceCents ?? 0,
        vatRate: defaultVat,
      });
    }
  }
  return { values: v, packages, guests, defaultVat, smallBusiness: billing.smallBusiness };
}

export function valuesFromRow(r: DocumentRow): EditorValues {
  return {
    id: r.id,
    kind: r.kind,
    enquiryId: r.enquiry_id,
    customerName: r.customer_name,
    customerCompany: r.customer_company ?? "",
    customerStreet: r.customer_street ?? "",
    customerPostalCode: r.customer_postal_code ?? "",
    customerCity: r.customer_city ?? "",
    customerEmail: r.customer_email ?? "",
    title: r.title,
    intro: r.intro,
    closing: r.closing,
    issueDate: r.issue_date,
    serviceDate: r.service_date ?? "",
    dueDate: r.due_date ?? "",
    validUntil: r.valid_until ?? "",
    pricesGross: r.prices_gross,
    items: r.items,
  };
}
