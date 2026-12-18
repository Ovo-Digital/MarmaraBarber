export const SITE_NAME = "Marmara Barber";
export const SITE_TAGLINE = "Profesyonel berber ve grooming ürünleri";

export const ANNOUNCEMENT_SLIDES = [
  { text: "SUBSCRIBE & SAVE — PARTNER PAKETLERİNDE ÖZEL FİYAT", href: "/collections/paketler" },
  { text: "TÜM SİPARİŞLERDE ÜCRETSİZ KARGO", href: "/kargo-ve-teslimat" },
  { text: "PROFESYONEL BERBER ÜRÜNLERİ — KEŞFET", href: "/products" },
];

export const ANNOUNCEMENT_SIDE_LINK = {
  label: "Bundle & Save",
  href: "/collections/paketler",
};

/** Geriye uyumluluk */
export const PROMO_MESSAGES = ANNOUNCEMENT_SLIDES;

export type NavChild = { label: string; href: string };
export type NavItem = {
  label: string;
  href: string;
  children?: { label: string; href: string; children?: NavChild[] }[];
  /**
   * Menüde öne çıksın mı. "direk" = yazının soluna berber direği şeridi
   * (kırmızı-beyaz çapraz bant, imleçle dönüyor). Etiket adına bakarak
   * değil bu bayrakla karar veriliyor — menü metni değişince bozulmasın.
   */
  vurgu?: "direk";
};

/** Slick düzeni: logo sol → tüm linkler yan yana → ikonlar sağ */
export const MAIN_NAV: NavItem[] = [
  {
    label: "SHOP",
    href: "/products",
    children: [
      { label: "COLOGNE", href: "/collections/kolonya" },
      { label: "FRAGRANCE", href: "/collections/parfum" },
      { label: "HAIR STYLING", href: "/collections/sac-sekillendirici" },
      { label: "HAIR CARE", href: "/collections/sac-bakimi" },
      { label: "BEARD", href: "/collections/sakal-bakim" },
      { label: "SHAVING", href: "/collections/tiras" },
      { label: "ACCESSORIES", href: "/collections/aksesuar" },
      { label: "HOME FRAGRANCE", href: "/collections/ev-kokusu" },
    ],
  },
  { label: "PARTNER", href: "/wholesale", vurgu: "direk" },
  { label: "ABOUT", href: "/hakkimizda" },
  { label: "CONTACT", href: "/iletisim" },
];

/** Geriye uyumluluk */
export const MAIN_NAV_LEFT = MAIN_NAV.filter((i) =>
  ["SHOP"].includes(i.label),
);
export const MAIN_NAV_RIGHT = MAIN_NAV.filter(
  (i) => !["SHOP"].includes(i.label),
);

/** Mega menu — Slick: düz kategori linkleri (2 kolon) + sağda featured kartlar */
export const MEGA_LINKS = [
  { label: "COLOGNE", href: "/collections/kolonya" },
  { label: "FRAGRANCE", href: "/collections/parfum" },
  { label: "HAIR STYLING", href: "/collections/sac-sekillendirici" },
  { label: "HAIR CARE", href: "/collections/sac-bakimi" },
  { label: "BEARD", href: "/collections/sakal-bakim" },
  { label: "SHAVING", href: "/collections/tiras" },
  { label: "ACCESSORIES", href: "/collections/aksesuar" },
  { label: "HOME FRAGRANCE", href: "/collections/ev-kokusu" },
];

export const MEGA_FEATURED = [
  {
    title: "Partner Paketleri",
    href: "/collections/paketler",
    image: "/catalog/marmara/caramel-wax-150-ml__43143035420897.png",
  },
  {
    title: "Aksesuarlar",
    href: "/collections/aksesuar",
    image: "/catalog/marmara/beyaz-penuar-takim-pro__41825411104993.jpg",
  },
];

export const HOME_CATEGORY_TABS = [
  { label: "COLOGNE", href: "/collections/kolonya" },
  { label: "FRAGRANCE", href: "/collections/parfum" },
  { label: "HAIR STYLING", href: "/collections/sac-sekillendirici" },
  { label: "HAIR CARE", href: "/collections/sac-bakimi" },
  { label: "BEARD", href: "/collections/sakal-bakim" },
  { label: "SHAVING", href: "/collections/tiras" },
  { label: "ACCESSORIES", href: "/collections/aksesuar" },
  { label: "HOME FRAGRANCE", href: "/collections/ev-kokusu" },
];

export const HOME_SHOP_TILES = [
  {
    title: "STYLING",
    href: "/products?type=Sa%C3%A7%20%C5%9Eekillendirici",
    cta: "SHOP NOW",
    imageHint: "wax",
  },
  {
    title: "HAIR CARE",
    href: "/collections/fon-suyu",
    cta: "SHOP NOW",
    imageHint: "fon",
  },
  {
    title: "ACCESSORIES",
    href: "/products?type=Penuar",
    cta: "SHOP NOW",
    imageHint: "penuar",
  },
  {
    title: "SKIN CARE",
    href: "/collections/cilt-bakimi-1",
    cta: "SHOP NOW",
    imageHint: "cilt",
  },
  {
    title: "SETS & BUNDLES",
    href: "/collections/paketler",
    cta: "SHOP NOW",
    imageHint: "paket",
  },
];

export const TRUST_STATS = [
  { label: "SINCE 1970", sub: "Barber heritage" },
  { label: "MADE IN TURKEY", sub: "Own production" },
  { label: "10,000+ BARBERS", sub: "Professional choice" },
  { label: "FULL RANGE", sub: "Cologne, styling, skin & tools" },
];

export const PRESS_LOGOS = ["GQ", "Men's Health", "Forbes", "Esquire", "Barber Mag"];

export const TESTIMONIALS = [
  {
    quote: "Salonumuzda yıllardır Marmara kullanıyoruz. Kolonya ve wax ürünleri gerçekten fark yaratıyor.",
    author: "Ahmet K.",
  },
  {
    quote: "Müşterilerime güvenle önerdiğim tek marka. Kokusu ve kalıcılığı mükemmel.",
    author: "Burak Y.",
  },
  {
    quote: "Partner paketiyle stok maliyeti düştü, ürün çeşitliliği arttı. Çok memnunuz.",
    author: "Serkan D.",
  },
  {
    quote: "Fön suları ve şekillendiriciler günlük kullanımda vazgeçilmez oldu.",
    author: "Emre T.",
  },
  {
    quote: "Parfüm serisi müşterilerden sürekli övgü alıyor. Kalite/fiyat dengesi süper.",
    author: "Caner A.",
  },
  {
    quote: "Sipariş hızlı geldi, ürünler taze ve orijinal. Tekrar alacağız.",
    author: "Mert S.",
  },
];

export const FOOTER_COLUMNS = [
  {
    title: "SHOP",
    links: [
      { label: "All products", href: "/products" },
      { label: "Collections", href: "/collections" },
      { label: "Find your formula", href: "/finder" },
      { label: "Partner", href: "/wholesale" },
    ],
  },
  {
    title: "COMPANY",
    links: [
      { label: "About", href: "/hakkimizda" },
      { label: "Stores", href: "/magazalar" },
      { label: "Careers", href: "/kariyer" },
      { label: "Contact", href: "/iletisim" },
    ],
  },
  {
    title: "SUPPORT",
    links: [
      { label: "My account", href: "/account" },
      { label: "FAQ", href: "/sss" },
      { label: "Shipping & delivery", href: "/kargo-ve-teslimat" },
      { label: "Returns & exchanges", href: "/iade-ve-degisim" },
      { label: "Distance sales agreement", href: "/mesafeli-satis-sozlesmesi" },
      { label: "Terms of service", href: "/uyelik-sozlesmesi" },
      { label: "KVKK notice", href: "/kvkk-aydinlatma-metni" },
      { label: "Privacy policy", href: "/gizlilik-politikasi" },
      { label: "Cookie policy", href: "/cerez-politikasi" },
    ],
  },
];

export const FOOTER_NEWSLETTER = {
  title: "JOIN THE MARMARA SIDE",
  body: "Yeni ürünler, sınırlı seriler ve özel tekliflerden ilk sen haberdar ol. Profesyoneller için.",
};

export const INSTAGRAM_HANDLES = [
  "caramel-wax-150-ml",
  "matte-wax-150-ml",
  "no-1-edc-kolonya-cam-sise-500-ml",
  "obsessed-edp-erkek-parfum-100-ml",
  "no-1-keratin-cift-fazli-fon-suyu-500-ml",
  "hangover-edp-erkek-parfum-100-ml",
];

/**
 * Anasayfa video şeridi.
 *
 * Ürün handle'ı → o ürünün videosu. Dosyaları public/media/ altına koy,
 * yolu buraya yaz; video verilmeyen üründe ürün görseli gösterilir.
 * Örnek: "space-wax-100-ml": { video: "/media/space-wax.mp4", poster: "/media/space-wax.jpg" }
 */
export const HOME_REEL_MEDIA: Record<string, { video?: string; poster?: string }> = {};

/**
 * Anasayfadaki "Ürün yelpazesi" şeridinde önce hangi ürün tipleri görünsün.
 *
 * Shopify'daki `productType` değerleriyle eşleşir; buradaki sıra ekrandaki
 * sırayı belirler. Listede olmayan tipler sonra, kendi sıralarıyla gelir.
 * Mağaza devredildiğinde tek yapılacak bu listeyi yeni tiplere çevirmek.
 */
export const RANGE_TYPE_PRIORITY = [
  "Saç Şekillendirici",
  "Sakal Şekillendirici",
  "Tıraş Jeli",
  "Fön Suyu",
];

/**
 * "Formülünü bul" akışı.
 *
 * Önce alan (saç / sakal), sonra o alana ait tip sorusu, sonra bütçe.
 * `tipler` Shopify'daki productType değerleriyle, `anahtar` ürün adındaki
 * kelimelerle eşleşir — ürün handle'ı sabitlenmiyor, mağaza devredildiğinde
 * sadece bu liste yeni kataloğa çevriliyor.
 *
 * Bir seçeneğin anahtarları hiçbir ürünü tutmazsa o alanın tüm ürünleri
 * gösterilir; akış boş ekranda kalmaz.
 */
/**
 * `ikon` — şıkkın üstündeki küçük işaret. Burada sadece ANAHTARI duruyor,
 * çizimin kendisi finder.tsx içinde: veri dosyasına JSX koymamak için.
 *
 * `gorsel` — fare şıkkın üstüne gelince arkada beliren fotoğraf
 * (`/public` altında). Boş bırakılırsa arka plan değişmez, akış bozulmaz.
 */
export type FinderIkon =
  | "sac"
  | "sakal"
  | "ince"
  | "normal"
  | "kalin"
  | "kivircik"
  | "yeni-sakal"
  | "kisa-sakal"
  | "uzun-sakal";

export type FinderSecenek = {
  label: string;
  anahtar: string[];
  ikon?: FinderIkon;
  gorsel?: string;
};
export type FinderAlan = {
  id: string;
  label: string;
  tipler: string[];
  soru: string;
  ikon?: FinderIkon;
  gorsel?: string;
  secenekler: FinderSecenek[];
};

export const FINDER_ALANLAR: FinderAlan[] = [
  {
    id: "sac",
    label: "Saç",
    tipler: ["Saç Şekillendirici", "Şampuan", "Saç Kremi", "Fön Suyu", "Saç Boyası"],
    soru: "Saçın nasıl?",
    ikon: "sac",
    gorsel: "/finder/sac.jpg",
    secenekler: [
      {
        label: "İnce, hacim istiyorum",
        anahtar: ["matte", "mat", "clay", "powder", "paste", "toz"],
        ikon: "ince",
        gorsel: "/finder/ince.jpg",
      },
      {
        label: "Normal",
        anahtar: ["wax", "pomade", "styling", "krem"],
        ikon: "normal",
        gorsel: "/finder/normal.jpg",
      },
      {
        label: "Kalın ve sert",
        anahtar: ["gum", "spider", "strong", "extra", "sert", "güçlü"],
        ikon: "kalin",
        gorsel: "/finder/kalin.jpg",
      },
      {
        label: "Kıvırcık ya da dalgalı",
        anahtar: ["aqua", "gel", "jöle", "pomade", "fön", "keratin"],
        ikon: "kivircik",
        gorsel: "/finder/kivircik.jpg",
      },
    ],
  },
  {
    id: "sakal",
    label: "Sakal",
    tipler: ["Sakal Yağı", "Sakal Şampuanı", "Sakal Bakım", "Sakal Şekillendirici", "Cilt Bakımı"],
    soru: "Sakalın nasıl?",
    ikon: "sakal",
    gorsel: "/finder/sakal.jpg",
    secenekler: [
      {
        label: "Yeni uzatıyorum",
        anahtar: ["yağ", "oil", "serum", "bakım"],
        ikon: "yeni-sakal",
        gorsel: "/finder/sakal-yeni.jpg",
      },
      {
        label: "Kısa sakal",
        anahtar: ["wax", "balm", "şekillendirici", "balsam", "krem"],
        ikon: "kisa-sakal",
        gorsel: "/finder/sakal-kisa.jpg",
      },
      {
        label: "Uzun sakal",
        anahtar: ["şampuan", "shampoo", "yağ", "oil"],
        ikon: "uzun-sakal",
        gorsel: "/finder/sakal-uzun.jpg",
      },
    ],
  },
];

/**
 * Hızlı görüşme takvimi.
 *
 * Mağazanın görüşme saatleri burada; takvimde gün ve saat buradan üretiliyor.
 * Kodun içine tarih ya da saat yazılmıyor — ABD distribütörü devraldığında
 * kendi saatlerini bu dosyadan değiştiriyor.
 *
 * Takvim gerçek bir randevu sistemine BAĞLI DEĞİL: seçilen gün/saat talep
 * olarak düşüyor, kesinleşmesi için geri dönüş yapılıyor. Ekranda da böyle
 * yazıyor — "randevunuz onaylandı" denmiyor.
 */
export const GORUSME_AYARLARI = {
  /** Görüşme yapılan günler. 0 Pazar … 6 Cumartesi */
  gunler: [1, 2, 3, 4, 5],
  /** Seçilebilen saatler (mağazanın yerel saati) */
  saatler: ["10:00", "11:00", "12:00", "14:00", "15:00", "16:00", "17:00"],
  /** Bugünden kaç gün ileriye kadar seçilebilir */
  ileriGun: 30,
  /** En erken kaç saat sonrasına randevu istenebilir */
  enErkenSaat: 24,
};
