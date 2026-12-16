import { KOKU_NOTALARI, type NotaPiramidi } from "@/lib/koku-notalari";
import type { Product } from "@/types/commerce";

/**
 * KOKU AİLELERİ
 *
 * Shopify'da ürünlerin koku bilgisi yok (ne metafield ne etiket). B2B panelinde
 * SKU bazında tepe/orta/taban notaları duruyor; `koku-notalari.ts` onun vitrine
 * indirgenmiş hâli. Burada o ham notalar müşterinin anlayacağı 6 aileye çevriliyor.
 *
 * Neden tepe notası daha ağır: erkek kolonyalarının neredeyse hepsinde taban nota
 * odunsu/amber. Tabana göre sınıflandırınca 101 üründen 85'i "Odunsu" çıkıyor ve
 * filtre hiçbir şeyi elemiyor. Ayırt edici olan, şişeyi açınca gelen ilk koku.
 */

export const KOKU_AILELERI = [
  "Narenciye & Ferah",
  "Çiçeksi",
  "Baharatlı",
  "Odunsu",
  "Amber & Misk",
  "Tatlı",
] as const;

export type KokuAilesi = (typeof KOKU_AILELERI)[number];

/**
 * Tek nota → tek aile. Sıra önemli: ilk eşleşen kazanır, o yüzden spesifik
 * aileler (Tatlı, Amber) genel olanlardan (Narenciye & Ferah) önce geliyor.
 * Aksi hâlde "vanilla musk" gibi bir nota "fresh" içerdiği için yanlış düşerdi.
 */
const KURAL: readonly (readonly [KokuAilesi, readonly string[]])[] = [
  ["Tatlı", ["vanil", "caramel", "karamel", "chocolate", "cacao", "kakao", "coffee", "kahve",
    "sugar", "şeker", "amaretto", "creamy", "cream", "honey", "praline", "toffee",
    "peach", "şeftali", "currant", "raspberry", "fruity", "meyve", "benzoin"]],
  ["Amber & Misk", ["amber", "ambergris", "labdanum", "tonka", "balsamic", "musk", "misk",
    "myrrh", "cashmeran", "suede", "leather", "deri", "olibanum"]],
  ["Baharatlı", ["spic", "baharat", "pepper", "biber", "cardamom", "kakule", "cinnamon", "tarçın",
    "ginger", "zencefil", "clove", "karanfil", "saffron", "safran", "nutmeg",
    "coriander", "anis", "juniper", "ardıç", "laurus", "defne", "rosemary",
    "biberiye", "sage", "adaçayı", "quicine"]],
  ["Odunsu", ["wood", "ahşap", "odun", "cedar", "sedir", "sandal", "vetiver", "patchouli",
    "paçuli", "oak", "mahogany", "maun", "oud", "guaiac", "cashmer", "cypriol",
    "moss", "yosun", "pine", "çam", "cypress", "birch", "earthly", "earth", "toprak"]],
  ["Çiçeksi", ["jasmine", "yasemin", "rose", "gül", "lavender", "lavanta", "muguet", "blossom",
    "çiçek", "violet", "menekşe", "geranium", "sardunya", "mimosa", "flower", "floral",
    "lotus", "carnation", "lily", "iris", "freesia", "peony", "neroli", "ylang"]],
  ["Narenciye & Ferah", ["citrus", "narenciye", "lemon", "limon", "bergamot", "orange", "portakal",
    "grapefruit", "greyfurt", "mandarin", "mandalina", "tangerine", "yuzu",
    "pomelo", "lime", "citron", "petitgrain", "crabapple", "apple", "elma",
    "marine", "sea", "deniz", "seaweed", "ozone", "aquatic", "water", "mint",
    "nane", "eucalyptus", "okaliptüs", "green", "fresh", "ferah", "aldehyde",
    "galbanum", "aromatic"]],
];

/** Tepe notası ilk izlenimi verir, taban nota neredeyse her üründe aynı. */
const AGIRLIK = [2, 1, 0.8] as const;

/** Notalar virgül, bölü, tire ya da "and" ile ayrılmış olabiliyor (veri düzensiz). */
function notalariAyir(metin: string): string[] {
  return metin
    .split(/[,;/|–—-]+|\sand\s|\s&\s/i)
    .map((s) => s.replace(/["*()]/g, "").trim().toLowerCase())
    .filter((s) => s.length > 2);
}

function notaninAilesi(nota: string): KokuAilesi | null {
  for (const [aile, kelimeler] of KURAL) {
    if (kelimeler.some((k) => nota.includes(k))) return aile;
  }
  return null;
}

/** Vitrinde kullanılan SKU biçimine getir: boşluksuz, büyük harf. */
const normalizeSku = (sku: string) => sku.replace(/\s+/g, "").toUpperCase();

/** BC-400-21-S → "21" · BC-500-GLD → "GLD". Aynı koku, farklı boy. */
function kokuKodu(sku: string): string | null {
  const m = normalizeSku(sku).match(/^BC[SC]?-\d+-([A-Z0-9]+?)(-S)?$/);
  return m ? m[1] : null;
}

export function notalariBul(product: Product): NotaPiramidi | null {
  const skular = (product.variants ?? []).map((v) => v.sku).filter(Boolean) as string[];
  for (const sku of skular) {
    const tam = KOKU_NOTALARI[normalizeSku(sku)];
    if (tam) return tam;
  }
  for (const sku of skular) {
    const kod = kokuKodu(sku);
    if (kod) {
      const kodlu = KOKU_NOTALARI["#" + kod];
      if (kodlu) return kodlu;
    }
  }
  return null;
}


/**
 * İKİNCİ KAYNAK — ürün açıklaması.
 *
 * Parfümlerin B2B'de nota kaydı yok (20 üründen 18'i boş) ama Shopify
 * açıklamasında "KOKU HİKAYESİ" paragrafı gerçek notaları sayıyor:
 * "ud notaları", "gül notası", "pembe biber", "kehribar", "misk".
 * Buradaki kelimeler nota ADI; "taze", "ferah" gibi pazarlama sıfatları
 * bilerek yok — olsaydı her ürün her aileye düşerdi.
 */
const METIN_KURAL: readonly (readonly [KokuAilesi, readonly string[]])[] = [
  ["Tatlı", ["vanilya", "vanilla", "karamel", "çikolata", "kakao", "kahve", "şeker",
    "amaretto", "krema", "kremsi", "praline", "şeftali", "frambuaz", "kuş üzümü",
    "tatlılık", "meyveli", "çilek", "reçel"]],
  ["Amber & Misk", ["amber", "kehribar", "ambergris", "labdanum", "tonka", "balsamik",
    "misk", "musk", "kaşmir", "süet", "deri notası", "oryantal"]],
  ["Baharatlı", ["baharat", "biber", "kakule", "tarçın", "zencefil", "karanfil",
    "safran", "hindistan cevizi", "kişniş", "anason", "ardıç", "defne",
    "biberiye", "adaçayı"]],
  ["Odunsu", ["odunsu", "ahşap", "sedir", "sandal", "vetiver", "paçuli", "patchouli",
    "meşe", "maun", "ud ", "oud", "akgürgen", "yosun", "çam", "servi"]],
  ["Çiçeksi", ["yasemin", "gül ", "gül,", "gülün", "gülü", "lavanta", "müge", "muguet",
    "çiçek", "menekşe", "sardunya", "mimoza", "lotus", "zambak", "süsen",
    "neroli", "ylang"]],
  ["Narenciye & Ferah", ["narenciye", "limon", "bergamot", "portakal", "greyfurt",
    "mandalina", "misket limonu", "deniz", "okyanus", "su notası", "nane",
    "okaliptüs", "aldehit", "galbanum", "aromatik", "fujer"]],
];

/** Açıklamanın koku anlatan kısmı; yoksa tamamı. */
function kokuMetni(aciklama: string): string {
  const m = aciklama.match(/KOKU H[İI]KAYES[İI]([\s\S]*)/i);
  return (m ? m[1] : aciklama).toLocaleLowerCase("tr");
}

/**
 * Açıklamadan aile çıkarımı. En az 2 nota eşleşmesi aranıyor: tek kelimeyle
 * karar verilince aksesuar açıklamaları bile koku ailesine düşüyordu.
 */
function metindenAileler(aciklama: string): KokuAilesi[] {
  if (!aciklama) return [];
  const metin = kokuMetni(aciklama);
  const puan = new Map<KokuAilesi, number>();
  let toplam = 0;
  for (const [aile, kelimeler] of METIN_KURAL) {
    const n = kelimeler.filter((k) => metin.includes(k)).length;
    if (n) {
      puan.set(aile, n);
      toplam += n;
    }
  }
  if (toplam < 2) return [];
  const sirali = [...puan.entries()].sort((a, b) => b[1] - a[1]);
  const enYuksek = sirali[0][1];
  return sirali
    .filter(([, v]) => v >= enYuksek * 0.6)
    .slice(0, 2)
    .map(([a]) => a);
}

/**
 * Ürünün koku ailesi/aileleri. En yüksek puanlı aile, bir de puanı onun
 * %60'ına ulaşan ikinci aile — gerçek parfümeride de bir koku iki aileye girer
 * (ör. No.4 hem Odunsu hem Amber & Misk).
 */
export function kokuAileleri(product: Product): KokuAilesi[] {
  const notalar = notalariBul(product);
  // B2B'de nota kaydı yoksa ürün açıklamasına düş — parfümlerin tamamı
  // ve kolonyaların bir kısmı ancak böyle sınıflanıyor.
  if (!notalar) return metindenAileler(product.description ?? "");

  const puan = new Map<KokuAilesi, number>();
  notalar.forEach((katman, i) => {
    for (const nota of notalariAyir(katman)) {
      const aile = notaninAilesi(nota);
      if (aile) puan.set(aile, (puan.get(aile) ?? 0) + AGIRLIK[i]);
    }
  });

  const sirali = [...puan.entries()].sort((a, b) => b[1] - a[1]);
  if (!sirali.length) return [];
  const enYuksek = sirali[0][1];
  return sirali
    .filter(([, v]) => v >= enYuksek * 0.6)
    .slice(0, 2)
    .map(([aile]) => aile);
}

/** Notaları tek satırda okunur hâle getirir — ürün kartı/detayı için. */
export function notaOzeti(product: Product): string | null {
  const n = notalariBul(product);
  if (!n) return null;
  return n.filter(Boolean).join(" · ") || null;
}

/**
 * Listedeki ürünlerden koku filtresi kurulur. Koku bilgisi olan ürün sayısı
 * azsa filtre hiç gösterilmez: aksesuar listesinde "Koku" başlığı anlamsız,
 * parfümde ise 20 üründen 18'inin notası B2B'de yok — filtre açılsa müşteri
 * tek seçimle ürünlerin çoğunu kaybederdi.
 */
export const KOKU_FILTRE_ESIGI = 4;

export function buildKokuFacet(products: Product[]): { value: KokuAilesi; count: number }[] {
  const sayim = new Map<KokuAilesi, number>();
  let kokuluUrun = 0;
  for (const p of products) {
    const aileler = kokuAileleri(p);
    if (aileler.length) kokuluUrun++;
    for (const a of aileler) sayim.set(a, (sayim.get(a) ?? 0) + 1);
  }
  if (kokuluUrun < KOKU_FILTRE_ESIGI) return [];
  return KOKU_AILELERI.filter((a) => (sayim.get(a) ?? 0) > 0).map((a) => ({
    value: a,
    count: sayim.get(a) ?? 0,
  }));
}
