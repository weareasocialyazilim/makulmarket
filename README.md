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
- `src/app/_eski/` önceki sürümün sayfaları ve uçları. Next.js alt çizgili klasörleri yayınlamaz.
- `scraper-service/` Python veri servisi. Site şu an kullanmıyor.

## Yayından önce

1. **Fiyat verisi izni.** marketfiyati.org.tr verisi TÜBİTAK BİLGEM'in yazılı izni olmadan kullanılamaz. İzin gelene kadar `MARKET_DATA_ENABLED` boş kalmalı.
2. **Hukuk kontrolü.** Gizlilik, çerez ve kullanım koşulları sayfaları taslaktır.
3. **İletişim adresi.** `NEXT_PUBLIC_CONTACT_EMAIL` tanımlanmalı.
4. **Üyelik.** Supabase projesi bağlanmalı; `supabase_schema.sql` tabloları kurar.
5. **Yayınlama.** `main`'e birleştirmek siteyi yayınlamaz. Actions sekmesinden "Trigger Vercel Production Deploy" elle çalıştırılır.

`/api` altındaki uçlar anahtarsız çağrıları reddeder.

## Lisans

Ticari girişim prototipidir. Tüm hakları saklıdır.
