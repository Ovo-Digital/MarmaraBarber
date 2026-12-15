"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useT } from "@/lib/i18n/dil";
import { formatMoney } from "@/lib/money";
import { kademeBul, kademeFiyati, sonrakiKademe } from "@/lib/berber";
import { standHandle } from "@/lib/stand-eslesme";
import { useAuthStore } from "@/store/auth-store";
import { useShopifyCartStore } from "@/store/shopify-cart-store";
import type { Product } from "@/types/commerce";

/**
 * Mağaza standı — Rossmann sunumundaki gerçek 3D sahne, partner panelinde.
 *
 * Sahne vanilla JS: `/stand/stand.js` three.js ile standı kuruyor, rafa
 * basınca ürün uçarak öne geliyor ve sürüklenip çevrilebiliyor. O dosyayı
 * React'e çevirmedik; kendi DOM'unu kuruyor ve biz ona karışmıyoruz —
 * iskelet bir kez basılıyor, React bir daha dokunmuyor (`dangerouslySet`),
 * yoksa her çizimde sahneyi söküp takardı.
 *
 * Bizim eklediğimiz tek şey: sahne bir ürünü odakladığında React'e haber
 * veren `window.__standSecildi` geri çağrısı. Fiyatı biz gösteriyoruz çünkü
 * sunumdaki fiyatlar Rossmann'a özel; burada fiyat Shopify'dan, indirim de
 * berberin kademesinden geliyor.
 *
 * Girişli berber kendi kademe fiyatını görüyor ve rafına ekleyebiliyor;
 * girişsiz ziyaretçi perakende fiyatı görüyor, eklemeye kalkınca üyeliğe
 * yönlendiriliyor. Fiyat gizlenmiyor — Kanar'ın notu: bulanık fiyat ucuz
 * görünüyor.
 *
 * Sahne ~18 MB. Bu yüzden bileşen yalnızca sekme açılınca basılıyor
 * (`/partner` sayfasında koşullu render), panelin geri kalanı hafif kalıyor.
 */

/** Sahnenin beklediği DOM iskeleti — id'ler stand.js ile birebir aynı olmalı */
const ISKELET = `<section class="stage" id="stage" style="--c:#ff2d8a">
  <canvas id="cv"></canvas>
  <div class="grain"></div>
  <div class="load"><i></i>STAND YÜKLENİYOR</div>

  

  

  <div class="spec">
    <div><span><b>180</b><small>cm boy</small></span><span><b>50</b><small>cm en</small></span><span><b>6</b><small>raf</small></span><span><b id="sn">124</b><small>ürün</small></span></div>
    <div class="rail" id="rail"></div>
  </div>

  <div class="hero-t"><div class="k" id="hk">Sac bakim standi</div><h1 id="hh">Standin</h1><p id="hp">Rafi cevirmek icin suruke, urune dokun.</p></div>
  <div class="tog" role="group" aria-label="Stand secimi"><button data-s="sac" aria-pressed="true">Sac Bakim</button><button data-s="kol" aria-pressed="false">Kolonya &amp; Parfum</button></div>
  <div class="tip" id="tip"></div>

  <aside class="card" id="card" aria-live="polite">
    <div class="fam" id="cf"></div>
    <h2 id="cn" lang="en"></h2>
    <div class="full" id="cfull" lang="en"></div>
    <div class="row">
      <div><small>Boyut</small><b id="cs"></b></div>
      <div class="price"><small>Fiyat</small><b id="cp"></b></div>
      <div><small>Rafta</small><b id="cst"></b></div>
    </div>
    <p id="cd"></p>
    <p class="cev">Ürünü sürükleyip çevir: önü, arkası, yanları baskı dosyasından.</p>
    <div class="nav">
      <button id="pv" aria-label="Önceki ürün">← Önceki</button>
      <button id="nx" aria-label="Sonraki ürün">Sonraki →</button>
    </div>
  </aside>
  <div class="scr"><i></i>SUNUM</div>
  <button class="kap" id="cx" aria-label="Kapat"><svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5L5 19"/></svg></button>
</section>`;

declare global {
  interface Window {
    __standSecildi?: (pid: string | null, p: unknown) => void;
    __stand?: { ac: (pid: string) => void; kapat: () => void };
  }
}

/** Betiği bir kez yükle; aynı adres ikinci kez istenirse bekleyeni döndür */
const yuklenen = new Map<string, Promise<void>>();
function betikYukle(src: string) {
  const v = yuklenen.get(src);
  if (v) return v;
  const p = new Promise<void>((coz, hata) => {
    const el = document.createElement("script");
    el.src = src;
    el.async = false; // sıra önemli: önce three-kit, sonra stand
    el.onload = () => coz();
    el.onerror = () => hata(new Error(src));
    document.body.appendChild(el);
  });
  yuklenen.set(src, p);
  return p;
}

export function BerberStand3D({
  urunler,
  yerlesim = "yan",
}: {
  urunler: Product[];
  /** Sayfadaki dizilişi: yan kolon, alta yığılı, ya da tam ekran */
  yerlesim?: "yan" | "alt" | "tamekran";
}) {
  const t = useT();
  const kapsayici = useRef<HTMLDivElement | null>(null);
  const [hazir, setHazir] = useState(false);
  const [hata, setHata] = useState(false);
  const [secilenPid, setSecilenPid] = useState<string | null>(null);
  const [raf, setRaf] = useState<string[]>([]); // handle listesi
  const [ekleniyor, setEkleniyor] = useState(false);

  const musteri = useAuthStore((s) => s.customer);
  const hydrated = useAuthStore((s) => s.hydrated);
  const kademe = useMemo(() => kademeBul(musteri), [musteri]);
  const sepeteEkle = useShopifyCartStore((s) => s.add);

  const handleIle = useCallback(
    (h: string | null) => (h ? urunler.find((u) => u.handle === h) ?? null : null),
    [urunler],
  );

  const secilenUrun = handleIle(standHandle(secilenPid));

  /* Sahneyi bir kez kur. İskelet dışarıdan basılıyor ve React bir daha
     dokunmuyor; stand.js kendi DOM'unu yönetiyor. */
  useEffect(() => {
    const kok = kapsayici.current;
    if (!kok) return;

    /* Geri çağrı HER çalışmada yeniden bağlanıyor, kurulum kontrolünden önce.
       React geliştirme modunda efektleri bir kez söküp yeniden kuruyor;
       kontrolün arkasında kalsaydı temizlik onu silecek, ikinci kurulum da
       erken dönüp bir daha bağlamayacaktı — sahne çalışır ama kart boş kalırdı. */
    window.__standSecildi = (pid) => setSecilenPid(pid ?? null);

    // İskelet ve stil sayfası yalnızca bir kez basılıyor; stand.js kendi
    // DOM'unu yönetiyor, ikinci kez kurulsa sahneyi söküp takardı.
    if (!kok.dataset.kuruldu) {
      kok.dataset.kuruldu = "1";
      kok.innerHTML = ISKELET;

      const css = document.createElement("link");
      css.rel = "stylesheet";
      css.href = "/stand/stand.css";
      document.head.appendChild(css);
    }

    // Betikler önbellekli: ikinci çağrı aynı sözü döndürüyor, yeniden indirmiyor.
    betikYukle("/stand/vendor/three-kit.js")
      .then(() => betikYukle("/stand/stand.js"))
      .then(() => setHazir(true))
      .catch(() => setHata(true));

    return () => {
      window.__standSecildi = undefined;
    };
  }, []);

  const rafUrunleri = useMemo(
    () => raf.map((h) => urunler.find((u) => u.handle === h)).filter(Boolean) as Product[],
    [raf, urunler],
  );
  const rafToplam = rafUrunleri.reduce((a, u) => a + kademeFiyati(u.price, kademe), 0);
  const paraBirimi = urunler[0]?.currencyCode ?? "TRY";
  const sonraki = sonrakiKademe(kademe);

  async function rafaEkle() {
    if (!secilenUrun || ekleniyor) return;
    const varyant = secilenUrun.variants.find((v) => v.availableForSale) ?? secilenUrun.variants[0];
    if (!varyant) return;
    setEkleniyor(true);
    try {
      await sepeteEkle(secilenUrun, 1, varyant.id);
      setRaf((r) => [...r, secilenUrun.handle]);
    } finally {
      setEkleniyor(false);
    }
  }

  if (hata) {
    return (
      <p className="py-10 text-[15px]" style={{ color: "rgba(255,255,255,0.7)" }}>
        {t("The stand couldn't load. Refresh the page or try another browser.")}
      </p>
    );
  }

  /* ── Parçalar ──────────────────────────────────────────────────────
     Üç yerleşim de aynı parçaları kullanıyor; sadece dizilişi değişiyor.
     "yan"      → sahne solda, kart sağda sabit kolonda (eski hali)
     "alt"      → sahne tam genişlikte ve kısa, kart altında
     "tamekran" → sahne ekranı kaplıyor, kart masaüstünde üstte yüzer   */

  const sahne = (
    <div
      className="lx-stand3d overflow-hidden"
      ref={kapsayici}
      style={
        yerlesim === "tamekran"
          ? { height: "100%" }
          : {
              borderRadius: 20,
              height: yerlesim === "alt" ? "min(54vh, 580px)" : "min(78vh, 820px)",
            }
      }
    />
  );

  const kart = (
    <div
      className="p-6 sm:p-7"
      style={{ borderRadius: 20, background: "#0b0b0d", border: "1px solid rgba(255,255,255,0.08)" }}
    >
      {!hazir ? (
        <p className="text-[14px]" style={{ color: "rgba(255,255,255,0.55)" }}>
          {t("Loading the stand…")}
        </p>
      ) : !secilenPid ? (
        <div>
          <p className="lx-eyebrow mb-3">{t("Your stand")}</p>
          <p
            className="uppercase"
            style={{ fontFamily: "var(--font-owners)", fontWeight: 800, fontSize: 26, lineHeight: 1.1, color: "#fff" }}
          >
            {t("Tap a product on the shelf")}
          </p>
          <p className="mt-3 text-[14px]" style={{ color: "rgba(255,255,255,0.6)" }}>
            {t("Drag to turn it, then add it to your shelf.")}
          </p>
        </div>
      ) : !secilenUrun ? (
        <div>
          <p className="lx-eyebrow mb-3">{t("Not in the store yet")}</p>
          <p className="text-[14px]" style={{ color: "rgba(255,255,255,0.7)" }}>
            {t("This one is on the display stand but isn't on sale online yet.")}
          </p>
        </div>
      ) : (
        <UrunKarti
          urun={secilenUrun}
          kademe={kademe}
          hydrated={hydrated}
          girisli={Boolean(musteri)}
          paraBirimi={paraBirimi}
          ekleniyor={ekleniyor}
          onEkle={rafaEkle}
        />
      )}
    </div>
  );

  const rafSeridi =
    rafUrunleri.length > 0 ? (
      <div
        className="p-5"
        style={{ borderRadius: 20, background: "#0b0b0d", border: "1px solid rgba(255,255,255,0.08)" }}
      >
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center">
            {rafUrunleri.slice(0, 5).map((u, i) => (
              <span
                key={u.handle}
                className="block overflow-hidden rounded-full"
                style={{
                  width: 28,
                  height: 28,
                  marginLeft: i === 0 ? 0 : -8,
                  border: "1px solid rgba(255,255,255,0.2)",
                  background: "#1a1a1a",
                }}
              >
                {u.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={u.imageUrl} alt="" className="h-full w-full object-contain" />
                ) : null}
              </span>
            ))}
            {rafUrunleri.length > 5 ? (
              <span className="ml-2 text-[12px]" style={{ color: "rgba(255,255,255,0.6)" }}>
                +{rafUrunleri.length - 5}
              </span>
            ) : null}
          </div>
          <div className="text-right">
            <p style={{ fontFamily: "var(--font-owners-black)", fontWeight: 900, fontSize: 26, color: "#fff", lineHeight: 1 }}>
              {formatMoney(rafToplam, paraBirimi)}
            </p>
            <p className="mt-1 text-[11px] uppercase" style={{ letterSpacing: "0.12em", color: "rgba(255,255,255,0.5)" }}>
              {t("{n} on the shelf", { n: String(rafUrunleri.length) })}
            </p>
          </div>
        </div>

        {sonraki && rafToplam < sonraki.esik ? (
          <div className="mt-4">
            <div style={{ height: 4, borderRadius: 2, background: "rgba(255,255,255,0.12)" }}>
              <div
                style={{
                  height: 4,
                  borderRadius: 2,
                  background: "var(--sg-red)",
                  width: `${Math.min(100, (rafToplam / sonraki.esik) * 100)}%`,
                  transition: "width 450ms cubic-bezier(.2,.8,.2,1)",
                }}
              />
            </div>
            <p className="mt-2 text-[11px] uppercase" style={{ letterSpacing: "0.12em", color: "rgba(255,255,255,0.5)" }}>
              {t("{amount} to {tier}", {
                amount: formatMoney(sonraki.esik - rafToplam, paraBirimi),
                tier: t(sonraki.ad),
              })}
            </p>
          </div>
        ) : null}
      </div>
    ) : null;

  /* ── Yerleşim: tam ekran ───────────────────────────────────────── */
  if (yerlesim === "tamekran") {
    return (
      <div className="lx-stand-tam">
        <div className="lx-stand-tam__sahne">{sahne}</div>
        <div className="lx-stand-tam__panel">
          {kart}
          {rafSeridi ? <div className="mt-3">{rafSeridi}</div> : null}
        </div>
      </div>
    );
  }

  /* ── Yerleşim: sahne üstte, kart altta ────────────────────────── */
  if (yerlesim === "alt") {
    return (
      <div>
        {sahne}
        <div className="mt-3 grid gap-3 lg:grid-cols-2">
          {kart}
          {rafSeridi}
        </div>
      </div>
    );
  }

  /* ── Yerleşim: yan yana (eski hali) ───────────────────────────── */
  return (
    <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
      {sahne}
      <div className="lg:sticky lg:top-6 lg:self-start">
        {kart}
        {rafSeridi ? <div className="mt-3">{rafSeridi}</div> : null}
      </div>
    </div>
  );
}

function UrunKarti({
  urun,
  kademe,
  hydrated,
  girisli,
  paraBirimi,
  ekleniyor,
  onEkle,
}: {
  urun: Product;
  kademe: ReturnType<typeof kademeBul>;
  hydrated: boolean;
  girisli: boolean;
  paraBirimi: string;
  ekleniyor: boolean;
  onEkle: () => void;
}) {
  const t = useT();
  const berberFiyati = kademeFiyati(urun.price, kademe);
  const indirimVar = Boolean(kademe) && berberFiyati < urun.price;

  return (
    <div>
      <p className="lx-eyebrow mb-3">{urun.productType || t("Product")}</p>
      <h3
        className="uppercase"
        style={{ fontFamily: "var(--font-owners)", fontWeight: 800, fontSize: 24, lineHeight: 1.1, color: "#fff" }}
      >
        {urun.title}
      </h3>

      <div className="mt-5">
        {indirimVar ? (
          <>
            <p style={{ fontSize: 14, opacity: 0.5, textDecoration: "line-through", color: "#fff" }}>
              {formatMoney(urun.price, paraBirimi)}
            </p>
            <div className="mt-1 flex items-end gap-3">
              <p
                style={{
                  fontFamily: "var(--font-owners-black)",
                  fontWeight: 900,
                  fontSize: 40,
                  lineHeight: 1,
                  color: "var(--sg-red)",
                }}
              >
                {formatMoney(berberFiyati, paraBirimi)}
              </p>
              <span
                className="mb-1 px-2 py-1 uppercase"
                style={{
                  fontSize: 11,
                  letterSpacing: "0.12em",
                  border: "1px solid var(--sg-red)",
                  color: "var(--sg-red)",
                  borderRadius: 999,
                }}
              >
                {t(kademe!.ad)} −%{kademe!.indirim}
              </span>
            </div>
          </>
        ) : (
          <>
            <p
              style={{
                fontFamily: "var(--font-owners-black)",
                fontWeight: 900,
                fontSize: 40,
                lineHeight: 1,
                color: "#fff",
              }}
            >
              {formatMoney(urun.price, paraBirimi)}
            </p>
            {hydrated && !girisli ? (
              <Link
                href="/wholesale?tab=login#portal"
                className="mt-2 inline-flex items-center gap-2 text-[13px]"
                style={{ color: "#fff", opacity: 0.7 }}
              >
                {t("Your barber price: sign in")}
                <span aria-hidden="true" style={{ color: "var(--sg-red)" }}>
                  →
                </span>
              </Link>
            ) : null}
          </>
        )}
      </div>

      {hydrated && !girisli ? (
        <Link href="/wholesale#portal" className="lx-pill mt-6 w-full" style={{ minHeight: 52 }}>
          {t("Sign up to add it to your shelf")}
        </Link>
      ) : (
        <button
          type="button"
          onClick={onEkle}
          disabled={ekleniyor || !urun.availableForSale}
          className="lx-pill mt-6 w-full"
          style={{ minHeight: 52 }}
        >
          {!urun.availableForSale ? t("Out of stock") : ekleniyor ? t("Adding…") : t("Add to my shelf")}
        </button>
      )}
    </div>
  );
}
