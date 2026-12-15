import type { Customer } from "@/types/customer";

/**
 * Berber rafı — hangi ürünler açılmış?
 *
 * Kurgu: raf baştan görünüyor ama ürünler kapalı (siyah siluet + soru
 * işareti). Berber bir ürünü satın aldığında o ürün rafta açılıyor.
 * Açılma SAHTE DEĞİL: Shopify'daki sipariş satırlarından geliyor.
 *
 * İptal/iade edilen sipariş sayılmıyor — ödenmiş siparişe bakıyoruz, aynı
 * kural sadakat puanında da geçerli (bkz. lib/berber-puan.ts).
 */

/** Rafı açan sipariş durumları — ödenmemiş sipariş ürünü açmıyor. */
const SAYILAN_ODEME = new Set(["PAID", "PARTIALLY_REFUNDED"]);

/** Müşterinin satın alarak açtığı ürün handle'ları. */
export function acilanUrunler(musteri: Pick<Customer, "orders"> | null | undefined): Set<string> {
  const acik = new Set<string>();
  for (const siparis of musteri?.orders ?? []) {
    if (!SAYILAN_ODEME.has((siparis.financialStatus ?? "").toUpperCase())) continue;
    for (const handle of siparis.urunler ?? []) acik.add(handle);
  }
  return acik;
}

/** Rafın doluluğu — ilerleme çubuğu ve "x / y" yazısı için. */
export function rafDurumu(tumHandleler: string[], acik: Set<string>) {
  const acilan = tumHandleler.filter((h) => acik.has(h)).length;
  const toplam = tumHandleler.length;
  return {
    acilan,
    toplam,
    oran: toplam ? Math.round((acilan / toplam) * 100) : 0,
  };
}
