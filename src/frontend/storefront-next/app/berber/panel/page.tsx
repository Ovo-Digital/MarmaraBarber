import type { Metadata } from "next";
import { BerberPanel } from "@/components/slick/berber-panel";
import { rafUrunleriGetir } from "@/lib/raf-urunleri";
import type { Product } from "@/types/commerce";

export const metadata: Metadata = {
  title: "Barber panel",
  robots: { index: false },
};

/* Raf ürünleri 5 dakikada bir tazelensin: fiyat ve görsel Shopify'dan. */
export const revalidate = 300;

export default async function Page() {
  const urunler: Product[] = await rafUrunleriGetir();
  return <BerberPanel rafUrunleri={urunler} />;
}
