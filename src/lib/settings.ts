import "server-only";
import { unstable_cache } from "next/cache";
import { db, hasDatabase } from "./db";
import { defaultSettings, findArea, settingsSchema, type Settings } from "./settings-schema";

export const SETTINGS_TAG = "settings";

async function loadSettings(): Promise<Settings> {
  const rows = await db()<{ value: unknown }[]>`select value from settings where key = 'site'`;
  if (rows.length === 0) return defaultSettings;
  const merged = { ...defaultSettings, ...(rows[0].value as object) };
  const parsed = settingsSchema.safeParse(merged);
  if (!parsed.success) console.error("[settings] stored settings are invalid, using defaults");
  return parsed.success ? parsed.data : defaultSettings;
}

const cachedSettings = unstable_cache(loadSettings, ["site-settings"], {
  tags: [SETTINGS_TAG],
  revalidate: 3600,
});

/** Uncached read, for rare server-side events (e.g. who gets a notification right now). */
export async function getSettingsFresh(): Promise<Settings> {
  if (!hasDatabase()) return defaultSettings;
  try {
    return await loadSettings();
  } catch {
    return getSettings();
  }
}

/** A failed query is thrown inside the cache and caught here, so defaults are never cached in place of real settings. */
export async function getSettings(): Promise<Settings> {
  if (!hasDatabase()) return defaultSettings;
  try {
    return await cachedSettings();
  } catch (err) {
    console.error("[settings] falling back to defaults:", (err as Error).message);
    return defaultSettings;
  }
}

export async function saveSettings(value: Settings): Promise<void> {
  await db()`
    insert into settings (key, value, updated_at) values ('site', ${db().json(value as never)}, now())
    on conflict (key) do update set value = excluded.value, updated_at = now()`;
}

export function deliveryAreaFor(settings: Settings, postalCode: string): string | null {
  const area = findArea(settings.serviceAreas, postalCode);
  return area ? area.name : null;
}
