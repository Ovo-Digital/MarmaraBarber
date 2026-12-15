"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { formatTry } from "@/lib/marmara-catalog";
import { useShopifyCartStore } from "@/store/shopify-cart-store";
import type { Product } from "@/types/commerce";
import { useUiStore } from "@/store/ui-store";
import { useT } from "@/lib/i18n/dil";

/** Çanta + artı — başlıktaki arama önerilerindeki sepet ikonuyla aynı çizim */
function BagIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5.6 8.6h12.8l-.85 9.6a1.9 1.9 0 0 1-1.9 1.75H8.35a1.9 1.9 0 0 1-1.9-1.75z" />
      <path d="M9.1 10.9V7.8a2.9 2.9 0 0 1 5.8 0v3.1" />
      <path className="lx-sepet-arti" d="M12 12.4v4.2M9.9 14.5h4.2" />
    </svg>
  );
}

/**
 * Yorum yıldızları — Slick'in kart düzenindeki sıra: ad, yıldız, fiyat.
 *
 * Puan ve yorum sayısı Shopify'daki `reviews.rating` / `reviews.rating_count`
 * metafield'larından geliyor (services/shopify/storefront-direct.ts). Veri
 * yoksa yıldız BASILMIYOR ve satır hiç yer kaplamıyor; sayı uydurulmuyor.
 *
 * Yer ayırmıyoruz çünkü Slick de ayırmıyor: yorumu olmayan üründe fiyat
 * doğrudan adın altına geliyor, olanda araya yıldız satırı giriyor. Hizayı
 * kartın en altındaki sepet ikonu tutuyor.
 */
function YorumYildizlari({ puan, adet }: { puan?: number; adet?: number }) {
  const t = useT();
  // Gerçek veri yoksa satır hiç çizilmez — sahte puan gösterilmez
  if (!adet || adet <= 0) return null;

  const dolu = Math.round(puan ?? 0);
  return (
    <div
      className="flex items-center justify-center gap-2"
      style={{ height: 23 }}
      aria-label={t("{count} reviews", { count: String(adet) })}
    >
      <span className="flex items-center" style={{ gap: 3 }} aria-hidden="true">
        {[0, 1, 2, 3, 4].map((i) => (
          <svg key={i} width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
            <path
              d="M12 2.5l2.9 5.9 6.5.95-4.7 4.6 1.1 6.47L12 17.37l-5.8 3.05 1.1-6.47-4.7-4.6 6.5-.95z"
              fill={i < dolu ? "var(--sg-red)" : "rgba(28,28,28,0.18)"}
            />
          </svg>
        ))}
      </span>
      <span
        style={{ fontFamily: "var(--font-geist)", fontSize: 14, lineHeight: "22.4px", fontWeight: 400, color: "#1C1C1C" }}
      >
        {adet}
      </span>
    </div>
  );
}

function CheckIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M20 6L9 17l-5-5" />
    </svg>
  );
}

export function SlickProductCard({
  product,
  showAddToCart = true,
  badge,
}: {
  product: Product;
  showAddToCart?: boolean;
  badge?: string;
}) {
  const t = useT();
  const add = useShopifyCartStore((s) => s.add);
  const openCartDrawer = useUiStore((s) => s.openCartDrawer);
  const hasCompare =
    typeof product.compareAtPrice === "number" && product.compareAtPrice > product.price;

  const [added, setAdded] = useState(false);
  const addedTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // "Sepete eklendi" onayı kısa süre görünür, sonra kendiliğinden geri döner
  useEffect(() => {
    if (!added) return;
    addedTimer.current = setTimeout(() => setAdded(false), 1600);
    return () => {
      if (addedTimer.current) clearTimeout(addedTimer.current);
    };
  }, [added]);

  return (
    <article className="group relative flex h-full flex-col">
      {/* Kırmızı köşe ayracı — hover'da büyüyüp kartın tamamını sarıyor */}
      <span aria-hidden="true" className="lx-corner pointer-events-none absolute left-0 top-0 z-10 block" />

      <Link href={`/products/${product.handle}`} className="block">
        {/* Görsel beyaz bir panel içinde; kart zemininden gölgeyle ayrılıyor */}
        <div className="relative aspect-square overflow-hidden">
          {badge ? (
            <span className="absolute left-0 top-0 z-10 bg-[var(--sg-red)] px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-white">
              {badge}
            </span>
          ) : null}

          {product.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={product.imageUrl}
              alt={product.title}
              className={`absolute inset-0 h-full w-full object-contain p-4 transition duration-500 ${
                product.secondaryImageUrl ? "group-hover:opacity-0" : "group-hover:scale-[1.04]"
              }`}
            />
          ) : (
            <div className="flex h-full items-center justify-center text-[11px] uppercase tracking-wider text-[#999]">
              {t("No image")}
            </div>
          )}

          {product.secondaryImageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={product.secondaryImageUrl}
              alt=""
              className="absolute inset-0 h-full w-full object-contain p-4 opacity-0 transition duration-500 group-hover:opacity-100"
            />
          ) : null}

          {!product.availableForSale && (
            <span className="absolute left-3 top-3 z-10 bg-black px-2 py-1 text-[9px] font-bold uppercase tracking-[0.08em] text-white">
              {t("Sold out")}
            </span>
          )}
        </div>

        {/* Hover'da sol üstte kırmızı köşe ayracı — tam çerçeveden daha sessiz */}
      </Link>

      {/* Slick'teki kart sırası: görsel · ad · yıldız+yorum · fiyat.
          Kart içi boşluk 20px — Slick'in kartında ölçülen değer. */}
      <div className="flex flex-col px-1 pb-1 text-center" style={{ paddingTop: 12, gap: 10 }}>
        <Link href={`/products/${product.handle}`}>
          {/* Ölçüler app/globals.css içindeki .lx-kart-ad kuralında;
              telefon ve masaüstünde farklı olduğu için satır içi stil değil. */}
          <h3 className="lx-kart-ad line-clamp-2">{product.title}</h3>
        </Link>

        <YorumYildizlari puan={product.rating} adet={product.reviewCount} />

        <div className="flex flex-wrap items-baseline justify-center gap-2">
          {/* Slick'te ölçülen fiyat: Geist 14px / 23,1px · normal ağırlık · #1C1C1C */}
          <p
            style={{
              fontFamily: "var(--font-geist)",
              fontWeight: 400,
              fontSize: "14px",
              lineHeight: "23.1px",
              color: "#1C1C1C",
            }}
          >
            {formatTry(product.price)}
          </p>
          {hasCompare ? (
            <span
              className="line-through"
              style={{ fontFamily: "var(--font-geist)", fontSize: "14px", color: "#9a9490" }}
            >
              {formatTry(product.compareAtPrice!)}
            </span>
          ) : null}
        </div>

        {showAddToCart && (
          /* İkon fiyatın hemen altında. Daha önce `mt-auto` ile kartın en
             altına yapışıyordu; bu, yorumu olmayan kartlarda fiyatla ikon
             arasında kocaman bir boşluk bırakıyordu. Ürünleri ayıran boşluk
             kartın içinde değil, ızgaranın satır aralığında veriliyor. */
          <div className="flex justify-center">
            <button
              type="button"
              disabled={!product.availableForSale}
              aria-label={
                product.availableForSale ? t("Add {title} to cart", { title: product.title }) : t("Sold out")
              }
              title={product.availableForSale ? t("Add to cart") : t("Sold out")}
              onClick={() => {
                if (!product.availableForSale) return;
                add(product);
                openCartDrawer();
                setAdded(true);
              }}
              className={`lx-sepet-btn ${added ? "lx-sepet-btn--eklendi" : ""}`}
            >
              <span className="lx-sepet-ikon">{added ? <CheckIcon /> : <BagIcon />}</span>
              {/* İmleç gelince ikonun yanından açılan yazı */}
              <span className="lx-sepet-yazi" aria-hidden="true">
                {!product.availableForSale ? t("Sold out") : added ? t("Added") : t("Add to cart")}
              </span>
            </button>
            <span className="sr-only" aria-live="polite">
              {added ? t("{title} added to cart", { title: product.title }) : ""}
            </span>
          </div>
        )}
      </div>
    </article>
  );
}

export function SlickProductGrid({ products }: { products: Product[] }) {
  return (
    <div className="grid grid-cols-2 gap-x-[5px] gap-y-9 md:grid-cols-3 md:gap-x-3 md:gap-y-12 lg:grid-cols-4">
      {products.map((product) => (
        <SlickProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
