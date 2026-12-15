"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { useT } from "@/lib/i18n/dil";
import { BerberStand3D } from "@/components/slick/berber-stand-3d";
import type { Product } from "@/types/commerce";

/**
 * Standın sayfaya giriş kapısı.
 *
 * 3D sahne ~18 MB ve dar bir kolonda iyi durmuyor; sayfanın ortasına
 * yerleştirilince de akışı kesiyordu. Bu yüzden sayfada yalnızca ince bir
 * şerit duruyor, sahne ancak basılınca açılıyor:
 *
 *  - `StandSerit`  → şeridin kendisi (düğme ya da bağlantı olarak)
 *  - `StandKatman` → sayfanın üstüne binen tam ekran katman
 *  - `StandAcilir` → ikisi birlikte (şerit + katman)
 *
 * Şeritteki küçük raf önizlemesi gerçek ürün görsellerinden kuruluyor;
 * ek bir görsel dosyası indirilmiyor.
 */

/* ── Şeritteki mini raf ───────────────────────────────────────────── */
function RafOnizleme({ urunler }: { urunler: Product[] }) {
  const gorseller = urunler.filter((u) => u.imageUrl).slice(0, 4);
  if (!gorseller.length) return null;
  return (
    <div
      aria-hidden="true"
      className="hidden shrink-0 items-end gap-1 sm:flex"
      style={{
        height: 92,
        padding: "0 14px 10px",
        borderRadius: 14,
        background: "linear-gradient(180deg,#141418,#0a0a0c)",
        border: "1px solid rgba(255,255,255,0.08)",
        boxShadow: "inset 0 -1px 0 rgba(255,255,255,0.06)",
      }}
    >
      {gorseller.map((u) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={u.handle}
          src={u.imageUrl!}
          alt=""
          style={{ width: 34, height: 62, objectFit: "contain", objectPosition: "bottom" }}
        />
      ))}
    </div>
  );
}

/* ── Sayfadaki ince şerit ─────────────────────────────────────────── */
export function StandSerit({
  urunler,
  href,
  onAc,
}: {
  urunler: Product[];
  /** Verilirse şerit bağlantı olur (ayrı sayfaya gider) */
  href?: string;
  /** Verilirse şerit düğme olur (tam ekran katmanı açar) */
  onAc?: () => void;
}) {
  const t = useT();

  const icerik = (
    <>
      <RafOnizleme urunler={urunler} />
      <div className="min-w-0 flex-1">
        <p className="lx-eyebrow mb-2">{t("The shop stand")}</p>
        <p
          className="uppercase"
          style={{ fontFamily: "var(--font-owners)", fontWeight: 800, fontSize: 22, lineHeight: 1.1, color: "#fff" }}
        >
          {t("Build the stand that goes in your shop.")}
        </p>
        <p className="mt-2 text-[13.5px]" style={{ color: "rgba(255,255,255,0.6)" }}>
          {t("Turn the shelf, tap a product, see your barber price.")}
        </p>
      </div>
      <span className="lx-pill shrink-0" style={{ minHeight: 48, paddingInline: 26 }}>
        {t("Open the stand")}
      </span>
    </>
  );

  const stil = {
    borderRadius: 20,
    background: "#0b0b0d",
    border: "1px solid rgba(255,255,255,0.1)",
  } as const;
  const sinif =
    "flex w-full flex-col items-start gap-5 p-5 text-left transition-colors sm:flex-row sm:items-center sm:gap-6 sm:p-6 hover:border-white/25";

  if (href) {
    return (
      <Link href={href} className={sinif} style={stil}>
        {icerik}
      </Link>
    );
  }
  return (
    <button type="button" onClick={onAc} className={sinif} style={stil}>
      {icerik}
    </button>
  );
}

/* ── Tam ekran katman ─────────────────────────────────────────────── */
export function StandKatman({ urunler, onKapat }: { urunler: Product[]; onKapat: () => void }) {
  const t = useT();

  // ESC ile kapansın, arkadaki sayfa kaymasın
  useEffect(() => {
    const tus = (e: KeyboardEvent) => {
      if (e.key === "Escape") onKapat();
    };
    window.addEventListener("keydown", tus);
    const eski = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", tus);
      document.body.style.overflow = eski;
    };
  }, [onKapat]);

  /* Katman doğrudan <body>'ye basılıyor. Sayfanın içinde kalsaydı
     başlığın yığın bağlamının altında kalır, site menüsü üstünde görünürdü. */
  if (typeof document === "undefined") return null;

  return createPortal(
    <div className="lx-stand-katman" role="dialog" aria-modal="true" aria-label={t("The shop stand")}>
      <div className="lx-stand-katman__ust">
        <p className="lx-eyebrow" style={{ margin: 0 }}>
          {t("The shop stand")}
        </p>
        <button
          type="button"
          onClick={onKapat}
          className="inline-flex items-center gap-2 px-4 text-[13px] uppercase"
          style={{
            minHeight: 44,
            letterSpacing: "0.12em",
            color: "#fff",
            borderRadius: 999,
            border: "1px solid rgba(255,255,255,0.2)",
            background: "transparent",
          }}
        >
          {t("Close")}
          <span aria-hidden="true">✕</span>
        </button>
      </div>
      <div className="lx-stand-katman__govde">
        <BerberStand3D urunler={urunler} yerlesim="tamekran" />
      </div>
    </div>,
    document.body,
  );
}

/* ── Şerit + katman birlikte ──────────────────────────────────────── */
export function StandAcilir({ urunler }: { urunler: Product[] }) {
  const [acik, setAcik] = useState(false);
  return (
    <>
      <StandSerit urunler={urunler} onAc={() => setAcik(true)} />
      {acik ? <StandKatman urunler={urunler} onKapat={() => setAcik(false)} /> : null}
    </>
  );
}
