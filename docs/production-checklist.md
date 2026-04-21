# Production Checklist

Bu dokuman, MyFriendsKids projesini test surumunden gercek kullanim asamasina tasirken izlenecek kisa kontrol listesidir.

## 1. Altyapi

- Gercek Supabase projesi acildi
- `Project URL`, `Publishable key`, `Secret key` kaydedildi
- `pnpm exec supabase db push --include-seed` tamamlandi
- Gerekli bucket ve RLS politikalarinin olustugu kontrol edildi

## 2. Ortam degiskenleri

- Kok `.env` guncel
- `apps/admin-web/.env.local` guncel
- `apps/parent-mobile/.env.local` guncel
- `apps/teacher-mobile/.env.local` guncel
- `EXPO_PUBLIC_PARENT_EAS_PROJECT_ID` girildi
- `EXPO_PUBLIC_TEACHER_EAS_PROJECT_ID` girildi

## 3. Kimlik ve erisim

- Admin girisi calisiyor
- Veli girisi calisiyor
- Ogretmen girisi calisiyor
- RLS ile rol bazli gorunum dogrulandi

## 4. Is akislari

- Duyuru ekleme / duzenleme / silme
- Etkinlik ekleme / duzenleme / silme
- Ogrenci ekleme / duzenleme / silme
- Sinif ekleme / duzenleme / pasife alma
- Aidat kaydi ekleme / duzenleme / silme
- Odeme kaydi ekleme / duzenleme / silme
- Veli ekleme / duzenleme / pasife alma
- Ogretmen ekleme / duzenleme / pasife alma
- Medya ekleme / duzenleme / silme

## 5. Mobil kontroller

- Veli mesaj gonderiyor
- Ogretmen mesaji goruyor ve yanitliyor
- Etkinlikler veli ve ogretmen tarafinda gorunuyor
- Aidat bilgisi veli tarafinda gorunuyor
- Medya veli tarafinda gorunuyor

## 6. Push bildirim

- Fiziksel cihazla izin alindi
- Expo push token veritabanina kaydedildi
- Admin tarafindan duyuru push testi yapildi
- Admin tarafindan etkinlik push testi yapildi

## 7. Kalite kontrolleri

```bash
pnpm lint
pnpm typecheck
pnpm build
```

## 8. Yayin hazirligi

- Admin panel host secildi (onerilen: Vercel)
- Supabase production URL ve keys kullaniliyor
- Mobil icin EAS build planlandi
- Test kullanicilari ve seed verisi gerekiyorsa temizlendi
- README ve teslim notlari guncellendi
