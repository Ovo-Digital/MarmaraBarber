"use client";

/**
 * Berber rafı — kilitli ürünler, satın alınınca açılıyor.
 *
 * İki yerde aynı bileşen:
 *   • Partner sayfası  → `mod="kilitli"`: hepsi kapalı, altında üyelik çağrısı
 *   • Berber paneli    → `mod="berber"`: satın alınanlar açık
 *
 * Açılma uydurma değil: Shopify sipariş satırlarından geliyor
 * (bkz. lib/raf.ts). Ödenmemiş sipariş ürünü açmıyor.
 *
 * Bölüm bilerek alçak — eski 3D stand sayfanın yarısını kaplıyordu, Volkan
 * "yüksekliği o kadar fazla olmasın" dedi. Raf iki kata bölünüyor, kat kendi
 * içinde yana kayıyor; ürün sayısı artınca bölüm uzamıyor.
 */

import Link from "next/link";
import { useT } from "@/lib/i18n/dil";
import { rafDurumu } from "@/lib/raf";
import type { Product } from "@/types/commerce";

export function Raf({
  urunler,
  /** Satın alınarak açılmış ürün handle'ları */
  acik,
  mod,
  /** Çağrı düğmesi — partner tarafında üyeliğe götürüyor */
  eylem,
}: {
  urunler: Product[];
  acik: Set<string>;
  mod: "kilitli" | "berber";
  eylem?: { etiket: string; href: string };
}) {
  const t = useT();
  if (!urunler.length) return null;

  const handleler = urunler.map((u) => u.handle);
  const durum = rafDurumu(handleler, mod === "kilitli" ? new Set() : acik);

  /* İki kat: üst sıra ve alt sıra. Tek sırada 20 ürün yana çok uzuyordu. */
  const orta = Math.ceil(urunler.length / 2);
  const katlar = [urunler.slice(0, orta), urunler.slice(orta)].filter((k) => k.length);

  return (
    <section className="lx-raf">
      <div className="sg-container lx-raf-ic">
        <div>
          <p className="lx-eyebrow">{t("Barber shelf")}</p>
          <h2 className="lx-raf-baslik">
            {mod === "kilitli" ? t("Your shelf is waiting") : t("Your shelf")}
          </h2>
          <p className="lx-raf-metin">
            {mod === "kilitli"
              ? t("Every product you order opens up on your shelf. Join the barber programme to start filling it.")
              : t("Every product you order opens up here. The ones still dark are the ones you haven't tried yet.")}
          </p>

          <div className="lx-raf-oran">
            <p className="lx-raf-oran-yazi">
              {t("{open} of {total} open", { open: String(durum.acilan), total: String(durum.toplam) })}
            </p>
            <div className="lx-raf-cubuk">
              <span style={{ width: `${durum.oran}%` }} />
            </div>
          </div>

          {eylem ? (
            <Link href={eylem.href} className="lx-btn-kirmizi mt-6 inline-flex px-8" style={{ minHeight: 48 }}>
              {eylem.etiket}
            </Link>
          ) : null}
        </div>

        <div className="lx-raf-katlar">
          {katlar.map((kat, i) => (
            <div key={i} className="lx-raf-kat">
              {kat.map((u) => {
                const acildi = mod === "berber" && acik.has(u.handle);
                return (
                  <div
                    key={u.handle}
                    className="lx-raf-urun"
                    data-acik={acildi ? "evet" : "hayir"}
                    /* Kilitli ürünün adını ekrana da okutmuyoruz: sürpriz bozulmasın */
                    title={acildi ? u.title : t("Not opened yet")}
                    aria-label={acildi ? u.title : t("Not opened yet")}
                  >
                    {acildi && u.imageUrl ? (
                      <>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={u.imageUrl} alt="" aria-hidden="true" loading="lazy" />
                        <span className="lx-raf-ad">{u.title}</span>
                      </>
                    ) : (
                      <span className="lx-raf-soru" aria-hidden="true">?</span>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
