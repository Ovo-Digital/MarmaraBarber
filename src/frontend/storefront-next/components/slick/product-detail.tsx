"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { ProductCarousel } from "@/components/slick/product-carousel";
import { formatMoney } from "@/lib/money";
import { BerberFiyat } from "@/components/slick/berber-fiyat";
import { useShopifyCartStore } from "@/store/shopify-cart-store";
import { useUiStore } from "@/store/ui-store";
import { useT } from "@/lib/i18n/dil";
import { urunAdiParcala } from "@/lib/urun-adi";
import { SITE_NAME } from "@/lib/slick-theme";
import { kullanimAdimlari, ozellikMaddeleri } from "@/lib/urun-metni";
import { IHRACAT } from "@/lib/about-presence";
import { NasilKullanilir, NeIseYarar, UrunSSS } from "@/components/slick/product-slick-sections";
import { UrunBloklari } from "@/components/slick/product-bloklar";
import { WaxOlcekBlok } from "@/components/slick/wax-olcek";
import { waxKaydi } from "@/lib/wax";
import { NedenMarmara } from "@/components/slick/neden-marmara";
import { StokBildirim } from "@/components/slick/stok-bildirim";
import { KullanimVideolari } from "@/components/slick/kullanim-videolari";
import type { Product, ProductOption, ProductVariant, SellingPlanGroup } from "@/types/commerce";

function isDefaultOnly(options: ProductOption[] | undefined) {
  if (!options?.length) return true;
  return options.every(
    (o) =>
      o.values.length === 0 ||
      (o.values.length === 1 && /default title/i.test(o.values[0])),
  );
}

function isColorOption(name: string) {
  return /renk|color|colour|swatch/i.test(name);
}

function findVariant(
  variants: ProductVariant[],
  options: ProductOption[],
  selected: Record<string, string>,
): ProductVariant | undefined {
  return variants.find((v) => {
    const vals = [v.option1, v.option2, v.option3];
    return options.every((opt, idx) => {
      const chosen = selected[opt.name];
      if (!chosen) return true;
      return vals[idx] === chosen;
    });
  });
}

function discountPercent(price: number, compareAt?: number | null) {
  if (!compareAt || compareAt <= price) return null;
  return Math.round(((compareAt - price) / compareAt) * 100);
}

/**
 * Açıklamayı BÜYÜK HARFLİ başlıklarına göre bloklara ayırır.
 *
 * Shopify açıklamaları "ÖZELLİKLERİ", "KOKU HİKAYESİ" gibi büyük harfli
 * satırlarla bölünmüş durumda. Bunlar akordeon başlığı, altındaki satırlar
 * da gövdesi oluyor. Başlıksız bir giriş metni varsa başlığı boş kalır;
 * çağıran taraf ona kendi adını verir.
 */
function aciklamaBloklari(metin: string): { baslik: string; satirlar: string[] }[] {
  const bloklar: { baslik: string; satirlar: string[] }[] = [];
  for (const ham of metin.split("\n")) {
    const satir = ham.trim();
    if (!satir) continue;
    const buyukHarfli =
      satir.length <= 40 && satir === satir.toLocaleUpperCase("tr") && /[A-ZÇĞİÖŞÜ]/.test(satir);
    if (buyukHarfli) bloklar.push({ baslik: satir, satirlar: [] });
    else if (bloklar.length === 0) bloklar.push({ baslik: "", satirlar: [satir] });
    else bloklar[bloklar.length - 1].satirlar.push(satir);
  }
  return bloklar.filter((b) => b.satirlar.length > 0);
}

/** Akordeon gövdesi: satırlar paragraf, "Etiket: değer" olanlar kırmızı maddeli. */
function BlokMetni({ satirlar }: { satirlar: string[] }) {
  return (
    <div className="space-y-2">
      {satirlar.map((satir, i) => {
        const ayrac = satir.indexOf(":");
        if (!(ayrac > 0 && ayrac < 42)) return <p key={i}>{satir}</p>;
        return (
          <p key={i} className="relative pl-[18px]">
            <span
              aria-hidden="true"
              className="absolute left-0 top-[8px] block h-[5px] w-[5px]"
              style={{ background: "var(--sg-red)" }}
            />
            <span style={{ color: "var(--lx-ink)", fontWeight: 700 }}>{satir.slice(0, ayrac)}</span>
            {satir.slice(ayrac + 1)}
          </p>
        );
      })}
    </div>
  );
}

/** Puan yıldızları — yarım yıldız dahil. Yalnızca gerçek yorum varken çiziliyor. */
function Yildizlar({ puan }: { puan: number }) {
  return (
    <span className="lx-yildiz" aria-hidden="true">
      <span className="lx-yildiz-bos">★★★★★</span>
      <span className="lx-yildiz-dolu" style={{ width: `${Math.max(0, Math.min(5, puan)) * 20}%` }}>
        ★★★★★
      </span>
    </span>
  );
}

/**
 * Sepet butonunun altındaki güven satırı.
 *
 * Üçü de markanın kendi doğrulanmış bilgisi ve üçü ayrı soruya cevap
 * veriyor: ne zamandır (1970), nereye kadar (ihracat), hangi standartta
 * (GMP). Referans sitedeki "30 gün garanti" gibi bizde karşılığı olmayan
 * bir vaat YAZILMADI.
 *
 * Ortadaki eskiden "Kendi üretimimiz"di; somut bir şey söylemediği için
 * ülke sayısıyla değiştirildi (18.12.2026).
 */
function GuvenSatiri({ etiketler }: { etiketler?: string[] }) {
  const t = useT();

  /* Vegan rozeti ÜRÜN ETİKETİNDEN geliyor: Shopify'da ürüne "vegan"
     etiketi eklenince çıkıyor, kodda ürün listesi yok. Etiket yoksa
     rozet de yok — doğrulanmamış bir vaat ekranda durmaz. */
  const vegan = (etiketler ?? []).some((e) => /vegan|cruelty/i.test(e));

  /* Ülke sayısı ELLE YAZILMIYOR: IHRACAT.ulke, ihracat ülkeleri listesinin
     uzunluğu. Liste düzeltilince bu rozet de kendiliğinden güncellenir. */
  const maddeler = [
    { id: "since", yazi: t("Since 1970"), ikon: <path d="M12 2 4 6v6c0 5 3.4 8.5 8 10 4.6-1.5 8-5 8-10V6l-8-4Z" /> },
    {
      id: "ulke",
      yazi: t("In {n} countries", { n: IHRACAT.ulke }),
      ikon: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18" /><path d="M12 3a15 15 0 0 1 0 18a15 15 0 0 1 0-18Z" /></>,
    },
    /* Vegan rozeti GMP'nin YERİNE geçiyor: satırda üç yuva var, dördüncüsü
       dar ekranda yazıları alt alta kırıyordu. */
    vegan
      ? { id: "vegan", yazi: t("Vegan & cruelty free"), ikon: <path d="M20 4c0 9-5 13-11 13H5c0-8 5-11 11-11-3 2-6 4-8 9" /> }
      : { id: "gmp", yazi: t("GMP standards"), ikon: <><circle cx="12" cy="12" r="9" /><path d="m8.5 12.5 2.5 2.5 4.5-5" /></> },
  ];

  return (
    <ul
      className="mt-7 m-0 grid list-none gap-3 p-0"
      style={{ gridTemplateColumns: `repeat(${maddeler.length}, minmax(0, 1fr))` }}
    >
      {maddeler.map((m) => (
        <li key={m.id} className="flex flex-col items-center gap-3 text-center">
          {/* Slick'te ikon daire içinde — çizgi 1.6px, daire 52px */}
          <span
            aria-hidden="true"
            className="flex items-center justify-center rounded-full"
            style={{ width: 52, height: 52, border: "1.6px solid var(--lx-ink)" }}
          >
            <svg
              width="26"
              height="26"
              viewBox="0 0 24 24"
              fill="none"
              stroke="var(--lx-ink)"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              {m.ikon}
            </svg>
          </span>
          <span
            style={{
              /* slickgorilla.co.uk ürün sayfasından okundu: Owners 16/20.8 w500 */
              fontFamily: "var(--font-owners)",
              fontWeight: 500,
              fontSize: "16px",
              lineHeight: "20.8px",
              color: "var(--lx-ink)",
            }}
          >
            {/* Zaten maddeler içinde çevrildi — ülke rozeti sayı taşıdığı
                için çeviri orada yapılmak zorunda. Burada ikinci kez t()
                çağırmak çevrilmiş metni tekrar anahtar sanmak olurdu. */}
            {m.yazi}
          </span>
        </li>
      ))}
    </ul>
  );
}

/**
 * Tek seferlik alım / abonelik seçimi — bilet tasarımı.
 *
 * Planlar Shopify'dan geliyor. Mağazada abonelik uygulaması kurulu değilse
 * `gruplar` boş gelir ve bu bileşen HİÇBİR ŞEY çizmez. Tekrarlayan tahsilatı,
 * kart saklamayı ve müşteri onayını Shopify'ın kasası yürütüyor; biz sepete
 * yalnızca plan kimliğini yazıyoruz.
 *
 * İndirim tek oran değil kademeli olabiliyor (ilk sipariş az, sonrakiler
 * çok). Biletin sol bloğunda DEVAM EDEN oran duruyor, ilk siparişin oranı
 * altta tek satırda yazıyor — iki rakamı yan yana koyup kafa karıştırmıyoruz.
 *
 * Teslimat sıklığı seçilince "her N ayda bir, teslimat başına şu kadar"
 * cümlesi netleşiyor: "3 ay" etiketinin "3 aylık paket" sanılması böyle
 * önleniyor.
 */
function AbonelikSecimi({
  gruplar,
  fiyat,
  paraBirimi,
  secili,
  onSec,
}: {
  gruplar: SellingPlanGroup[];
  fiyat: number;
  paraBirimi: string;
  secili: string | null;
  onSec: (planId: string | null) => void;
}) {
  const t = useT();
  const grup = gruplar[0];
  const planlar = useMemo(() => grup?.plans.filter((pl) => pl.recurringDeliveries) ?? [], [grup]);
  const [gosterilen, setGosterilen] = useState<string>(planlar[0]?.id ?? "");
  if (planlar.length === 0) return null;

  const plan = planlar.find((pl) => pl.id === gosterilen) ?? planlar[0];
  const kademeler = plan.kademeler;
  /* İlk sipariş kademesi ile devam eden kademe. Tek kademe varsa ikisi aynı. */
  const ilk = kademeler[0];
  const devam = kademeler[kademeler.length - 1] ?? ilk;
  const kademeliMi = Boolean(ilk && devam && ilk.yuzde !== devam.yuzde);
  const oran = (k?: { yuzde: number }) => Math.round(k?.yuzde ?? 0);
  const tutar = (yuzde: number) => fiyat * (1 - yuzde / 100);
  const abone = secili !== null;

  return (
    <div className="lx-abone mt-8">
      {/* Tek seferlik */}
      <button
        type="button"
        onClick={() => onSec(null)}
        className={`lx-abone-tek ${!abone ? "lx-abone-tek--secili" : ""}`}
        aria-pressed={!abone}
      >
        <span className="lx-abone-isaret" aria-hidden="true" />
        <span className="flex-1 text-left">
          <span className="lx-abone-etiket">{t("One-time purchase")}</span>
          <span className="lx-abone-fiyat">{formatMoney(fiyat, paraBirimi)}</span>
        </span>
      </button>

      {/* Abonelik bileti */}
      <div className={`lx-bilet ${abone ? "lx-bilet--secili" : ""}`}>
        <button
          type="button"
          onClick={() => onSec(plan.id)}
          className="lx-bilet-kupon"
          aria-pressed={abone}
          aria-label={t("Subscribe & save")}
        >
          {kademeliMi ? <span className="lx-bilet-kadar">{t("up to")}</span> : null}
          <span className="lx-bilet-oran">{oran(devam)}</span>
          <span className="lx-bilet-yuzde">% {t("off")}</span>
        </button>

        <span className="lx-bilet-perfore" aria-hidden="true" />

        <div className="lx-bilet-govde">
          <button type="button" onClick={() => onSec(plan.id)} className="w-full text-left" aria-pressed={abone}>
            <span className="flex items-start gap-3.5">
              <span className="lx-abone-isaret" aria-hidden="true" />
              <span className="flex-1">
                <span className="lx-abone-etiket">{grup.name || t("Subscribe & save")}</span>
                <span className="lx-abone-fiyat">
                  <span className="lx-abone-eski">{formatMoney(fiyat, paraBirimi)}</span>
                  {formatMoney(tutar(oran(abone ? ilk : devam)), paraBirimi)}
                </span>
              </span>
            </span>
          </button>

          <div className="lx-abone-ac" data-acik={abone}>
            <div>
              <div className="pt-4">
                {/* Sıklık — açılır liste yerine şerit, hepsi tek bakışta */}
                <div className="lx-abone-siklik">
                  {planlar.map((pl) => (
                    <button
                      key={pl.id}
                      type="button"
                      className={`lx-abone-chip ${plan.id === pl.id ? "lx-abone-chip--secili" : ""}`}
                      onClick={() => { setGosterilen(pl.id); onSec(pl.id); }}
                    >
                      {siklikEtiketi(pl.name)}
                    </button>
                  ))}
                </div>

                {/* Ne ödeyeceği, tek cümlede */}
                <p className="lx-abone-ozet">
                  {kademeliMi
                    ? t("{first} on your first order, then {rest} — {plan}", {
                        first: formatMoney(tutar(oran(ilk)), paraBirimi),
                        rest: formatMoney(tutar(oran(devam)), paraBirimi),
                        plan: plan.name.toLowerCase(),
                      })
                    : t("{price} per delivery — {plan}", {
                        price: formatMoney(tutar(oran(devam)), paraBirimi),
                        plan: plan.name.toLowerCase(),
                      })}
                </p>
                <p className="lx-abone-not">{t("Cancel or change anytime from your account.")}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Sıklık şeridindeki kısa etiket: Delivered every 2 months → 2 months.
 * Sayı yoksa başına 1 ekleniyor (month tek başına kaldığında 1 month),
 * böylece şeritteki üç etiket aynı biçimde okunuyor.
 */
function siklikEtiketi(planAdi: string): string {
  const kalan = planAdi.replace(/^Delivered every\s*/i, "").trim();
  if (!kalan) return planAdi;
  return /^\d/.test(kalan) ? kalan : `1 ${kalan}`;
}

function productTypeHref(type?: string) {
  if (!type) return "/products";
  return `/products?type=${encodeURIComponent(type)}`;
}


function Lightbox({
  src,
  alt,
  onClose,
}: {
  src: string;
  alt: string;
  onClose: () => void;
}) {
  const t = useT();
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/90 p-4">
      <button type="button" className="absolute inset-0" aria-label={t("Close")} onClick={onClose} />
      <button
        type="button"
        onClick={onClose}
        className="absolute right-4 top-4 z-10 text-3xl text-white"
        aria-label={t("Close")}
      >
        ×
      </button>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={alt} className="relative z-10 max-h-[90vh] max-w-full object-contain" />
    </div>
  );
}

function Gallery({
  images,
  title,
  active,
  onSelect,
}: {
  images: string[];
  title: string;
  active: number;
  onSelect: (i: number) => void;
}) {
  const t = useT();
  const [lightbox, setLightbox] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const src = images[active];

  return (
    <div className="flex flex-col gap-3 lg:flex-row-reverse">
      <div className="relative min-w-0 flex-1">
        <button
          type="button"
          className="group relative aspect-square w-full overflow-hidden bg-white"
          onClick={() => setLightbox(true)}
          onMouseEnter={() => setZoomed(true)}
          onMouseLeave={() => setZoomed(false)}
        >
          <AnimatePresence mode="wait">
            {src ? (
              <motion.img
                key={src}
                src={src}
                alt={title}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1, scale: zoomed ? 1.08 : 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.28 }}
                className="absolute inset-0 h-full w-full object-contain"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-[12px] text-[#999]">{t("No image")}</div>
            )}
          </AnimatePresence>
          <span className="sg-nav pointer-events-none absolute bottom-3 right-3 bg-white/90 px-2 py-1 text-[9px] opacity-0 transition group-hover:opacity-100">
            {t("Zoom")}
          </span>
        </button>
      </div>

      {images.length > 1 && (
        <div className="flex gap-2 overflow-x-auto lg:w-20 lg:flex-col lg:overflow-y-auto lg:overflow-x-hidden">
          {images.map((img, i) => (
            <button
              key={img + i}
              type="button"
              onClick={() => onSelect(i)}
              className={`h-16 w-16 shrink-0 overflow-hidden bg-white lg:h-20 lg:w-full ${
                i === active ? "ring-1 ring-black" : "opacity-60 hover:opacity-100"
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img} alt="" className="h-full w-full object-contain" />
            </button>
          ))}
        </div>
      )}

      {lightbox && src ? <Lightbox src={src} alt={title} onClose={() => setLightbox(false)} /> : null}
    </div>
  );
}


export function SlickProductDetail({
  product,
  images,
  descriptionHtml,
  sellingPlanGroups = [],
  crossSell,
}: {
  product: Product;
  images: string[];
  descriptionHtml?: string;
  /** Shopify'daki abonelik planları. Boşsa abonelik kutusu çizilmez. */
  sellingPlanGroups?: SellingPlanGroup[];
  crossSell: Product[];
}) {
  const t = useT();
  /* Ürün adları markanın kendi isimleri ("Hangover", "No.1", "Space Wax");
     tanım kısmı ("Edp Erkek Parfüm 100 ML") ayrı satıra iniyor. */
  const { ad: urunAdi, detay: urunDetayi } = useMemo(
    () => urunAdiParcala(product.title, product.productType, SITE_NAME),
    [product.title, product.productType],
  );
  const options = useMemo(
    () => (isDefaultOnly(product.options) ? [] : product.options ?? []),
    [product.options],
  );

  const [selected, setSelected] = useState<Record<string, string>>(() => {
    const init: Record<string, string> = {};
    for (const opt of options) {
      const firstAvailable = product.variants.find((v) => v.availableForSale);
      const vals = [firstAvailable?.option1, firstAvailable?.option2, firstAvailable?.option3];
      const idx = product.options?.findIndex((o) => o.name === opt.name) ?? -1;
      init[opt.name] = (idx >= 0 ? vals[idx] : null) || opt.values[0];
    }
    return init;
  });

  const variant = useMemo(
    () => findVariant(product.variants, options, selected) ?? product.variants[0],
    [product.variants, options, selected],
  );

  const gallery = useMemo(() => {
    const list = images.length ? images : product.imageUrl ? [product.imageUrl] : [];
    return list;
  }, [images, product.imageUrl]);

  /* Slick düzenindeki alt bölümlerin içeriği — ürünün Shopify
     açıklamasından ayıklanıyor. Bölüm yoksa dizi boş kalıyor ve ilgili
     bölüm ekranda hiç görünmüyor. */
  const slickAdimlar = useMemo(() => kullanimAdimlari(product.description), [product.description]);
  const slickMaddeler = useMemo(() => ozellikMaddeleri(product.description), [product.description]);

  const [activeImage, setActiveImage] = useState(0);
  const [qty, setQty] = useState(1);
  const [adding, setAdding] = useState(false);
  const [ctaVisible, setCtaVisible] = useState(true);
  // Stok varken düğmeye, yokken haber ver formuna bağlanıyor: ortak eleman tipi
  const ctaRef = useRef<HTMLElement>(null);

  const add = useShopifyCartStore((s) => s.add);
  const openCart = useUiStore((s) => s.openCartDrawer);

  const price = variant?.price ?? product.price;
  const compareAt =
    typeof product.compareAtPrice === "number" && product.compareAtPrice > price
      ? product.compareAtPrice
      : null;
  const discount = discountPercent(price, compareAt);
  const inStock = Boolean(variant?.availableForSale ?? product.availableForSale);
  const [seciliPlan, setSeciliPlan] = useState<string | null>(null);

  /* TASARIM ÖNİZLEMESİ — şimdilik AÇIK.
     Shopify'da henüz abonelik planı tanımlı değil. Plan gelene kadar örnek
     planlarla kutu çiziliyor ki tasarım her ortamda (local, Vercel) aynı
     görünsün. Gerçek plan tanımlandığı an bu devre dışı kalır: aşağıda
     önce Shopify'dan geleni kullanıyoruz, demo yalnızca o boşken devreye
     giriyor.

     ⚠️ CANLIYA ÇIKMADAN ÖNCE: Shopify'da plan yoksa bu değişkeni
     NEXT_PUBLIC_ABONELIK_DEMO=0 yaparak kapat. Demo planların kimlikleri
     Shopify'da yok; demo açıkken sepete ekleme plansız yapılıyor, yani
     müşteri abone olduğunu sanıp normal sipariş verir. */
  const demoAcik = process.env.NEXT_PUBLIC_ABONELIK_DEMO !== "0";
  const planGruplari = useMemo<SellingPlanGroup[]>(() => {
    if (sellingPlanGroups.length > 0) return sellingPlanGroups;
    if (!demoAcik) return [];
    /* A modeli: ilk sipariş %5, ikinciden itibaren %15 */
    const kademeler = [
      { siparis: 1, yuzde: 5 },
      { siparis: null, yuzde: 15 },
    ];
    return [
      {
        name: "Subscribe & save",
        plans: [
          { id: "demo-1", name: "Delivered every month", recurringDeliveries: true, kademeler },
          { id: "demo-2", name: "Delivered every 2 months", recurringDeliveries: true, kademeler },
          { id: "demo-3", name: "Delivered every 3 months", recurringDeliveries: true, kademeler },
        ],
      },
    ];
  }, [sellingPlanGroups, demoAcik]);
  const demoPlan = seciliPlan?.startsWith("demo-") ?? false;

  const plain = useMemo(() => {
    return (descriptionHtml || "")
      .replace(/<[^>]+>/g, " ")
      .replace(/&nbsp;/g, " ")
      .replace(/&amp;/g, "&")
      .replace(/\s+/g, " ")
      .trim() || product.description;
  }, [descriptionHtml, product.description]);

  const satirliMetin = useMemo(
    () =>
      (descriptionHtml || product.description || "")
        .replace(/<br\s*\/?>/gi, "\n")
        .replace(/<\/(p|div|li|h[1-6]|pre)>/gi, "\n")
        .replace(/<[^>]+>/g, "")
        .replace(/&amp;/g, "&")
        .replace(/&nbsp;/g, " ")
        .replace(/&#39;/g, "'")
        .replace(/&quot;/g, '"'),
    [descriptionHtml, product.description],
  );

  /* Satın alma sütunundaki akordeonlar.
     Başlıklar Shopify açıklamasındaki büyük harfli satırlardan geliyor, biz
     başlık uydurmuyoruz. Hiç bölüm yoksa tüm metin tek "Details" başlığında
     toplanıyor. Kargo bölümünün metni sitedeki kargo sayfasının kendi metni —
     gün/ücret gibi uydurma rakam yok. */
  const akordeonlar = useMemo(() => {
    const bloklar = aciklamaBloklari(satirliMetin);
    const items: { id: string; title: string; body: React.ReactNode }[] = bloklar.map((b, i) => ({
      id: `blok-${i}`,
      title: b.baslik || t("Details"),
      body: <BlokMetni satirlar={b.satirlar} />,
    }));

    if (items.length === 0 && plain.trim()) {
      items.push({ id: "details", title: t("Details"), body: <p>{plain}</p> });
    }

    items.push({
      id: "shipping",
      title: t("Shipping"),
      body: (
        <div className="space-y-2">
          <p>{t("Carriers, delivery areas, lead times and shipping rates are set per market and are shown at checkout before you pay.")}</p>
          <Link href="/kargo-ve-teslimat" className="lx-link inline-block">
            {t("Shipping & delivery")}
          </Link>
        </div>
      ),
    });
    return items;
  }, [satirliMetin, plain, t]);

  // Varyant görseline geç
  useEffect(() => {
    if (!variant?.imageUrl) return;
    const idx = gallery.findIndex((g) => g === variant.imageUrl);
    if (idx >= 0) setActiveImage(idx);
  }, [variant?.id, variant?.imageUrl, gallery]);

  useEffect(() => {
    const el = ctaRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => setCtaVisible(entry.isIntersecting),
      { threshold: 0.15 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const onAdd = useCallback(async () => {
    if (!inStock || adding) return;
    setAdding(true);
    await new Promise((r) => setTimeout(r, 450));
    await add(product, qty, variant?.id, demoPlan ? undefined : (seciliPlan ?? undefined));
    setAdding(false);
    openCart();
  }, [inStock, adding, add, product, qty, variant?.id, seciliPlan, demoPlan, openCart]);

  const valueAvailable = (opt: ProductOption, value: string) => {
    const next = { ...selected, [opt.name]: value };
    const match = findVariant(product.variants, options, next);
    return Boolean(match?.availableForSale);
  };

  return (
    <div className="bg-white pb-24 lg:pb-20">
      <div className="sg-container pt-5">
        {/* 1. Breadcrumb */}
        <nav aria-label={t("Breadcrumb")} className="mb-6 truncate text-[12px] text-[#666]">
          <Link href="/" className="hover:text-black">
            {t("Home")}
          </Link>
          <span className="mx-2">/</span>
          <Link href={productTypeHref(product.productType)} className="hover:text-black">
            {product.productType || t("Products")}
          </Link>
          <span className="mx-2">/</span>
          <span className="text-black">{product.title}</span>
        </nav>

        {/* 2. Ana grid */}
        <div className="grid gap-10 lg:grid-cols-2 lg:items-start lg:gap-14">
          <Gallery
            images={gallery}
            title={product.title}
            active={activeImage}
            onSelect={setActiveImage}
          />

          <div className="min-w-0 lg:sticky lg:top-[calc(var(--sg-header-h)+1.5rem)] lg:self-start">
            {/* Puan yalnızca Shopify'da gerçek yorum varsa çıkıyor; yoksa satır hiç yok. */}
            {product.reviewCount && product.rating ? (
              <a href="#yorumlar" className="mb-3 flex items-center gap-2 no-underline">
                <Yildizlar puan={product.rating} />
                <span className="text-[13px] font-semibold" style={{ color: "var(--lx-ink)" }}>
                  {product.reviewCount === 1
                    ? t("1 review")
                    : t("{count} reviews", { count: String(product.reviewCount) })}
                </span>
              </a>
            ) : null}
            {product.productType ? <p className="lx-eyebrow mb-3">{product.productType}</p> : null}
            <h1
              className="uppercase"
              style={{
                fontFamily: "var(--font-owners-black)",
                fontWeight: 900,
                fontSize: "clamp(28px, 3vw, 44px)",
                // 0.9 satır yüksekliği Ş/Ç/Ğ gibi harflerin altını kırpıyordu
                lineHeight: 1.04,
                letterSpacing: "-0.012em",
                color: "var(--lx-ink)",
              }}
            >
              {urunAdi}
            </h1>
            {urunDetayi ? (
              <p
                className="mt-3 uppercase"
                style={{
                  fontFamily: "var(--font-owners)",
                  fontSize: "13px",
                  letterSpacing: "0.16em",
                  color: "rgba(20,17,15,0.5)",
                }}
              >
                {urunDetayi}
              </p>
            ) : null}

            <div className="mt-4 flex flex-wrap items-center gap-3">
              {compareAt ? (
                <span className="text-[14px] line-through" style={{ color: "rgba(20,17,15,0.45)" }}>
                  {formatMoney(compareAt, product.currencyCode)}
                </span>
              ) : null}
              <span
                style={{ fontFamily: "var(--font-owners-black)", fontWeight: 900, fontSize: "26px", color: "var(--lx-ink)" }}
              >
                {formatMoney(price, product.currencyCode)}
              </span>
              {discount ? (
                <span className="bg-[var(--sg-red)] px-2 py-1 text-[10px] font-bold tracking-wide text-white">
                  -{discount}%
                </span>
              ) : null}
            </div>

            {/* Girişli berber kendi kademe fiyatını burada görüyor */}
            <BerberFiyat fiyat={price} paraBirimi={product.currencyCode} />


            {/* Varyant seçiciler */}
            {options.map((opt) => {
              const color = isColorOption(opt.name);
              return (
                <div key={opt.name} className="mt-7">
                  <p className="sg-nav mb-3 text-[11px]">
                    {opt.name}: <span className="font-normal normal-case tracking-normal">{selected[opt.name]}</span>
                  </p>
                  <div className={`flex flex-wrap gap-2 ${color ? "" : ""}`}>
                    {opt.values.map((value) => {
                      const available = valueAvailable(opt, value);
                      const active = selected[opt.name] === value;
                      if (color) {
                        return (
                          <button
                            key={value}
                            type="button"
                            disabled={!available}
                            onClick={() => setSelected((s) => ({ ...s, [opt.name]: value }))}
                            title={value}
                            className={`h-10 w-10 border ${
                              active ? "border-black ring-1 ring-black" : "border-black/20"
                            } ${!available ? "cursor-not-allowed opacity-35 line-through" : ""}`}
                            style={{ background: swatchColor(value) }}
                          />
                        );
                      }
                      return (
                        <button
                          key={value}
                          type="button"
                          disabled={!available}
                          onClick={() => setSelected((s) => ({ ...s, [opt.name]: value }))}
                          className={`sg-nav border px-4 py-2 text-[11px] ${
                            active ? "border-black bg-black text-white" : "border-black/25 bg-white"
                          } ${!available ? "cursor-not-allowed opacity-40 line-through" : ""}`}
                        >
                          {value}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}


            <AbonelikSecimi
              gruplar={planGruplari}
              fiyat={price}
              paraBirimi={product.currencyCode}
              secili={seciliPlan}
              onSec={setSeciliPlan}
            />

            {/* Wax tutuş & parlaklık — markanın ambalajındaki 0-10 ölçeği.
                Verisi olmayan üründe blok hiç basılmıyor. */}
            {waxKaydi(product) ? <WaxOlcekBlok kayit={waxKaydi(product)!} /> : null}

            {/* Adet */}
            <div className="mt-8">
              <p className="lx-eyebrow mb-3" style={{ color: "rgba(20,17,15,0.45)" }}>
                {t("Quantity")}
              </p>
              <div className="lx-adet">
                <button
                  type="button"
                  className="lx-adet-dugme"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  disabled={qty <= 1}
                  aria-label={t("Decrease")}
                >
                  <span aria-hidden="true">−</span>
                </button>
                <span className="lx-adet-sayi" aria-live="polite">{qty}</span>
                <button
                  type="button"
                  className="lx-adet-dugme"
                  onClick={() => setQty((q) => q + 1)}
                  aria-label={t("Increase")}
                >
                  <span aria-hidden="true">+</span>
                </button>
              </div>
            </div>

            {/* Stok yoksa kapalı "TÜKENDİ" düğmesi GÖSTERİLMİYOR. Basılamayan
                bir düğme müşteriye hiçbir şey kazandırmıyordu; onun yerine
                aynı yerde "stoğa gelince haber ver" duruyor. Tek düğme:
                stok varsa satın alma, yoksa haber verme. */}
            {inStock ? (
              <button
                ref={ctaRef as React.RefObject<HTMLButtonElement>}
                type="button"
                disabled={adding}
                className="lx-btn mt-4 flex w-full gap-2 disabled:cursor-not-allowed disabled:opacity-40"
                style={{ minHeight: 60 }}
                onClick={onAdd}
              >
                {adding ? (
                  <>
                    <Spinner />
                    {t("Adding…")}
                  </>
                ) : (
                  t("Add to cart")
                )}
              </button>
            ) : (
              <div ref={ctaRef as React.RefObject<HTMLDivElement>} id="stok-bildirim">
                <StokBildirim
                  urunAdi={product.title}
                  urunHandle={product.handle}
                  varyant={variant?.title}
                />
              </div>
            )}

            <GuvenSatiri etiketler={product.tags} />

            {/* Açıklama artık sayfanın dibinde duvar gibi değil, burada
                bölüm bölüm açılıyor — referans sayfadaki düzen bu. */}
            <div className="mt-6">
            </div>
          </div>
        </div>

        {/* Detaylı açıklama artık satın alma sütunundaki akordeonlarda:
            aynı metni sayfanın dibinde ikinci kez göstermiyoruz. */}

      </div>

      {/* 6. Açılır bilgi blokları — Slick'teki gibi tam genişlikte,
          tasarımı KANAR'ın satır listesinden */}
      <UrunBloklari bloklar={akordeonlar} />

      {/* 7. Slick düzenindeki alt bölümler — hepsi açıklamadan okunuyor,
          veri yoksa bölüm hiç çizilmiyor */}
      <NasilKullanilir adimlar={slickAdimlar} gorsel={gallery[0]} baslik={product.title} />
      <NeIseYarar maddeler={slickMaddeler} tamAciklama={product.description} />
      <KullanimVideolari videolar={product.videolar} urunAdi={product.title} />
      <UrunSSS />

      {/* 8. Neden Barber Marmara — markanın kendi iddiası, ürüne değil
          markaya dair. Slick'teki "WHY ITS SLICK" bloğunun yerinde duruyor. */}
      <NedenMarmara />

      {/* 9. Tamamlayıcı ürünler — artık dörtlü ızgara değil, kayan şerit.
          "Bunlar da ilginizi çekebilir" bölümü kaldırıldı: aynı sayfada iki
          ürün şeridi üst üste geliyordu ve ikincisi alakasız ürün basıyordu. */}
      {crossSell.length > 0 && (
        <div className="border-t border-black/10 bg-white">
          <ProductCarousel title="Pairs well with" products={crossSell} />
        </div>
      )}

      {/* 10. Sticky mobile ATC */}
      <AnimatePresence>
        {!ctaVisible && (
          <motion.div
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-x-0 bottom-0 z-[60] border-t border-black/10 bg-white p-3 shadow-[0_-8px_24px_rgba(0,0,0,0.08)] lg:hidden"
          >
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 shrink-0 bg-[var(--sg-off)]">
                {gallery[activeImage] ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={gallery[activeImage]} alt="" className="h-full w-full object-contain p-1" />
                ) : null}
              </div>
              <div className="min-w-0 flex-1">
                {/* Fiyat burada tekrar yazılmıyor: sayfanın üstünde zaten var,
                    dar çubukta ürün adına yer bırakıyor. */}
                <p className="sg-product-title truncate text-[12px]">{product.title}</p>
              </div>
              {inStock ? (
                <button
                  type="button"
                  disabled={adding}
                  className="sg-btn-red shrink-0 !px-4 !py-3 text-[11px]"
                  onClick={onAdd}
                >
                  {adding ? "…" : t("Add to cart")}
                </button>
              ) : (
                /* Stok yokken çubuktaki düğme sayfadaki haber ver formuna
                   götürüyor — kapalı düğme göstermiyoruz. */
                <a
                  href="#stok-bildirim"
                  className="sg-btn-red shrink-0 !px-4 !py-3 text-[11px]"
                  style={{ display: "inline-flex", alignItems: "center" }}
                >
                  {t("Notify me")}
                </a>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}


function Spinner() {
  return (
    <span
      className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white"
      aria-hidden
    />
  );
}

function swatchColor(value: string) {
  const palette = ["#111", "#444", "#8B4513", "#C4A574", "#1a3a5c", "#2d5a3d", "#6b2d2d", "#d4d4d4"];
  let hash = 0;
  for (let i = 0; i < value.length; i++) hash = (hash + value.charCodeAt(i) * (i + 1)) % palette.length;
  return palette[hash];
}
