import type { Metadata } from "next";
import { StandSecim } from "@/components/slick/stand-secim";
import { standUrunleriGetir } from "@/lib/stand-urunleri";

export const metadata: Metadata = {
  title: "Stand yerleşimi — seçim",
  robots: { index: false },
};

/* GEÇİCİ önizleme sayfası: standın üç yerleşimini karşılaştırmak için.
   Karar verilince bu klasör silinecek. */
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ v?: string }>;
}) {
  const { v } = await searchParams;
  return <StandSecim urunler={await standUrunleriGetir()} secim={v === "a" || v === "b" || v === "c" ? v : null} />;
}
