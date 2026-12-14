import type { Metadata } from "next";
import { LegalPageLayout } from "@/components/slick/legal-page";
import { HUKUKI_TR } from "@/lib/legal-content-tr";

/* Mesafeli satış sözleşmesi yalnızca Türkçe yazıldı: Türkiye'deki satışta
   bağlayıcı metin bu. İngilizce sürümü hazırlanana kadar her dilde Türkçe
   gösteriliyor — hukuki metnin yarım çevirisi yayınlanmaz. */
const sayfa = HUKUKI_TR.mesafeli;

export const metadata: Metadata = { title: sayfa.title };

export default function MesafeliSatisSozlesmesiPage() {
  return (
    <LegalPageLayout
      title={sayfa.title}
      sections={sayfa.sections}
      breadcrumbLabel="Distance sales agreement"
      hukuki
      trKey="mesafeli"
    />
  );
}
