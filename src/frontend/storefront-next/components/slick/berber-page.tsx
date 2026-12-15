"use client";

/**
 * /berber — SADECE berber girişi.
 *
 * 15 Ara: Volkan tanıtım sayfasını kaldırttı ("şimdilik"). Eskiden burada
 * beş bölüm vardı: açılış, kademeler, stand kurma, sadakat puanı ve
 * başvuru/giriş sekmeleri. Hepsinin içindeki oran, eşik ve avantaj
 * rakamları markadan teyit edilmemiş yer tutucuydu; sayfa o yüzden
 * yayına hazır değildi. Eski hâli `berber-page.tsx.yedek-tanitim`
 * dosyasında duruyor, geri istenirse oradan dönülür.
 *
 * Başvuru yolu kapanmadı: berber başvurusu /uye-ol?tur=berber adresinde
 * duruyor ve orası aynı formu kullanıyor.
 *
 * Giriş yapan berber /berber/panel'e gidiyor. Volkan "giriş olursa orayı
 * ayrı kurgulayalım" dedi — panel bu turda ellenmedi.
 */

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { LxEtiket, LxHata, lxAlanKoyu } from "@/components/slick/auth-form";
import { BerberBasvuruDurumu } from "@/components/slick/berber-basvuru-durumu";
import { kademeBul } from "@/lib/berber";
import { basvuruDurumu } from "@/lib/berber-dogrulama";
import { DEMO_MUSTERI, demoGirisi, devGirisiAcik } from "@/lib/demo-customer";
import { useT } from "@/lib/i18n/dil";
import { useKoyuUstBildir } from "@/lib/use-koyu-ust";
import { apiLogin } from "@/services/api/storefront-api";
import { useAuthStore } from "@/store/auth-store";
import { useShopifyCartStore } from "@/store/shopify-cart-store";
import "@/components/slick/berber.css";

/** Başvuru formunun yeni adresi — tanıtım sayfası kalkınca tek giriş burası. */
const BASVURU_YOLU = "/uye-ol?tur=berber";

export function BerberPage() {
  useKoyuUstBildir();
  const t = useT();
  const musteri = useAuthStore((s) => s.customer);
  const hydrated = useAuthStore((s) => s.hydrated);

  const kademe = kademeBul(musteri);
  const berber = Boolean(kademe);
  /* Başvurusu sırada olana tekrar giriş formu göstermiyoruz: hesabı
     henüz açılmadığı için giriş zaten başarısız olurdu. */
  const basvuru = basvuruDurumu(musteri);
  const basvuruSurecte = Boolean(musteri) && !kademe && basvuru !== "yok";

  return (
    <section data-dark-top className="relative overflow-hidden" style={{ background: "var(--lx-ink)" }}>
      <div aria-hidden="true" className="lx-kirmizi-isik" />
      <div
        className="sg-container relative"
        style={{ paddingTop: "clamp(120px, 14vh, 180px)", paddingBottom: "clamp(72px, 8vw, 130px)" }}
      >
        <div className="mx-auto w-full max-w-[620px]">
          {hydrated && berber ? (
            /* Zaten berber olarak girmiş: formu tekrar göstermenin anlamı yok */
            <div className="lx-cam-panel p-8 text-center sm:p-12">
              <p className="lx-eyebrow mb-3">{t("{tier} partner", { tier: t(kademe?.ad ?? "") })}</p>
              <h1 className="lx-title" style={{ color: "#fff" }}>
                {musteri?.firstName ? t("Welcome back, {name}", { name: musteri.firstName }) : t("Welcome back")}
              </h1>
              <Link href="/berber/panel" className="lx-btn-kirmizi mt-8 px-10" style={{ minHeight: 52 }}>
                {t("Go to your barber panel")}
              </Link>
            </div>
          ) : (
            <>
              <div className="mb-10 text-center">
                <p className="lx-eyebrow mb-3">{t("Barber portal")}</p>
                <h1
                  className="uppercase"
                  style={{
                    fontFamily: "var(--font-owners-black)",
                    fontWeight: 900,
                    fontSize: "clamp(30px, 3.4vw, 44px)",
                    lineHeight: 1.02,
                    color: "#fff",
                  }}
                >
                  {t("Barber sign in")}
                </h1>
              </div>

              {hydrated && basvuruSurecte ? (
                <BerberBasvuruDurumu durum={basvuru} email={musteri?.email} />
              ) : (
                <div className="lx-cam-panel p-7 sm:p-10">
                  <BerberGirisi />
                </div>
              )}

              <p className="mt-6 text-center text-[13px]" style={{ color: "rgba(255,255,255,0.5)" }}>
                {t("Buying for yourself, not for a shop?")}{" "}
                <Link href="/uye-ol" className="underline underline-offset-4" style={{ color: "#fff" }}>
                  {t("Create a customer account")}
                </Link>
              </p>
            </>
          )}
        </div>
      </div>
    </section>
  );
}

function BerberGirisi() {
  const t = useT();
  const router = useRouter();
  const devGiris = devGirisiAcik();
  const [email, setEmail] = useState("");
  const [sifre, setSifre] = useState("");
  const [hata, setHata] = useState<string | null>(null);
  const setCustomer = useAuthStore((s) => s.setCustomer);
  const cartId = useShopifyCartStore((s) => s.cartId);

  const islem = useMutation({
    mutationFn: () => apiLogin(email, sifre, cartId ?? null),
    onSuccess: ({ customer }) => {
      setCustomer(customer);
      router.push("/berber/panel");
    },
    onError: (e) => setHata(e instanceof Error ? t(e.message) : t("Sign-in failed.")),
  });

  return (
    <form
      className="mx-auto grid max-w-[420px] gap-6"
      onSubmit={(e) => {
        e.preventDefault();
        setHata(null);
        if (demoGirisi(email)) {
          setCustomer(DEMO_MUSTERI);
          router.push("/berber/panel");
          return;
        }
        islem.mutate();
      }}
    >
      <p className="text-center text-[14px]" style={{ color: "rgba(255,255,255,0.6)" }}>
        {t("Approved barbers sign in here. Your tier pricing lands on the basket by itself.")}
      </p>
      <div>
        <LxEtiket htmlFor="brb-email" zorunlu koyu>{t("Email")}</LxEtiket>
        {/* Geliştirmede alan `text`: demo kullanıcı adı e-posta biçiminde
            değil, tarayıcı doğrulaması onu geçirmiyordu. Üretimde `email`. */}
        <input id="brb-email" type={devGiris ? "text" : "email"} required
          autoComplete={devGiris ? "username" : "email"} value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder={devGiris ? "volkan" : "you@example.com"} className={lxAlanKoyu} />
      </div>
      <div>
        <LxEtiket htmlFor="brb-sifre" zorunlu koyu>{t("Password")}</LxEtiket>
        <input id="brb-sifre" type="password" required minLength={5} autoComplete="current-password" value={sifre}
          onChange={(e) => setSifre(e.target.value)} placeholder="••••••••" className={lxAlanKoyu} />
      </div>
      {hata ? <LxHata mesaj={hata} koyu /> : null}
      <button type="submit" disabled={islem.isPending} className="lx-btn-kirmizi w-full" style={{ minHeight: 52 }}>
        {islem.isPending ? t("Signing in…") : t("Sign in")}
      </button>
      <p className="text-center text-[12px]" style={{ color: "rgba(255,255,255,0.55)" }}>
        {t("Not a barber partner yet?")}{" "}
        <Link href={BASVURU_YOLU} className="underline underline-offset-4" style={{ color: "#fff" }}>
          {t("Apply as a barber")}
        </Link>
      </p>
    </form>
  );
}
