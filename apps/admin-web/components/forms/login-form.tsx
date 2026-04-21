"use client";

import type { FormEvent } from "react";
import { useMemo, useState } from "react";
import { isSupabaseConfigured, signInWithPassword } from "@myfriendskids/api";
import { loginSchema } from "@myfriendskids/validation";
import { ArrowRight, KeyRound } from "lucide-react";
import { useRouter } from "next/navigation";

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("admin@myfriendskids.test");
  const [password, setPassword] = useState("Demo1234!");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const demoMode = useMemo(() => !isSupabaseConfigured(), []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Form dogrulanamadi.");
      return;
    }

    if (demoMode) {
      router.push("/dashboard");
      return;
    }

    setLoading(true);
    const { error: signInError } = await signInWithPassword(email, password);
    setLoading(false);

    if (signInError) {
      setError(signInError.message);
      return;
    }

    router.push("/dashboard");
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-4xl border border-brand-100 bg-white p-6 shadow-soft">
      <div>
        <label className="mb-2 block text-sm font-medium text-ink">E-posta</label>
        <input
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="w-full rounded-2xl border border-brand-100 px-4 py-3 outline-none ring-brand-200 transition focus:ring"
          placeholder="admin@myfriendskids.test"
        />
      </div>
      <div>
        <label className="mb-2 block text-sm font-medium text-ink">Sifre</label>
        <input
          value={password}
          type="password"
          onChange={(event) => setPassword(event.target.value)}
          className="w-full rounded-2xl border border-brand-100 px-4 py-3 outline-none ring-brand-200 transition focus:ring"
          placeholder="********"
        />
      </div>
      {error ? <p className="rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p> : null}
      <button
        type="submit"
        disabled={loading}
        className="flex w-full items-center justify-center gap-2 rounded-2xl bg-ink px-4 py-3 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        <KeyRound className="h-4 w-4" />
        <span>{loading ? "Giris yapiliyor..." : demoMode ? "Yonetim panelini ac" : "Giris yap"}</span>
        <ArrowRight className="h-4 w-4" />
      </button>
    </form>
  );
}
