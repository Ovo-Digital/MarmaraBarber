/**
 * Ürün adını ikiye ayırır: öne çıkan ad + kalan tanım.
 *
 *   "Hangover Edp Erkek Parfüm 100 ML"  →  ad: "Hangover"   detay: "Edp Erkek Parfüm 100 ML"
 *   "No.1 EDC Kolonya Cam Şişe 250 ML"  →  ad: "No.1"       detay: "EDC Kolonya Cam Şişe 250 ML"
 *   "Space Wax 100 ML"                  →  ad: "Space Wax"  detay: "100 ML"
 *   "Barber Wax 150 ml Mat"             →  ad: "Mat Wax"    detay: "150 ml"
 *   "Barber Kolonya 250 ml No.1 Sprey"  →  ad: "Kolonya No.1" detay: "250 ml Sprey"
 *   "Bej Önlük"                         →  ad: "Bej Önlük"  detay: ""
 *
 * Nasıl: baştan başlanır, ilk "tanımlayıcı" kelimede durulur. Tanımlayıcı
 * kelime üç şeyden biridir: ürün tipinin kelimeleri (Shopify'dan gelir),
 * hacim/ağırlık (100 ML, 50 gr), ya da TANIM_KELIMELERI listesi.
 *
 * Marka adı baştaysa atılır: "Marmara Barber Kolonya No 5" ürününde öne
 * çıkan ad marka değil, "Kolonya No 5" olmalı.
 *
 * Hiçbir şey kalmazsa ad = başlığın hacimden önceki kısmı; o da yoksa
 * başlığın tamamı. Yani her durumda ekranda bir ad vardır, metin uydurulmaz
 * ve hiçbir kelime kaybolmaz — kalan kısım `detay` olarak gösterilir.
 */

/** Ürün adının parçası sayılmayan, tanım bildiren kelimeler. */
const TANIM_KELIMELERI = [
  "edp", "edc", "edt", "eau", "de", "parfum", "parfüm",
  "erkek", "kadın", "kadin", "men", "women",
  "cam", "şişe", "sise", "pet", "pompalı", "pompali",
  "sprey", "spray", "bottle", "glass",
];

/** "100 ML", "50 gr", "1 LT" — sayı ve birim ayrı kelime de olabiliyor */
const BIRIM = /^(ml|cl|lt|l|g|gr|kg|oz|cc)\.?$/i;
const SAYI = /^\d+([.,]\d+)?$/;
/** "2x150 ML" gibi çoklu paketler */
const COKLU = /^\d+\s*[x×]\s*\d+([.,]\d+)?$/i;
const HACIM_BITISIK = /^\d+([.,]\d+)?\s*(ml|cl|lt|l|g|gr|kg|oz|cc)\.?$/i;

function sadelestir(s: string): string {
  return s
    .toLocaleLowerCase("tr")
    .replace(/[.,]/g, "")
    .replace(/[çğıöşü]/g, (h) => ({ ç: "c", ğ: "g", ı: "i", ö: "o", ş: "s", ü: "u" })[h] ?? h);
}

export function urunAdiParcala(
  baslik: string,
  urunTipi?: string | null,
  markaAdi?: string,
): { ad: string; detay: string } {
  const kelimeler = baslik.trim().split(/\s+/).filter(Boolean);
  if (kelimeler.length === 0) return { ad: baslik, detay: "" };

  const tipKelimeleri = new Set((urunTipi ?? "").split(/[\s>]+/).map(sadelestir).filter(Boolean));
  const markaKelimeleri = (markaAdi ?? "").split(/\s+/).map(sadelestir).filter(Boolean);
  const tanim = new Set(TANIM_KELIMELERI.map(sadelestir));
  const tanimlayiciMi = (k: string) => {
    const t = sadelestir(k);
    return tipKelimeleri.has(t) || tanim.has(t);
  };

  // 1) Baştaki marka adını at
  let bas = 0;
  while (bas < kelimeler.length && markaKelimeleri.includes(sadelestir(kelimeler[bas]))) bas++;
  if (bas === kelimeler.length) bas = 0; // başlık sadece markaysa geri al

  // 2) Hacmi bul: "100 ML" ya da "100ML"
  let hacimBas = kelimeler.length;
  let hacimSon = kelimeler.length;
  for (let i = bas; i < kelimeler.length; i++) {
    const k = kelimeler[i];
    if (HACIM_BITISIK.test(k)) { hacimBas = i; hacimSon = i + 1; break; }
    if ((SAYI.test(k) || COKLU.test(k)) && i + 1 < kelimeler.length && BIRIM.test(kelimeler[i + 1])) {
      hacimBas = i; hacimSon = i + 2; break;
    }
  }

  // Hacim yoksa bölme. "Siyah Boyun Bandı" gibi adlarda ürün tipi kelimeleri
  // adın kendisidir; soyunca "Siyah Boyun" / "Bandı" gibi saçma bir ayrım çıkıyor.
  if (hacimBas === kelimeler.length) {
    return { ad: kelimeler.slice(bas).join(" "), detay: "" };
  }

  // 3) Hacmin ÖNÜ: ürün tipi çekirdeği ("Wax", "Aqua Wax", "Kolonya").
  //    Sonundaki tanım kelimeleri soyulur; hepsi tanımsa çekirdek boş kalır
  //    (parfümlerde "Erkek Parfüm EDP" tamamen tanımdır).
  //    Burada SADECE tanım kelimeleri soyulur, ürün tipi kelimeleri değil:
  //    "Kolonya" hem ürün tipi hem de adın kendisi; tip diye soyulunca
  //    başlıkta yalnız "Limon" kalıyordu.
  let son = hacimBas;
  while (son > bas && tanim.has(sadelestir(kelimeler[son - 1]))) son--;
  const cekirdek = kelimeler.slice(bas, son).join(" ");

  // 4) Hacmin ARKASI: ürünü ayırt eden kelime ("Mat", "Royal", "No.21").
  //    Bu katalogda ayırt edici kelime hacimden SONRA geliyor; eski sürüm
  //    sadece önüne baktığı için 190 üründen 95'inde başlık "Kolonya" ya da
  //    "Wax" gibi hiçbir şey anlatmayan bir kelime oluyordu.
  const arka = kelimeler.slice(hacimSon);
  const varyant = arka.filter((k) => !tanimlayiciMi(k)).join(" ");
  const arkaTanim = arka.filter((k) => tanimlayiciMi(k));

  // 5) Sırayı dil belirliyor: "Mat Wax", "Royal Aqua Wax" ama "Kolonya No.21".
  //    Varyant bir kod ya da sayıysa çekirdeğin arkasında kalır, kelimeyse öne geçer.
  const KOD = /^(no\.?\s*)?\d/i;
  let ad: string;
  if (!varyant) ad = cekirdek;
  else if (!cekirdek) ad = varyant;
  else if (KOD.test(varyant)) ad = `${cekirdek} ${varyant}`;
  else ad = `${varyant} ${cekirdek}`;

  // 6) Detay: hacim + geri kalan tanım kelimeleri ("250 ml Cam Şişe")
  const detay = [
    ...kelimeler.slice(son, hacimSon),
    ...arkaTanim,
  ].join(" ");

  if (!ad.trim()) return { ad: baslik, detay: "" };
  return { ad, detay };
}
