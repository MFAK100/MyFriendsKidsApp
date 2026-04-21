# Urun Mimarisi Ozeti

## Monorepo yapisi

- `apps/admin-web`: Next.js tabanli yonetici paneli
- `apps/parent-mobile`: Expo tabanli veli uygulamasi
- `apps/teacher-mobile`: Expo tabanli ogretmen uygulamasi
- `packages/api`: Supabase client, repository ve mutation katmani
- `packages/types`: ortak TypeScript tipleri
- `packages/validation`: zod semalari
- `packages/ui`: ortak bilesenler
- `supabase/`: migration, seed ve local gelistirme dosyalari

## Veri akisi

1. Kimlik dogrulama `Supabase Auth` ile yapilir.
2. Uygulama rolleri ve profil bilgisi `public.profiles` tablosunda tutulur.
3. Ekranlar veriyi agirlikli olarak `packages/api` icindeki repository katmanindan okur.
4. Admin panelde veri yazma islemleri `server actions` ile yapilir.
5. Mobil uygulamalar veri guncellemelerini mutation fonksiyonlari ile yapar.

## Rol bazli erisim

- `admin`: tum kayitlari gorur ve yonetir
- `teacher`: sadece atandigi siniflarla ilgili veri gorur
- `parent`: sadece bagli oldugu ogrencilerin verisini gorur

Bu erisim modeli sadece UI tarafinda degil, veritabaninda `RLS` ile de korunur.

## Temel kararlar

- `auth.users` kimlik kaynagidir
- `public.profiles` uygulama profil tablosudur
- `public.users` view'u ortak kullanici gorunumu saglar
- Finans modulu online tahsilat degil, kayit ve izleme odaklidir
- Medya erisimi ogrenci iliskisi ve consent kurallari ile sinirlanir

## Medya mimarisi

- Admin panel medya kaydini URL ile veya dosya secerek olusturabilir
- Gercek dosyalar Supabase Storage icindeki `student-media` bucket'ina yuklenir
- Veritabaninda `storage_path` saklanir
- Web ve mobil istemciler bunu imzali URL'ye cevirip gorsel olarak kullanir

## Bildirim mimarisi

- Veli ve ogretmen cihazlari Expo push tokenlarini `device_tokens` tablosuna kaydeder
- Admin yeni duyuru veya etkinlik olustururken ilgili hedef kitleye Expo push gonderebilir
- Gercek push gonderimi icin fiziksel cihaz ve uygulama bazli `EXPO_PUBLIC_PARENT_EAS_PROJECT_ID` / `EXPO_PUBLIC_TEACHER_EAS_PROJECT_ID` gerekir

## CRUD yapisi

Admin panelde temel moduller icin:
- ekleme
- duzenleme
- silme
- pasife alma

akislari vardir.

## Sonraki iyilestirme adaylari

- ogretmen tarafinda gercek dosya secmeli medya yukleme
- push gonderim sonuclarinin admin log ekranina tasinmasi
- production deploy otomasyonu
- daha guclu audit ve activity log yapisi
