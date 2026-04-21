import { isSupabaseConfigured } from "@myfriendskids/api";
import { LoginForm } from "@/components/forms/login-form";

export default function LoginPage() {
  const demoMode = !isSupabaseConfigured();

  return (
    <main className="mx-auto grid min-h-screen max-w-6xl gap-10 px-6 py-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
      <section className="space-y-6">
        <span className="inline-flex rounded-full bg-brand-100 px-4 py-2 text-sm font-semibold text-brand-800">
          Uretime yakin MVP mimarisi
        </span>
        <div>
          <h1 className="max-w-2xl font-display text-5xl font-semibold leading-tight text-ink">
            MyFriendsKids icin sade, sicak ve operasyon odakli yonetim paneli
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-slate-600">
            Ogrenci yonetimi, sinif planlama, aidat takibi, mesajlasma ve duyurulari tek bir panelde toplar.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-4xl border border-brand-100 bg-white p-5 shadow-soft">
            <p className="text-sm font-semibold text-brand-700">Yonetici test hesabi</p>
            <p className="mt-3 text-sm text-slate-600">E-posta: admin@myfriendskids.test</p>
            <p className="text-sm text-slate-600">Sifre: Demo1234!</p>
          </div>
          <div className="rounded-4xl border border-brand-100 bg-white p-5 shadow-soft">
            <p className="text-sm font-semibold text-brand-700">Supabase durumu</p>
            <p className="mt-3 text-sm text-slate-600">
              {demoMode
                ? "Ortam degiskenleri eksikse panel yedek gorunumle acilir."
                : "Canli veri baglantisi hazir. Giris gercek kullanicilarla yapilir."}
            </p>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <LoginForm />
        <div className="rounded-4xl border border-brand-100 bg-white/80 p-5 text-sm text-slate-600 shadow-soft">
          <p className="font-semibold text-ink">Ilk surum kapsami</p>
          <p className="mt-2">
            Dashboard, ogrenci, veli, ogretmen ve sinif yonetimi, duyurular, yemek plani, etkinlikler, aidat kayitlari,
            mesaj takibi ve medya erisim yonetimi bu surumde hazirdir.
          </p>
        </div>
      </section>
    </main>
  );
}
