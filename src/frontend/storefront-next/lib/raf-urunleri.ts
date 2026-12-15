import { storefrontGetProducts } from "@/services/shopify/storefront-direct";
import type { Product } from "@/types/commerce";

/**
 * Rafta duran ürünler — partner sayfası ve berber paneli AYNI listeyi
 * kullanıyor, yoksa "açılan" sayısı iki yerde farklı çıkardı.
 *
 * Neden stand eşleşmesi değil: `lib/stand-eslesme.ts` 13 satırdan sadece
 * 5'inde gerçek handle tutuyor (gerisi mağazada yok ya da taslak). Beş
 * kutuluk raf oyun hissi vermiyor. Burada mağazanın kendi ürün listesini
 * alıyoruz — mağaza devredildiğinde raf da yeni kataloğa göre doluyor,
 * kodda hiçbir ürün sabitlenmiyor.
 *
 * Shopify'a ulaşılamazsa boş dönüyor; çağıran sayfa bölümü hiç çizmiyor.
 */
export async function rafUrunleriGetir(adet = 16): Promise<Product[]> {
  try {
    return await storefrontGetProducts(adet);
  } catch {
    return [];
  }
}
