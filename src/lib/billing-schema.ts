import "./zod";
import * as z from "zod";

const text = (max: number) => z.string().trim().max(max);

/** Data printed on offers and invoices (stored under settings key "billing"). */
export const billingSchema = z.object({
  taxNumber: text(40),
  iban: text(42).refine((v) => v === "" || /^[A-Z]{2}\d{2}[A-Z0-9 ]{10,32}$/i.test(v), "Ungültige IBAN"),
  bic: text(15),
  bankName: text(80),
  paymentTermDays: z.coerce.number().int().min(0).max(120),
  offerValidDays: z.coerce.number().int().min(1).max(365),
  smallBusiness: z.boolean(),
  defaultVat: z.coerce.number().refine((v) => v === 7 || v === 19, "7 oder 19"),
  offerIntro: text(2000),
  offerClosing: text(2000),
  invoiceIntro: text(2000),
  invoiceClosing: text(2000),
});
export type Billing = z.infer<typeof billingSchema>;

export const defaultBilling: Billing = {
  taxNumber: "",
  iban: "",
  bic: "",
  bankName: "",
  paymentTermDays: 14,
  offerValidDays: 30,
  smallBusiness: false,
  defaultVat: 7,
  offerIntro: "vielen Dank für Ihre Anfrage. Gern bieten wir Ihnen folgende Leistungen an:",
  offerClosing: "Wir freuen uns auf Ihre Feier! Bei Fragen oder Änderungswünschen sind wir gern für Sie da.",
  invoiceIntro: "vielen Dank für Ihren Auftrag. Wir berechnen Ihnen folgende Leistungen:",
  invoiceClosing: "Vielen Dank, dass Sie uns gewählt haben.",
};
