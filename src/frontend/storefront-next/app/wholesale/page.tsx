import type { Metadata } from "next";
import { Suspense } from "react";
import { WholesalePage } from "@/components/slick/wholesale-page";
import { rafUrunleriGetir } from "@/lib/raf-urunleri";
import type { Product } from "@/types/commerce";

export const metadata: Metadata = {
  title: "Wholesale & distribution",
  description:
    "Stock Marmara Barber, or distribute the range in your market. Apply to become a partner, or sign in to your partner account.",
};

export default async function Page() {
  /* Raf ürünleri: berber panelindekiyle AYNI liste (bkz. lib/raf-urunleri.ts) */
  const urunler: Product[] = await rafUrunleriGetir();
  // useSearchParams (?tab=login) derleme sırasında Suspense sınırı istiyor
  return (
    <Suspense>
      <WholesalePage standUrunleri={urunler} />
    </Suspense>
  );
}
