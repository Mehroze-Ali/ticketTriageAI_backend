import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

/**
 * Returns true when valid Supabase credentials are present in env.
 * When false the app falls back to in-memory mock mode.
 */
export function isSupabaseConfigured(): boolean {
  return (
    supabaseUrl.length > 0 &&
    supabaseUrl !== "your_supabase_project_url_here" &&
    supabaseAnonKey.length > 0 &&
    supabaseAnonKey !== "your_supabase_anon_key_here"
  );
}

export const supabase = isSupabaseConfigured()
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;
