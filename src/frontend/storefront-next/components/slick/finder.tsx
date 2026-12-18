"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { formatMoney } from "@/lib/money";
import type { Product } from "@/types/commerce";
import { useT } from "@/lib/i18n/dil";
import { urunAdiParcala } from "@/lib/urun-adi";
import { useAuthStore } from "@/store/auth-store";
import { useShopifyCartStore } from "@/store/shopify-cart-store";
import { useUiStore } from "@/store/ui-store";
import {
  FINDER_ALANLAR,
  type FinderAlan,
  type FinderIkon,
  type FinderSecenek,
} from "@/lib/slick-theme";

/**
 * Dört adımlı ürün bulucu: alan → tip → bütçe → eşleşme.
 *
 * SORU MANTIĞI DEĞİŞMEDİ (18.12.2026 tasarım revizesi): alanlar ve tipler
 * `FINDER_ALANLAR`'dan, ürünler ve fiyatlar Shopify'dan geliyor. Kodda ürün
 * ya da fiyat sabitlenmiyor.
 *
 * Değişen: görünüş. Eski hâli beyaz zeminde ortalanmış bir kolondu —
 * numaralı daireler, ince çerçeveli küçük kutular, ekranın dörtte üçü boş.
 * Yenisi tam ekran siyah: soru büyük ve solda, şıklar geniş karo, arkada
 * markanın kendi ürün fotoğrafları.
 *
 * Son adım bilerek "açılış" gibi kurgulandı: ürün önce bulanık ve kilitli
 * duruyor, giriş yapılınca netleşiyor.
 */
export function Finder({ products }: { products: Product[] }) {
  const t = useT();
  const [alan, setAlan] = useState<FinderAlan | null>(null);
  const [tip, setTip] = useState<FinderSecenek | null>(null);
  const [budget, setBudget] = useState<[number, number] | null>(null);
  /* Fare hangi şıkkın üstündeyse onun fotoğrafının yolu. Arka plandaki
     fotoğrafı bu belirliyor; şık listesi değişince sıfırlanıyor. */
  const [vurgu, setVurgu] = useState<string | null>(null);

  const currency = products[0]?.currencyCode ?? "TRY";

  /* Alana giren ürünler: önce productType eşleşmesi, o boş kalırsa ürün adında
     alan adının kendisi (ör. "sakal") geçenler — katalog farklı etiketlenmişse
     adım boş kalmasın. */
  const alanUrunleri = useMemo(() => {
    if (!alan) return [];
    const tipKumesi = new Set(alan.tipler.map((s) => s.toLocaleLowerCase("tr")));
    const tipeGore = products.filter((p) =>
      tipKumesi.has((p.productType || "").trim().toLocaleLowerCase("tr")),
    );
    if (tipeGore.length) return tipeGore;
    const ad = alan.label.toLocaleLowerCase("tr");
    return products.filter((p) => p.title.toLocaleLowerCase("tr").includes(ad));
  }, [products, alan]);

  /* Tip seçimi: ürün adında anahtar kelimelerden biri geçiyorsa listeye girer.
     Hiçbiri tutmazsa alanın tüm ürünleri gösterilir. */
  const tipUrunleri = useMemo(() => {
    if (!tip) return alanUrunleri;
    const eslesen = alanUrunleri.filter((p) => {
      const ad = p.title.toLocaleLowerCase("tr");
      return tip.anahtar.some((k) => ad.includes(k.toLocaleLowerCase("tr")));
    });
    return eslesen.length ? eslesen : alanUrunleri;
  }, [alanUrunleri, tip]);

  /* Bütçe aralıkları gerçek fiyatlardan. Seçilen tip aralık kurmaya yetmiyorsa
     alanın tamamından hesaplanıyor — bütçe sorusu kaybolmasın. */
  const budgets = useMemo(() => {
    const kaynak = tipUrunleri.length >= 4 ? tipUrunleri : alanUrunleri;
    const fiyatlar = kaynak
      .map((p) => p.price)
      .filter((n) => n > 0)
      .sort((a, b) => a - b);
    if (fiyatlar.length < 4) return [];
    const q = (r: number) => fiyatlar[Math.floor((fiyatlar.length - 1) * r)];
    return [
      [fiyatlar[0], q(0.33)],
      [q(0.33), q(0.66)],
      [q(0.66), fiyatlar[fiyatlar.length - 1]],
    ] as [number, number][];
  }, [tipUrunleri, alanUrunleri]);

  /* Sonuç: önce tipe + bütçeye uyanlar. O aralıkta o tipten ürün yoksa aynı
     bütçedeki diğer alan ürünleri gösteriliyor; hiçbiri yoksa bütçe gözetmeden
     tipin kendisi. Kullanıcı hiçbir durumda boş ekranla kalmıyor. */
  const results = useMemo(() => {
    if (!alan || !tip) return [];
    if (!budget) return tipUrunleri.slice(0, 8);
    const aralikta = (liste: Product[]) =>
      liste.filter((p) => p.price >= budget[0] && p.price <= budget[1]);
    const tam = aralikta(tipUrunleri);
    if (tam.length) return tam.slice(0, 8);
    const yakin = aralikta(alanUrunleri);
    return (yakin.length ? yakin : tipUrunleri).slice(0, 8);
  }, [tipUrunleri, alanUrunleri, alan, tip, budget]);

  /* Ürün sayısı aralık kurmaya yetmiyorsa bütçe adımı atlanıyor —
     tek seçenekli bir soru sormanın anlamı yok. */
  const butceSorulacak = budgets.length > 0;
  const step = !alan ? 1 : !tip ? 2 : butceSorulacak && !budget ? 3 : 4;

  function bastanBasla() {
    setAlan(null);
    setTip(null);
    setBudget(null);
  }

  /* Adım değişince vurgu düşüyor: yeni şıklar gelirken bir önceki şıkkın
     fotoğrafı arkada asılı kalmasın. */
  useEffect(() => {
    setVurgu(null);
  }, [step]);

  /* İlerleme çubuğu. Bütçe adımı atlanacaksa toplam üç adım; gösterge
     ekranda kısalıp uzamasın diye oran baştan doğru hesaplanıyor. */
  const toplamAdim = butceSorulacak ? 4 : 3;
  const simdikiAdim = step === 4 ? toplamAdim : step;
  const oran = Math.round((simdikiAdim / toplamAdim) * 100);

  /* Seçilenler, üstte kırmızı kırıntı olarak. Numaralı daire yerine bu:
     kullanıcı nerede olduğunu verdiği cevaplardan görüyor. */
  const kirintilar = [alan ? t(alan.label) : null, tip ? t(tip.label) : null].filter(
    Boolean,
  ) as string[];

  /* Arkadaki fotoğraflar: o anda elemeye giren gerçek ürünler. Seçim
     daraldıkça arka plan da daralıyor — süs değil, verinin kendisi. */
  const fonGorselleri = useMemo(() => {
    const kaynak = (alan ? (tip ? tipUrunleri : alanUrunleri) : products)
      .map((p) => p.imageUrl)
      .filter(Boolean) as string[];
    return kaynak.slice(0, 12);
  }, [products, alanUrunleri, tipUrunleri, alan, tip]);

  return (
    <div
      className="lx-finder relative w-full overflow-hidden"
      /* Siyah zemin header'ın ARKASINA kadar uzanıyor: header yüksekliği
         kadar yukarı çıkıp aynı kadar iç boşlukla geri itiyor. Header
         saydam olduğu için üst şerit de siyah görünüyor — eskiden orası
         body'nin beyazıydı ve sayfanın tepesinde beyaz bir bant kalıyordu. */
      style={{
        background: "#0b0a09",
        color: "#ffffff",
        minHeight: "100vh",
        marginTop: "calc(-1 * var(--sg-header-h))",
        paddingTop: "var(--sg-header-h)",
      }}
    >
      {/* Ürün fotoğraflarından örülü fon. Bir şıkkın üstüne gelindiğinde
          sönüyor ki o şıkkın fotoğrafı tek başına kalsın. */}
      <FonIzgara gorseller={fonGorselleri} kisik={Boolean(vurgu)} />

      {/* Şıkkın fotoğrafı — kartın içinde DEĞİL, sayfanın arkasında.
          Kartın içine konsaydı karodaki kırmızı dolgunun altında kalırdı;
          böyle hem kırmızı efekt duruyor hem fotoğraf tam boy görünüyor. */}
      <ArkaGorsel yol={vurgu} />

      {/* Üstte ilerleme: rakam yok, dolan bir kırmızı çizgi.
          Header'ın altından başlıyor, arkasından değil. */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          insetInline: 0,
          top: "var(--sg-header-h)",
          height: 2,
          background: "rgba(255,255,255,0.08)",
        }}
      >
        <div
          style={{
            height: "100%",
            width: `${oran}%`,
            background: "var(--sg-red, #e10600)",
            transition: "width 520ms cubic-bezier(.2,.8,.2,1)",
          }}
        />
      </div>

      {/* İçerik dikeyde ortada: üste yaslıyken altta yarım ekran boşluk
          kalıyordu ve sayfa bitmemiş gibi duruyordu. */}
      <div
        className="sg-container relative flex flex-col justify-center"
        style={{
          paddingTop: 64,
          paddingBottom: 80,
          minHeight: "calc(100vh - var(--sg-header-h))",
        }}
      >
        {/* Nerede olduğumuz: verilen cevaplar */}
        <div style={{ minHeight: 26, marginBottom: 28 }}>
          {kirintilar.length ? (
            <p
              className="m-0 flex flex-wrap items-center gap-x-3 gap-y-1"
              style={{ fontFamily: "var(--font-owners)", fontSize: 13, letterSpacing: "0.1em" }}
            >
              {kirintilar.map((k, i) => (
                <span key={k} style={{ color: "var(--sg-red, #e10600)", textTransform: "uppercase" }}>
                  {i > 0 ? <span style={{ color: "rgba(255,255,255,0.3)", marginRight: 12 }}>/</span> : null}
                  {k}
                </span>
              ))}
            </p>
          ) : (
            <p
              className="m-0"
              style={{
                fontFamily: "var(--font-owners)",
                fontSize: 13,
                letterSpacing: "0.1em",
                textTransform: "uppercase",
                color: "rgba(255,255,255,0.45)",
              }}
            >
              {t("Four questions. One product.")}
            </p>
          )}
        </div>

        {step === 1 && (
          <Soru baslik={t("Where do we start?")}>
            {FINDER_ALANLAR.map((a, i) => (
              <Karo
                key={a.id}
                gecikme={i}
                ikon={a.ikon}
                onVurgu={() => setVurgu(a.gorsel ?? null)}
                onVurguBitti={() => setVurgu(null)}
                onClick={() => setAlan(a)}
              >
                {t(a.label)}
              </Karo>
            ))}
          </Soru>
        )}

        {step === 2 && alan && (
          <Soru baslik={t(alan.soru)} geri={bastanBasla} geriEtiket={t("Back")}>
            {alan.secenekler.map((s, i) => (
              <Karo
                key={s.label}
                gecikme={i}
                ikon={s.ikon}
                onVurgu={() => setVurgu(s.gorsel ?? null)}
                onVurguBitti={() => setVurgu(null)}
                onClick={() => setTip(s)}
              >
                {t(s.label)}
              </Karo>
            ))}
          </Soru>
        )}

        {step === 3 && (
          <Soru baslik={t("What's your budget?")} geri={() => setTip(null)} geriEtiket={t("Back")}>
            {budgets.map(([min, max], i) => (
              <Karo key={`${min}-${max}`} gecikme={i} onClick={() => setBudget([min, max])}>
                {formatMoney(Math.floor(min), currency)} – {formatMoney(Math.ceil(max), currency)}
              </Karo>
            ))}
          </Soru>
        )}

        {step === 4 && (
          <Acilis
            urunler={results}
            currency={currency}
            ozet={[
              alan ? t(alan.label) : null,
              tip ? t(tip.label) : null,
              budget
                ? `${formatMoney(Math.floor(budget[0]), currency)} – ${formatMoney(Math.ceil(budget[1]), currency)}`
                : null,
            ]
              .filter(Boolean)
              .join(" / ")}
            bastanBasla={bastanBasla}
          />
        )}
      </div>
    </div>
  );
}

/* ───────────────────────── soru ekranı ───────────────────────── */

function Soru({
  baslik,
  children,
  geri,
  geriEtiket,
}: {
  baslik: string;
  children: React.ReactNode;
  geri?: () => void;
  geriEtiket?: string;
}) {
  return (
    <div>
      {/* Soru büyük ve SOLDA. Ortalanmış küçük başlık sayfayı boş gösteriyordu. */}
      <h1
        className="m-0"
        style={{
          fontFamily: "var(--font-owners-black)",
          fontWeight: 900,
          fontSize: "clamp(40px, 7vw, 92px)",
          lineHeight: 0.92,
          letterSpacing: "-0.02em",
          textTransform: "uppercase",
          maxWidth: "16ch",
        }}
      >
        {baslik}
      </h1>

      {/* Genişlik sınırlı: iki şıkta karolar ekranın yarısını kaplayıp
          içleri boş kalıyordu. */}
      <div
        className="mt-10 grid gap-3 sm:mt-14"
        style={{ gridTemplateColumns: "repeat(auto-fit, minmax(210px, 260px))", maxWidth: 1080 }}
      >
        {children}
      </div>

      {geri ? (
        <button
          type="button"
          onClick={geri}
          className="mt-10"
          style={{
            fontFamily: "var(--font-owners)",
            fontSize: 12,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            color: "rgba(255,255,255,0.5)",
            background: "none",
            border: "none",
            cursor: "pointer",
            padding: 0,
          }}
        >
          ← {geriEtiket}
        </button>
      ) : null}
    </div>
  );
}

/**
 * Şık karosu.
 *
 * Eskiden 1px çerçeveli, 48px yüksekliğinde küçük bir kutuydu. Şimdi geniş
 * bir karo: üstüne gelince kırmızı soldan doluyor ve yazı öne çıkıyor.
 * Dolgu `transform` ile yapılıyor, düzeni bozmuyor.
 */
function Karo({
  onClick,
  children,
  gecikme = 0,
  ikon,
  onVurgu,
  onVurguBitti,
}: {
  onClick: () => void;
  children: React.ReactNode;
  gecikme?: number;
  ikon?: FinderIkon;
  onVurgu?: () => void;
  onVurguBitti?: () => void;
}) {
  const [uzeri, setUzeri] = useState(false);

  const ac = () => {
    setUzeri(true);
    onVurgu?.();
  };
  const kapa = () => {
    setUzeri(false);
    onVurguBitti?.();
  };

  return (
    <button
      type="button"
      onClick={onClick}
      onMouseEnter={ac}
      onMouseLeave={kapa}
      onFocus={ac}
      onBlur={kapa}
      className="lx-finder-opt group relative block w-full overflow-hidden text-left"
      style={{
        minHeight: 148,
        padding: "24px 22px",
        /* Saydam değil: arkadaki ürün fotoğrafları karonun içinden
           görünüp yazıyı bulandırıyordu. */
        background: "#171513",
        border: "none",
        cursor: "pointer",
        animation: `lxFinderGir 460ms cubic-bezier(.2,.8,.2,1) ${gecikme * 70}ms both`,
      }}
    >
      {/* Kırmızı dolgu — soldan açılıyor */}
      <span
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          background: "var(--sg-red, #e10600)",
          transformOrigin: "left",
          transform: `scaleX(${uzeri ? 1 : 0})`,
          transition: "transform 380ms cubic-bezier(.2,.8,.2,1)",
        }}
      />
      <span
        className="relative flex h-full flex-col justify-between"
        style={{ minHeight: 80 }}
      >
        <span
          style={{
            fontFamily: "var(--font-owners-black)",
            fontWeight: 900,
            fontSize: "clamp(19px, 2vw, 25px)",
            lineHeight: 1.05,
            textTransform: "uppercase",
            color: "#ffffff",
          }}
        >
          {children}
        </span>
        <span
          aria-hidden="true"
          style={{
            display: "block",
            width: uzeri ? 56 : 26,
            height: 2,
            marginTop: 20,
            background: uzeri ? "#ffffff" : "var(--sg-red, #e10600)",
            transition: "width 380ms cubic-bezier(.2,.8,.2,1), background 380ms",
          }}
        />
      </span>
    </button>
  );
}

/* ───────────────────────── şık işaretleri ───────────────────────── */

/**
 * Şıkların küçük işaretleri.
 *
 * Hepsi DOLU siluet, çizgi ikon değil: ince çizgili ikon setleri her yerde
 * aynı göründüğü için markaya ait durmuyor. Ortak gövde bir kafa, değişen
 * şey saçın ya da sakalın biçimi — böylece dört saç tipi yan yana
 * konduğunda farkları tek bakışta görülüyor.
 */
function FinderIkonCizim({ ad }: { ad: FinderIkon }) {
  const ortak = { width: 46, height: 46, viewBox: "0 0 30 30", fill: "currentColor" } as const;
  /* Kafa her saç tipinde aynı ve ALTTA duruyor; üstünde kalan boşluk saçın.
     Böylece dört tipin farkı aynı yerde, aynı ölçüde karşılaştırılıyor. */
  const kafa = <circle cx="15" cy="20.5" r="6.2" />;

  switch (ad) {
    /* Saç alanı: tarak. Dişleri ayrı dikdörtgenler, gövdesi tek parça. */
    case "sac":
      return (
        <svg {...ortak} aria-hidden="true">
          <rect x="3.5" y="6" width="23" height="5" rx="1.2" />
          <rect x="5" y="11" width="3.2" height="13" rx="1.1" />
          <rect x="10.7" y="11" width="3.2" height="13" rx="1.1" />
          <rect x="16.4" y="11" width="3.2" height="13" rx="1.1" />
          <rect x="22.1" y="11" width="3.2" height="13" rx="1.1" />
        </svg>
      );
    /* Sakal alanı: üstte bıyık, altta dolu sakal. */
    case "sakal":
      return (
        <svg {...ortak} aria-hidden="true">
          <path d="M7 7.5h16c0 0-1.2 3-4 3-1.5 0-2.4-.9-4.8-.9s-3.3.9-4.8.9c-2.8 0-4-3-4-3Z" />
          <path d="M6.4 12.5h17.2V17c0 5.4-3.8 9.6-8.6 9.6S6.4 22.4 6.4 17v-4.5Z" />
        </svg>
      );
    /* İnce: saç kafaya YAPIŞIK, yüksekliği neredeyse yok. */
    case "ince":
      return (
        <svg {...ortak} aria-hidden="true">
          {kafa}
          <path d="M8.6 13.2c0-1.9 2.9-3.3 6.4-3.3s6.4 1.4 6.4 3.3c-1.8-.9-4-1.4-6.4-1.4s-4.6.5-6.4 1.4Z" />
        </svg>
      );
    /* Normal: aynı biçim, belirgin bir kubbe kadar yüksek. */
    case "normal":
      return (
        <svg {...ortak} aria-hidden="true">
          {kafa}
          <path d="M5.8 13.3C5.8 7.6 9.9 3.3 15 3.3s9.2 4.3 9.2 10c-2.5-1.5-5.5-2.3-9.2-2.3s-6.7.8-9.2 2.3Z" />
        </svg>
      );
    /* Kalın ve sert: yukarı dikilen keskin dikenler. */
    case "kalin":
      return (
        <svg {...ortak} aria-hidden="true">
          {kafa}
          <path d="M5.2 13.4 7.4 1.4l2.6 8.1 2.4-8.8 2.6 8.7 2.6-8.7 2.4 8.8 2.6-8.1 2.2 12c-2.6-1.6-5.9-2.4-9.8-2.4s-7.2.8-9.8 2.4Z" />
        </svg>
      );
    /* Kıvırcık ya da dalgalı: üst üste binen kabarık halkalar. */
    case "kivircik":
      return (
        <svg {...ortak} aria-hidden="true">
          {kafa}
          <circle cx="8.4" cy="8.6" r="3.9" />
          <circle cx="15" cy="5.6" r="4.3" />
          <circle cx="21.6" cy="8.6" r="3.9" />
          <circle cx="5.6" cy="12.3" r="2.9" />
          <circle cx="24.4" cy="12.3" r="2.9" />
        </svg>
      );
    /* Yeni uzatılan sakal: çenede seyrek noktalar. */
    case "yeni-sakal":
      return (
        <svg {...ortak} aria-hidden="true">
          <circle cx="15" cy="13" r="7.4" />
          <circle cx="10.4" cy="21.4" r="1.15" />
          <circle cx="15" cy="23.2" r="1.15" />
          <circle cx="19.6" cy="21.4" r="1.15" />
          <circle cx="12.6" cy="25" r="1.15" />
          <circle cx="17.4" cy="25" r="1.15" />
        </svg>
      );
    /* Kısa sakal: çeneyi saran ince dolu hilal. */
    case "kisa-sakal":
      return (
        <svg {...ortak} aria-hidden="true">
          <circle cx="15" cy="13" r="7.4" />
          <path d="M7.8 19.6c0 4.3 3.2 7.6 7.2 7.6s7.2-3.3 7.2-7.6c0 2.1-3.2 3.5-7.2 3.5s-7.2-1.4-7.2-3.5Z" />
        </svg>
      );
    /* Uzun sakal: çeneden aşağı uzanan dolu gövde. */
    case "uzun-sakal":
      return (
        <svg {...ortak} aria-hidden="true">
          <circle cx="15" cy="12" r="7" />
          <path d="M7.6 18c0 2.9 1.5 5.4 3.8 6.8v2.5c0 1.3 1.6 2.2 3.6 2.2s3.6-.9 3.6-2.2v-2.5c2.3-1.4 3.8-3.9 3.8-6.8 0 2.2-3.3 3.8-7.4 3.8S7.6 20.2 7.6 18Z" />
        </svg>
      );
    default:
      return null;
  }
}

/* ───────────────────────── şıkkın fotoğrafı ───────────────────────── */

/**
 * Fare bir şıkkın üstündeyken arkada beliren fotoğraf.
 *
 * Fotoğraf kartın içine değil sayfanın arkasına konuyor: karoda zaten
 * soldan dolan kırmızı bir perde var, fotoğraf kartın içinde olsaydı onun
 * altında kalırdı.
 *
 * Fare ayrılınca fotoğraf hemen silinmiyor — son gösterilen yol hatırlanıp
 * sadece saydamlığı düşürülüyor, böylece çıkışın da bir süresi oluyor.
 * Fotoğrafı olmayan şıkta arka plan hiç değişmiyor.
 */
function ArkaGorsel({ yol }: { yol: string | null }) {
  const [sonYol, setSonYol] = useState<string | null>(null);

  useEffect(() => {
    if (yol) setSonYol(yol);
  }, [yol]);

  if (!sonYol) return null;
  const acik = Boolean(yol);

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={sonYol}
        alt=""
        className="h-full w-full object-cover"
        style={{
          /* Griye çekiliyor: sayfanın geri kalanı siyah-kırmızı, renkli bir
             fotoğraf araya yamalı düşüyordu. */
          filter: "grayscale(0.9) contrast(1.05)",
          opacity: acik ? 1 : 0,
          transform: acik ? "scale(1)" : "scale(1.06)",
          transition:
            "opacity 620ms cubic-bezier(.22,1,.36,1), transform 900ms cubic-bezier(.22,1,.36,1)",
        }}
      />
      {/* Perde: yazı solda duruyor, bu yüzden karartma soldan ve alttan
          daha koyu. Olmazsa büyük başlık fotoğrafın açık yerlerinde okunmuyor. */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(90deg, rgba(11,10,9,0.96) 0%, rgba(11,10,9,0.9) 42%, rgba(11,10,9,0.62) 100%), linear-gradient(0deg, rgba(11,10,9,0.8) 0%, rgba(11,10,9,0.25) 60%)",
          opacity: acik ? 1 : 0,
          transition: "opacity 620ms cubic-bezier(.22,1,.36,1)",
        }}
      />
    </div>
  );
}

/* ───────────────────────── son adım: açılış ───────────────────────── */

/**
 * Sonuç ekranı.
 *
 * Tek bir ürün öneriliyor — eskiden sekiz kart birden diziliyordu ve hiçbiri
 * "senin ürünün bu" demiyordu. Ürün önce bulanık ve kilitli; giriş yapılınca
 * netleşiyor. Giriş yapmış kullanıcıya kilit hiç gösterilmiyor.
 */
function Acilis({
  urunler,
  currency,
  ozet,
  bastanBasla,
}: {
  urunler: Product[];
  currency: string;
  ozet: string;
  bastanBasla: () => void;
}) {
  const t = useT();
  const customer = useAuthStore((s) => s.customer);
  const hydrated = useAuthStore((s) => s.hydrated);
  const fetchCustomer = useAuthStore((s) => s.fetchCustomer);
  const sepeteEkle = useShopifyCartStore((s) => s.add);
  const sepetiAc = useUiStore((s) => s.openCartDrawer);
  const [ekleniyor, setEkleniyor] = useState(false);
  const [acildi, setAcildi] = useState(false);

  /* Oturum çerezde; sayfa yenilenince müşteri buradan geri alınıyor.
     Sorulmazsa giriş yapmış kullanıcıya da kilit gösterilirdi. */
  useEffect(() => {
    if (!hydrated) void fetchCustomer();
  }, [hydrated, fetchCustomer]);

  const girisli = Boolean(customer);

  /* Kilit açılışı bir kare sonra başlıyor ki geçiş görünsün. */
  useEffect(() => {
    if (!girisli) {
      setAcildi(false);
      return;
    }
    const z = window.setTimeout(() => setAcildi(true), 80);
    return () => window.clearTimeout(z);
  }, [girisli]);

  const urun = urunler[0];
  const digerleri = urunler.slice(1, 4);

  if (!urun) {
    return (
      <div style={{ paddingBlock: "48px 24px" }}>
        <h1
          className="m-0"
          style={{
            fontFamily: "var(--font-owners-black)",
            fontWeight: 900,
            fontSize: "clamp(36px, 6vw, 76px)",
            lineHeight: 0.95,
            textTransform: "uppercase",
          }}
        >
          {t("No exact match")}
        </h1>
        <p className="mt-5" style={{ color: "rgba(255,255,255,0.6)", fontSize: 16 }}>
          {t("Nothing in that range.")}
        </p>
        <div className="mt-8 flex flex-wrap gap-4">
          <Link href="/products" style={kirmiziButon}>
            {t("Browse all products")}
          </Link>
          <button type="button" onClick={bastanBasla} style={sadeButon}>
            {t("Start over")}
          </button>
        </div>
      </div>
    );
  }

  const { ad, detay } = urunAdiParcala(urun.title, urun.productType, "Marmara Barber");
  /* Giriş yoksa ürünün kimliğini ele vermiyoruz: ad, fiyat ve bağlantı yok. */
  const kilitli = !girisli;

  return (
    <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-20">
      {/* Sol: yazı */}
      <div>
        <p
          className="m-0"
          style={{
            fontFamily: "var(--font-owners)",
            fontSize: 13,
            letterSpacing: "0.12em",
            textTransform: "uppercase",
            color: "var(--sg-red, #e10600)",
          }}
        >
          {ozet}
        </p>

        <h1
          className="m-0 mt-5"
          style={{
            fontFamily: "var(--font-owners-black)",
            fontWeight: 900,
            fontSize: "clamp(40px, 6.4vw, 86px)",
            lineHeight: 0.92,
            letterSpacing: "-0.02em",
            textTransform: "uppercase",
          }}
        >
          {kilitli ? t("Your formula is ready.") : ad}
        </h1>

        {kilitli ? (
          <>
            <p
              className="mt-6"
              style={{ color: "rgba(255,255,255,0.65)", fontSize: 17, lineHeight: 1.55, maxWidth: "42ch" }}
            >
              {t("One product came out of your answers. Sign in to see which one.")}
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Link href="/login?next=/finder" style={kirmiziButon}>
                {t("Sign in to see the product")}
              </Link>
              <Link href="/uye-ol?next=/finder" style={sadeButon}>
                {t("Create an account")}
              </Link>
            </div>
          </>
        ) : (
          <>
            {detay ? (
              <p
                className="mt-4"
                style={{
                  fontFamily: "var(--font-owners)",
                  fontSize: 15,
                  letterSpacing: "0.06em",
                  textTransform: "uppercase",
                  color: "rgba(255,255,255,0.55)",
                }}
              >
                {detay}
              </p>
            ) : null}

            <p
              className="mt-7 m-0"
              style={{ fontFamily: "var(--font-owners-black)", fontWeight: 900, fontSize: 34 }}
            >
              {formatMoney(urun.price, currency)}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                disabled={!urun.availableForSale || ekleniyor}
                onClick={async () => {
                  setEkleniyor(true);
                  try {
                    await sepeteEkle(urun, 1);
                    /* Ürün detayıyla aynı davranış: eklenince çekmece açılıyor,
                       yoksa bir şey olup olmadığı anlaşılmıyor. */
                    sepetiAc();
                  } finally {
                    setEkleniyor(false);
                  }
                }}
                style={{
                  ...kirmiziButon,
                  opacity: urun.availableForSale ? 1 : 0.4,
                  cursor: urun.availableForSale ? "pointer" : "not-allowed",
                  border: "none",
                }}
              >
                {urun.availableForSale ? t("Add to cart") : t("Sold out")}
              </button>
              <Link href={`/products/${urun.handle}`} style={sadeButon}>
                {t("View product")}
              </Link>
            </div>
          </>
        )}

        <button
          type="button"
          onClick={bastanBasla}
          className="mt-10"
          style={{
            fontFamily: "var(--font-owners)",
            fontSize: 12,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            color: "rgba(255,255,255,0.45)",
            background: "none",
            border: "none",
            cursor: "pointer",
            padding: 0,
          }}
        >
          ← {t("Start over")}
        </button>
      </div>

      {/* Sağ: ürün. Kilitliyken bulanık ve karanlık. */}
      {/* overflow:hidden şart — bulanıklık kutunun dışına taşıp ekranın
          sağına gri bir bulut yayıyordu. */}
      <div
        className="relative mx-auto w-full"
        style={{
          aspectRatio: "1 / 1",
          maxWidth: 480,
          overflow: "hidden",
          /* Kilitliyken siyah, açılınca beyaz. Ürün fotoğrafları beyaz
             zeminli; kutu siyah kalsaydı siyah sayfanın ortasında beyaz bir
             kare kalıyor ve kazara olmuş gibi duruyordu. Geçiş aynı zamanda
             açılışın kendisini anlatıyor: karanlıktan ışığa. */
          background: acildi ? "#ffffff" : "#0b0a09",
          transition: "background 1100ms cubic-bezier(.2,.8,.2,1)",
        }}
      >
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            inset: "14%",
            borderRadius: "50%",
            background: "var(--sg-red, #e10600)",
            filter: "blur(80px)",
            opacity: acildi ? 0.3 : 0.16,
            transition: "opacity 900ms ease",
          }}
        />
        {urun.imageUrl ? (
          <Image
            src={urun.imageUrl}
            alt={kilitli ? t("Your match, locked") : urun.title}
            fill
            sizes="(max-width: 1024px) 90vw, 480px"
            style={{
              objectFit: "contain",
              padding: "8%",
              /* Kilitliyken ürün KARARTILIYOR, sadece bulanıklaştırılmıyor:
                 ürün fotoğrafları beyaz zeminde, sadece bulanınca ekranda gri
                 bir dikdörtgen kalıyordu — bozuk görsel gibi duruyordu.
                 Koyultunca arkadaki kırmızı ışıltıyla birlikte gölgede duran
                 bir ürün gibi okunuyor. */
              filter: acildi
                ? "blur(0px) grayscale(0) brightness(1)"
                : "blur(9px) grayscale(1) brightness(0.18) contrast(1.3)",
              transform: acildi ? "scale(1)" : "scale(1.05)",
              transition: "filter 1100ms cubic-bezier(.2,.8,.2,1), transform 1100ms cubic-bezier(.2,.8,.2,1)",
            }}
          />
        ) : null}

        {kilitli ? (
          <div
            className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-2.5"
            style={{ padding: "16px 14px", background: "rgba(0,0,0,0.62)" }}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" aria-hidden="true">
              <rect x="4" y="11" width="16" height="9" rx="1.5" />
              <path d="M8 11V8a4 4 0 0 1 8 0v3" />
            </svg>
            <span
              style={{
                fontFamily: "var(--font-owners)",
                fontSize: 12,
                letterSpacing: "0.14em",
                textTransform: "uppercase",
              }}
            >
              {t("Locked")}
            </span>
          </div>
        ) : null}
      </div>

      {/* Girişliyken yakın alternatifler */}
      {!kilitli && digerleri.length ? (
        <div className="lg:col-span-2">
          <p
            style={{
              fontFamily: "var(--font-owners)",
              fontSize: 12,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              color: "rgba(255,255,255,0.45)",
            }}
          >
            {t("Also fits")}
          </p>
          <div className="mt-5 grid gap-4" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))" }}>
            {digerleri.map((p) => {
              const parca = urunAdiParcala(p.title, p.productType, "Marmara Barber");
              return (
                <Link
                  key={p.id}
                  href={`/products/${p.handle}`}
                  className="block"
                  style={{ background: "rgba(255,255,255,0.04)", padding: 16, color: "#fff" }}
                >
                  <div className="relative" style={{ aspectRatio: "1 / 1" }}>
                    {p.imageUrl ? (
                      <Image src={p.imageUrl} alt={p.title} fill sizes="200px" style={{ objectFit: "contain" }} />
                    ) : null}
                  </div>
                  <p
                    className="mt-3 m-0"
                    style={{
                      fontFamily: "var(--font-owners-black)",
                      fontWeight: 900,
                      fontSize: 15,
                      textTransform: "uppercase",
                      lineHeight: 1.15,
                    }}
                  >
                    {parca.ad}
                  </p>
                  <p className="m-0 mt-1" style={{ fontSize: 13, color: "rgba(255,255,255,0.6)" }}>
                    {formatMoney(p.price, currency)}
                  </p>
                </Link>
              );
            })}
          </div>
        </div>
      ) : null}
    </div>
  );
}

/* ───────────────────────── arka plan ───────────────────────── */

/**
 * Arkadaki ürün ızgarası.
 *
 * Soyut şekil ya da degrade değil: elemeye giren gerçek ürünlerin
 * fotoğrafları. Çok soluk duruyor, yazının okunmasını engellemiyor.
 */
function FonIzgara({ gorseller, kisik = false }: { gorseller: string[]; kisik?: boolean }) {
  const kutu = useRef<HTMLDivElement | null>(null);
  if (!gorseller.length) return null;

  return (
    <div
      ref={kutu}
      aria-hidden="true"
      className="pointer-events-none absolute inset-y-0 right-0 hidden md:block"
      /* Sadece sağ yarı. Tüm ekranı kaplayınca fotoğraflar yazının altında
         rastgele yerlerde beliriyor ve gürültü gibi duruyordu. */
      style={{ width: "56%", overflow: "hidden" }}
    >
      <div
        className="grid h-full w-full"
        style={{
          gridTemplateColumns: "repeat(3, 1fr)",
          gridAutoRows: "1fr",
          gap: 1,
          /* Bir şıkkın fotoğrafı açılırken bu örgü sönüyor: ikisi birden
             durunca arka plan iki ayrı fotoğraf katmanına bölünüyordu. */
          opacity: kisik ? 0.04 : 0.16,
          transition: "opacity 620ms cubic-bezier(.22,1,.36,1)",
        }}
      >
        {gorseller.slice(0, 9).map((g, i) => (
          <div key={`${g}-${i}`} className="relative">
            <Image src={g} alt="" fill sizes="220px" style={{ objectFit: "cover" }} />
          </div>
        ))}
      </div>
      {/* Soldan gelen perde: yazının bittiği yerde fotoğraflar başlasın */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(90deg, #0b0a09 0%, rgba(11,10,9,0.9) 28%, rgba(11,10,9,0.45) 100%)",
        }}
      />
    </div>
  );
}

/* ───────────────────────── ortak düğme biçimleri ───────────────────────── */

const kirmiziButon: React.CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  minHeight: 52,
  padding: "0 30px",
  background: "var(--sg-red, #e10600)",
  color: "#ffffff",
  fontFamily: "var(--font-owners-black)",
  fontWeight: 900,
  fontSize: 14,
  letterSpacing: "0.08em",
  textTransform: "uppercase",
  border: "none",
  cursor: "pointer",
};

const sadeButon: React.CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  minHeight: 52,
  padding: "0 30px",
  background: "rgba(255,255,255,0.08)",
  color: "#ffffff",
  fontFamily: "var(--font-owners)",
  fontWeight: 500,
  fontSize: 14,
  letterSpacing: "0.08em",
  textTransform: "uppercase",
  border: "none",
  cursor: "pointer",
};
