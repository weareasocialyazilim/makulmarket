# MakulMarket

Ne pişireceğini söyle, malzemeler sepete gelsin, hangi markette toplam ne tuttuğunu gör.

> **Fiyatlar örnektir.** Marketlerin adı A, B, C ve D; ürün fiyatları ve teslimat kuralları uydurmadır.
> Site bu veriyle açıkken arama motorlarına kapalıdır (`noindex`).

## Üç yol, tek sepet

| Sayfa | Ne yapar |
|---|---|
| `/yemek` | Yazılan ya da söylenen yemeğin malzemelerini çıkarır |
| `/plan` | Haftalık yemek planı, kişi başı maliyet ve "Bütçeme sığdır" |
| `/alisveris` | Normal market alışverişi |
| `/sepet`, `/karsilastir` | Teslimat, ek ücret ve minimum sepet dahil market toplamları |
| `/liste` | Seçilen marketin alışveriş listesi |

- **Listeyi yapıştır:** `/alisveris` sayfasında yazılı liste sepete dönüşür. Emin olunmayan ürün işaretsiz gelir, bulunamayan ürün söylenir.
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

## Gerçek fiyatlara geçiş

Site fiyatları tek bir dosyadan alır. Dosya her derlemeden önce `scripts/prepare-price-feed.mjs` ile indirilir, `src/lib/makul/price-feed.ts` ile doğrulanır. Dosya bozuksa derleme durur, önceki sürüm yayında kalır.

1. İzinli kaynağın verisini aşağıdaki biçime çevirip https adresinde ya da sunucudaki bir dosyada tutun.
2. `MARKET_DATA_ENABLED=true` ile `PRICE_FEED_URL` (gerekirse `PRICE_FEED_TOKEN`) ya da `PRICE_FEED_FILE` tanımlayın.
3. Siteyi her gün yeniden derleyin. Üç günden eski fiyat karşılaştırmaya girmez, eski dosyada kullanıcı uyarılır.

```json
{
  "version": 1, "source": "Kaynak adı", "area": "Kadıköy, İstanbul", "generatedAt": "2027-01-15T06:00:00+03:00",
  "markets": [{ "id": "x", "name": "X Market", "url": "https://example.com", "extraFee": 4.9,
    "delivery": [{ "name": "Randevulu", "time": "yarın", "min": 400, "fee": 49.9, "freeOver": 900 }] }],
  "offers": [{ "product": "sut", "market": "x", "title": "Marka Süt 1 L", "amount": 1, "price": 47.5, "seenAt": "2027-01-15T05:00:00+03:00" }]
}
```

- Teslimat kuralı bilinmeyen markette `delivery` boş bırakılır. Ücretsiz sayılmaz, yalnızca mağazadan alımda karşılaştırılır.
- Paketli üründe farklı boy atlanır: 830 g salçanın yerine 700 g'lık fiyat gelmez. Derleme çıktısı kaç teklifin neden atlandığını yazar.
- Bir dosya tek teslimat bölgesi içindir.
- Depo herkese açık olduğu için fiyat dosyası git'e girmez.

## Yayından önce

1. **Fiyat verisi izni.** marketfiyati.org.tr verisi TÜBİTAK BİLGEM'in yazılı izni olmadan kullanılamaz. İzin gelene kadar `MARKET_DATA_ENABLED` boş kalmalı.
2. **Hukuk kontrolü.** Gizlilik, çerez ve kullanım koşulları sayfaları taslaktır.
3. **İletişim adresi.** `NEXT_PUBLIC_CONTACT_EMAIL` tanımlanmalı.
4. **Üyelik.** Kapalı. Açmak için aşağıdaki "Üyeliği açma" adımları izlenir.
5. **Yayınlama.** `main`'e birleştirmek siteyi yayınlamaz. Actions sekmesinden "Trigger Vercel Production Deploy" elle çalıştırılır.

`/api` altındaki uçlar anahtarsız çağrıları reddeder. Tek istisna `/api/dish-draft`: yalnızca `AI_DISH_PROVIDER` ve anahtarı tanımlıysa açılır, yalnızca sitenin kendisinden gelen isteği kabul eder ve günlük sınırı vardır.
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
