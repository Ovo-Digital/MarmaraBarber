"use client";

import Link from "next/link";
import { useT } from "@/lib/i18n/dil";
import { BerberStand3D } from "@/components/slick/berber-stand-3d";
import type { Product } from "@/types/commerce";

/**
 * Standın kendi sayfası (/stand).
 *
 * Sahne pencereyi kaplıyor. Site başlığı üstte duruyor, bu yüzden yükseklik
 * `100svh` değil `calc(100svh - başlık)`: `svh` telefonda adres çubuğu
 * kaybolunca sahnenin zıplamasını engelliyor.
 */
export function StandSayfasi({ urunler }: { urunler: Product[] }) {
  const t = useT();

  if (!urunler.length) {
    return (
      <div className="sg-container" style={{ paddingTop: 80, paddingBottom: 120 }}>
        <p style={{ color: "rgba(255,255,255,0.7)" }}>{t("The stand couldn't load. Refresh the page or try another browser.")}</p>
      </div>
    );
  }

  return (
    <div className="bg-black">
      <div className="sg-container flex items-center justify-between gap-4" style={{ paddingTop: 16, paddingBottom: 16 }}>
        <div>
          <p className="lx-eyebrow" style={{ margin: 0 }}>
            {t("The shop stand")}
          </p>
          <p
            className="mt-1 uppercase"
            style={{ fontFamily: "var(--font-owners)", fontWeight: 800, fontSize: 20, lineHeight: 1.1, color: "#fff" }}
          >
            {t("Build the stand that goes in your shop.")}
          </p>
        </div>
        <Link
          href="/wholesale"
          className="inline-flex shrink-0 items-center gap-2 px-4 text-[13px] uppercase"
          style={{
            minHeight: 44,
            letterSpacing: "0.12em",
            color: "#fff",
            borderRadius: 999,
            border: "1px solid rgba(255,255,255,0.2)",
          }}
        >
          <span aria-hidden="true">‹</span>
          {t("Back")}
        </Link>
      </div>

      <div style={{ height: "calc(100svh - 170px)", minHeight: 520 }}>
        <BerberStand3D urunler={urunler} yerlesim="tamekran" />
      </div>
    </div>
  );
}
