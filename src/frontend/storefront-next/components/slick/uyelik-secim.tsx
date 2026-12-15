"use client";

/**
 * Üyelik yolu seçimi — SADECE /uye-ol ekranında.
 *
 * 15 Ara: giriş sayfasındaki sürümü kaldırıldı (Volkan: ayrım üye olda
 * olsun, girişte tek form dursun). O yüzden `giris` bayrağı da silindi.
 *
 * İki hesap türü var ve koşulları farklı: normal müşteri formu doldurup
 * anında hesap açıyor, berber başvuru veriyor ve onaydan sonra kademesi
 * giriliyor. Bu yüzden iki yolu aynı formda birleştirmek yerine en başta
 * ayırıyoruz — berber yanlış formu doldurup "indirimim nerede" diye
 * sormasın.
 *
 * Bulunulan sayfanın kartı seçili görünüyor, diğeri bağlantı.
 */

import Link from "next/link";
import { useT } from "@/lib/i18n/dil";
import "@/components/slick/berber.css";

export function UyelikSecim({
  /** Hangi yol seçili: bulunulan sayfa */
  aktif,
  /**
   * Verilirse kartlar bağlantı değil düğme olur ve seçim AYNI SAYFADA
   * yapılır. Üye ol ekranında böyle: berberi uzun tanıtım sayfasına
   * atmak yerine formu yerinde değiştiriyoruz.
   */
  onSec,
}: {
  aktif: "musteri" | "berber";
  onSec?: (yol: "musteri" | "berber") => void;
}) {
  const t = useT();

  const yollar = [
    {
      kod: "musteri" as const,
      baslik: t("I'm a customer"),
      metin: t("Shop for yourself. Retail pricing, instant account."),
      href: "/uye-ol",
    },
    {
      kod: "berber" as const,
      baslik: t("I'm a barber"),
      metin: t("Order for your shop. Barber pricing after approval."),
      /* /berber artık sadece giriş; başvuru bu sayfanın kendi formunda. */
      href: "/uye-ol?tur=berber",
    },
  ];

  return (
    <div className="brb-yol" role="group" aria-label={t("Account type")}>
      {yollar.map((y) => {
        const secili = y.kod === aktif;
        const ic = (
          <>
            <span className="brb-yol-baslik">{y.baslik}</span>
            <span className="brb-yol-metin">{y.metin}</span>
            {secili ? null : <span aria-hidden="true" className="brb-yol-ok">→</span>}
          </>
        );

        if (onSec) {
          return (
            <button
              key={y.kod}
              type="button"
              onClick={() => onSec(y.kod)}
              className="brb-yol-kart"
              data-secili={secili ? "" : undefined}
              aria-pressed={secili}
            >
              {ic}
            </button>
          );
        }

        return secili ? (
          <span key={y.kod} className="brb-yol-kart" data-secili="" aria-current="page">
            {ic}
          </span>
        ) : (
          <Link key={y.kod} href={y.href} className="brb-yol-kart">
            {ic}
          </Link>
        );
      })}
    </div>
  );
}
