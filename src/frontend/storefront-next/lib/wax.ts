import type { Product } from "@/types/commerce";

/**
 * WAX — TUTUŞ & PARLAKLIK
 *
 * Markanın kendi ölçeği: 0–10 arası tutuş ve parlaklık, ambalajın yan bandında
 * ve markanın kart görsellerinde aynı biçimde duruyor. Shopify'da bu veri yok.
 *
 * Kaynaklar:
 *  - barber_products.xlsx (Drive) → 7 ürün
 *  - Markanın kendi kart görselleri → Space, Clay, Paste
 * Eksik: Pomade, Caramel, Pudra Wax. Rakamları hiçbir kaynakta yok; ambalajın
 * yan yüzünde basılı ama vitrin fotoğraflarında o yüz okunmuyor.
 *
 * `renk` ambalaj rengi; ürün fotoğrafından örneklendi, siyah şeritte okunur
 * kalsın diye bir miktar açıldı.
 *
 * DEVİR NOTU: tablo mağazaya özel. Başka bir mağazanın SKU'ları tutmazsa ölçek
 * sessizce görünmez olur, sayfa bozulmaz.
 */
export type WaxKayit = {
  /** Ölçekten tıklanınca gidilecek ürün */
  handle: string;
  /** Kısa ad — ölçeğin altındaki "→ ..." satırında görünüyor */
  ad: string;
  /** 0–10 */
  tutus: number;
  /** 0–10 */
  parlaklik: number;
  renk: string;
};

export const WAX: Record<string, WaxKayit> = {
  "BW-100-SPC": { handle: "space-wax-100-ml", ad: "Space Wax 100 ml", tutus: 10, parlaklik: 0, renk: "#c08f55" },
  "BW-100-CLY": { handle: "clay-wax-100-ml", ad: "Clay Wax 100 ml", tutus: 10, parlaklik: 4, renk: "#2fb3ad" },
  "BW-100-PST": { handle: "paste-wax-100-ml", ad: "Paste Wax 100 ml", tutus: 6, parlaklik: 2, renk: "#e8488f" },
  "BW-150-SPI": { handle: "spider-wax-150-ml", ad: "Spider Wax 150 ml", tutus: 10, parlaklik: 10, renk: "#a9cc4f" },
  "BW-150-MAT": { handle: "matte-wax-150-ml", ad: "Mat Wax 150 ml", tutus: 10, parlaklik: 1, renk: "#d98ac7" },
  "BW-150-GUM": { handle: "gum-aqua-wax-150-ml", ad: "Gum Aqua Wax 150 ml", tutus: 8, parlaklik: 9, renk: "#4f9fd8" },
  "BW-150-TRO": { handle: "tropical-aqua-wax-150-ml", ad: "Tropical Aqua Wax 150 ml", tutus: 8, parlaklik: 9, renk: "#f84a9f" },
  "BW-150-RYL": { handle: "royal-aqua-wax-150-ml", ad: "Royal Aqua Wax 150 ml", tutus: 8, parlaklik: 9, renk: "#f5f53a" },
  "BW-150-TAM": { handle: "tampa-tobacco-aqua-wax-150-ml", ad: "Tampa Tobacco Aqua Wax 150 ml", tutus: 8, parlaklik: 9, renk: "#e05a6c" },
  "BW-150-CRE": { handle: "cream-wax-150-ml", ad: "Krem Wax 150 ml", tutus: 4, parlaklik: 6, renk: "#a8d8d8" },
};

const normalize = (sku: string) => sku.replace(/\s+/g, "").toUpperCase();

export function waxKaydi(product: Product): WaxKayit | null {
  for (const v of product.variants ?? []) {
    if (!v.sku) continue;
    const bulunan = WAX[normalize(v.sku)];
    if (bulunan) return bulunan;
  }
  return null;
}

export type WaxOlcu = "tutus" | "parlaklik";

/**
 * Bir ölçünün her değerinde hangi ürün var. Ölçekte rakama basınca oraya
 * gidiliyor; ürünü olmayan değer tıklanmıyor.
 *
 * Şu anki veriyle tutuşta yalnız 4, 6, 8 ve 10 dolu; parlaklıkta 3, 5, 7 ve 8 boş.
 * Eksik üç ürünün (Pomade, Caramel, Pudra) rakamı gelince kendiliğinden dolar.
 */
export function degerdekiUrunler(olcu: WaxOlcu, deger: number, haricHandle?: string): WaxKayit[] {
  return Object.values(WAX).filter((w) => w[olcu] === deger && w.handle !== haricHandle);
}

/** Rakamın yanındaki kelime veriden üretiliyor — elle yazılmıyor ki çelişmesin. */
export function tutusKelimesi(n: number): string {
  if (n >= 10) return "Ekstrem tutuş";
  if (n >= 8) return "Güçlü tutuş";
  if (n >= 5) return "Orta tutuş";
  return "Hafif tutuş";
}

export function parlaklikKelimesi(n: number): string {
  if (n <= 0) return "Tam mat";
  if (n <= 3) return "Mat";
  if (n <= 6) return "Doğal parlaklık";
  if (n <= 9) return "Parlak";
  return "Maksimum parlaklık";
}

/** Filtre kovaları. Parlaklık tutuştan daha ayırt edici: tutuşta 10 üründen
 *  4'ü 8, 4'ü 10 — "güçlü" seçilince neredeyse hepsi geliyor. */
export const PARLAKLIK_KOVALARI = ["Mat", "Doğal", "Parlak"] as const;
export type ParlaklikKovasi = (typeof PARLAKLIK_KOVALARI)[number];

export function parlaklikKovasi(n: number): ParlaklikKovasi {
  if (n <= 3) return "Mat";
  if (n <= 6) return "Doğal";
  return "Parlak";
}

export const TUTUS_KOVALARI = ["Hafif", "Orta", "Güçlü"] as const;
export type TutusKovasi = (typeof TUTUS_KOVALARI)[number];

export function tutusKovasi(n: number): TutusKovasi {
  if (n <= 4) return "Hafif";
  if (n <= 7) return "Orta";
  return "Güçlü";
}

/** Dolu hücredeki rakam siyah mı beyaz mı — zemin rengine göre. */
export function okunurYazi(hex: string): string {
  const s = hex.replace("#", "");
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(s.slice(i, i + 2), 16) / 255);
  const ton = (c: number) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  const parlak = 0.2126 * ton(r) + 0.7152 * ton(g) + 0.0722 * ton(b);
  return parlak > 0.45 ? "#14110f" : "#ffffff";
}
