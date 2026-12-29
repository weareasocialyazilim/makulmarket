import type { Listing } from './matching.ts';
import type { Catalog, CategoryId } from './types';

/*
 * ÖRNEK VERİ. Bütün marka, ürün, barkod ve fiyatlar uydurmadır. Gerçek bir market dosyası gibi davranır:
 * aynı ürünü her market başka yazar, bazıları barkod vermez, her ürün her markette bulunmaz.
 */

/** ad | çeşitler | boy:fiyat, ... | temel ürün */
const KINDS: Record<CategoryId, string> = {
  sebze: `Muz||kg:92
Portakal||kg:44
Mandalina||kg:48
Armut||kg:72
Üzüm||kg:98
Çilek||kg:140
Nar||kg:66
Kivi||kg:110
Greyfurt||kg:42
Kırmızı biber||kg:94
Brokoli||kg:78
Turp||kg:36
Kereviz||kg:49
Bal kabağı||kg:39
Marul||1 adet:38
Roka||1 adet:16
Dereotu||1 adet:16
Nane||1 adet:15
Avokado||1 adet:42
Yıkanmış salata|Akdeniz,Karışık|150 g:54`,
  et: `Dana antrikot||kg:1150
Kuzu pirzola||kg:1280
Tavuk kanat||kg:172
Bütün tavuk||kg:128
Somon||kg:940
Levrek||kg:520
Sucuk|Fermente,Acılı|250 g:285,400 g:430
Salam|Dana,Hindi|60 g:58,200 g:142
Sosis|Piliç,Dana|250 g:118,500 g:212
Pastırma||80 g:210
Köfte|Kasap,İnegöl|400 g:310
Ton balığı|Ayçiçek yağlı,Zeytinyağlı|2x160 g:158,3x75 g:134`,
  sut: `Süt|Tam yağlı,Yarım yağlı|1 L:47,200 ml:16,4x1 L:178|sut
Laktozsuz süt|Tam yağlı,Yarım yağlı|1 L:58
Yoğurt|Tam yağlı,Kaymaksız|1 kg:84,2 kg:156,500 g:49|yogurt
Süzme yoğurt||400 g:78,900 g:158
Beyaz peynir|Tam yağlı,Yarım yağlı|500 g:168,900 g:288|peynir
Kaşar peyniri|Taze,Eski|250 g:138,600 g:305
Tulum peyniri|Erzincan,İzmir|250 g:172
Labne|Sade,Light|180 g:52,400 g:98
Tereyağı|Tuzsuz,Tuzlu|250 g:162,500 g:312|tereyag
Ayran|Sade|1 L:46,200 ml:12
Kefir|Sade,Meyveli|1 L:82,250 ml:28
Yumurta|M boy,L boy|10'lu:72,15'li:104,30'lu:198|yumurta
Zeytin|Siyah,Yeşil kırma|400 g:112,900 g:236
Bal|Çiçek,Çam|460 g:238,850 g:405
Reçel|Çilek,Vişne,Kayısı|380 g:86
Tahin||300 g:112
Pekmez|Üzüm,Dut|380 g:98
Fındık kreması|Kakaolu|350 g:122,700 g:226
Mısır gevreği|Sade,Ballı|450 g:104
Yulaf ezmesi||500 g:62`,
  bakliyat: `Kırmızı mercimek||1 kg:74,2 kg:144|kmercimek
Yeşil mercimek||1 kg:82|ymercimek
Kuru fasulye|Dermason|1 kg:108,2 kg:210|fasulye
Nohut|Koçbaşı|1 kg:96|nohut
Barbunya||1 kg:128|barbunya
Pirinç|Baldo,Osmancık|1 kg:88,2,5 kg:212|pirinc
Bulgur|Pilavlık,Köftelik|1 kg:46,2,5 kg:108|bulgur
Makarna|Spagetti,Burgu,Kalem|500 g:24|makarna
Tam buğday makarna|Burgu|500 g:34
Şehriye|Tel,Arpa|500 g:22|sehriye
İrmik||500 g:26|irmik
Un|Çok amaçlı|1 kg:36,2 kg:68,5 kg:158|un
Tam buğday unu||1 kg:44
Mısır unu||500 g:32
Erişte|Ev tipi|500 g:58
Mantı|Kıymalı|500 g:132`,
  temel: `Domates salçası||830 g:98,1650 g:182|salca
Biber salçası|Tatlı,Acı|700 g:112
Ayçiçek yağı||1 L:104,2 L:202,5 L:486|yag
Mısırözü yağı||2 L:238
Zeytinyağı|Sızma,Riviera|1 L:390,2 L:745|zeytinyagi
Tuz|İyotlu sofra|750 g:19|tuz
Pul biber|Acı,Tatlı|100 g:44|pul
Karabiber|Öğütülmüş|50 g:42
Kimyon||50 g:36
Çay|Siyah dökme|500 g:148,1 kg:285|cay
Demlik poşet çay||100 adet:142
Türk kahvesi|Orta kavrulmuş|100 g:64,250 g:148
Filtre kahve||250 g:176
Çözünebilir kahve|Klasik,Gold|100 g:158,200 g:290
Toz şeker||1 kg:49,3 kg:142|seker
Küp şeker||750 g:54
Ekmek|Beyaz,Kepekli|1 adet:15|ekmek
Tost ekmeği|Beyaz,Tam buğday|500 g:48
Sirke|Üzüm,Elma|1 L:42
Soya sosu||150 ml:48|soya
Ketçap|Tatlı,Acı|400 g:56,750 g:92
Mayonez|Klasik,Light|350 g:74,600 g:116
Hazır çorba|Mercimek,Ezogelin,Domates|65 g:22
Turşu|Karışık,Salatalık|680 g:78
Maya|Kuru|3x10 g:18
Kabartma tozu||10x10 g:26`,
  atistirmalik: `Çikolata|Sütlü,Bitter,Fıstıklı|60 g:42,80 g:56
Bisküvi|Sade,Kakaolu,Yulaflı|150 g:26,400 g:58
Kraker|Susamlı,Peynirli|120 g:24
Cips|Klasik,Baharatlı|104 g:52,150 g:68
Gofret|Fındıklı|40 g:14,5x40 g:62
Kek|Kakaolu,Meyveli|200 g:44
Fındık|Kavrulmuş|150 g:148
Ceviz içi||150 g:132
Badem|Çiğ|150 g:140
Yer fıstığı|Tuzlu|200 g:68
Kuru üzüm||250 g:72
Kuru kayısı||250 g:138
Ay çekirdeği|Tuzlu,Tuzsuz|200 g:46
Sakız|Naneli|27 g:22
Lokum|Güllü|350 g:118`,
  icecek: `Su||5 L:28,6x1,5 L:62,0,5 L:8
Maden suyu|Sade,Limonlu|6x200 ml:48
Kola|Klasik,Şekersiz|1 L:44,2,5 L:72,6x330 ml:168
Gazoz|Sade|1 L:36
Meyve suyu|Vişne,Şeftali,Portakal|1 L:54,200 ml:14
Soğuk çay|Şeftali,Limon|1 L:48
Şalgam|Acılı,Acısız|1 L:46
Limonata||1 L:58
Enerji içeceği||250 ml:42`,
  donuk: `Dondurulmuş bezelye||450 g:62
Dondurulmuş mısır||450 g:68
Dondurulmuş patates|Parmak|1 kg:98
Dondurulmuş pizza|Karışık,Peynirli|2x260 g:186
Milföy hamuru||1 kg:104
Yufka||500 g:58
Börek|Peynirli,Ispanaklı|700 g:142
Dondurma|Sade,Çikolatalı|1 L:168
Balık kroket||300 g:128`,
  ev: `Sıvı bulaşık deterjanı|Limon|735 ml:79,1,5 L:142|deterjan
Bulaşık makinesi tableti||30 adet:228,60 adet:412
Sıvı çamaşır deterjanı|Beyazlar,Renkliler|2,5 L:246
Toz çamaşır deterjanı||4 kg:268,6 kg:378
Yumuşatıcı|Lavanta,Bahar|1,5 L:98,5 L:248
Çamaşır suyu||2,5 L:74
Yüzey temizleyici|Çam,Limon|2,5 L:92
Tuvalet kağıdı|Üç katlı|16 rulo:189,32 rulo:352|kagit
Kağıt havlu||6 rulo:142,12 rulo:264
Peçete||100 adet:32
Çöp torbası|Orta boy,Büyük boy|20 adet:38
Streç film||1 adet:56
Alüminyum folyo||1 adet:64
Bulaşık süngeri||5 adet:36`,
  kisisel: `Sıvı sabun|Zeytinyağlı,Çiçek|400 ml:58,1,5 L:134|sabun
Şampuan|Kuru saçlar,Yağlı saçlar|400 ml:128,600 ml:176
Duş jeli|Ferah,Nemlendirici|500 ml:112
Diş macunu|Naneli,Beyazlatıcı|75 ml:82,2x75 ml:148
Diş fırçası|Orta,Yumuşak|1 adet:58
Deodorant||150 ml:124
Hijyenik ped|Normal,Uzun|10 adet:66,24 adet:138
Islak mendil||90 adet:46
El kremi||100 ml:74
Tıraş köpüğü||200 ml:98
Pamuk||100 g:38`,
  bebek: `Bebek bezi|3 numara,4 numara,5 numara|40 adet:268,80 adet:498
Bebek ıslak mendili||72 adet:52
Kaşık maması|Sütlü,Meyveli|250 g:148
Bebek şampuanı||500 ml:136
Meyve püresi|Elma,Armut|120 g:42`,
  evcil: `Kedi maması|Tavuklu,Balıklı|1,5 kg:248,85 g:22
Köpek maması|Kuzulu,Tavuklu|3 kg:398
Kedi kumu||10 L:186
Kuş yemi||500 g:54`,
};
const BRANDS = ['Marka A', 'Marka B', 'Marka C', 'Marka D', 'Marka E', 'Marka F', 'Marka G', 'Marka H'];
/** Ürünlerin yüzde kaçını satar, marketlerin sırasıyla */
const COVERAGE = [92, 85, 70, 60, 88, 45, 74, 80, 66, 78, 72, 55];
const FACTOR = [1, 0.94, 0.9, 1.07, 1.03, 1.1, 0.97, 1.05, 0.95, 0.96, 1.02, 1.08];
/** Barkod vermeyen marketler: ürünleri yalnızca adla eşleşebilir */
const NO_BARCODE = [2, 6];

const hash = (s: string) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
};
/** 20 ile başlar: gerçek bir ürüne ait olamayacak barkod aralığı */
function fakeGtin(n: number) {
  const body = `20${String(n).padStart(10, '0')}`;
  const sum = [...body].reduce((t, c, i) => t + Number(c) * (i % 2 ? 3 : 1), 0);
  return body + ((10 - (sum % 10)) % 10);
}
/** Bazı marketler gramı ve mililitreyi tercih eder */
const inSmallUnits = (size: string) =>
  size.replace(/^(\d+(?:,\d+)?) (kg|L)$/, (_, n, u) => `${Math.round(Number(n.replace(',', '.')) * 1000)} ${u === 'kg' ? 'gr' : 'ml'}`);

export function sampleListings(catalog: Catalog): Listing[] {
  const { markets, products } = catalog;
  const out: Listing[] = [];
  let serial = 0;

  for (const [category, table] of Object.entries(KINDS) as [CategoryId, string][]) {
    for (const line of table.split('\n')) {
      const [kind, variants, sizes, staple] = line.split('|');
      // Virgül hem ayraç hem ondalık: ayraçtan sonra her zaman boy ve iki nokta gelir
      for (const entry of sizes.match(/[^:]+:\d+/g)!.map((x) => x.replace(/^,/, ''))) {
        const [size, base] = entry.split(':');
        const price = Number(base);
        if (size === 'kg') {
          markets.forEach((m, i) => {
            const h = hash(`${kind}${m.id}`);
            if (h % 100 < COVERAGE[i]) out.push({ market: m.id, sku: `s${out.length}`, title: i % 2 ? kind : `${kind} kg`, category, price: tidy(price * FACTOR[i] * (0.93 + (h % 15) / 100)), size: { amount: 1, unit: 'kg' }, weighed: true });
          });
          continue;
        }
        for (const [v, variant] of variants.split(',').entries()) {
          const count = 3 + (hash(kind) % 4);
          for (let b = 0; b < count; b++) {
            const brand = BRANDS[(hash(kind) + b) % BRANDS.length];
            const gtin = fakeGtin(++serial);
            const item = `${brand}${kind}${variant}${size}`;
            const level = b === 0 ? 1 : 1.04 + ((hash(item) >>> 3) % 45) / 100;
            const p = staple ? products[staple] : undefined;
            const same = p && p.packLabel && sameSize(p.packLabel, size, staple);
            markets.forEach((m, i) => {
              const h = hash(`${item}${m.id}`);
              const known = same ? p.prices[i] : null;
              // En ucuz marka temel ürünün fiyatıyla aynıdır, yoksa iki ekran birbirini tutmaz
              const cheapest = b === 0 && v === 0;
              if (same ? known == null || (!cheapest && h % 100 >= COVERAGE[i]) : h % 100 >= COVERAGE[i]) return;
              const own = same && known != null ? known * (cheapest ? 1 : level + v * 0.02) : price * level * FACTOR[i] * (0.93 + (h % 15) / 100);
              const name = [variant, kind[0].toLocaleLowerCase('tr') + kind.slice(1)].filter(Boolean).join(' ');
              const title =
                i % 3 === 0 ? `${brand} ${name[0].toLocaleUpperCase('tr')}${name.slice(1)} ${size}`
                  : i % 3 === 1 ? `${brand} ${name} ${size}`.toLocaleUpperCase('tr')
                    : `${brand} ${kind} ${variant && `${variant} `}${inSmallUnits(size)}`;
              out.push({ market: m.id, sku: `s${out.length}`, title, brand, gtin: NO_BARCODE.includes(i) ? undefined : gtin, category, price: tidy(own), staple: staple || undefined });
            });
          }
        }
        // Marketin kendi markası başka markette bulunmaz
        const i = hash(`${kind}${size}`) % markets.length;
        const own = markets[i];
        out.push({ market: own.id, sku: `s${out.length}`, title: `${own.name} ${variants.split(',')[0]} ${kind} ${size}`.replace(/ +/g, ' '), brand: own.name, category, price: tidy(price * FACTOR[i] * 1.01) });
      }
    }
  }
  return out;
}

const tidy = (x: number) => Math.max(1, Math.round(x * 10) / 10);
const sameSize = (label: string, size: string, staple: string) =>
  label === size || (staple === 'yumurta' && size === "10'lu") || (staple === 'deterjan' && size === '735 ml') || (staple === 'sabun' && size === '400 ml');
