"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { MAIN_NAV, SITE_NAME } from "@/lib/slick-theme";
import { useAuthStore } from "@/store/auth-store";
import { useShopifyCartStore } from "@/store/shopify-cart-store";
import { useUiStore } from "@/store/ui-store";
import { formatMoney } from "@/lib/money";
import { DilSecici, useT } from "@/lib/i18n/dil";

/**
 * Hap nav'ın altında açılan kategori paneli — numaralı indeks.
 *
 * Solda satırlar: [001] sıra numarası, koleksiyon adı, sağda SHOP işareti.
 * İmleç bir satıra geldiğinde satır kırmızıya döner, boydan boya ince bir
 * çizgi belirir ve SAĞDAKİ görsel o koleksiyonunkine geçer.
 *
 * Görseller üst üste duruyor, sadece opaklıkları değişiyor — geçişte yeniden
 * yükleme olmuyor, bu yüzden takılmıyor.
 *
 * İçerik tamamen Shopify koleksiyonlarından gelir (kodda koleksiyon adı/görseli
 * sabit yazılı DEĞİL) — başka bir mağazaya bağlandığında kendi kategorileri
 * listelenir.
 */
/** Header aramasının açılır listesinde gösterilen ürün */
type AramaOnerisi = {
  handle: string;
  title: string;
  price: number;
  currencyCode: string;
  imageUrl: string | null;
  availableForSale: boolean;
  variantId: string | null;
};

/** Menüyü besleyen koleksiyon — Shopify'dan gelir, kodda sabit değildir. */
export type NavCollection = {
  handle: string;
  title: string;
  imageUrl: string;
  href: string;
  /** Alt kırılımlar — Shopify'dan geliyor, kodda sabit değil. Boşsa satır
      eskisi gibi tek parça kalır. */
  altlar?: { handle: string; title: string; href: string; imageUrl?: string }[];
};

/** Panelde kaç koleksiyon listelenecek */
const PANEL_SATIR = 8;

function MegaPanel({
  collections,
  onClose,
}: {
  collections: NavCollection[];
  onClose: () => void;
}) {
  const t = useT();
  const rows = collections.slice(0, PANEL_SATIR);
  /* Görsel geçişi için hem şimdiki hem bir önceki satır tutuluyor: alttaki
     katman eskisini gösterirken üstteki yenisi perde gibi açılıyor. */
  const [{ simdi, onceki, tur }, setIndeks] = useState({ simdi: 0, onceki: 0, tur: 0 });
  const sec = (i: number) =>
    setIndeks((d) => (d.simdi === i ? d : { simdi: i, onceki: d.simdi, tur: d.tur + 1 }));

  /* Alt kırılımı AÇIK olan satır. `simdi`den ayrı tutuluyor: `simdi` panel
     açılır açılmaz 0 oluyor (sağdaki görsel boş kalmasın diye), ama hiçbir
     satırın altı kendiliğinden açılmamalı — imleç gelene kadar kapalı. */
  const [acikSatir, setAcikSatir] = useState<number | null>(null);

  if (!rows.length) return null;

  return (
    <div className="px-3 pt-2 sm:px-4 sm:pt-3">
      <div
        data-panel-card
        className="mx-auto w-full max-w-[1180px] rounded-[26px] p-5 sm:rounded-[32px] sm:p-8"
        /* Buzlu cam: arkadaki hero görseli bulanık olarak geçer.
           Satır içi stil kullanılıyor çünkü projenin katmansız CSS kuralları
           Tailwind renk sınıflarını eziyor. */
        /* Zemin KOYU ve büyük ölçüde donuk. Önceden beyaz-şeffaftı; beyaz zeminli
           sayfalarda (ürün, koleksiyon) beyaz yazı beyaz üstüne düşüp
           okunmuyordu. Koyu zemin her sayfada çalışır. */
        style={{
          background: "rgba(16,14,13,0.94)",
          backdropFilter: "blur(24px) saturate(130%)",
          WebkitBackdropFilter: "blur(24px) saturate(130%)",
          border: "1px solid rgba(255,255,255,0.12)",
          boxShadow: "0 32px 80px rgba(0,0,0,0.55)",
          color: "#ffffff",
        }}
        onMouseLeave={() => sec(0)}
      >
        <div className="grid gap-8 lg:grid-cols-[1fr_minmax(0,300px)] lg:gap-12">
          {/* Sol: numaralı indeks */}
          <ul className="m-0 list-none p-0">
            {rows.map((c, i) => {
              const secili = i === simdi;
              const altlar = c.altlar ?? [];
              const acik = acikSatir === i && altlar.length > 0;
              return (
                <li
                  key={c.handle}
                  onMouseEnter={() => {
                    sec(i);
                    setAcikSatir(i);
                  }}
                  onMouseLeave={() => setAcikSatir((d) => (d === i ? null : d))}
                >
                  <Link
                    href={c.href}
                    onClick={onClose}
                    onFocus={() => {
                      sec(i);
                      setAcikSatir(i);
                    }}
                    className="relative flex items-center gap-5 py-2.5"
                    style={{ color: secili ? "var(--sg-red)" : "#ffffff" }}
                  >
                    {/* Satırı boydan boya kesen çizgi — sadece imleç üstündeyken */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-px origin-left"
                      style={{
                        background: "var(--sg-red)",
                        transform: secili ? "scaleX(1)" : "scaleX(0)",
                        transition: "transform 420ms var(--lx-ease)",
                      }}
                    />

                    <span
                      className="shrink-0 tabular-nums text-[11px] tracking-[0.14em]"
                      style={{ color: secili ? "var(--sg-red)" : "rgba(255,255,255,0.5)" }}
                    >
                      [ {String(i + 1).padStart(3, "0")} ]
                    </span>

                    <span
                      className="sg-heading min-w-0 flex-1 truncate uppercase"
                      style={{
                        fontSize: "clamp(15px, 1.45vw, 22px)",
                        lineHeight: 1.1,
                        letterSpacing: "0",
                      }}
                    >
                      {c.title}
                    </span>

                    {/* Alt kırılımı olan satır bunu söylüyor: imleç gelmeden
                        de kaç grup olduğu görünüyor, gelince liste açılıyor. */}
                    {altlar.length ? (
                      <span
                        className="shrink-0 tabular-nums text-[11px] uppercase tracking-[0.14em]"
                        style={{
                          color: acik ? "var(--sg-red)" : "rgba(255,255,255,0.42)",
                          transition: "color 300ms var(--lx-ease)",
                        }}
                      >
                        {t("{n} groups", { n: altlar.length })}
                      </span>
                    ) : null}

                    <span
                      className="shrink-0 text-[11px] uppercase tracking-[0.14em] transition-opacity"
                      style={{
                        color: secili ? "var(--sg-red)" : "rgba(255,255,255,0.5)",
                        opacity: secili ? 1 : 0.7,
                      }}
                    >
                      {t("Shop")} <span aria-hidden="true">↗</span>
                    </span>
                  </Link>

                  {/* Alt kırılım şeridi.
                      Yükseklik `grid-template-rows: 0fr → 1fr` ile açılıyor:
                      `height: auto`ya geçiş yapılamadığı için sabit bir
                      max-height tahmini gerekirdi, bu yöntemde gerekmiyor —
                      kaç alt grup olursa olsun tam boyuna kadar açılıyor. */}
                  {altlar.length ? (
                    <div
                      className="grid"
                      style={{
                        gridTemplateRows: acik ? "1fr" : "0fr",
                        transition: "grid-template-rows 420ms var(--lx-ease)",
                      }}
                    >
                      <div style={{ overflow: "hidden" }}>
                        <ul
                          className="m-0 flex flex-wrap items-stretch gap-2 p-0 pl-[58px]"
                          style={{ paddingBottom: acik ? 16 : 0, transition: "padding 420ms var(--lx-ease)" }}
                        >
                          {altlar.map((alt, j) => (
                            <li key={alt.handle} className="list-none">
                              <Link
                                href={alt.href}
                                onClick={onClose}
                                className="lx-altkart group/alt flex w-[104px] flex-col gap-2"
                                style={{
                                  /* Sırayla beliriyorlar: hepsi birden
                                     gelince liste bir anda patlıyor gibi
                                     duruyordu. */
                                  opacity: acik ? 1 : 0,
                                  transform: acik ? "none" : "translateY(8px)",
                                  transition: `opacity 340ms var(--lx-ease) ${acik ? 110 + j * 60 : 0}ms, transform 340ms var(--lx-ease) ${acik ? 110 + j * 60 : 0}ms`,
                                }}
                                tabIndex={acik ? 0 : -1}
                              >
                                <span
                                  className="relative block overflow-hidden"
                                  style={{
                                    aspectRatio: "1 / 1",
                                    background: "rgba(255,255,255,0.06)",
                                  }}
                                >
                                  {alt.imageUrl ? (
                                    /* eslint-disable-next-line @next/next/no-img-element */
                                    <img
                                      src={alt.imageUrl}
                                      alt=""
                                      aria-hidden="true"
                                      className="absolute inset-0 h-full w-full object-contain p-2 transition-transform duration-[520ms] ease-out group-hover/alt:scale-[1.08]"
                                    />
                                  ) : null}
                                  <span
                                    aria-hidden="true"
                                    className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-200 group-hover/alt:opacity-100"
                                    style={{ border: "2px solid var(--sg-red)" }}
                                  />
                                </span>
                                <span
                                  className="sg-nav block text-[11px] uppercase leading-tight tracking-[0.08em] transition-colors group-hover/alt:text-[var(--sg-red)]"
                                  style={{ color: "rgba(255,255,255,0.78)" }}
                                >
                                  {alt.title}
                                </span>
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ul>

          {/* Sağ: imlecin durduğu koleksiyonun görseli */}
          <div className="relative hidden overflow-hidden rounded-2xl bg-white/10 lg:block">
            {/* Alt katman: bir önceki görsel, yerinde duruyor */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={rows[onceki]?.imageUrl}
              alt=""
              aria-hidden="true"
              className="absolute inset-0 h-full w-full object-cover"
            />
            {/* Üst katman: yeni görsel aşağıdan yukarı açılıyor.
                key her seçimde değiştiği için animasyon baştan başlıyor —
                aynı sınıfı yeniden vermek animasyonu tekrar tetiklemez. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              key={`${rows[simdi]?.handle}-${tur}`}
              src={rows[simdi]?.imageUrl}
              alt=""
              aria-hidden="true"
              className="lx-menu-gorsel absolute inset-0 h-full w-full object-cover"
            />

          </div>
        </div>

        <div
          className="mt-6 flex items-center justify-between gap-4 pt-5"
          style={{ borderTop: "1px solid rgba(255,255,255,0.18)" }}
        >
          <span className="text-[11px] uppercase tracking-[0.14em]" style={{ color: "rgba(255,255,255,0.55)" }}>
            {t("{n} collections", { n: collections.length })}
          </span>
          <Link
            href="/collections"
            onClick={onClose}
            className="shrink-0 px-6 py-3 text-[12px] font-bold uppercase tracking-[0.06em] transition-opacity hover:opacity-80 sm:px-7 sm:text-[13px]"
            style={{ background: "#000000", color: "#ffffff" }}
          >
            {t("View all")}
          </Link>
        </div>
      </div>
    </div>
  );
}

export function SlickHeader({
  collections = [],
  dolu = false,
}: {
  collections?: NavCollection[];
  /** Sayfanın üstü açık renkliyse hap en baştan dolu siyah olur */
  dolu?: boolean;
}) {
  const t = useT();
  const [menuOpen, setMenuOpen] = useState(false);
  const [shopOpen, setShopOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [hesapAcik, setHesapAcik] = useState(false);

  /* Sayfa değişince açık olan her şey kapansın.
     Bağlantıların kendi onClick'ine güvenemiyoruz: sayfa geçiş perdesi
     tıklamayı YAKALAMA aşamasında durduruyor (stopPropagation), o yüzden
     bağlantının üstündeki kapatma kodu hiç çalışmıyordu — mobil menü
     seçim yapıldıktan sonra açık kalıyor, yeni sayfa altında görünüyordu. */
  const pathname = usePathname();
  useEffect(() => {
    setMenuOpen(false);
    setShopOpen(false);
    setSearchOpen(false);
    setHesapAcik(false);
  }, [pathname]);
  const aramaAlaniRef = useRef<HTMLInputElement | null>(null);
  const [oneriler, setOneriler] = useState<AramaOnerisi[]>([]);
  const [araniyor, setAraniyor] = useState(false);
  const [eklenen, setEklenen] = useState<string | null>(null);
  const add = useShopifyCartStore((s) => s.add);
  const [accordion, setAccordion] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const headerRef = useRef<HTMLElement | null>(null);
  const [kaydi, setKaydi] = useState(false);
  const count = useShopifyCartStore((s) => s.lines.reduce((n, l) => n + l.quantity, 0));
  const customer = useAuthStore((s) => s.customer);
  const openCartDrawer = useUiStore((s) => s.openCartDrawer);
  const closeCartDrawer = useUiStore((s) => s.closeCartDrawer);

  /** Aynı anda tek panel açık kalsın: biri açılırken diğerleri kapanır. */
  const openShop = () => {
    if (closeTimer.current) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
    setHesapAcik(false);
    setSearchOpen(false);
    closeCartDrawer();
    setShopOpen(true);
  };

  const scheduleCloseShop = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setShopOpen(false), 200);
  };

  useEffect(() => {
    return () => {
      if (closeTimer.current) clearTimeout(closeTimer.current);
    };
  }, []);

  /** Sayfa en üstte mi? Hapın şeffaf mı dolu mu olacağını bu belirliyor. */
  useEffect(() => {
    const olc = () => setKaydi(window.scrollY > 24);
    olc();
    window.addEventListener("scroll", olc, { passive: true });
    return () => window.removeEventListener("scroll", olc);
  }, []);

  /** Arama açılınca imleci alana koy — alan hep DOM'da olduğu için autoFocus yok */
  useEffect(() => {
    if (searchOpen) aramaAlaniRef.current?.focus();
    if (!searchOpen) setOneriler([]);
  }, [searchOpen]);

  /**
   * Yazdıkça öneri getir.
   *
   * Her tuşta istek atmıyoruz: 220ms yazmaya ara verilince gidiyor. Yanıtlar
   * sırasız dönebildiği için, istek eskimişse sonucu yazmıyoruz — yoksa hızlı
   * yazarken eski aramanın sonucu ekranda kalabiliyor.
   */
  useEffect(() => {
    const terim = q.trim();
    if (!searchOpen || terim.length < 2) {
      setOneriler([]);
      setAraniyor(false);
      return;
    }

    let iptal = false;
    setAraniyor(true);
    const zaman = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(terim)}`);
        const veri = (await res.json()) as { products: AramaOnerisi[] };
        if (!iptal) setOneriler(veri.products ?? []);
      } catch {
        if (!iptal) setOneriler([]);
      } finally {
        if (!iptal) setAraniyor(false);
      }
    }, 220);

    return () => {
      iptal = true;
      clearTimeout(zaman);
    };
  }, [q, searchOpen]);

  /**
   * Arama açıkken imleç hapın dışına çıkar ve hiçbir şey yazılmamışsa kapat.
   *
   * Forma onMouseLeave koymak yetmiyor: imleç arama ikonunun üzerindeyken form
   * onun yerine geçiyor, tarayıcı "hiç girmedi" saydığı için ayrılma olayı
   * gelmiyordu. Burada imlecin gerçek konumu ölçülüyor.
   */
  useEffect(() => {
    if (!searchOpen) return;
    const izle = (e: PointerEvent) => {
      if (q.trim()) return; // yazmaya başlamışsa kapatma
      const hap = headerRef.current?.querySelector(".lx-hap");
      if (!hap) return;
      const r = hap.getBoundingClientRect();
      const pay = 16;
      const disarida =
        e.clientX < r.left - pay ||
        e.clientX > r.right + pay ||
        e.clientY < r.top - pay ||
        e.clientY > r.bottom + pay;
      if (disarida) setSearchOpen(false);
    };
    /* Yazı yazıldıysa imleç kuralı kapatmıyor; o durumda dışarı tıklamak
       kapatma yolu oluyor. */
    const disariTikla = (e: MouseEvent) => {
      if (headerRef.current?.contains(e.target as Node)) return;
      setSearchOpen(false);
      setQ("");
    };

    document.addEventListener("pointermove", izle);
    document.addEventListener("mousedown", disariTikla);
    return () => {
      document.removeEventListener("pointermove", izle);
      document.removeEventListener("mousedown", disariTikla);
    };
  }, [searchOpen, q]);

  /**
   * Panel açıkken imleç header'ın (hap + panel) dışına çıkarsa kapat.
   *
   * Yalnızca onMouseLeave'e güvenmek yetmiyor: imleç panelin kenarındaki boş
   * alandan çıktığında ya da pencereden ayrıldığında olay her zaman gelmiyor,
   * panel açık kalıyordu. Burada imlecin gerçek konumu ölçülüyor.
   */
  useEffect(() => {
    if (!shopOpen) return;
    const izle = (e: PointerEvent) => {
      // Hesap ya da arama açıksa kategori panelini bu kural yönetmesin
      if (hesapAcik || searchOpen) return;
      const el = headerRef.current;
      if (!el) return;

      /* GÖRÜNEN kutuları ölçüyoruz: hapın kendisi ve panel kartı.
         Önceden header ve panel sarmalayıcısı ölçülüyordu; ikisi de ekran
         genişliğinde olduğu için imleç sağa/sola gidince hâlâ "içeride"
         sayılıyor ve panel kapanmıyordu.

         İkisinin kapsayıcı dikdörtgeni alınıyor: hap ile kart arasındaki
         boşluk da içeri giriyor, aradan geçerken panel kapanmıyor. */
      const hap = el.querySelector(".lx-hap");
      const kart = el.querySelector("[data-panel-card]");
      if (!hap || !kart) return;

      const a = hap.getBoundingClientRect();
      const c = kart.getBoundingClientRect();
      const pay = 12; // küçük taşmalar kapatmasın
      const sol = Math.min(a.left, c.left) - pay;
      const sag = Math.max(a.right, c.right) + pay;
      const ust = Math.min(a.top, c.top) - pay;
      const alt = Math.max(a.bottom, c.bottom) + pay;

      const icinde = e.clientX >= sol && e.clientX <= sag && e.clientY >= ust && e.clientY <= alt;

      /* İçerideyken openShop() ÇAĞIRMIYORUZ. openShop diğer panelleri
         kapatıyor; hesap ikonu da hapın içinde olduğu için imleç oraya
         gidince hesap paneli açılır açılmaz kapanıyordu. Burada sadece
         bekleyen kapatma iptal ediliyor.

         Dışarıdaysa bekletmeden kapat: gecikme, hap ile panel arasında
         geçerken kapanmasın diye vardı; ikisi bitişik olduğu için gereksiz. */
      if (icinde) {
        if (closeTimer.current) {
          clearTimeout(closeTimer.current);
          closeTimer.current = null;
        }
      } else {
        setShopOpen(false);
      }
    };
    /* İmleç pencereden tamamen çıkarsa artık pointermove gelmez — panel açık
       kalırdı. Pencereden ayrılma, sekme değişimi ve sayfa kaydırma da
       kapanma sebebi. */
    const pencereyiTerk = () => setShopOpen(false);
    /* İmleç pencereden çıkarken son hareket hapın üzerindeyse pointermove
       "içeride" der ve panel açık kalırdı. mouseout'ta relatedTarget boşsa
       imleç belgeyi tamamen terk etmiş demektir. */
    const belgedenCikti = (e: MouseEvent) => {
      if (!e.relatedTarget) setShopOpen(false);
    };
    const kaydirinca = () => setShopOpen(false);

    document.addEventListener("pointermove", izle);
    document.addEventListener("mouseleave", pencereyiTerk);
    document.addEventListener("mouseout", belgedenCikti);
    window.addEventListener("blur", kaydirinca);
    window.addEventListener("scroll", kaydirinca, { passive: true });
    return () => {
      document.removeEventListener("pointermove", izle);
      document.removeEventListener("mouseleave", pencereyiTerk);
      document.removeEventListener("mouseout", belgedenCikti);
      window.removeEventListener("blur", kaydirinca);
      window.removeEventListener("scroll", kaydirinca);
    };
  }, [shopOpen, hesapAcik, searchOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        setShopOpen(false);
        setSearchOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  /**
   * Header her sayfada, hero/içeriğin üzerinde yüzen siyah bir "hap".
   * Sayfa kaydırılsa da, kategori paneli açılsa da hap olarak kalır —
   * panel hapın ALTINDA ayrı bir kart olarak açılır. Sadece mobil menü
   * açıldığında tam genişlik siyah çubuğa döner (menü hapa sığmaz).
   */
  const pill = !menuOpen;

  return (
    <header
      ref={headerRef}
      className={`relative text-white ${pill ? "bg-transparent" : "bg-black"}`}
      onMouseLeave={scheduleCloseShop}
    >
      <div
        className={
          pill
            ? `lx-hap relative mx-auto mt-4 flex w-fit items-center rounded-full px-5 py-2.5 sm:mt-5 sm:px-8 sm:py-3${
                searchOpen ? " lx-hap--arama" : ""
              }`
            : "mx-auto flex h-[var(--sg-header-h)] max-w-[90rem] items-center gap-6 px-4 sm:gap-10 sm:px-8"
        }
        /* Sayfanın en üstündeyken hap şeffaf — arkadaki görsel kesilmiyor.
           Aşağı kaydırılınca dolu siyaha dönüyor ki içerik altından geçerken
           menü okunur kalsın. Panel açıkken de dolu, yoksa panelden kopuk durur. */
        style={
          pill
            ? {
                background: dolu || kaydi || shopOpen || searchOpen ? "#000000" : "transparent",
                /* Genişlik SABİT: arama açılınca hap ne büyüyor ne küçülüyor,
                   sadece içi boşalıp yerine arama alanı geliyor. */
                transition: "background 320ms var(--lx-ease)",
              }
            : undefined
        }
      >
        {/* Menü ve arama ÜST ÜSTE duruyor, biri diğerinin yerine geçmiyor.
            Böylece hap yeniden ölçülmüyor: genişlik yumuşakça değişiyor,
            içerik yer değiştirirken zıplama/titreme olmuyor. */}
        <div
          className="flex items-center gap-5 sm:gap-9"
          style={{
            opacity: searchOpen ? 0 : 1,
            pointerEvents: searchOpen ? "none" : "auto",
            transition: "opacity 260ms var(--lx-ease)",
          }}
          aria-hidden={searchOpen}
        >
        <button type="button" className="p-1 lg:hidden" aria-label={t("Menu")} onClick={() => setMenuOpen(true)}>
          <BurgerIcon />
        </button>

        <Link
          href="/"
          className="flex shrink-0 items-center"
          onMouseEnter={scheduleCloseShop}
          aria-label={SITE_NAME}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/brand/marmara-logo.png"
            alt={SITE_NAME}
            /* Logo büyüdü ama çubuk büyümedi: negatif dikey boşluk, fazladan
               yüksekliği yerleşimden düşüyor. Görsel boy 44px, yerleşimdeki
               payı hâlâ 32px — hap yüksekliği 54px'te sabit kalıyor. */
            className={`w-auto object-contain brightness-0 invert ${
              pill ? "-my-1.5 h-10 sm:-my-1.5 sm:h-11" : "h-14 sm:h-16"
            }`}
          />
        </Link>

        <nav className={`hidden min-w-0 lg:block ${pill ? "" : "flex-1"}`}>
          <ul
            className={`flex items-center gap-6 xl:gap-9 ${
              pill ? "" : "h-[var(--sg-header-h)]"
            }`}
          >
            {MAIN_NAV.map((item) => {
              const isShop = Boolean(item.children);
              const active = isShop && shopOpen;
              return (
                <li
                  key={item.label}
                  className="relative flex h-full items-center"
                  onMouseEnter={() => {
                    if (isShop) openShop();
                    else scheduleCloseShop();
                  }}
                >
                  <Link
                    href={item.href}
                    data-no-transition={isShop ? "true" : undefined}
                    className={`sg-header-link relative transition-opacity hover:opacity-70 ${
                      active ? "opacity-100" : ""
                    } ${item.vurgu === "direk" ? "lx-direk" : ""}`}
                    onClick={(e) => {
                      if (isShop) {
                        e.preventDefault();
                        setShopOpen((v) => !v);
                      }
                    }}
                  >
                    {t(item.label)}
                    {active ? (
                      <span className="absolute inset-x-0 bottom-0 mx-auto h-px w-full bg-white" />
                    ) : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div
          className={`flex shrink-0 items-center gap-4 sm:gap-5 ${pill ? "" : "ml-auto"}`}
          onMouseEnter={scheduleCloseShop}
        >
          {/* Dar masaüstünde menüye yer kalmıyor; orada dil seçimi footer'da */}
          <DilSecici koyu className="hidden xl:inline-flex" />

          {/* Arama — imleç gelince hap arama alanına dönüşüyor */}
          <button
            type="button"
            aria-label={t("Search")}
            className="hover:opacity-70"
            onMouseEnter={() => {
              closeCartDrawer();
              setHesapAcik(false);
              setShopOpen(false);
              setSearchOpen(true);
            }}
            /* Tıklama her zaman AÇAR. Önceden değiştirici (toggle) idi: imleç
               gelince açılıyor, hemen ardından tıklayınca kapanıyordu. */
            onClick={() => {
              setSearchOpen(true);
              aramaAlaniRef.current?.focus();
            }}
          >
            <SearchIcon />
          </button>

          {/* Hesap — imleç gelince açılıyor, tıklamaya gerek yok */}
          <div
            className="relative flex items-center"
            onMouseEnter={() => {
              closeCartDrawer();
              setSearchOpen(false);
              setShopOpen(false);
              setHesapAcik(true);
            }}
            onMouseLeave={() => setHesapAcik(false)}
          >
            <Link href={customer ? "/account" : "/login"} aria-label={t("Account")} className="hover:opacity-70">
              <UserIcon />
            </Link>

            {hesapAcik ? (
              <div className="absolute right-0 top-full z-50 pt-4">
                <div
                  className="w-[240px] rounded-[20px] px-6 py-5"
                  style={{
                    background: "rgba(16,14,13,0.94)",
                    backdropFilter: "blur(24px) saturate(130%)",
                    WebkitBackdropFilter: "blur(24px) saturate(130%)",
                    border: "1px solid rgba(255,255,255,0.12)",
                    boxShadow: "0 28px 70px rgba(0,0,0,0.55)",
                  }}
                >
                  <p className="lx-eyebrow mb-4">{t("Account")}</p>
                  <ul className="m-0 list-none p-0">
                    {(customer
                      ? [
                          { etiket: "My account", href: "/account" },
                          { etiket: "Partner portal", href: "/partner" },
                          { etiket: "Orders", href: "/account?section=orders" },
                          { etiket: "Addresses", href: "/account?section=addresses" },
                          { etiket: "Password", href: "/account?section=password" },
                        ]
                      : [
                          { etiket: "Sign in", href: "/login" },
                          { etiket: "Create account", href: "/uye-ol" },
                        ]
                    ).map((satir) => (
                      <li key={satir.href}>
                        <Link
                          href={satir.href}
                          onClick={() => setHesapAcik(false)}
                          className="lx-hesap-menu block"
                        >
                          {t(satir.etiket)}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : null}
          </div>

          {/* Sepet — imleç gelince mini sepet açılıyor; imleç ayrılınca kapanıyor */}
          <button
            type="button"
            aria-label={t("Cart")}
            className="relative hover:opacity-70"
            onMouseEnter={() => {
              setSearchOpen(false);
              setHesapAcik(false);
              setShopOpen(false);
              openCartDrawer(true);
            }}
            onClick={() => openCartDrawer()}
          >
            <BagIcon />
            {count > 0 && (
              <span
                className="absolute -right-2 -top-2 flex items-center justify-center rounded-full text-[10px] font-bold text-white"
                style={{
                  background: "var(--sg-red)",
                  minWidth: 18,
                  height: 18,
                  padding: "0 5px",
                  lineHeight: 1,
                  border: "2px solid #000000",
                }}
              >
                {count}
              </span>
            )}
          </button>
        </div>
        </div>

        <form
          className="absolute inset-y-0 left-5 right-5 flex items-center gap-4 sm:left-8 sm:right-8"
          style={{
            opacity: searchOpen ? 1 : 0,
            pointerEvents: searchOpen ? "auto" : "none",
            transition: "opacity 320ms var(--lx-ease) 90ms",
          }}
          aria-hidden={!searchOpen}
          onSubmit={(e) => {
            e.preventDefault();
            if (!q.trim()) return;
            window.location.href = `/search?q=${encodeURIComponent(q.trim())}`;
          }}
        >
          <span aria-hidden="true" className="shrink-0 opacity-70">
            <SearchIcon />
          </span>
          <input
            ref={aramaAlaniRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t("Search products…")}
            aria-label={t("Search products")}
            tabIndex={searchOpen ? 0 : -1}
            className="min-w-0 flex-1 border-0 bg-transparent text-[16px] text-white outline-none placeholder:text-white/45"
            style={{ fontFamily: "var(--font-owners)" }}
          />
          <button
            type="button"
            tabIndex={searchOpen ? 0 : -1}
            onClick={() => {
              setSearchOpen(false);
              setQ("");
            }}
            className="shrink-0 text-[11px] uppercase tracking-[0.16em] opacity-70 hover:opacity-100"
            style={{ fontFamily: "var(--font-owners)" }}
          >
            {t("Close")}
          </button>
        </form>
      </div>

      {searchOpen && q.trim().length >= 2 && (
        <div className="absolute inset-x-0 top-full z-50">
          <div className="px-3 pt-2 sm:px-4 sm:pt-3">
            <div
              className="mx-auto w-full max-w-[760px] rounded-[24px] p-3"
              style={{
                background: "rgba(16,14,13,0.94)",
                backdropFilter: "blur(24px) saturate(130%)",
                WebkitBackdropFilter: "blur(24px) saturate(130%)",
                border: "1px solid rgba(255,255,255,0.12)",
                boxShadow: "0 28px 70px rgba(0,0,0,0.55)",
              }}
            >
              {oneriler.length === 0 ? (
                <p
                  className="px-4 py-6 text-center text-[12px] uppercase tracking-[0.14em]"
                  style={{ color: "rgba(255,255,255,0.5)" }}
                >
                  {araniyor ? t("Searching…") : t("No results")}
                </p>
              ) : (
                <>
                  <ul className="m-0 list-none p-0">
                    {oneriler.map((urun) => (
                      <li
                        key={urun.handle}
                        className="flex items-center rounded-2xl transition-colors hover:bg-white/10"
                      >
                        <Link
                          href={`/products/${urun.handle}`}
                          onClick={() => {
                            setSearchOpen(false);
                            setQ("");
                          }}
                          className="flex min-w-0 flex-1 items-center gap-4 px-3 py-2.5"
                        >
                          {/* İmleç görselin üzerinde beklerken görsel büyüyor:
                              satırdan taşabilmesi için üstte duruyor. */}
                          <span className="lx-oneri-gorsel h-12 w-12 shrink-0 rounded-lg bg-white">
                            {urun.imageUrl ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img src={urun.imageUrl} alt="" className="h-full w-full object-contain p-1" />
                            ) : null}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span
                              className="block truncate text-[13px]"
                              style={{ fontFamily: "var(--font-owners-black)", color: "#fff" }}
                            >
                              {urun.title}
                            </span>
                            {!urun.availableForSale ? (
                              <span
                                className="mt-0.5 block text-[10px] uppercase tracking-[0.14em]"
                                style={{ color: "rgba(255,255,255,0.45)" }}
                              >
                                {t("Sold out")}
                              </span>
                            ) : null}
                          </span>
                          <span
                            className="shrink-0 text-[13px]"
                            style={{ fontFamily: "var(--font-owners-black)", color: "#fff" }}
                          >
                            {formatMoney(urun.price, urun.currencyCode)}
                          </span>
                        </Link>

                        {/* Sepete ekle — listeden çıkmadan */}
                        <button
                          type="button"
                          disabled={!urun.availableForSale || !urun.variantId}
                          aria-label={urun.availableForSale ? t("Add {title} to cart", { title: urun.title }) : t("Sold out")}
                          title={urun.availableForSale ? t("Add to cart") : t("Sold out")}
                          onClick={() => {
                            if (!urun.availableForSale || !urun.variantId) return;
                            /* Sepet doğrudan varyant kimliğiyle çalışıyor; öneri
                               listesinde ürünün tüm verisini taşımaya gerek yok. */
                            add(
                              {
                                id: urun.handle,
                                handle: urun.handle,
                                title: urun.title,
                                description: "",
                                price: urun.price,
                                currencyCode: urun.currencyCode,
                                availableForSale: urun.availableForSale,
                                imageUrl: urun.imageUrl ?? undefined,
                                variants: [],
                              },
                              1,
                              urun.variantId,
                            );
                            setEklenen(urun.handle);
                            setTimeout(() => setEklenen((h) => (h === urun.handle ? null : h)), 1600);
                          }}
                          className={`lx-oneri-sepet mr-2 ${eklenen === urun.handle ? "lx-oneri-sepet--eklendi" : ""}`}
                        >
                          {eklenen === urun.handle ? (
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <path d="M20 6 9 17l-5-5" />
                            </svg>
                          ) : (
                            /* Çanta + artı: sepet olduğu ikondan anlaşılsın */
                            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <path d="M5.6 8.6h12.8l-.85 9.6a1.9 1.9 0 0 1-1.9 1.75H8.35a1.9 1.9 0 0 1-1.9-1.75z" />
                              <path d="M9.1 10.9V7.8a2.9 2.9 0 0 1 5.8 0v3.1" />
                              <g className="lx-oneri-arti">
                                <path d="M12 12.4v4.2M9.9 14.5h4.2" />
                              </g>
                            </svg>
                          )}
                        </button>
                      </li>
                    ))}
                  </ul>

                  <Link
                    href={`/search?q=${encodeURIComponent(q.trim())}`}
                    onClick={() => {
                      setSearchOpen(false);
                      setQ("");
                    }}
                    className="mt-2 flex items-center justify-center rounded-2xl py-3 text-[11px] uppercase tracking-[0.16em]"
                    style={{
                      background: "var(--sg-red)",
                      color: "#fff",
                      fontFamily: "var(--font-owners)",
                    }}
                  >
                    {t("See all results")}
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {shopOpen && (
        <div
          data-shop-panel
          className="absolute inset-x-0 top-full z-50 hidden lg:block"
          onMouseEnter={openShop}
          onMouseLeave={scheduleCloseShop}
        >
          <div className="pointer-events-auto absolute -top-4 left-0 right-0 h-4" aria-hidden />
          <MegaPanel collections={collections} onClose={() => setShopOpen(false)} />
        </div>
      )}

      {menuOpen && (
        <div className="fixed inset-0 z-[70] lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-black/70"
            aria-label={t("Close")}
            onClick={() => setMenuOpen(false)}
          />
          <aside className="absolute inset-y-0 left-0 w-[88%] max-w-sm overflow-y-auto bg-black p-5 text-white">
            <div className="mb-6 flex items-center justify-between">
              <span className="sg-nav text-[12px]">{t("Menu")}</span>
              <button type="button" className="text-2xl" onClick={() => setMenuOpen(false)}>
                ×
              </button>
            </div>
            <ul className="space-y-1">
              {MAIN_NAV.map((item) => (
                <li key={item.label} className="border-b border-white/10">
                  {item.children ? (
                    <>
                      <button
                        type="button"
                        className="sg-nav flex w-full items-center justify-between py-3 text-left text-[13px]"
                        onClick={() => setAccordion((a) => (a === item.label ? null : item.label))}
                      >
                        {t(item.label)}
                        <span>{accordion === item.label ? "−" : "+"}</span>
                      </button>
                      {accordion === item.label && (
                        <ul className="space-y-3 pb-4 pl-1">
                          {collections.map((c, i) => (
                            <li key={c.handle}>
                              <Link
                                href={c.href}
                                className="flex items-center gap-3"
                                onClick={() => setMenuOpen(false)}
                              >
                                {/* Masaüstü paneldeki numaralı indeksin aynısı */}
                                <span className="shrink-0 text-[10px] tracking-[0.14em] text-white/45">
                                  [ {String(i + 1).padStart(3, "0")} ]
                                </span>
                                <span className="sg-nav min-w-0 truncate text-[12px]">{c.title}</span>
                              </Link>
                            </li>
                          ))}
                        </ul>
                      )}
                    </>
                  ) : (
                    <Link
                      href={item.href}
                      className={`sg-nav block py-3 text-[13px] ${
                        item.vurgu === "direk" ? "lx-direk" : ""
                      }`}
                      onClick={() => setMenuOpen(false)}
                    >
                      {t(item.label)}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
            {/* Dil seçimi mobil menünün en altında */}
            <DilSecici koyu className="mt-8 flex" />
          </aside>
        </div>
      )}
    </header>
  );
}

function BurgerIcon() {
  return (
    <svg width="22" height="14" viewBox="0 0 22 14" fill="none">
      <path d="M0 1h22M0 7h22M0 13h22" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}
function UserIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <circle cx="12" cy="8" r="3.5" />
      <path d="M5 20c0-3.5 3-6 7-6s7 2.5 7 6" />
    </svg>
  );
}
function SearchIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <circle cx="11" cy="11" r="6.5" />
      <path d="M16.5 16.5 21 21" strokeLinecap="round" />
    </svg>
  );
}
function BagIcon() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {/* Yuvarlatılmış çanta gövdesi + sap */}
      <path d="M5.4 8.5h13.2l-.9 10.1a2 2 0 0 1-2 1.9H8.3a2 2 0 0 1-2-1.9z" />
      <path d="M9 11V7.6a3 3 0 0 1 6 0V11" />
    </svg>
  );
}
