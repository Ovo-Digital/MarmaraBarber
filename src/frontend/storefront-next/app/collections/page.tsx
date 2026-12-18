import type { Metadata } from "next";
import Link from "next/link";
import { storefrontGetAllCollections } from "@/services/shopify/storefront-direct";
import { T } from "@/lib/i18n/dil";

export const metadata: Metadata = { title: "Collections" };

/** Koleksiyonlar Shopify'dan gelir; 5 dakikada bir tazelenir. */
export const revalidate = 300;

export default async function CollectionsPage() {
  let collections: Awaited<ReturnType<typeof storefrontGetAllCollections>> = [];
  try {
    collections = await storefrontGetAllCollections(60);
  } catch {
    collections = [];
  }

  return (
    <div className="bg-white pb-16 pt-8">
      <div className="sg-container">
        <h1
          className="mb-8 uppercase"
          style={{
            fontFamily: "var(--font-owners-black)",
            fontWeight: 900,
            fontSize: "clamp(22px, 2.1vw, 30px)",
            lineHeight: "43.1px",
            letterSpacing: "0px",
            color: "#1C1C1C",
          }}
        >
          <T k="Collections" />
        </h1>

        {collections.length === 0 ? (
          <p className="py-16 text-center text-[14px] text-[#666]">
            <T k="No collections available right now." />
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-4">
            {collections.map((c) => (
              <div key={c.handle} className="group block">
                <Link href={c.href} className="block">
                <div className="relative aspect-square overflow-hidden bg-white">
                  {c.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={c.imageUrl}
                      alt=""
                      aria-hidden="true"
                      className="absolute inset-0 h-full w-full object-contain p-5 transition-transform duration-[600ms] ease-out group-hover:scale-[1.05]"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center bg-[#f3f3f3] p-4 text-center">
                      <span className="text-[12px] uppercase tracking-[0.14em] text-[#888]">
                        {c.title}
                      </span>
                    </div>
                  )}

                  {/* Hover'da kırmızı çerçeve — ürün kartlarıyla aynı dil */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-200 group-focus-within:opacity-100 group-hover:opacity-100"
                    style={{ border: "2px solid var(--sg-red)" }}
                  />
                </div>

                <h2
                  className="pt-4 text-center uppercase"
                  style={{
                    fontFamily: "var(--font-owners-black)",
                    fontWeight: 900,
                    fontSize: "17px",
                    lineHeight: "24px",
                    letterSpacing: "0px",
                    color: "#1C1C1C",
                  }}
                >
                  {c.title}
                </h2>
                </Link>

                {/* Alt kırılım: kart kapalıyken sadece kaç grup olduğu
                    yazıyor, imleç karta gelince liste altta açılıyor.
                    Menüdekiyle aynı yöntem — yükseklik 0fr→1fr ile
                    büyüyor, sabit bir max-height tahminine gerek kalmıyor. */}
                {c.altlar?.length ? (
                  <>
                    <p
                      className="m-0 pt-1 text-center text-[11px] uppercase tracking-[0.14em] transition-opacity duration-300 group-hover:opacity-0"
                      style={{ color: "#8a8a8a" }}
                    >
                      <T k="{n} groups" v={{ n: c.altlar.length }} />
                    </p>
                    <div
                      className="grid grid-rows-[0fr] transition-[grid-template-rows] duration-[420ms] ease-out group-focus-within:grid-rows-[1fr] group-hover:grid-rows-[1fr]"
                      style={{ marginTop: -18 }}
                    >
                      <div className="overflow-hidden">
                        <ul className="m-0 flex flex-wrap justify-center gap-x-3 gap-y-1 p-0 pt-2">
                          {c.altlar.map((alt) => (
                            <li key={alt.handle} className="list-none">
                              <Link
                                href={alt.href}
                                className="block text-[11px] uppercase tracking-[0.1em] transition-colors hover:text-[var(--sg-red)]"
                                style={{ color: "#555" }}
                              >
                                {alt.title}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </>
                ) : null}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
