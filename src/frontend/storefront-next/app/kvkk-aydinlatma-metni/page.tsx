import type { Metadata } from "next";
import { LegalPageLayout } from "@/components/slick/legal-page";
import { HUKUKI_TR } from "@/lib/legal-content-tr";

/* KVKK aydınlatma metni yalnızca Türkçe: 6698 sayılı Kanun kapsamında
   Türkiye'deki veri sahiplerine yönelik zorunlu metin. */
const sayfa = HUKUKI_TR.kvkk;

export const metadata: Metadata = { title: sayfa.title };

export default function KvkkAydinlatmaMetniPage() {
  return (
    <LegalPageLayout
      title={sayfa.title}
      sections={sayfa.sections}
      breadcrumbLabel="KVKK notice"
      hukuki
      trKey="kvkk"
    />
  );
}
