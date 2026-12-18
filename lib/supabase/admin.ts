import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "../database.types";

// Service role: bypasses RLS. Server only, always filter by the session's user id.
let admin: SupabaseClient<Database> | null = null;
export function supabaseAdmin() {
  if (!admin)
    admin = createClient<Database>(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  return admin;
}
