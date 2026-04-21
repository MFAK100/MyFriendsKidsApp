import { createClient } from "@supabase/supabase-js";
import type { AppRole } from "@myfriendskids/types";
import { createMobileSupabaseClient, createWebSupabaseBrowserClient } from "./client";
import { getSupabaseAnonKey, getSupabaseUrl } from "./env";

export async function signInWithPassword(email: string, password: string) {
  const supabase = createWebSupabaseBrowserClient();
  return supabase.auth.signInWithPassword({ email, password });
}

export async function signInMobile(email: string, password: string) {
  const supabase = createMobileSupabaseClient();
  return supabase.auth.signInWithPassword({ email, password });
}

export async function requestPasswordReset(email: string, redirectTo?: string) {
  const supabase = createClient(getSupabaseUrl(), getSupabaseAnonKey());
  return supabase.auth.resetPasswordForEmail(email, { redirectTo });
}

export const roleLabels: Record<AppRole, string> = {
  admin: "Yönetici",
  teacher: "Öğretmen",
  parent: "Veli"
};
