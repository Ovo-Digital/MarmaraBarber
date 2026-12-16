"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  degerdekiUrunler,
  okunurYazi,
  parlaklikKelimesi,
  tutusKelimesi,
  type WaxKayit,
  type WaxOlcu,
} from "@/lib/wax";

/**
 * Markanın ambalajındaki 0–10 ölçeği.
 *
 * Sabit kısım siyah + kırmızı: zemin siyah, satır adları sitenin kırmızısında,
 * ad ile hücreleri ayıran çizgi kırmızı. Değişen tek şey ürünün kendi rengi —
 * seçili rakam ve ona kadarki yol o renkte. Böylece marka kimliği her üründe
 * aynı, ürün kimliği ise her sayfada farklı.
 *
 * Ölçek aynı zamanda gezinme aracı: bir rakamda ürün varsa basınca o ürün
 * açılıyor. Ürünü olmayan rakam sönük ve tıklanmıyor — bugünkü veriyle tutuşta
 * yalnız 4, 6, 8, 10 dolu, parlaklıkta 3, 5, 7, 8 boş.
 */

const KIRMIZI = "var(--sg-red, #e10600)";

function Satir({
  ad,
  olcu,
  deger,
  renk,
  buHandle,
  onHedef,
  calis,
}: {
  ad: string;
  olcu: WaxOlcu;
  deger: number;
  renk: string;
  buHandle: string;
  onHedef: (metin: string | null) => void;
  calis: boolean;
}) {
  const yazi = okunurYazi(renk);

  return (
    <div className="flex items-stretch" style={{ height: 32 }}>
      <span
        className="flex flex-none items-center uppercase"
        style={{
          fontFamily: "var(--font-owners-black)",
          fontSize: 11,
          letterSpacing: "0.13em",
          width: 92,
          paddingLeft: 12,
          color: KIRMIZI,
          borderRight: `2px solid ${KIRMIZI}`,
        }}
      >
        {ad}
      </span>

      <div
        className="flex flex-1"
        role="img"
        aria-label={`${ad}: 10 üzerinden ${deger}`}
      >
        {Array.from({ length: 11 }, (_, i) => {
          const secili = i === deger;
          const yolda = i < deger;
          const hedefler = degerdekiUrunler(olcu, i, buHandle);
          const gidilir = !secili && hedefler.length > 0;
          const acik = calis && (secili || yolda);

          const ortak: React.CSSProperties = {
            flex: 1,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: "var(--font-owners-black)",
            fontSize: 13,
            fontVariantNumeric: "tabular-nums",
            borderRight: i === 10 ? "none" : "1px solid rgba(255,255,255,0.12)",
            background: !acik ? "transparent" : secili ? renk : `${renk}33`,
            color: acik && secili ? yazi : gidilir ? "rgba(255,255,255,0.72)" : "rgba(255,255,255,0.26)",
            // hücre hücre soldan sağa yürüyor
            transition: `background 200ms var(--lx-ease) ${i * 42}ms, color 200ms ${i * 42}ms`,
          };

          if (!gidilir) {
            return (
              <span key={i} style={ortak} aria-hidden="true">
                {i}
              </span>
            );
          }

          const hedef = hedefler[0];
          const etiket =
            hedefler.length > 1
              ? `${hedef.ad} · ${ad.toLocaleLowerCase("tr")} ${i} olan ${hedefler.length} üründen biri`
              : hedef.ad;

          return (
            <Link
              key={i}
              href={`/products/${hedef.handle}`}
              style={{ ...ortak, textDecoration: "none" }}
              aria-label={`${ad} ${i}: ${etiket}`}
              onMouseEnter={() => onHedef(etiket)}
              onMouseLeave={() => onHedef(null)}
              onFocus={() => onHedef(etiket)}
              onBlur={() => onHedef(null)}
              className="lx-wax-hucre"
            >
              {i}
            </Link>
          );
        })}
      </div>
    </div>
  );
}

export function WaxOlcekBlok({ kayit }: { kayit: WaxKayit }) {
  const [hedef, setHedef] = useState<string | null>(null);
  const [calis, setCalis] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const yazi = okunurYazi(kayit.renk);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setCalis(true);
      return;
    }
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (g) => {
        if (g.some((x) => x.isIntersecting)) {
          setCalis(true);
          io.disconnect();
        }
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className="mt-7">
      <style>{`
        .lx-wax-hucre:hover, .lx-wax-hucre:focus-visible {
          background: ${kayit.renk} !important;
          color: ${yazi} !important;
        }
      `}</style>

      <div style={{ background: "#0b0b0d" }}>
        <Satir
          ad="Tutuş"
          olcu="tutus"
          deger={kayit.tutus}
          renk={kayit.renk}
          buHandle={kayit.handle}
          onHedef={setHedef}
          calis={calis}
        />
        <div style={{ height: 1, background: "rgba(255,255,255,0.12)" }} />
        <Satir
          ad="Parlaklık"
          olcu="parlaklik"
          deger={kayit.parlaklik}
          renk={kayit.renk}
          buHandle={kayit.handle}
          onHedef={setHedef}
          calis={calis}
        />
      </div>

      {/* Tek satır: normalde ürünün kendi tarifi, bir rakamın üstüne gelince
          oraya basınca nereye gidileceği. Yüksekliği sabit, sayfa zıplamıyor. */}
      <p
        className="mt-2 truncate"
        style={{
          fontSize: 12,
          minHeight: 18,
          color: hedef ? "var(--lx-ink)" : "rgba(20,17,15,0.5)",
        }}
      >
        {hedef ? (
          <>
            <span aria-hidden="true" style={{ color: kayit.renk }}>
              →{" "}
            </span>
            {hedef}
          </>
        ) : (
          `${tutusKelimesi(kayit.tutus)} · ${parlaklikKelimesi(kayit.parlaklik)}`
        )}
      </p>
    </div>
  );
}
