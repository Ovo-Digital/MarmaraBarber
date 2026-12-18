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
import { FINDER_ALANLAR, type FinderAlan, type FinderSecenek } from "@/lib/slick-theme";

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
      style={{ background: "#0b0a09", color: "#ffffff", minHeight: "calc(100vh - 96px)" }}
    >
      <FonIzgara gorseller={fonGorselleri} />

      {/* Üstte ilerleme: rakam yok, dolan bir kırmızı çizgi */}
      <div
        aria-hidden="true"
        style={{ position: "absolute", insetInline: 0, top: 0, height: 2, background: "rgba(255,255,255,0.08)" }}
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
        style={{ paddingTop: 64, paddingBottom: 80, minHeight: "calc(100vh - 96px)" }}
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
          <Soru baslik={t("Hair or beard?")}>
            {FINDER_ALANLAR.map((a, i) => (
              <Karo key={a.id} gecikme={i} onClick={() => setAlan(a)}>
                {t(a.label)}
              </Karo>
            ))}
          </Soru>
        )}

        {step === 2 && alan && (
          <Soru baslik={t(alan.soru)} geri={bastanBasla} geriEtiket={t("Back")}>
            {alan.secenekler.map((s, i) => (
              <Karo key={s.label} gecikme={i} onClick={() => setTip(s)}>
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
}: {
  onClick: () => void;
  children: React.ReactNode;
  gecikme?: number;
}) {
  const [uzeri, setUzeri] = useState(false);

  return (
    <button
      type="button"
      onClick={onClick}
      onMouseEnter={() => setUzeri(true)}
      onMouseLeave={() => setUzeri(false)}
      onFocus={() => setUzeri(true)}
      onBlur={() => setUzeri(false)}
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
function FonIzgara({ gorseller }: { gorseller: string[] }) {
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
          opacity: 0.16,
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
