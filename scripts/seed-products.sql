-- scripts/seed-products.sql
-- Supabase SQL Editor'de çalıştırın

-- Temel ürünler (Türkiye pazarına uygun)
INSERT INTO products (id, name, category, image_url) VALUES
('sut-pin-1l', 'Pınar Tam Yağlı Süt 1L', 'sut', NULL),
('sut-sut-1l', 'Sütaş Tam Yağlı Süt 1L', 'sut', NULL),
('sut-uno-1l', 'Uno Süt 1L', 'sut', NULL),
('ekmek-beyaz', 'Beyaz Ekmek 500g', 'ekmek', NULL),
('ekmek-tam', 'Tam Buğday Ekmek 500g', 'ekmek', NULL),
('yumurta-10', 'Yumurta 10''luk', 'yumurta', NULL),
('yumurta-30', 'Yumurta 30''lu', 'yumurta', NULL),
('domates-1kg', 'Domates 1kg', 'sebze', NULL),
('biber-yesil-1kg', 'Yeşil Biber 1kg', 'sebze', NULL),
('sogan-1kg', 'Soğan 1kg', 'sebze', NULL),
('patates-1kg', 'Patates 1kg', 'sebze', NULL),
('elma-starking-1kg', 'Elma Starking 1kg', 'meyve', NULL),
('portakal-1kg', 'Portakal 1kg', 'meyve', NULL),
('muz-1kg', 'Muz 1kg', 'meyve', NULL),
('makarna-barilla-500g', 'Barilla Makarna 500g', 'kuruyemis', NULL),
('pirinc-baldo-1kg', 'Pirinc Baldo 1kg', 'tahil', NULL),
('un-1kg', 'Un 1kg', 'tahil', NULL),
('zeytinyagi-1l', 'Zeytinyağı 1L', 'yag', NULL),
('aycicegi-1l', 'Ayçiçek Yağı 1L', 'yag', NULL),
('peynir-kasar-400g', 'Kaşar Peyniri 400g', 'sut-urunu', NULL)
ON CONFLICT (id) DO NOTHING;

-- Marketler
INSERT INTO markets (id, name, brand, latitude, longitude, delivery_radius_km, min_order_amount, has_online_support) VALUES
('migros-istanbul-1', 'Migros Ataköy', 'migros', 40.9876, 28.8345, 10, 100, true),
('sok-istanbul-1', 'Şok Bakırköy', 'sok', 40.9912, 28.8456, 8, 75, true),
('a101-istanbul-1', 'A101 Yeşilköy', 'a101', 40.9789, 28.8234, 7, 50, true),
('carrefour-istanbul-1', 'CarrefourSA Yeşilyurt', 'carrefour', 41.0023, 28.8567, 12, 150, true)
ON CONFLICT (id) DO NOTHING;

-- İlk fiyat verileri (örnek)
INSERT INTO prices (product_id, market_id, price, unit_price, in_stock, delivery_time_min) VALUES
-- Süt ürünleri
('sut-pin-1l', 'migros-istanbul-1', 24.50, '24.50 TL/L', true, 45),
('sut-pin-1l', 'sok-istanbul-1', 22.90, '22.90 TL/L', true, 60),
('sut-pin-1l', 'a101-istanbul-1', 22.50, '22.50 TL/L', true, 50),
('sut-sut-1l', 'migros-istanbul-1', 24.90, '24.90 TL/L', true, 45),
('sut-sut-1l', 'carrefour-istanbul-1', 23.80, '23.80 TL/L', true, 40),
-- Ekmek
('ekmek-beyaz', 'migros-istanbul-1', 15.00, '15.00 TL/500g', true, 45),
('ekmek-beyaz', 'sok-istanbul-1', 12.00, '12.00 TL/500g', true, 60),
('ekmek-beyaz', 'a101-istanbul-1', 12.00, '12.00 TL/500g', true, 50),
-- Yumurta
('yumurta-10', 'migros-istanbul-1', 28.00, '28.00 TL/10 adet', true, 45),
('yumurta-10', 'sok-istanbul-1', 25.00, '25.00 TL/10 adet', true, 60),
('yumurta-10', 'a101-istanbul-1', 25.00, '25.00 TL/10 adet', true, 50),
-- Sebzeler
('domates-1kg', 'migros-istanbul-1', 21.00, '21.00 TL/kg', true, 45),
('domates-1kg', 'sok-istanbul-1', 19.50, '19.50 TL/kg', true, 60),
('domates-1kg', 'a101-istanbul-1', 18.50, '18.50 TL/kg', true, 50),
('biber-yesil-1kg', 'migros-istanbul-1', 22.00, '22.00 TL/kg', true, 45),
('biber-yesil-1kg', 'a101-istanbul-1', 19.50, '19.50 TL/kg', true, 50),
-- Meyveler
('elma-starking-1kg', 'migros-istanbul-1', 18.00, '18.00 TL/kg', true, 45),
('elma-starking-1kg', 'a101-istanbul-1', 15.00, '15.00 TL/kg', true, 50),
-- Makarna
('makarna-barilla-500g', 'migros-istanbul-1', 28.00, '28.00 TL/500g', true, 45),
('makarna-barilla-500g', 'carrefour-istanbul-1', 26.00, '26.00 TL/500g', true, 40)
ON CONFLICT (product_id, market_id) DO NOTHING;

-- Başarılı ekleme mesajı
SELECT 'Seed verileri başarıyla eklendi!' as status;
