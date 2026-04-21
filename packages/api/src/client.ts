import { createBrowserClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { getSupabaseAnonKey, getSupabaseUrl } from "./env";

let webClient: ReturnType<typeof createBrowserClient> | null = null;
let mobileClient: ReturnType<typeof createClient> | null = null;

export function createWebSupabaseBrowserClient() {
  const url = getSupabaseUrl();
  const anonKey = getSupabaseAnonKey();

  if (!url || !anonKey) {
    throw new Error("Supabase ortam degiskenleri eksik.");
  }

  if (!webClient) {
    webClient = createBrowserClient(url, anonKey);
  }

  return webClient;
}

export function createMobileSupabaseClient() {
  const url = getSupabaseUrl();
  const anonKey = getSupabaseAnonKey();

  if (!url || !anonKey) {
    throw new Error("Supabase ortam degiskenleri eksik.");
  }

  if (!mobileClient) {
    mobileClient = createClient(url, anonKey, {
      auth: {
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false
      }
    });
  }

  return mobileClient;
}
