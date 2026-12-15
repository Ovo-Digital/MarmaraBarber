"use client";

import { BerberStand3D } from "@/components/slick/berber-stand-3d";
import { StandAcilir, StandSerit } from "@/components/slick/stand-acilir";
import type { Product } from "@/types/commerce";

/**
 * GEÇİCİ: standın üç yerleşimini karşılaştırma sayfası (/stand-secim).
 *
 * Seçenekler arasında geçiş normal bağlantıyla (`<a>`) yapılıyor, Next'in
 * `Link`'iyle değil: sahne betiği (`stand.js`) sayfa başına BİR KEZ
 * kuruluyor, kendi DOM'unu yönetiyor ve ikinci bir kapsayıcıya taşınamıyor.
 * Her seçenek böylece temiz bir sayfada açılıyor.
 *
 * Karar verilince bu dosya ve `app/stand-secim/` silinecek.
 */

type Secim = "a" | "b" | "c" | null;

const SECENEKLER: { id: Exclude<Secim, null>; ad: string; ozet: string }[] = [
  { id: "a", ad: "A · Tam ekran açılır", ozet: "Sayfada ince şerit; basınca stand tüm ekranı kaplıyor, ESC ile kapanıyor." },
  { id: "b", ad: "B · Kendi sayfası", ozet: "Şerit /stand adresine götürüyor. Link paylaşılabilir, geri tuşu çalışır." },
  { id: "c", ad: "C · Sayfada kalsın, küçülsün", ozet: "Yeri aynı ama yarı yükseklikte, kart sahnenin altında." },
];

export function StandSecim({ urunler, secim }: { urunler: Product[]; secim: Secim }) {
  return (
    <div className="bg-black" style={{ minHeight: "100svh" }}>
      {/* Seçim şeridi */}
      <div style={{ borderBottom: "1px solid rgba(255,255,255,0.1)", background: "#07070a" }}>
        <div className="sg-container flex flex-wrap items-center gap-3" style={{ paddingTop: 14, paddingBottom: 14 }}>
          <p className="lx-eyebrow" style={{ margin: 0, marginRight: "auto" }}>
            Stand yerleşimi · önizleme
          </p>
          {SECENEKLER.map((s) => (
            <a
              key={s.id}
              href={`/stand-secim?v=${s.id}`}
              className="inline-flex items-center px-4 text-[12.5px] uppercase"
              style={{
                minHeight: 40,
                letterSpacing: "0.1em",
                borderRadius: 999,
                color: secim === s.id ? "#0c0d0d" : "#fff",
                background: secim === s.id ? "#fff" : "transparent",
                border: "1px solid rgba(255,255,255,0.22)",
              }}
            >
              {s.ad}
            </a>
          ))}
        </div>
      </div>

      {!urunler.length ? (
        <div className="sg-container" style={{ paddingTop: 64, paddingBottom: 96 }}>
          <p style={{ color: "rgba(255,255,255,0.7)" }}>Stand ürünleri Shopify&apos;dan gelmedi.</p>
        </div>
      ) : !secim ? (
        /* Giriş: üç seçeneği anlat */
        <div className="sg-container" style={{ paddingTop: 56, paddingBottom: 96 }}>
          <h1
            className="max-w-[24ch] uppercase"
            style={{ fontFamily: "var(--font-owners-black)", fontWeight: 900, fontSize: "clamp(30px,4vw,52px)", lineHeight: 0.98, color: "#fff" }}
          >
            Üçünü de dene, hangisi doğru geliyorsa söyle.
          </h1>
          <p className="mt-5 max-w-[60ch] text-[15px]" style={{ color: "rgba(255,255,255,0.65)" }}>
            Her seçenek toptan sayfasının gerçek akışı içinde gösteriliyor: üstte başvuru adımları, altta ortak girişi.
            Üçünde de 18 MB&apos;lık sahne ancak sen açınca yükleniyor — sayfa hiçbirinde ağırlaşmıyor.
          </p>
          <ul className="mt-10 m-0 grid list-none gap-3 p-0 lg:grid-cols-3">
            {SECENEKLER.map((s) => (
              <li key={s.id}>
                <a
                  href={`/stand-secim?v=${s.id}`}
                  className="flex h-full flex-col justify-between gap-8 p-7"
                  style={{ borderRadius: 20, background: "#0b0b0d", border: "1px solid rgba(255,255,255,0.1)" }}
                >
                  <span>
                    <span
                      className="block uppercase"
                      style={{ fontFamily: "var(--font-owners-black)", fontSize: 20, color: "#fff" }}
                    >
                      {s.ad}
                    </span>
                    <span className="mt-3 block text-[14px]" style={{ color: "rgba(255,255,255,0.6)" }}>
                      {s.ozet}
                    </span>
                  </span>
                  <span className="lx-pill" style={{ minHeight: 48 }}>
                    Bunu gör
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        /* Seçilen yerleşim, sayfanın gerçek akışı içinde */
        <>
          <SahteBolum baslik="Nasıl ortak olunur" />

          <section className="bg-black">
            <div className="sg-container" style={{ paddingTop: 40, paddingBottom: 40 }}>
              {secim === "a" ? <StandAcilir urunler={urunler} /> : null}
              {secim === "b" ? <StandSerit urunler={urunler} href="/stand" /> : null}
              {secim === "c" ? (
                <>
                  <p className="lx-eyebrow mb-3">Mağaza standı</p>
                  <h2
                    className="mb-8 max-w-[20ch] uppercase"
                    style={{ fontFamily: "var(--font-owners-black)", fontWeight: 900, fontSize: "clamp(26px,3vw,40px)", lineHeight: 0.98, color: "#fff" }}
                  >
                    Dükkânına girecek standı kur.
                  </h2>
                  <BerberStand3D urunler={urunler} yerlesim="alt" />
                </>
              ) : null}
            </div>
          </section>

          <SahteBolum baslik="Ortak girişi" alt />
        </>
      )}
    </div>
  );
}

/** Yerleşimi gerçek sayfa akışında görmek için basit yer tutucu bölüm */
function SahteBolum({ baslik, alt = false }: { baslik: string; alt?: boolean }) {
  return (
    <section style={{ background: alt ? "#101014" : "#000" }}>
      <div className="sg-container" style={{ paddingTop: 56, paddingBottom: 56 }}>
        <p className="lx-eyebrow mb-3">Sayfanın geri kalanı</p>
        <h2
          className="uppercase"
          style={{ fontFamily: "var(--font-owners-black)", fontWeight: 900, fontSize: "clamp(26px,3vw,40px)", lineHeight: 0.98, color: "#fff" }}
        >
          {baslik}
        </h2>
        <div className="mt-8 grid gap-3 sm:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              style={{ height: 96, borderRadius: 16, background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.07)" }}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
