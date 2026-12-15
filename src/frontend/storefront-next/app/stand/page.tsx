import type { Metadata } from "next";
import { StandSayfasi } from "@/components/slick/stand-sayfasi";
import { standUrunleriGetir } from "@/lib/stand-urunleri";

export const metadata: Metadata = {
  title: "The shop stand",
  description: "Build the Marmara Barber display stand that goes in your shop.",
};

export default async function Page() {
  return <StandSayfasi urunler={await standUrunleriGetir()} />;
}
