/**
 * 3D standdaki ürünlerin Shopify karşılıkları.
 *
 * Stand, Rossmann sunumu için modellendi ve kendi ürün kimlikleri var
 * (`pid`). Sitede fiyat gösterip sepete atabilmek için her pid'in Shopify
 * `handle`'ı lazım. Eşleşmeyen ürün kodda fiyatsız kalıyor — uydurma fiyat
 * yazılmıyor, "sitede yok" deniyor.
 *
 * DURUM (12 Ara 2026): standdaki 11 üründen 5'i mağazada yayında.
 * Punisher ve Revenge pudra waxları Shopify'da TASLAK (yayına alınmadı),
 * Cosmic, Rocket, Curly Cream ve Styler Cream mağazada hiç yok.
 * Volkan "sen olanlara yap" dedi; eksikler açılınca buraya handle yazmak
 * yeterli, başka hiçbir yeri değiştirmek gerekmiyor.
 *
 * Buradaki fiyatlar Rossmann'a özel olduğu için standdan TAŞINMIYOR;
 * fiyat her zaman Shopify'dan, indirim de berberin kademesinden geliyor.
 */

export type StandEslesme = {
  /** Standın kendi ürün kimliği */
  pid: string;
  /** Shopify ürün handle'ı — null ise ürün mağazada yok */
  handle: string | null;
  /** Mağazada neden olmadığı; arayüzde kullanıcıya gösterilmiyor, not */
  not?: string;
};

export const STAND_ESLESME: StandEslesme[] = [
  { pid: "cosmic", handle: null, not: "Mağazada yok" },
  { pid: "space", handle: "space-wax-100-ml" },
  { pid: "rocket", handle: null, not: "Mağazada yok" },
  { pid: "punisher", handle: null, not: "Shopify'da taslak — yayına alınınca handle yazılacak" },
  { pid: "revenge", handle: null, not: "Shopify'da taslak — yayına alınınca handle yazılacak" },
  { pid: "curly", handle: null, not: "Mağazada yok" },
  { pid: "styler", handle: null, not: "Mağazada yok" },
  { pid: "seasalt", handle: "deniz-tuzlu-poseidon-sprey-200-ml" },
  { pid: "keratin", handle: "no-1-keratin-cift-fazli-fon-suyu-500-ml" },
  { pid: "collagen", handle: "no-2-kolajen-cift-fazli-fon-suyu-500-ml" },
  { pid: "no16", handle: "no-16-sac-spreyi-400-ml" },
];

/** pid → handle; eşleşme yoksa null */
export function standHandle(pid: string | null | undefined): string | null {
  if (!pid) return null;
  return STAND_ESLESME.find((e) => e.pid === pid)?.handle ?? null;
}

/** Sitede satılabilen stand ürünlerinin handle listesi */
export const STAND_HANDLELARI = STAND_ESLESME.map((e) => e.handle).filter(
  (h): h is string => Boolean(h),
);
