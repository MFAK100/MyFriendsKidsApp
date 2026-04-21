# MyFriendsKids

MyFriendsKids, kres ve gunduz bakimevi operasyonlari icin hazirlanmis uretime yakin bir MVP monorepo projesidir.

Bu repo icinde:
- veli mobil uygulamasi
- ogretmen mobil uygulamasi
- yonetici web paneli
- Supabase tabanli auth, veritabani, storage ve bildirim altyapisi

tek bir yapida toplanir.

## Su anki durum

Proje su anda gercek Supabase projesine bagli calisan bir test surumudur.

Calisan ana alanlar:
- yonetici, veli ve ogretmen girisleri
- dashboard ve raporlar
- duyurular
- mesajlasma
- etkinlikler
- aidat ve odeme takibi
- medya listeleme ve admin tarafinda dosya yukleme
- ogrenci, veli, ogretmen ve sinif yonetimi
- admin CRUD: ekle, duzenle, sil veya pasife al

## Monorepo yapisi

```text
apps/
  admin-web/
  parent-mobile/
  teacher-mobile/
packages/
  api/
  config/
  types/
  ui/
  validation/
supabase/
  migrations/
  seed/
docs/
```

## Teknoloji secimleri

- Monorepo: `pnpm workspaces` + `turbo`
- Web: `Next.js` + `TypeScript` + `Tailwind CSS`
- Mobil: `Expo` + `React Native` + `TypeScript`
- Backend: `Supabase`
- Dogrulama: `zod`

## Uygulama modulleri

### Veli mobil
- giris
- sifremi unuttum
- ana ozet
- cocuk profili
- gunluk akis
- galeri
- duyurular
- mesajlasma
- haftalik menu
- etkinlik takvimi
- aidat ve odeme gecmisi
- push token kaydi

### Ogretmen mobil
- giris
- sinif listesi
- yoklama kaydi
- gunluk ogrenci kaydi
- veli mesajlarina yanit
- duyuru gorunumu
- etkinlik ve medya ekranlari
- push token kaydi

### Yonetici web
- dashboard
- ogrenci yonetimi
- veli yonetimi
- ogretmen yonetimi
- sinif yonetimi
- duyurular
- yemek listesi
- etkinlikler
- aidat ve odeme yonetimi
- mesajlasma takibi
- medya yonetimi
- raporlar

## Ortam degiskenleri

Kok dizinde `.env`, web icin `apps/admin-web/.env.local`, mobil uygulamalar icin de ilgili `.env.local` dosyalari kullanilir.

Asgari degiskenler:

```bash
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
EXPO_PUBLIC_SUPABASE_URL=
EXPO_PUBLIC_SUPABASE_ANON_KEY=
EXPO_PUBLIC_PROJECT_SLUG=my-friends-kids
EXPO_PUBLIC_PARENT_EAS_PROJECT_ID=
EXPO_PUBLIC_TEACHER_EAS_PROJECT_ID=
```

Notlar:
- `SUPABASE_SERVICE_ROLE_KEY` sadece server-side kullanilir.
- `EXPO_PUBLIC_PARENT_EAS_PROJECT_ID` ve `EXPO_PUBLIC_TEACHER_EAS_PROJECT_ID`, gercek Expo push bildirimi icin gereklidir.
- Web uygulamasi `apps/admin-web/.env.local` icinde de ayni Supabase degerlerini gormelidir.

## Kurulum

### 1. Gereksinimler
- Node.js 20+
- pnpm 9+
- Docker Desktop
- Supabase CLI

### 2. Bagimliliklari kur

```bash
pnpm install
```

### 3. Local Supabase ortamini baslat

```bash
pnpm db:start
pnpm db:reset
```

Bu adim:
- migration dosyalarini uygular
- seed veriyi yukler
- demo hesaplari olusturur

### 4. Uygulamalari calistir

Web panel:

```bash
pnpm dev:web
```

Veli mobil:

```bash
pnpm dev:parent
```

Ogretmen mobil:

```bash
pnpm dev:teacher
```

Tum kontroller:

```bash
pnpm doctor
pnpm lint
pnpm typecheck
pnpm build
```

Web panel stylesiz veya bozuk acilirse:

```bash
pnpm clean:web
pnpm dev:web
```

## Gercek Supabase'e baglama

1. Supabase uzerinde yeni proje olusturun.
2. `Project URL`, `Publishable key`, `Secret key` bilgilerini alin.
3. Bu degerleri kok `.env` dosyasina yazin.
4. Gerekirse ayni degerleri `apps/admin-web/.env.local` ve mobil `.env.local` dosyalarina kopyalayin.
5. CLI baglantisi:

```bash
pnpm exec supabase login
pnpm exec supabase link --project-ref YOUR_PROJECT_REF
pnpm exec supabase db push --include-seed
```

## Demo hesaplari

Tum hesaplar icin varsayilan sifre:

```text
Demo1234!
```

Ana test hesaplari:
- yonetici: `admin@myfriendskids.test`
- ogretmen: `elif@myfriendskids.test`
- ogretmen: `mert@myfriendskids.test`
- veli: `ayse@myfriendskids.test`
- veli: `fatma@myfriendskids.test`
- veli: `can@myfriendskids.test`
- veli: `zeynep@myfriendskids.test`

Admin panelinden ek test veli ve ogretmen hesabi da olusturulabilir.

## Veritabani modeli

Temel tablolar:
- `roles`
- `profiles`
- `parents`
- `teachers`
- `classrooms`
- `teacher_classrooms`
- `students`
- `student_parents`
- `enrollments`
- `attendance`
- `daily_logs`
- `meals`
- `menu_plans`
- `announcements`
- `conversations`
- `messages`
- `events`
- `invoices`
- `payments`
- `media`
- `consents`
- `device_tokens`
- `users` view

## Yetkilendirme mantigi

- `admin`: tum kayitlari gorur ve yonetir
- `teacher`: sadece atandigi siniflar ve bu siniflardaki ogrencilerle ilgili kayitlari gorur
- `parent`: sadece bagli oldugu ogrencileri ve ilgili kayitlari gorur

RLS kurallari Supabase tarafinda uygulanir.

## Medya ve bildirim notlari

### Medya
- Admin panelinde medya URL ile veya dosya secerek eklenebilir.
- Dosya yukleme `student-media` bucket'ina gider.
- Uygulamalar storage path'i imzali URL'ye cevirerek gorseli gosterir.

### Push bildirim
- Veli ve ogretmen uygulamalarinda push token kaydi vardir.
- Admin yeni duyuru ve etkinlik olustururken ilgili cihazlara Expo push gonderebilir.
- Gercek push testi icin:
  - fiziksel cihaz
  - Expo izinleri
  - `EXPO_PUBLIC_PARENT_EAS_PROJECT_ID`
  - `EXPO_PUBLIC_TEACHER_EAS_PROJECT_ID`
  gerekir.

## Bilinen MVP sinirlari

- Mobil tarafta gercek push bildirimi web tarayicisinda test edilemez.
- Medya yukleme admin panelinde gercektir; ogretmen tarafinda dogrudan dosya secme akisi sonraki iterasyonda derinlestirilebilir.
- Next.js dev modunda bazen `.next` onbellek sorunu gorulebilir.

## Siklikla karsilasilan gelistirme sorunlari

### Web sayfasi bir anda stylesiz veya 500 oluyor

Bu genelde `apps/admin-web/.next` onbellek sorunudur.

Cozum:
1. `dev:web` penceresini durdurun
2. `apps/admin-web/.next` klasorunu silin
3. `pnpm dev:web` ile tekrar baslatin
4. Tarayicida `Ctrl + F5` yapin

### Teacher veya parent Expo port cakismasi

Normaldir. Biri `8081`, digeri `8082` ile acilabilir.

## Diger dokumanlar

- [docs/architecture.md](C:/Users/MFA/Desktop/MyFriendskidsApp/docs/architecture.md)
- [docs/production-checklist.md](C:/Users/MFA/Desktop/MyFriendskidsApp/docs/production-checklist.md)
- [docs/deployment.md](C:/Users/MFA/Desktop/MyFriendskidsApp/docs/deployment.md)
