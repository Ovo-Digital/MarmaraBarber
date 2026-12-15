import type { Metadata } from "next";
import { PartnerPage } from "@/components/slick/partner-page";
import { storefrontGetProduct } from "@/services/shopify/storefront-direct";
import { STAND_HANDLELARI } from "@/lib/stand-eslesme";
import type { Product } from "@/types/commerce";

export const metadata: Metadata = {
  title: "Partner portal",
  description: "Marmara Barber wholesale partners — orders, account and support.",
  robots: { index: false },
};

/* Standdaki ürünler Shopify'dan sunucuda çekiliyor: fiyat ve stok her zaman
   mağazadan geliyor, sahnedeki sunum fiyatları kullanılmıyor. Bir ürün
   mağazadan kalkarsa listeden kendiliğinden düşüyor. */
async function standUrunleri(): Promise<Product[]> {
  const hepsi = await Promise.all(
    STAND_HANDLELARI.map((h) => storefrontGetProduct(h).catch(() => null)),
  );
  return hepsi.filter((u): u is Product => Boolean(u));
}

export default async function Page() {
  return <PartnerPage standUrunleri={await standUrunleri()} />;
}
