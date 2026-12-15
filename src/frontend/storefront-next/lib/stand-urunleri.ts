/**
 * Standdaki ürünleri Shopify'dan çeken sunucu yardımcısı.
 *
 * Fiyat ve stok her zaman mağazadan geliyor; sahnedeki sunum fiyatları
 * kullanılmıyor. Bir ürün mağazadan kalkarsa listeden kendiliğinden düşüyor.
 * Standı gösteren her sayfa (panel, toptan, /stand) aynı listeyi kullanıyor.
 */

import { storefrontGetProduct } from "@/services/shopify/storefront-direct";
import { STAND_HANDLELARI } from "@/lib/stand-eslesme";
import type { Product } from "@/types/commerce";

export async function standUrunleriGetir(): Promise<Product[]> {
  const hepsi = await Promise.all(
    STAND_HANDLELARI.map((h) => storefrontGetProduct(h).catch(() => null)),
  );
  return hepsi.filter((u): u is Product => Boolean(u));
}
