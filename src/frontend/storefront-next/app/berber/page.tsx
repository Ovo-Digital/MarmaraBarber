import type { Metadata } from "next";
import { BerberPage } from "@/components/slick/berber-page";

export const metadata: Metadata = {
  title: "Barber sign in",
  description: "Approved Marmara Barber partners sign in here.",
};

/**
 * 15 Ara: Sayfa sadece berber girişi.
 *
 * Eskiden stand bölümü için Shopify'dan ürün çekiyor, ?tab=login okumak
 * için Suspense sarmalıyordu. İkisi de kalktı — sayfanın artık veriye de
 * adres parametresine de ihtiyacı yok. Eski hâli page.tsx.yedek-tanitim.
 */
export default function Page() {
  return <BerberPage />;
}
