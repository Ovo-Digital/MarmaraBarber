"use client";

import { useT } from "@/lib/i18n/dil";

/**
 * "Neden Barber Marmara" — ürün detayında, Slick'teki "WHY IT'S SLICK"
 * bloğunun yerinde duran marka kartları.
 *
 * İçerik markaya dair, ürüne değil: her üründe aynı dört madde çıkıyor.
 * Maddeler Hakkımızda sayfasındaki metinden alındı — uydurma rakam yok.
 * Yıl bilgisi bilerek yazılmadı: logoda 1970, Hakkımızda'da 1992 yazıyor,
 * hangisinin doğru olduğu teyit edilmeden sayfaya yazılmaz.
 *
 * Hareket: karta gelince kırmızı ikon büyüyor, kartın üstünden kırmızı bir
 * çizgi geçiyor ve kart bir tık yükseliyor. Hepsi CSS geçişi — `globals.css`
 * içindeki `.lx-neden-*` sınıflarında, katmansız yazıldı ki Tailwind ezmesin.
 */

type Madde = {
  id: string;
  /** Simge çizimi — markanın kendi dilinde, çizgi ikon değil dolu biçim */
  ikon: React.ReactNode;
  baslik: string;
  metin: string;
};

function IkonKoltuk() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M6 4h12v7H6z" />
      <path d="M4 11h16v5H4z" />
      <path d="M7 16v4M17 16v4" />
    </svg>
  );
}
function IkonFabrika() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M3 20V10l5 3V10l5 3V6l8 5v9z" />
    </svg>
  );
}
function IkonKure() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="8.5" />
      <path d="M3.5 12h17M12 3.5c2.4 2.4 2.4 14.6 0 17M12 3.5c-2.4 2.4-2.4 14.6 0 17" />
    </svg>
  );
}
function IkonSise() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M10 2h4v4l2 3v11H8V9l2-3z" />
      <path d="M8 13h8" />
    </svg>
  );
}

const MADDELER: Madde[] = [
  {
    id: "berber",
    ikon: <IkonKoltuk />,
    baslik: "Made for the barber's chair",
    metin: "Formulated for professional use first: the hold, the finish and the wash-out are set by what a barber needs through a full day of work.",
  },
  {
    id: "uretim",
    ikon: <IkonFabrika />,
    baslik: "Made in our own facilities",
    metin: "We manufacture in our own plants in Türkiye, to GMP good manufacturing practice standards, under a quality management system.",
  },
  {
    id: "ulke",
    ikon: <IkonKure />,
    baslik: "On shelves in 62 countries",
    metin: "We export across six continents to 62 countries — the same formulas, the same production line, wherever you buy them.",
  },
  {
    id: "yelpaze",
    ikon: <IkonSise />,
    baslik: "The whole range, one house",
    metin: "Cologne, fragrance, styling, shaving, hair care, beard oil and textiles — all from a single manufacturer, so the range works together.",
  },
];

export function NedenMarmara() {
  const t = useT();

  return (
    <section className="lx-neden">
      <div className="sg-container" style={{ paddingTop: "clamp(44px,4.4vw,72px)", paddingBottom: "clamp(44px,4.4vw,72px)" }}>
        <h2 className="lx-neden-baslik">{t("Why Barber Marmara")}</h2>

        <ul className="lx-neden-liste">
          {MADDELER.map((m) => (
            <li key={m.id} className="lx-neden-kart">
              <span className="lx-neden-ikon" aria-hidden="true">
                {m.ikon}
              </span>
              <h3 className="lx-neden-ad">{t(m.baslik)}</h3>
              <p className="lx-neden-metin">{t(m.metin)}</p>
              <span className="lx-neden-cizgi" aria-hidden="true" />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
