import { createBrowserClient } from "@supabase/ssr";
import { ESQUEMA, supabaseEnv } from "./env";

export function createClient() {
  const { url, key } = supabaseEnv();
  return createBrowserClient(url, key, { db: { schema: ESQUEMA } });
}
