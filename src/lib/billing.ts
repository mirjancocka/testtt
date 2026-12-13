import "server-only";
import { db, hasDatabase } from "./db";
import { billingSchema, defaultBilling, type Billing } from "./billing-schema";

export async function getBilling(): Promise<Billing> {
  if (!hasDatabase()) return defaultBilling;
  const rows = await db()<{ value: object }[]>`select value from settings where key = 'billing'`;
  const parsed = billingSchema.safeParse({ ...defaultBilling, ...(rows[0]?.value ?? {}) });
  return parsed.success ? parsed.data : defaultBilling;
}

export async function saveBilling(value: Billing) {
  await db()`
    insert into settings (key, value, updated_at) values ('billing', ${db().json(value as never)}, now())
    on conflict (key) do update set value = excluded.value, updated_at = now()`;
}
