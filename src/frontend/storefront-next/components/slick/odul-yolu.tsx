"use client";

/**
 * Ödül yolu — sadakat kademeleri kapalı kutu olarak.
 *
 * Volkan'ın istediği kurgu (15 Ara): oyunlardaki ödül yolu gibi. Her kademe
 * bir kutu; harcama o eşiğe gelmeden kutu karanlık ve üstünde soru işareti
 * duruyor, eşiğe gelince açılıp içindeki indirim oranı görünüyor.
 *
 * Hedef tutar KİLİTLİYKEN DE yazıyor: neyin peşinde olduğunu bilmeyen berber
 * oynamaz. Saklanan şey ödülün kendisi (oran), hedefin kendisi değil.
 *
 * Açılma uydurma değil — `lib/berber-puan.ts` son 12 ayın ödenmiş
 * siparişlerinden hesaplıyor. Oranlar ve eşikler `lib/berber.ts`'te ve hâlâ
 * markadan teyit bekleyen YER TUTUCU değerler.
 */

import { KADEMELER } from "@/lib/berber";
import type { BerberDurumu } from "@/lib/berber-puan";
import { useT } from "@/lib/i18n/dil";
import { formatMoney } from "@/lib/money";

export function OdulYolu({ durum }: { durum: BerberDurumu }) {
  const t = useT();

  /* Yolun dolu kısmı: en üst eşiğe göre. Hepsini geçmişse tam dolu. */
  const enUstEsik = Math.max(...KADEMELER.map((k) => k.esik)) || 1;
  const doluluk = Math.min(100, Math.round((durum.harcama / enUstEsik) * 100));

  return (
    <div className="lx-odul">
      <div className="lx-odul-ray" aria-hidden="true">
        <span style={{ width: `${doluluk}%` }} />
      </div>

      <ul className="lx-odul-liste">
        {KADEMELER.map((k) => {
          const acildi = durum.harcama >= k.esik;
          const simdi = durum.hakEdilen.kod === k.kod;
          return (
            <li key={k.kod}>
              <div
                className="lx-odul-kutu"
                data-acik={acildi ? "evet" : "hayir"}
                data-simdi={simdi ? "evet" : undefined}
              >
                <span className="lx-odul-yuz" aria-hidden="true">
                  {acildi ? `−${k.indirim}%` : "?"}
                </span>
                <span className="lx-odul-ad">{acildi ? t(k.ad) : t("Locked")}</span>
                <span className="lx-odul-hedef">
                  {acildi
                    ? t("Open")
                    : t("At {amount}", { amount: formatMoney(k.esik, durum.currencyCode) })}
                </span>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
