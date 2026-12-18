/**
 * Hukuki metinlerin TÜRKÇE sürümleri.
 *
 * Neden ayrı dosya: `legal-content.ts` İngilizce kaynak metni tutuyor ve
 * site arayüzü anahtar-çeviri yöntemiyle çalışıyor. Hukuki metin çeviriyle
 * yönetilemez — Türkiye'deki satışta bağlayıcı olan metin budur, ayrı ayrı
 * yazılması ve hukukçu tarafından tek parça gözden geçirilmesi gerekiyor.
 *
 * TASLAK — yayına almadan önce hukukçu kontrolü şart.
 * PayTR başvurusu için gereken altı belge burada:
 *   mesafeli · kargo (teslim ve sipariş) · iade (iptal ve iade)
 *   uyelik · kvkk · iletisim
 *
 * Satıcı bilgileri tek yerden geliyor (`SATICI`); şirket bilgisi değişirse
 * yalnızca orası güncellenir.
 */

import { COMPANY, COMPANY_ADRESLER, SATICI, telefonVar, type LegalSection } from "@/lib/legal-content";

/** Her belgenin sonunda tekrarlanan satıcı künyesi */
const SATICI_SATIRLARI = [
  `Unvan: ${SATICI.unvanBuyuk}`,
  `Adres: ${SATICI.adres}`,
  `Telefon: ${SATICI.telefon}`,
  `E-posta: ${SATICI.eposta}`,
  `Vergi dairesi / numarası: ${SATICI.vergiDairesi} / ${SATICI.vergiNo}`,
];

export const HUKUKI_TR: Record<string, { title: string; sections: LegalSection[] }> = {
  /* ── 1. Mesafeli Satış Sözleşmesi ──────────────────────────────── */
  mesafeli: {
    title: "Mesafeli Satış Sözleşmesi",
    sections: [
      {
        id: "taraflar",
        title: "1. Taraflar",
        content: [
          "SATICI:",
          ...SATICI_SATIRLARI,
          "ALICI: Siparişi veren ve bilgileri sipariş formunda yer alan kişi.",
          `ÜRETİCİ: ${COMPANY.legalName} — ${COMPANY.addressHq}`,
        ],
      },
      {
        id: "konu",
        title: "2. Konu",
        content: [
          `İşbu sözleşmenin konusu, ALICI'nın ${SATICI.site} internet sitesi üzerinden elektronik ortamda siparişini verdiği, aşağıda nitelikleri ve satış fiyatı belirtilen ürünün satışı ve teslimi ile ilgili olarak 6502 sayılı Tüketicinin Korunması Hakkında Kanun ve Mesafeli Sözleşmeler Yönetmeliği hükümleri uyarınca tarafların hak ve yükümlülüklerinin belirlenmesidir.`,
          "ALICI, satışa konu ürünün temel nitelikleri, satış fiyatı, ödeme şekli ve teslimata ilişkin tüm ön bilgileri okuyup bilgi sahibi olduğunu ve elektronik ortamda gerekli teyidi verdiğini kabul eder.",
        ],
      },
      {
        id: "urun",
        title: "3. Sözleşme konusu ürün ve ödeme",
        content: [
          "Ürünün cinsi, türü, miktarı, marka ve modeli, rengi ve satış bedeli, sipariş sırasında sitede ve sipariş onay e-postasında yer aldığı gibidir.",
          "Listelenen fiyatlar satış fiyatıdır ve KDV dahildir. İlan edilen fiyatlar ve vaatler, güncelleme yapılana ve değiştirilene kadar geçerlidir.",
          "Kargo ücreti varsa sipariş özetinde ayrıca gösterilir ve toplam tutara eklenir.",
          "Ödeme, kredi kartı ya da banka kartı ile güvenli ödeme altyapısı üzerinden alınır. Kart bilgileri SATICI tarafından görülmez ve saklanmaz.",
        ],
      },
      {
        id: "genel",
        title: "4. Genel hükümler",
        content: [
          "ALICI, sözleşme konusu ürünün temel nitelikleri, satış fiyatı ve ödeme şekli ile teslimata ilişkin ön bilgileri okuyup bilgi sahibi olduğunu ve elektronik ortamda gerekli teyidi verdiğini beyan eder.",
          "Sözleşme konusu ürün, yasal 30 günlük süreyi aşmamak koşulu ile ALICI'nın yerleşim yerinin uzaklığına bağlı olarak sipariş onayını izleyen süre içinde ALICI'ya veya gösterdiği adresteki kişi/kuruluşa teslim edilir.",
          "Ürünün tesliminden sonra ALICI'ya ait kredi kartının ALICI'nın kusurundan kaynaklanmayan bir şekilde yetkisiz kişilerce haksız veya hukuka aykırı olarak kullanılması nedeniyle ilgili banka veya finans kuruluşunun ürün bedelini SATICI'ya ödememesi halinde, ALICI ürünü 3 gün içinde SATICI'ya iade etmekle yükümlüdür. Bu halde kargo giderleri ALICI'ya aittir.",
          "Sözleşme konusu ürünün tedarikinin imkânsızlaştığı hallerde SATICI bu durumu öğrendiği tarihten itibaren 3 gün içinde ALICI'ya yazılı olarak bildirir ve varsa tahsil edilen tüm ödemeleri bildirim tarihinden itibaren en geç 14 gün içinde iade eder.",
          "Mücbir sebep hallerinde SATICI yükümlülüklerini süresinde yerine getiremezse durumu ALICI'ya bildirir; ALICI siparişi iptal etme veya engel ortadan kalkana kadar erteleme hakkına sahiptir.",
        ],
      },
      {
        id: "teslim",
        title: "5. Teslimat",
        content: [
          "Ürün, ALICI'nın sipariş formunda bildirdiği adrese anlaşmalı kargo şirketi aracılığıyla teslim edilir.",
          "Teslimat sırasında ALICI'nın adreste bulunmaması halinde kargo şirketinin bıraktığı bildirime göre hareket edilmesi ALICI'nın sorumluluğundadır.",
          "ALICI, teslim aldığı paketi kargo görevlisinin yanında kontrol etmeli; hasar varsa tutanak tutturarak paketi teslim almamalıdır.",
        ],
      },
      {
        id: "cayma",
        title: "6. Cayma hakkı",
        content: [
          "ALICI, sözleşme konusu ürünün kendisine veya gösterdiği adresteki kişiye tesliminden itibaren 14 (on dört) gün içinde hiçbir hukuki ve cezai sorumluluk üstlenmeksizin ve hiçbir gerekçe göstermeksizin malı reddederek sözleşmeden cayma hakkına sahiptir.",
          `Cayma hakkını kullanmak için bu süre içinde ${SATICI.eposta} adresine yazılı bildirim yapılması ve ürünün kullanılmamış, yeniden satılabilir durumda olması gerekir.`,
          "Cayma bildiriminin ulaşmasından itibaren 14 gün içinde ürün bedeli ALICI'ya, ödeme hangi araçla yapıldıysa o araçla iade edilir. Kredi kartına yapılan iadenin hesaba yansıma süresi ilgili bankanın işleyişine bağlıdır.",
          "Ürün, orijinal kutusu ve faturası ile birlikte eksiksiz gönderilmelidir.",
        ],
      },
      {
        id: "cayma-istisna",
        title: "7. Cayma hakkının kullanılamayacağı ürünler",
        content: [
          "Mesafeli Sözleşmeler Yönetmeliği'nin 15. maddesi uyarınca, tesliminden sonra ambalaj, bant, mühür, paket gibi koruyucu unsurları açılmış olan ve iadesi sağlık ve hijyen açısından uygun olmayan ürünlerde cayma hakkı kullanılamaz.",
          "Kolonya, parfüm, wax, losyon, saç spreyi, krem ve benzeri kozmetik ürünler bu kapsamdadır: ambalajı açılmış ürünler, ayıplı olmadıkları sürece iade alınamaz.",
          "Tek kullanımlık ürünler ile ALICI'nın isteği doğrultusunda kişiye özel hazırlanan ürünler de iade kapsamı dışındadır.",
        ],
      },
      {
        id: "temerrut",
        title: "8. Temerrüt hali",
        content: [
          "ALICI'nın kredi kartı ile yaptığı ödemelerde temerrüde düşmesi halinde, kart sahibi banka ile arasındaki kredi kartı sözleşmesi çerçevesinde bankaya karşı sorumlu olacağını kabul eder.",
        ],
      },
      {
        id: "uyusmazlik",
        title: "9. Yetkili merci",
        content: [
          "İşbu sözleşmeden doğabilecek uyuşmazlıklarda, Ticaret Bakanlığı'nca ilan edilen parasal sınırlar dâhilinde ALICI'nın yerleşim yerindeki Tüketici Hakem Heyetleri, bu sınırların üzerindeki uyuşmazlıklarda Tüketici Mahkemeleri yetkilidir.",
          "Sipariş veren ALICI, işbu sözleşmenin tüm koşullarını kabul etmiş sayılır.",
        ],
      },
      {
        id: "satici",
        title: "10. Satıcı bilgileri",
        content: SATICI_SATIRLARI,
      },
    ],
  },

  /* ── 2. KVKK Aydınlatma Metni ──────────────────────────────────── */
  kvkk: {
    title: "KVKK Aydınlatma Metni",
    sections: [
      {
        id: "sorumlu",
        title: "1. Veri sorumlusu",
        content: [
          "6698 sayılı Kişisel Verilerin Korunması Kanunu (KVKK) uyarınca kişisel verileriniz, veri sorumlusu sıfatıyla aşağıdaki şirket tarafından işlenmektedir.",
          ...SATICI_SATIRLARI,
        ],
      },
      {
        id: "veriler",
        title: "2. İşlenen kişisel veriler",
        content: [
          "Kimlik ve iletişim verileri: ad, soyad, telefon numarası, e-posta adresi, teslimat ve fatura adresi.",
          "Müşteri işlem verileri: sipariş içeriği, sipariş tarihi, sipariş numarası, iade ve talep kayıtları.",
          "İşlem güvenliği verileri: IP adresi, çerez kayıtları, site üzerindeki gezinme bilgileri.",
          "Finansal veriler: ödemenin gerçekleştiğine dair bilgi. Kart numarası ve güvenlik kodu tarafımızca görülmez ve saklanmaz; ödeme, lisanslı ödeme kuruluşu altyapısı üzerinden alınır.",
        ],
      },
      {
        id: "amac",
        title: "3. İşleme amaçları",
        content: [
          "Siparişinizin alınması, hazırlanması, kargoya verilmesi ve teslim edilmesi.",
          "Fatura düzenlenmesi ve yasal belge saklama yükümlülüklerinin yerine getirilmesi.",
          "İade, değişim ve müşteri destek taleplerinin karşılanması.",
          "Üyelik hesabınızın oluşturulması ve yönetilmesi.",
          "Açık rızanız varsa kampanya ve yeni ürün duyurularının gönderilmesi.",
          "Site güvenliğinin sağlanması ve hukuki yükümlülüklerin yerine getirilmesi.",
        ],
      },
      {
        id: "sebep",
        title: "4. Hukuki sebep",
        content: [
          "Kişisel verileriniz KVKK'nın 5. maddesi uyarınca; sözleşmenin kurulması ve ifası için gerekli olması, veri sorumlusunun hukuki yükümlülüğünü yerine getirmesi, bir hakkın tesisi ve korunması ile meşru menfaat hukuki sebeplerine dayanılarak işlenir.",
          "Pazarlama amaçlı iletiler yalnızca açık rızanıza dayanılarak gönderilir ve her iletide çıkış bağlantısı bulunur.",
        ],
      },
      {
        id: "aktarim",
        title: "5. Kimlere aktarılıyor",
        content: [
          "Kargo ve lojistik firmalarına: siparişin teslim edilebilmesi için ad, adres ve telefon bilgisi.",
          "Ödeme kuruluşuna ve bankalara: ödemenin gerçekleştirilmesi ve doğrulanması için gerekli veriler.",
          "E-ticaret altyapı ve barındırma hizmeti sağlayıcılarına: hizmetin işletilmesi için gereken ölçüde.",
          "Mali müşavir ve yasal denetim mercilerine: mevzuattan doğan yükümlülükler kapsamında.",
          "Yetkili kamu kurum ve kuruluşlarına: kanunda öngörülen hallerde.",
        ],
      },
      {
        id: "saklama",
        title: "6. Saklama süresi",
        content: [
          "Kişisel verileriniz, işlenme amacının gerektirdiği süre boyunca ve ilgili mevzuatta öngörülen zamanaşımı ile saklama süreleri sona erene kadar muhafaza edilir; sürenin dolmasıyla silinir, yok edilir veya anonim hâle getirilir.",
          "Ticari defter ve belgeler ile fatura kayıtları, vergi ve ticaret mevzuatı gereği 10 yıl süreyle saklanır.",
        ],
      },
      {
        id: "haklar",
        title: "7. Haklarınız (KVKK m. 11)",
        content: [
          "Kişisel verinizin işlenip işlenmediğini öğrenme, işlenmişse buna ilişkin bilgi talep etme.",
          "İşlenme amacını ve amacına uygun kullanılıp kullanılmadığını öğrenme.",
          "Yurt içinde veya yurt dışında aktarıldığı üçüncü kişileri bilme.",
          "Eksik veya yanlış işlenmiş olması hâlinde düzeltilmesini isteme.",
          "Kanundaki şartlar çerçevesinde silinmesini veya yok edilmesini isteme.",
          "Düzeltme, silme ve yok etme işlemlerinin verilerin aktarıldığı üçüncü kişilere bildirilmesini isteme.",
          "Münhasıran otomatik sistemlerle analiz edilmesi suretiyle aleyhinize bir sonucun ortaya çıkmasına itiraz etme.",
          "Kanuna aykırı işlenmesi sebebiyle zarara uğramanız hâlinde zararın giderilmesini talep etme.",
        ],
      },
      {
        id: "basvuru",
        title: "8. Başvuru",
        content: [
          `Haklarınıza ilişkin taleplerinizi ${SATICI.eposta} adresine ya da ${SATICI.adres} adresine yazılı olarak iletebilirsiniz.`,
          "Başvurunuz, talebin niteliğine göre en kısa sürede ve en geç 30 gün içinde ücretsiz olarak sonuçlandırılır. İşlemin ayrıca bir maliyet gerektirmesi hâlinde Kurul tarafından belirlenen tarifedeki ücret alınabilir.",
        ],
      },
    ],
  },

  /* ── 3. Teslimat ve Sipariş Koşulları ──────────────────────────── */
  kargo: {
    title: "Teslimat ve Sipariş Koşulları",
    sections: [
      {
        id: "siparis",
        title: "Sipariş",
        content: [
          "Siparişiniz, ödemenin onaylanmasıyla birlikte kesinleşir ve bildirdiğiniz e-posta adresine sipariş onayı gönderilir.",
          "Sipariş sırasında girdiğiniz ad, adres ve telefon bilgilerinin doğruluğundan siz sorumlusunuz. Eksik veya hatalı adres nedeniyle teslim edilemeyen gönderilerde doğan kargo masrafı alıcıya aittir.",
          "Stokta bulunmayan ya da fiyatı hatalı görüntülenen bir ürün söz konusu olduğunda sipariş iptal edilir ve tahsil edilen tutar iade edilir.",
        ],
      },
      {
        id: "odeme",
        title: "Ödeme",
        content: [
          "Ödeme, kredi kartı veya banka kartı ile lisanslı ödeme kuruluşunun güvenli altyapısı üzerinden alınır.",
          "Kart bilgileriniz şifreli olarak iletilir; satıcı tarafından görülmez ve bu sitede saklanmaz.",
          "Sitedeki fiyatlar Türk Lirası cinsinden ve KDV dahildir.",
        ],
      },
      {
        id: "hazirlik",
        title: "Hazırlık ve kargoya veriliş",
        content: [
          "Siparişler, ödeme onayını takip eden iş günü içinde hazırlanmaya başlanır.",
          "Hafta sonu ve resmî tatillerde verilen siparişler takip eden ilk iş gününde işleme alınır.",
          "Gönderi kargoya verildiğinde takip numarası e-posta ile iletilir.",
        ],
      },
      {
        id: "teslim",
        title: "Teslimat süresi",
        content: [
          "Teslimat, anlaşmalı kargo firması aracılığıyla yapılır ve adresinize bağlı olarak kargoya verilişten sonra ortalama 1–3 iş günü sürer.",
          "Yasal azami teslim süresi, siparişin verilmesinden itibaren 30 gündür.",
          "Teslimat sırasında paketi kargo görevlisinin yanında kontrol edin. Pakette ezilme, yırtılma veya ıslanma varsa tutanak tutturun ve teslim almayın; bu durumu bize bildirin, gönderi yenisiyle değiştirilir.",
        ],
      },
      {
        id: "ucret",
        title: "Kargo ücreti",
        content: [
          "Kargo ücreti, varsa sipariş özetinde ödeme öncesinde ayrıca gösterilir.",
          "Belirlenen tutarın üzerindeki siparişlerde kargo ücretsizdir; geçerli tutar sepet sayfasında yazar.",
        ],
      },
      {
        id: "satici",
        title: "Satıcı bilgileri",
        content: SATICI_SATIRLARI,
      },
    ],
  },

  /* ── 4. İptal ve İade Şartları ─────────────────────────────────── */
  iade: {
    title: "İptal ve İade Şartları",
    sections: [
      {
        id: "iptal",
        title: "Sipariş iptali",
        content: [
          "Siparişiniz kargoya verilmeden önce iptal edilebilir. İptal talebinizi en kısa sürede bize iletin.",
          "İptal edilen siparişin bedeli, ödeme hangi araçla yapıldıysa o araçla en geç 14 gün içinde iade edilir.",
        ],
      },
      {
        id: "cayma",
        title: "Cayma hakkı (14 gün)",
        content: [
          "Ürünü teslim aldığınız tarihten itibaren 14 gün içinde, hiçbir gerekçe göstermeksizin ve cezai şart ödemeksizin cayma hakkınızı kullanabilirsiniz.",
          `Cayma bildiriminizi ${SATICI.eposta} adresine iletmeniz yeterlidir.`,
          "Ürünün kullanılmamış, yeniden satılabilir durumda, orijinal kutusu ve faturası ile birlikte gönderilmesi gerekir.",
        ],
      },
      {
        id: "sartlar",
        title: "İade koşulları",
        content: [
          "İade edilecek ürün, faturası ve iade sebebini belirten bir not ile birlikte gönderilmelidir.",
          "Orijinal kutusu zarar görmüş, eksik veya yeniden satılabilir olmaktan çıkmış ürünler kabul edilemez.",
          "Kargo etiketini doğrudan ürün kutusunun üzerine yapıştırmayın; bu şekilde gönderilen paketler kabul edilmez ve tarafınıza geri gönderilir.",
          "Ürün ayıplı ise iade kargo bedeli satıcıya, diğer hallerde alıcıya aittir.",
        ],
      },
      {
        id: "istisna",
        title: "İade alınamayan ürünler",
        content: [
          "Ambalajı, bandı veya mührü açılmış olan ve iadesi sağlık ile hijyen açısından uygun olmayan ürünlerde cayma hakkı kullanılamaz.",
          "Kolonya, parfüm, wax, losyon, saç spreyi, krem ve benzeri kozmetik ürünler bu kapsamdadır; ayıplı olmadıkları sürece açılmış ürünler iade alınmaz.",
          "Tek kullanımlık ve tüketilebilir ürünler ile kişiye özel hazırlanan ürünler iade kapsamı dışındadır.",
        ],
      },
      {
        id: "geri-odeme",
        title: "Geri ödeme",
        content: [
          "İade edilen ürün tarafımıza ulaşıp incelendikten sonra, en geç 14 gün içinde ödeme hangi araçla yapıldıysa o araçla geri ödeme yapılır.",
          "Kredi kartına yapılan iadelerin kart ekstresine yansıma süresi ilgili bankanın işleyişine bağlıdır.",
        ],
      },
      {
        id: "satici",
        title: "Satıcı bilgileri",
        content: SATICI_SATIRLARI,
      },
    ],
  },

  /* ── 5. Üyelik Sözleşmesi ──────────────────────────────────────── */
  uyelik: {
    title: "Üyelik Sözleşmesi",
    sections: [
      {
        id: "taraflar",
        title: "1. Taraflar ve konu",
        content: [
          `İşbu üyelik sözleşmesi, ${SATICI.unvanBuyuk} ("Şirket") ile ${SATICI.site} internet sitesine üye olan kullanıcı ("Üye") arasında düzenlenmiştir.`,
          "Sözleşme, üyeliğin kapsamını, tarafların hak ve yükümlülüklerini belirler. Üyelik formunu dolduran kullanıcı bu koşulları kabul etmiş sayılır.",
        ],
      },
      {
        id: "uyelik",
        title: "2. Üyelik",
        content: [
          "Üyelik, kayıt formunun doğru ve eksiksiz doldurulması ile başlar.",
          "Üye, verdiği bilgilerin doğru ve güncel olduğunu kabul eder; bilgilerin yanlış olmasından doğan zararlardan kendisi sorumludur.",
          "18 yaşından küçük kişiler üye olamaz.",
        ],
      },
      {
        id: "sifre",
        title: "3. Hesap güvenliği",
        content: [
          "Üyelik bilgilerinin ve şifrenin gizli tutulmasından Üye sorumludur.",
          "Hesap üzerinden gerçekleştirilen tüm işlemler Üye tarafından yapılmış sayılır.",
          "Şifresinin yetkisiz kullanıldığını fark eden Üye, durumu derhâl Şirket'e bildirmekle yükümlüdür.",
        ],
      },
      {
        id: "yukumluluk",
        title: "4. Üyenin yükümlülükleri",
        content: [
          "Üye, siteyi yürürlükteki mevzuata ve genel ahlaka uygun şekilde kullanacağını kabul eder.",
          "Sitenin işleyişini engelleyecek, aşırı yük bindirecek veya başka kullanıcıların verilerine erişmeye yönelik davranışlarda bulunulamaz.",
          "Site içeriğinin, marka ve logoların, ürün görsellerinin izinsiz kopyalanması, çoğaltılması veya ticari amaçla kullanılması yasaktır.",
        ],
      },
      {
        id: "sirket",
        title: "5. Şirketin hak ve yükümlülükleri",
        content: [
          "Şirket, sitede sunulan hizmetlerin kapsamını ve içeriğini değiştirme hakkını saklı tutar.",
          "Bu sözleşmeye aykırı davranan üyelerin üyeliği, önceden bildirimde bulunmaksızın askıya alınabilir veya sonlandırılabilir.",
          "Şirket, teknik bakım ve güncelleme nedeniyle hizmete ara verebilir.",
        ],
      },
      {
        id: "veri",
        title: "6. Kişisel veriler",
        content: [
          "Üyelik kapsamında paylaşılan kişisel veriler, KVKK Aydınlatma Metni'nde açıklanan amaç ve hukuki sebeplerle işlenir.",
          "Üye, açık rızası olmadan ticari elektronik ileti gönderilmeyeceğini; rıza vermesi hâlinde dilediği zaman çıkış yapabileceğini bilir.",
        ],
      },
      {
        id: "fesih",
        title: "7. Fesih",
        content: [
          "Üye, dilediği zaman üyeliğini sonlandırma talebinde bulunabilir.",
          "Üyeliğin sona ermesi, o tarihe kadar doğmuş hak ve yükümlülükleri ortadan kaldırmaz.",
        ],
      },
      {
        id: "yetki",
        title: "8. Yetkili merci",
        content: [
          "İşbu sözleşmeden doğan uyuşmazlıklarda Türk hukuku uygulanır; İstanbul (Anadolu) mahkemeleri ve icra daireleri yetkilidir. Tüketici sıfatına sahip üyeler bakımından Tüketici Hakem Heyetleri ve Tüketici Mahkemeleri'nin yetkisi saklıdır.",
        ],
      },
      {
        id: "sirket-bilgi",
        title: "9. Şirket bilgileri",
        content: SATICI_SATIRLARI,
      },
    ],
  },

  /* ── Çerez Politikası ──────────────────────────────────────────── */
  cerez: {
    title: "Çerez Politikası",
    sections: [
      {
        id: "nedir",
        title: "Çerez nedir",
        content: [
          "Çerez (cookie), ziyaret ettiğiniz internet sitelerinin tarayıcınıza kaydettiği küçük metin dosyalarıdır. Sitenin sizi hatırlamasını, sepetinizin kaybolmamasını ve oturumunuzun açık kalmasını sağlar.",
          "Bu politika, bu sitede hangi çerezlerin neden kullanıldığını ve bunları nasıl yönetebileceğinizi açıklar.",
        ],
      },
      {
        id: "turler",
        title: "Kullandığımız çerezler",
        content: [
          "Zorunlu çerezler: Sitenin çalışması için gereklidir — sepetinizin, oturumunuzun ve giriş durumunuzun korunmasını sağlar. Kapatılamaz; kapatılırsa sepet ve üyelik girişi çalışmaz.",
          "Performans ve analiz çerezleri: Sitenin nasıl kullanıldığını anlamamıza ve geliştirmemize yardımcı olur. Hangi sayfaların görüntülendiği gibi toplu veriler toplar.",
          "Pazarlama çerezleri: Yalnızca bir reklam veya e-posta aracı bağlı olduğunda, kampanyaların ölçülmesi için kullanılır.",
        ],
      },
      {
        id: "depolama",
        title: "Tarayıcı depolaması",
        content: [
          "Bu site, sayfayı yenilediğinizde sepetinizin kaybolmaması için sepet numaranızı tarayıcınızın yerel depolama alanında tutar.",
          "Sepetin içeriği bizim sunucumuzda değil, e-ticaret altyapısında saklanır.",
        ],
      },
      {
        id: "sure",
        title: "Saklama süresi",
        content: [
          "Oturum çerezleri tarayıcınızı kapattığınızda silinir.",
          "Kalıcı çerezler, amacına göre belirlenen süre boyunca veya siz silene kadar cihazınızda kalır.",
        ],
      },
      {
        id: "yonetim",
        title: "Çerezleri yönetmek",
        content: [
          "Tarayıcınızın ayarlarından çerezleri silebilir, engelleyebilir veya her çerez için onay isteyecek şekilde ayarlayabilirsiniz.",
          "Zorunlu çerezleri engellemeniz hâlinde sepet ve üyelik girişi çalışmaz.",
          "Çerezler yoluyla işlenen kişisel verilerle ilgili haklarınız için KVKK Aydınlatma Metni'ne bakabilirsiniz.",
        ],
      },
      {
        id: "iletisim",
        title: "İletişim",
        content: [
          `Çerez kullanımına ilişkin sorularınız için: ${SATICI.eposta}`,
          `Veri sorumlusu: ${SATICI.unvanBuyuk}`,
        ],
      },
    ],
  },

  /* ── Gizlilik Politikası ───────────────────────────────────────── */
  gizlilik: {
    title: "Gizlilik Politikası",
    sections: [
      {
        id: "giris",
        title: "Genel",
        content: [
          `Bu politika, ${SATICI.site} üzerinden toplanan kişisel verilerin nasıl, neden ve kimler tarafından işlendiğini açıklar.`,
          "Çerez Politikası ve KVKK Aydınlatma Metni ile birlikte okunmalıdır.",
          `Veri sorumlusu: ${SATICI.unvanBuyuk} — ${SATICI.adres}`,
        ],
      },
      {
        id: "toplanan",
        title: "Topladığımız bilgiler",
        content: [
          "Sipariş bilgileri: alışveriş sırasında verdiğiniz ad soyad, e-posta adresi, teslimat ve fatura adresi, telefon numarası ve sipariş içeriği.",
          "Üyelik bilgileri: hesap açarsanız adınız, e-posta adresiniz, kayıtlı adresleriniz ve sipariş geçmişiniz.",
          "Pazarlama bilgileri: bültene kaydolursanız e-posta adresiniz.",
          "Teknik bilgiler: sunucu kayıtları ve çerez verileri — ayrıntısı Çerez Politikası'nda.",
          "Kart bilgileriniz tarafımızca görülmez ve saklanmaz; ödeme, lisanslı ödeme kuruluşunun güvenli altyapısı üzerinden alınır.",
        ],
      },
      {
        id: "kullanim",
        title: "Nasıl kullanıyoruz",
        content: [
          "Siparişinizi hazırlamak, göndermek ve destek vermek için.",
          "Üyelik hesabınızı işletmek ve sipariş geçmişinizi size açık tutmak için.",
          "Yalnızca istediyseniz pazarlama e-postası göndermek için; her iletide çıkış bağlantısı bulunur.",
          "Site güvenliğini sağlamak ve sitenin nasıl kullanıldığını anlamak için.",
        ],
      },
      {
        id: "paylasim",
        title: "Kimlerle paylaşıyoruz",
        content: [
          "Kargo firmaları: teslimatın yapılabilmesi için ad, adres ve telefon bilgisi.",
          "Ödeme kuruluşu ve bankalar: ödemenin alınması ve doğrulanması için.",
          "E-ticaret altyapısı ve barındırma sağlayıcıları: hizmetin işletilmesi için gereken ölçüde.",
          "E-posta veya SMS pazarlama aracı bağlıysa, yalnızca gönderim için ilgili sağlayıcı.",
          "Yetkili kamu kurum ve kuruluşları: kanunda öngörülen hallerde.",
        ],
      },
      {
        id: "guvenlik",
        title: "Güvenlik",
        content: [
          "Site trafiği SSL ile şifrelenir.",
          "Kişisel verilere erişim, işini yapmak için ihtiyacı olan kişilerle sınırlıdır.",
          "İnternet üzerinden yapılan hiçbir aktarımın %100 güvenli olduğu garanti edilemez; buna rağmen verilerinizi korumak için uygun teknik ve idari tedbirleri alıyoruz.",
        ],
      },
      {
        id: "haklar",
        title: "Haklarınız",
        content: [
          "Verilerinizin bir kopyasını isteyebilir, düzeltilmesini veya silinmesini talep edebilirsiniz.",
          "Pazarlama iletilerinden dilediğiniz zaman çıkabilirsiniz.",
          `Taleplerinizi ${SATICI.eposta} adresine iletebilirsiniz. Haklarınızın tam listesi ve başvuru usulü KVKK Aydınlatma Metni'ndedir.`,
        ],
      },
    ],
  },

  /* ── 6. İletişim ───────────────────────────────────────────────── */
  iletisim: {
    title: "İletişim",
    sections: [
      {
        id: "musteri",
        title: "Müşteri hizmetleri",
        content: [
          "Sipariş, kargo, iade ve ürün sorularınız için bize yazın; en kısa sürede dönüş yapıyoruz.",
          `E-posta: ${SATICI.eposta}`,
          `Telefon: ${SATICI.telefon}`,
        ],
      },
      {
        id: "satici",
        title: "Satıcı firma",
        content: SATICI_SATIRLARI,
      },
      {
        id: "uretici",
        title: "Üretici firma",
        content: [
          `Unvan: ${COMPANY.legalName}`,
          /* Merkez / üretim tesisi ayrımı kaldırıldı: ikisi de Backroom'un
             adresiydi, Senso'nun vergi levhasında tek adres var. */
          ...COMPANY_ADRESLER.map((a) => `Adres: ${a}`),
          `Vergi dairesi: ${COMPANY.vergiDairesi} · Vergi kimlik numarası: ${COMPANY.vergiNo}`,
          ...(telefonVar ? [`Telefon: ${COMPANY.phone}`] : []),
        ],
      },
      {
        id: "toptan",
        title: "Toptan ve iş ortaklığı",
        content: [
          "Bayilik, toptan alım ve distribütörlük başvuruları için İş Ortaklığı sayfasındaki formu doldurabilirsiniz.",
        ],
      },
    ],
  },
};

export type HukukiTrKey = keyof typeof HUKUKI_TR;
