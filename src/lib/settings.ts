import "server-only";
import { unstable_cache } from "next/cache";
import { db, hasDatabase } from "./db";
import { defaultSettings, settingsSchema, type Settings } from "./settings-schema";

export const SETTINGS_TAG = "settings";

async function loadSettings(): Promise<Settings> {
  if (!hasDatabase()) return defaultSettings;
  try {
    const rows = await db()<{ value: unknown }[]>`select value from settings where key = 'site'`;
    if (rows.length === 0) return defaultSettings;
    const merged = { ...defaultSettings, ...(rows[0].value as object) };
    const parsed = settingsSchema.safeParse(merged);
    return parsed.success ? parsed.data : defaultSettings;
  } catch (err) {
    console.error("[settings] falling back to defaults:", (err as Error).message);
    return defaultSettings;
  }
}

export const getSettings = unstable_cache(loadSettings, ["site-settings"], {
  tags: [SETTINGS_TAG],
  revalidate: 3600,
});

export async function saveSettings(value: Settings): Promise<void> {
  await db()`
    insert into settings (key, value, updated_at) values ('site', ${db().json(value as never)}, now())
    on conflict (key) do update set value = excluded.value, updated_at = now()`;
}

export function deliveryAreaFor(settings: Settings, postalCode: string): string | null {
  const area = settings.serviceAreas.find((a) => a.postalCodes.includes(postalCode));
  return area ? area.name : null;
}
