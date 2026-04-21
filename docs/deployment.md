# Deployment Rehberi

Bu dokuman, MyFriendsKids projesini web ve mobil taraflarda yayinlamaya hazirlamak icin kisa bir yol haritasi sunar.

## 1. Web panel deploy

Onerilen platform: `Vercel`

### Temel adimlar

1. Repoyu GitHub'a alin.
2. Vercel'de yeni proje acin.
3. Root olarak repo dizinini secin.
4. Framework algilamasi Next.js olarak kalabilir.
5. Build komutu:

```bash
pnpm --filter admin-web build
```

6. Output ayari Vercel tarafinda Next.js default olarak kalabilir.

### Web icin gerekli environment variables

Vercel proje ayarlarina su degerleri girin:

```bash
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
```

Not:
- `SUPABASE_SERVICE_ROLE_KEY` sadece server-side kullanilir.
- Bu anahtari istemci tarafina expose etmeyin.

## 2. Mobil build hazirligi

Onerilen platform: `Expo EAS`

### Gerekli bilgiler

- Expo hesabi
- `EXPO_PUBLIC_PARENT_EAS_PROJECT_ID`
- `EXPO_PUBLIC_TEACHER_EAS_PROJECT_ID`
- Android package / iOS bundle id netlestirilmis olmali

### Parent app

Mevcut kimlikler:
- slug: `my-friends-kids-parent`
- scheme: `myfriendskids-parent`
- android package: `com.myfriendskids.parent`

### Teacher app

Mevcut kimlikler:
- slug: `my-friends-kids-teacher`
- scheme: `myfriendskids-teacher`
- android package: `com.myfriendskids.teacher`

### Mobil environment variables

Hem parent hem teacher build ortaminda:

```bash
EXPO_PUBLIC_SUPABASE_URL=
EXPO_PUBLIC_SUPABASE_ANON_KEY=
EXPO_PUBLIC_PROJECT_SLUG=my-friends-kids
EXPO_PUBLIC_PARENT_EAS_PROJECT_ID=
EXPO_PUBLIC_TEACHER_EAS_PROJECT_ID=
```

## 3. Push notification notu

Gercek push bildirimi icin:
- fiziksel cihaz
- Expo izinleri
- `EXPO_PUBLIC_PARENT_EAS_PROJECT_ID`
- `EXPO_PUBLIC_TEACHER_EAS_PROJECT_ID`

gereklidir.

Tarayici tabanli Expo web onizlemesinde gercek push test edilmez.

## 4. Supabase production kontrolu

Deploy oncesi:
- migration'lar production projeye push edildi
- bucket ve RLS politikalarinin olustugu dogrulandi
- test seed verisinin kalip kalmayacagina karar verildi
- gerekiyorsa demo hesaplar temizlendi

## 5. Son kalite kontrolu

Deploy oncesi lokal son komutlar:

```bash
pnpm install
pnpm typecheck
pnpm lint
pnpm build
```

## 6. Onerilen teslim akisi

1. GitHub repo
2. Vercel web deploy
3. Expo EAS parent preview build
4. Expo EAS teacher preview build
5. Fiziksel cihaz push testi
6. Demo seed temizligi veya production veri gecisi
