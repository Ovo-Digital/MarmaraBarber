import type { Customer } from "@/types/customer";

/**
 * Tasarımı görmek için sahte müşteri.
 *
 * SADECE geliştirme ortamında ve yalnızca /account?demo=1 adresiyle devreye
 * girer. Shopify'a hiçbir istek gitmez, mağazada müşteri kaydı OLUŞMAZ —
 * sadece hesap ekranlarının nasıl göründüğüne bakmak için.
 *
 * Üretim derlemesinde bu yol tamamen kapalıdır.
 */
export const DEMO_MUSTERI: Customer = {
  id: "gid://demo/Customer/1",
  email: "demo@marmarabarber.test",
  firstName: "Demo",
  lastName: "User",
  phone: "555-000-00-00",
  /* Geliştirmede /wholesale ortak panelini ve /berber/panel kademe ekranını
     görebilmek için. Üretimde bu müşteri hiç var olmuyor. */
  tags: ["wholesale-partner", "berber-gumus"],
  addresses: [
    {
      id: "gid://demo/Address/1",
      firstName: "Demo",
      lastName: "User",
      address1: "123 Barber Street",
      address2: "Suite 4",
      city: "Brooklyn",
      province: "NY",
      zip: "11201",
      country: "United States",
      phone: "555-000-00-00",
    },
  ],
  orders: [
    /* Kademe ilerlemesi ekranda bir şey göstersin diye iki büyük sipariş:
       son 12 ayın toplamı Gümüş eşiğini geçiyor, Altın'a yol görünüyor. */
    {
      orderNumber: 1008,
      processedAt: "2026-03-14T09:00:00Z",
      financialStatus: "PAID",
      fulfillmentStatus: "FULFILLED",
      totalPrice: 9800,
      currencyCode: "TRY",
      statusUrl: "#",
      /* Raf oyunu demoda da çalışsın: bu ürünler açık görünüyor. */
      urunler: ["bej-onluk", "564-tras-fircari"],
    },
    {
      orderNumber: 1026,
      processedAt: "2026-06-19T11:30:00Z",
      financialStatus: "PAID",
      fulfillmentStatus: "FULFILLED",
      totalPrice: 16400,
      currencyCode: "TRY",
      statusUrl: "#",
      urunler: ["954-tras-fircari", "barberfade-firca-r", "032-tarak"],
    },
    {
      orderNumber: 1042,
      processedAt: "2026-08-21T10:24:00Z",
      financialStatus: "PAID",
      fulfillmentStatus: "FULFILLED",
      totalPrice: 84.5,
      currencyCode: "TRY",
      statusUrl: "#",
      urunler: ["beyaz-boyun-bandi"],
    },
    {
      orderNumber: 1051,
      processedAt: "2026-09-02T15:10:00Z",
      financialStatus: "PAID",
      fulfillmentStatus: "UNFULFILLED",
      totalPrice: 129,
      currencyCode: "TRY",
      statusUrl: "#",
    },
  ],
};

/** Demo görünümü açık mı? Üretimde her zaman false. */
export function demoModu(arama: string | null): boolean {
  return process.env.NODE_ENV !== "production" && arama === "1";
}

/**
 * Geliştirme girişi açık mı?
 *
 * Giriş alanları bunu soruyor: açıksa alan `email` yerine `text` oluyor ki
 * "volkan" gibi e-posta olmayan kısa bir ad yazılabilsin. Üretim
 * derlemesinde her zaman false, alan yine e-posta olarak doğrulanıyor.
 */

/**
 * Geliştirmede tanımlı kullanıcı adı ile giriş denendi mi?
 *
 * Shopify'a istek gitmez, mağazada kayıt oluşmaz. Şifre KONTROL EDİLMİYOR ve
 * hiçbir yerde saklanmıyor — sadece e-posta eşleşmesine bakılıyor, böylece
 * gerçek bir parola koda ya da ortam dosyasına yazılmış olmuyor.
 *
 * Üretim derlemesinde tamamen kapalı.
 */
export function devGirisiAcik(): boolean {
  return (
    process.env.NODE_ENV !== "production" &&
    Boolean(process.env.NEXT_PUBLIC_DEV_LOGIN_EMAIL?.trim())
  );
}

export function demoGirisi(email: string): boolean {
  if (process.env.NODE_ENV === "production") return false;
  const tanimli = process.env.NEXT_PUBLIC_DEV_LOGIN_EMAIL?.trim().toLowerCase();
  if (!tanimli) return false;
  return email.trim().toLowerCase() === tanimli;
}
