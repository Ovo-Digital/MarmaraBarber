# Marmara Barber B2C — Coolify'da yayina alma

Bu site **headless** bir Next.js 15 uygulamasi (`output: standalone`).
Shopify yalnizca veri kaynagi; odeme Shopify'in kendi kasasinda tamamlaniyor.

## Coolify ayarlari

| Alan | Deger |
|---|---|
| Kaynak | `Ovo-Digital/MarmaraBarber`, dal `main` |
| Build Pack | **Dockerfile** |
| Base Directory | `/` |
| Dockerfile Location | `/Dockerfile` |
| Ports Exposes | `3000` |
| Health Check Path | `/api/health` |

`/Dockerfile`, `docker/Dockerfile.frontend` dosyasina symlink. Coolify eski
yolu (`/docker/Dockerfile.frontend`) gorurse o da ayni imaji uretir.

**Base Directory `/` olmali**, uygulama klasoru degil: derleme baglami repo
kokunu gorur, cunku Dockerfile dosyalari `src/frontend/storefront-next/`
yolundan kopyaliyor.

## Ortam degiskenleri

Yedisi de gerekli. `NEXT_PUBLIC_` ile baslayanlar derleme sirasinda koda
gomuldugu icin Coolify'da **"Build Variable" kutusu da isaretlenmeli** —
yoksa derleme gecer ama site Shopify'a baglanamaz.

| Degisken | Build Variable? | Not |
|---|---|---|
| `SHOPIFY_STORE_URL` | evet | `ovowebtest.myshopify.com` |
| `SHOPIFY_STOREFRONT_TOKEN` | evet | Storefront token. `shpat_` Admin token'dir, bu alana yazilmaz |
| `SHOPIFY_API_VERSION` | evet | `2026-07` |
| `NEXT_PUBLIC_SHOPIFY_STORE_URL` | evet | magaza adresi |
| `NEXT_PUBLIC_SHOPIFY_STOREFRONT_TOKEN` | evet | ayni genel Storefront token |
| `NEXT_PUBLIC_SHOPIFY_API_VERSION` | evet | `2026-07` |
| `NEXT_PUBLIC_DATA_SOURCE` | evet | `direct` |

Degerler bu depoda **yok** (`.env*` gitignore'da ve `.dockerignore`'da).
Shopify admin > Headless > Marmara Barber Headless > Storefront API'den alinir.

### Neden belirtec derleme aninda da gerekli
`/`, `/collections`, `/berber/panel`, `/finder` ve `/wholesale/taslak`
derleme aninda Shopify'dan veri cekip onceden uretiliyor (5 dakikalik ISR).
Belirtec yoksa `lib/shopify-server.ts` hata firlatir ve **derleme coker**.

### Tanimlanmamasi gerekenler
- `GITHUB_TOKEN` — tanimliysa site uzerinde **Revize Modu** acilir (ekip not
  birakma arayuzu). Musteriye acik yayinda tanimlanmaz.
  Zorunlu bir sebeple tanimlanacaksa `REVIZE_KAPALI=1` ile bastirilir.
- `NEXT_PUBLIC_DEV_LOGIN_EMAIL` — Shopify'a istek atmadan sahte hesapla
  giris yaptiran gelistirme kolayligi. Yayinda tanimlanmaz.

## Dockerfile'da bilerek yapilan iki sey

1. **`npm run build` degil, dogrudan `next build`.**
   `package.json`'daki `prebuild` adimi repo kokundeki 70 MB'lik
   `OvoV4.Town.json`'u okuyor. Urettigi `data/address/` klasoru (82 dosya,
   81 ilce dosyasi + il listesi) zaten depoda hazir, yeniden uretmeye gerek
   yok. Bu sayede o 70 MB derleme baglamina hic girmiyor.
   Adres verisini yenilemek gerekirse yerelde `npm run build:address-data`
   calistirilip sonuc commit'lenir.

2. **`public/` ayrica kopyalaniyor.**
   Next'in standalone ciktisi `public/` klasorunu icermez. Icinde hero
   videolari dahil ~97 MB varlik var; kopyalanmazsa site gorsel ve videosuz
   kalkar.

`data/address/` calisma aninda `process.cwd()/data/address` yolundan okunuyor.
Next bu dinamik yolu her zaman standalone ciktisina koymaz. Dockerfile dosyayi
ayrica kopyalar; `next.config.ts` icindeki `outputFileTracingIncludes` de ayni
klasoru ize ekler. Kopyalanmazsa il/ilce API'si kapta 500 verir.

Dort Shopify degiskeni bos gelirse derleme bilerek kirilir. Yesil bir imaj
ama bos vitrin olmasin diye.

## Vercel ile iliskisi
`main` dali hem Vercel'e hem Coolify'a baglanirsa her ikisi de ayni anda
yayinlar. Vercel surumu `base-shopify-project.vercel.app` adresinde.
Tek yayin isteniyorsa Vercel projesinin otomatik dagitimi kapatilmali.
