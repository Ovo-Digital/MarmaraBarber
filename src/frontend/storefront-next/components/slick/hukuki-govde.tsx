"use client";

import { useDil, useT } from "@/lib/i18n/dil";
import { HUKUKI_TR } from "@/lib/legal-content-tr";
import type { LegalSection } from "@/lib/legal-content";

/**
 * Hukuki metinlerin gövdesi.
 *
 * Türkçe seçiliyken ve o belgenin Türkçe sürümü varsa Türkçe metin
 * gösterilir — Türkiye'deki satışta bağlayıcı metin odur. Türkçe sürümü
 * olmayan belgelerde İngilizce metin kalır ve bunu söyleyen bir not çıkar.
 *
 * Hukuki metin çeviri anahtarlarından geçmiyor: her dildeki metin ayrı
 * yazılıyor ve bütün olarak gözden geçiriliyor.
 */
export function HukukiGovde({
  sections,
  trKey,
}: {
  sections: LegalSection[];
  /** `HUKUKI_TR` içindeki belge anahtarı; yoksa Türkçe sürüm yok demektir */
  trKey?: string;
}) {
  const [dil] = useDil();
  const t = useT();

  const turkce = trKey ? HUKUKI_TR[trKey] : undefined;
  const trGoster = dil === "tr" && Boolean(turkce);
  const gosterilen = trGoster ? turkce!.sections : sections;

  return (
    <>
      {!trGoster && dil !== "en" ? (
        <p
          className="mt-6 px-4 py-3 text-[13px]"
          style={{ border: "1px solid rgba(20,17,15,0.15)", color: "rgba(20,17,15,0.7)" }}
        >
          {t("This document is available in English only.")}
        </p>
      ) : null}

      <div className="mt-10 space-y-10">
        {gosterilen.map((bolum) => (
          <section key={bolum.id}>
            <h2 className="sg-nav-bold mb-4 text-[12px]">{bolum.title}</h2>
            <div className="space-y-3">
              {bolum.content.map((paragraf, i) => (
                <p key={i} className="sg-body text-[14px] text-[#444]">
                  {paragraf}
                </p>
              ))}
            </div>
          </section>
        ))}
      </div>
    </>
  );
}

/** Hukuki sayfanın başlığı: Türkçe sürüm varsa Türkçe başlık */
export function HukukiBaslik({ title, trKey }: { title: string; trKey?: string }) {
  const [dil] = useDil();
  const turkce = trKey ? HUKUKI_TR[trKey] : undefined;
  return <>{dil === "tr" && turkce ? turkce.title : title}</>;
}
