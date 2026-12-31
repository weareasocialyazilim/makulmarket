# MakulMarket

Ne pişireceğini söyle, malzemeler sepete gelsin, hangi markette toplam ne tuttuğunu gör.

> **Fiyatlar örnektir.** 12 marketin adı A'dan L'ye harflerdir; markalar, ürün fiyatları ve teslimat kuralları uydurmadır.
> Site bu veriyle açıkken arama motorlarına kapalıdır (`noindex`).

## Üç yol, tek sepet

| Sayfa | Ne yapar |
|---|---|
| `/yemek` | Yazılan ya da söylenen yemeğin malzemelerini çıkarır |
| `/plan` | Haftalık yemek planı, kişi başı maliyet ve "Bütçeme sığdır" |
| `/alisveris` | Normal market alışverişi |
| `/sepet`, `/karsilastir` | Teslimat, ek ücret ve minimum sepet dahil market toplamları |
| `/liste` | Seçilen marketin alışveriş listesi |

- **Listeni ekle:** `/liste-ekle` sayfasında liste yazılır, fotoğrafı çekilir ya da söylenir; üçü de aynı kontrol ekranına düşer. Emin olunmayan ürün işaretsiz gelir, bulunamayan ürün söylenir. Fotoğraf cihazda okunur (`src/lib/photo-text.ts`, okuyucu `scripts/prepare-photo-reader.mjs` ile `public/okuyucu` klasörüne kopyalanır). Basılı yazıyı okur, gerçek el yazısını çoğunlukla okuyamaz.
- **Önceki sepetin:** Market seçilen son dört sepet cihazda durur, tek dokunuşla geri gelir.
- **Artanı değerlendir:** Paketlerden artacak miktarı en çok kullanan yemekleri önerir.
- **Listede olmayan yemek:** Kullanıcı malzemelerini kendi seçer. Yapay zekâ taslağı isteğe bağlıdır ve varsayılan olarak kapalıdır.

Ayrıca kişi başı yaklaşık besin değerleri ve alerjen uyarıları var. Alerjen seçimi yalnızca kullanıcının
cihazında durur. Site hiçbir yemeğe veya ürüne "alerjensiz" demez.

## Çalıştırma

```bash
npm install
npm run dev        # http://localhost:9002
npm test           # hesap motoru testleri
npm run typecheck
npm run build
```

Ortam değişkeni gerekmez. İsteğe bağlı olanlar [.env.example](.env.example) dosyasında.

## Kod düzeni

- `src/lib/makul/` hesap motoru, örnek katalog, tarifler, besin ve alerjen verisi. Tarayıcıdan ve React'ten bağımsızdır.
- `src/components/makul/` ekranlar.
- `src/lib/makul/sample-catalog.ts` örnek veri. Gerçek veri, aynı `Catalog` tipini dolduran bir kaynakla bunun yerine geçer.
- `scraper-service/` Python veri servisi. Site şu an kullanmıyor.

## Bütçeye göre haftalık menü

`/plan` sayfasında kişi sayısı ve bütçeden yedi akşamlık menü çıkar (`src/lib/makul/budget-menu.ts`). Her adreste çalışır; örnek marketlerde sonuç da örnek fiyatlıdır. Yalnızca bütün malzemesinin fiyatı bilinen ev yemekleri girer. Hal fiyatı bütçeye katılmaz, yanında ayrıca yazar.

## Adres

Kullanıcı bölge değil açık adres yazar: il, ilçe, mahalle, sokak ve kapı no zorunlu; bina, kat, daire ve tarif isteğe bağlı (`src/components/makul/AddressPicker.tsx`). Adresin hangi fiyatlara bağlandığını `areaFor` bulur (`src/lib/makul/address.ts`): örnek veride İzmir İZMAR'ın listesiyle, diğer iller örnek marketlerle çalışır; gerçek veride marketin `areas` listesine bakılır. Adres yalnızca tarayıcıda durur, hesaba eşitlenmez, bağlantılara, sunucu isteklerine ve paylaşılan listeye girmez.

İl, ilçe ve mahalle adları `@virastack/address` paketinden gelir (MIT, veri: PTT, 28 Ekim 2026). İlin mahalleleri seçilince `public/adres/` içinden iner. Yenilemek için `scripts/address-data.mjs`.

## İzmir: gerçek İZMAR fiyatları

İzmir'e özel bir düğme yoktur; site bütün Türkiye'ye seslendiği için ana sayfada ve genel metinlerde öne çıkarılmaz. Bu fiyatlar yalnızca İZMAR mağazaları için gerçektir, göründükleri her yerde market adı ve tarih yazar. Adres İzmir'deyse site, İzmir Büyükşehir Belediyesi'nin [açık fiyat listesiyle](https://acikveri.bizizmir.com/dataset/izmar-urunler-ve-fiyat-bilgileri) (CC BY 4.0) çalışır. Yalnızca site örnek veriyle çalışırken sunulur. Örnek marketler İzmir'de hiç görünmez, tek market olduğu için karşılaştırma yapılmaz. Liste `/api/izmir` adresinden bir kez iner, katalog tarayıcıda kurulur (`src/lib/makul/izmir.ts`). Temel ürünler listedeki ürünlere `src/lib/makul/izmar-recipes.ts` içindeki ad kurallarıyla bağlanır; karşılığı olmayan ürün adıyla yazar ve toplama girmez. Reyonlar da ada bakılarak bulunur (`shelfOf`). Eski `/izmar` bağlantıları siteyi İzmir'e geçirir.

İZMAR listesinde olmayan sebzeler İzmir sebze halinin günlük bülteninden (`openapi.izmir.bel.tr`, aynı lisans) "hal fiyatı" adıyla ayrıca gösterilir. Bunlar toptan fiyattır ve İZMAR toplamına eklenmez (`src/lib/makul/hal.ts`, `src/lib/server/hal.ts`, yedek `src/content/hal.json`).

Liste en çok günde bir, İzmir açıldığında portaldan yenilenir (`src/lib/server/izmar.ts`). Portala ulaşılamazsa ya da dosyanın biçimi değişirse son sağlam liste kendi tarihiyle kalır. Derleme sırasında ulaşılamazsa repodaki yedek (`src/content/izmar.json`) kullanılır. Yedeği yenilemek için CSV'yi portaldan indirip `node scripts/izmar-list.mjs liste.csv YYYY-AA-GG` çalıştırın.

## Gerçek fiyatlara geçiş

Her marketin kendi dosyası vardır. İzni gelen market tek başına açılır, birinin dosyası bozulursa yalnızca o market düşer ve sitede "fiyatını alamadığımız" diye yazılır. Dosyaları her derlemeden önce `scripts/prepare-price-feed.mjs` okur, `src/lib/makul/price-feed.ts` doğrular. Hiçbir dosya kullanılamıyorsa derleme durur, önceki sürüm yayında kalır.

1. İzinli kaynağın verisini aşağıdaki biçime çevirip https adresinde ya da sunucudaki bir dosyada tutun.
2. `MARKET_DATA_ENABLED=true` ve `MARKET_FEEDS="x=https://ornek.com/x.json,y=/srv/y.json"` tanımlayın. Eşittirden önceki, marketin dosyadaki `id` değeridir. Dosya anahtar istiyorsa `MARKET_FEED_TOKEN_X` ekleyin.
3. Siteyi her gün yeniden derleyin (Node 22.18 ya da üstü). Üç günden eski fiyat karşılaştırmaya girmez.

```json
{
  "version": 2, "source": "Kaynak adı", "generatedAt": "2027-01-15T06:00:00+03:00",
  "market": {
    "id": "x", "name": "X Market", "url": "https://example.com", "extraFee": 4.9, "areas": ["Kadıköy, İstanbul"],
    "delivery": [{ "name": "Randevulu", "kind": "slot", "time": "yarın", "min": 400, "fee": 49.9, "freeOver": 900 }]
  },
  "listings": [
    { "sku": "123", "title": "Marka Tam Yağlı Süt 1 L", "brand": "Marka", "gtin": "barkod", "category": "sut", "price": 47.5,
      "url": "https://example.com/p/123", "staple": "sut", "seenAt": "2027-01-15T05:00:00+03:00" },
    { "sku": "77", "title": "Muz", "category": "sebze", "price": 92, "weighed": true, "size": { "amount": 1, "unit": "kg" }, "seenAt": "2027-01-15T05:00:00+03:00" }
  ]
}
```

- **Bölge:** `areas` fiyatların geçerli olduğu yerlerdir: `"İstanbul"` bütün ili, `"Kadıköy, İstanbul"` yalnızca ilçeyi anlatır. İl ve ilçe adları `src/content/iller.json` içindeki gibi yazılır. Bölgeye göre değişen teslimat kuralına kendi `areas` listesi yazılır. Aynı market bölgeye göre farklı fiyat uyguluyorsa her fiyat bölgesi ayrı bir market kimliğiyle verilir.
- **Teslimat kuralı bilinmiyorsa** `delivery` boş bırakılır. Ücretsiz sayılmaz, yalnızca mağazadan alımda karşılaştırılır.
- **Teslimat zamanı:** `kind` sipariş verince getirilen teslimatta `now`, gün ve saat seçilen teslimatta `slot` olur. Karşılaştırmadaki "Ne zaman lazım?" sorusu buna bakar. Bilinmiyorsa yazılmaz, o zaman yalnızca "Fark etmez" seçilince sayılır.
- **Reyon:** `category`, `src/lib/makul/types.ts` içindeki `CATEGORIES` kimliklerinden biridir.
- **Temel ürün:** `staple`, tariflerin kullandığı ürünün kimliğidir (`sample-catalog.ts`). Boyu aynı en ucuz marka "marka fark etmez" fiyatı olur. 830 g salçanın yerine 700 g'lık fiyat gelmez.
- **Eşleştirme:** Aynı ürün önce barkodla, barkod yoksa marka, ad ve boyun hepsi aynıysa birleştirilir. Emin olunmayan ürün ayrı kalır. Derleme çıktısı kaç ürünün eşleştiğini ve neyin neden atlandığını yazar.
- **Şüpheli fiyat:** Aynı ürünün öteki marketlerdeki ortanca fiyatının dörtte birinden ucuz olan fiyat gösterilmez ve derleme çıktısında sayılır. Koli yerine tek parçanın fiyatı yazılmış olabilir.
- Depo herkese açık olduğu için fiyat dosyaları git'e girmez. Ürünlerin tamamı tarayıcıya inmez, `/api/products` arama sonucunu parça parça verir.

## Yayından önce

1. **Fiyat verisi izni.** Fiyatlar yalnızca izin veren marketlerden, market market gelir. Market Fiyatı (marketfiyati.org.tr) verisi kullanılmaz, kodda bu kaynağa istek yoktur. İlk izinli dosya hazır olana kadar `MARKET_DATA_ENABLED` boş kalmalı.
2. **Hukuk kontrolü.** Gizlilik, çerez ve kullanım koşulları sayfaları taslaktır.
3. **Şirket bilgisi.** Gizlilik ve kullanım koşullarında "Yayından önce doldurulacak" yazan yerlere resmî unvan, adres, vergi ve sicil bilgileri girilir. İletişim adresi `src/lib/contact.ts` içindedir.
4. **Üyelik.** Kapalı. Açmak için aşağıdaki "Üyeliği açma" adımları izlenir.
5. **Yayınlama.** `main`'e birleştirmek siteyi yayınlamaz. Actions sekmesinden "Trigger Vercel Production Deploy" elle çalıştırılır.

`/api` altındaki uçlar anahtarsız çağrıları reddeder. İki istisna vardır. `/api/products` yalnızca ürün arar, herkese açıktır. `/api/dish-draft` yalnızca `AI_DISH_PROVIDER` ve anahtarı tanımlıysa açılır, yalnızca sitenin kendisinden gelen isteği kabul eder ve günlük sınırı vardır.
Bu sınır her sunucu örneğinde ayrı sayılır, kesin bir harcama tavanı değildir. Açmadan önce sağlayıcının panelinden aylık harcama sınırı koyun.

## Üyeliği açma

Üyelik isteğe bağlıdır: e-posta kodu ya da Google ile girilir, sepet ve plan cihazlar arasında eşitlenir. Alerjen seçimi cihazda kalır, veritabanı da bu alanı reddeder. İki cihazda farklı değişiklik varsa kullanıcıya hangisinin kalacağı sorulur.

1. Yeni bir Supabase projesinde yalnızca `supabase/migrations/20261229090000_account_state.sql` çalıştırılır. Eski şema dosyaları bu özellik için gerekmez.
2. **Authentication > URL Configuration:** Site URL sitenin adresi, Redirect URLs `https://<site>/profil`.
3. **Authentication > Emails:** "Magic link or OTP" ve "Confirm sign up" şablonlarının ikisine de `{{ .Token }}` eklenir, yoksa e-postada kod değil yalnızca bağlantı olur.
4. **Kendi SMTP hizmeti** bağlanır. Supabase'in hazır e-posta hizmeti yalnızca proje ekibinin adreslerine gönderir.
5. **Google (isteğe bağlı):** Google Cloud Console'da "Web application" türünde bir OAuth istemcisi açılır, yönlendirme adresi `https://<proje>.supabase.co/auth/v1/callback` olur. İstemci kimliği ve gizli anahtar Supabase'de **Authentication > Providers > Google** ekranına yazılır. Site, Google düğmesini bu ayar açılınca kendiliğinden gösterir.
6. `NEXT_PUBLIC_SUPABASE_URL` ve `NEXT_PUBLIC_SUPABASE_ANON_KEY` (publishable key) barındırma hizmetine eklenir ve site yeniden derlenir. Gizlilik ve çerez metinlerindeki üyelik bölümleri de o zaman görünür.

## Lisans

Ticari girişim prototipidir. Tüm hakları saklıdır.
