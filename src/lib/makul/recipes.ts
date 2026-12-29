import type { Recipe, Swaps } from './types';

/** Miktarlar 4 kişiliktir. Sarımsak baş, maydanoz demet, yumurta ve ekmek adet; diğerleri kg ya da litredir */
const dish = (
  id: string,
  name: string,
  aliases: string,
  ingredients: Record<string, number>,
  steps: string[],
  o: { main?: boolean; suggest?: boolean } = {},
): Recipe => ({ id, name, aliases: aliases.split('|'), ingredients, steps, main: o.main ?? true, suggest: o.suggest ?? true });

const list: Recipe[] = [
  dish('karniyarik', 'Karnıyarık', 'karniyarik', { patlican: 1.2, kiyma: 0.3, domates: 0.4, biber: 0.2, sogan: 0.2, sarimsak: 1, salca: 0.03, yag: 0.1, tuz: 0.01 }, [
    'Patlıcanları alacalı soyup tuzlu suda beklet, kurula ve yağda kızart.',
    'Soğanı ve kıymayı kavur; biber, sarımsak, domates ve salçayı ekleyip pişir.',
    'Patlıcanların ortasını aç, harcı doldur, az salçalı suyla 25 dakika fırınla.',
  ]),
  dish('menemen', 'Menemen', 'menemen', { yumurta: 8, domates: 0.8, biber: 0.3, yag: 0.04, tuz: 0.005, ekmek: 1 }, [
    'Biberleri yağda yumuşat, doğranmış domatesi ekle.',
    'Domates suyunu çekince yumurtaları kır, tuzla ve istediğin kıvamda pişir.',
  ]),
  dish('mercimek', 'Mercimek çorbası', 'mercimek corba|mercimek', { kmercimek: 0.3, sogan: 0.15, havuc: 0.15, salca: 0.02, tereyag: 0.03, tuz: 0.01, pul: 0.005, ekmek: 1 }, [
    'Soğanı ve havucu doğra, yıkanmış mercimek ve 1,5 litre suyla yumuşayana kadar kaynat.',
    'Salçayı ve tuzu ekle, blenderdan geçir.',
    'Tereyağında pul biberi kızdırıp üzerine gezdir.',
  ]),
  dish('fasulye', 'Etli kuru fasulye', 'kuru fasulye|fasulye', { fasulye: 0.4, kusbasi: 0.25, sogan: 0.2, salca: 0.05, yag: 0.05, tuz: 0.01 }, [
    'Fasulyeyi akşamdan ıslat, ertesi gün 10 dakika kaynatıp süz.',
    'Eti ve soğanı yağda kavur, salçayı ekle.',
    'Fasulyeyi ve sıcak suyu ekleyip yumuşayana kadar pişir, tuzunu sona doğru at.',
  ]),
  dish('nohut', 'Etli nohut', 'nohut', { nohut: 0.4, kusbasi: 0.25, sogan: 0.2, salca: 0.05, yag: 0.05, tuz: 0.01 }, [
    'Nohudu akşamdan ıslat ve süz.',
    'Eti ve soğanı yağda kavur, salçayı ekle.',
    'Nohudu ve sıcak suyu ekleyip kısık ateşte yumuşayana kadar pişir.',
  ]),
  dish('sote', 'Tavuk sote', 'tavuk sote|sote', { gogus: 0.6, biber: 0.3, domates: 0.4, sogan: 0.2, yag: 0.05, tuz: 0.005 }, [
    'Kuşbaşı doğranmış tavuğu yüksek ateşte suyunu çekene kadar sotele.',
    'Soğan ve biberi ekle, 5 dakika çevir.',
    'Domatesi ve tuzu ekleyip kısık ateşte 15 dakika pişir.',
  ]),
  dish('firin', 'Fırında tavuk ve patates', 'firinda tavuk|firin tavuk|tavuk patates|tavuk', { but: 1.2, patates: 1, salca: 0.03, sarimsak: 1, yag: 0.05, tuz: 0.01 }, [
    'Salça, yağ, ezilmiş sarımsak ve tuzu karıştır.',
    'Tavukları ve iri doğranmış patatesleri bu sosla harmanlayıp tepsiye diz.',
    '200 derece fırında tavuğun içi tamamen pişene kadar, yaklaşık 50 dakika tut.',
  ]),
  dish('izmir', 'İzmir köfte', 'izmir kofte|kofte', { kiyma: 0.5, patates: 0.8, domates: 0.3, sogan: 0.1, yumurta: 1, ekmek: 1, salca: 0.03, yag: 0.05, tuz: 0.01 }, [
    'Kıyma, rendelenmiş soğan, yumurta, bayat ekmek içi ve tuzu yoğurup köfte yap.',
    'Köfteleri ve elma dilim patatesleri hafifçe kızartıp tepsiye diz.',
    'Domatesli ve salçalı sosu dök, 190 derecede 35 dakika pişir.',
  ]),
  dish('makarna', 'Kıymalı makarna', 'kiymali makarna|makarna|bolonez', { makarna: 0.5, kiyma: 0.25, sogan: 0.1, salca: 0.04, yag: 0.03, tuz: 0.01 }, [
    'Makarnayı tuzlu suda haşlayıp süz.',
    'Soğanı ve kıymayı yağda kavur, salçayı ve yarım bardak suyu ekleyip 10 dakika pişir.',
    'Sosu makarnayla karıştır.',
  ]),
  dish('ispanak', 'Yoğurtlu ıspanak', 'ispanak', { ispanak: 1, pirinc: 0.08, sogan: 0.15, salca: 0.02, yogurt: 0.5, yag: 0.04, tuz: 0.005 }, [
    'Ispanağı bol suda birkaç kez yıkayıp doğra.',
    'Soğanı yağda kavur, salçayı, ıspanağı ve pirinci ekle.',
    'Az suyla 20 dakika pişir, yoğurtla servis et.',
  ]),
  dish('pirasa', 'Zeytinyağlı pırasa', 'pirasa', { pirasa: 1, havuc: 0.25, pirinc: 0.06, limon: 0.1, zeytinyagi: 0.06, tuz: 0.005, ekmek: 1 }, [
    'Pırasayı ve havucu halka doğra, zeytinyağında 5 dakika çevir.',
    'Pirinci, tuzu ve bir bardak sıcak suyu ekle, kısık ateşte 30 dakika pişir.',
    'Soğuyunca limon sıkıp servis et.',
  ]),
  dish('patates', 'Kıymalı patates yemeği', 'patates yemegi|patates oturtma|patates', { patates: 1, kiyma: 0.25, sogan: 0.15, salca: 0.04, yag: 0.04, tuz: 0.01 }, [
    'Soğanı ve kıymayı yağda kavur, salçayı ekle.',
    'Küp doğranmış patatesi ve üzerini geçecek kadar sıcak suyu ekle.',
    'Patates yumuşayana kadar yaklaşık 25 dakika pişir.',
  ]),
  dish('kavurma', 'Et sote', 'et sote|kavurma', { kusbasi: 0.6, biber: 0.25, domates: 0.3, sogan: 0.2, yag: 0.04, tuz: 0.005 }, [
    'Eti kendi suyunu çekene kadar kapağı kapalı pişir.',
    'Yağı, soğanı ve biberi ekleyip kavur.',
    'Domatesi ve gerekirse sıcak suyu ekle, et yumuşayana kadar pişir.',
  ]),
  dish('bulgur', 'Domatesli bulgur pilavı', 'bulgur pilavi|bulgur', { bulgur: 0.4, sogan: 0.15, domates: 0.3, biber: 0.15, salca: 0.03, yag: 0.05, tuz: 0.01, yogurt: 0.5 }, [
    'Soğanı ve biberi yağda kavur, salçayı ve domatesi ekle.',
    'Bulguru ve iki katı sıcak suyu ekle, suyunu çekene kadar pişir.',
    '10 dakika demleyip yoğurtla servis et.',
  ]),
  dish('pilav', 'Pirinç pilavı', 'pirinc pilavi|pilav', { pirinc: 0.35, tereyag: 0.04, tuz: 0.005 }, [
    'Pirinci nişastası gidene kadar yıkayıp süz, tereyağında çevir.',
    'Bir buçuk katı sıcak suyu ve tuzu ekle, kısık ateşte suyunu çektir ve demle.',
  ], { main: false }),
  dish('cacik', 'Cacık', 'cacik', { yogurt: 0.75, salatalik: 0.4, sarimsak: 1, tuz: 0.005 }, [
    'Yoğurdu bir bardak soğuk suyla çırp.',
    'Rendelenmiş salatalığı, ezilmiş sarımsağı ve tuzu ekle.',
  ], { main: false }),
  dish('salata', 'Çoban salata', 'coban salata|salata', { domates: 0.5, salatalik: 0.4, biber: 0.1, sogan: 0.1, maydanoz: 1, limon: 0.1 }, [
    'Bütün sebzeleri küçük doğra.',
    'Limonu sıkıp karıştır, bekletmeden servis et.',
  ], { main: false }),

  // Sitenin önceki sürümündeki dünya mutfağı tarifleri, 4 kişiliğe çevrildi
  dish('r1', 'İtalyan Arrabbiata Penne', 'arrabbiata|penne', { makarna: 0.5, salca: 0.12, sarimsak: 0.6, zeytinyagi: 0.04 }, [
    'Makarnayı tuzlu suda diri kıvamda haşlayın.',
    'Tavada zeytinyağı ve sarımsağı kısa süre çevirin.',
    'Salça bazını ekleyip biraz suyla açın.',
    'Makarnayı sosla birleştirip sıcak servis edin.',
  ], { suggest: false }),
  dish('r2', 'Japon Teriyaki Tavuk Pirinç Bowl', 'teriyaki', { gogus: 0.7, pirinc: 0.36, sogan: 0.16, zeytinyagi: 0.03 }, [
    'Pirinci ayrı tencerede yumuşak kıvamda pişirin.',
    'Soğanı yağda çevirip tavukları ekleyin.',
    'Az su ve salça dokunuşuyla parlak bir sos oluşturun.',
    'Pirincin üzerine tavuğu alıp kâse şeklinde servis edin.',
  ], { suggest: false }),
  dish('r3', 'Tay Stili Kremalı Sebzeli Noodle', 'noodle|tay stili', { makarna: 0.44, sut: 0.4, domates: 0.4, sogan: 0.16 }, [
    'Makarnayı kısa süre haşlayıp süzün.',
    'Soğan ve domatesi tavada yumuşatın.',
    'Sütü ekleyip hafif koyulaşana kadar pişirin.',
    'Makarnayı sosa alıp 2 dakika birlikte çevirin.',
  ], { suggest: false }),
  dish('r4', 'Meksika Fajita Tavuk Bowl', 'fajita', { gogus: 0.6, domates: 0.5, sogan: 0.16, pirinc: 0.32 }, [
    'Pirinci haşlayıp dinlendirin.',
    'Tavuğu yüksek ateşte soğanla birlikte soteleyin.',
    'Domates ve baharat ekleyip kısa süre çevirin.',
    'Pirinç üstüne fajita karışımını paylaştırın.',
  ], { suggest: false }),
  dish('r5', 'Hint Tikka Masala Pirinç Tabağı', 'tikka masala|tikka', { gogus: 0.467, salca: 0.093, sut: 0.24, pirinc: 0.267 }, [
    'Pirinci ayrı tencerede pişirin.',
    'Tavuğu mühürleyip kenara alın.',
    'Salça ve sütle yoğun bir sos hazırlayın.',
    'Tavuğu sosa geri ekleyip pirinçle servis edin.',
  ], { suggest: false }),
  dish('r6', 'Çin Usulü Wok Makarna', 'wok', { makarna: 0.44, sogan: 0.14, sarimsak: 0.4, zeytinyagi: 0.04 }, [
    'Makarnayı kısa haşlayıp süzün.',
    'Wok tavada yağ, soğan ve sarımsağı yüksek ateşte çevirin.',
    'Makarnayı ekleyip hızlıca karıştırın.',
    'Tuzlayıp bekletmeden servis edin.',
  ], { suggest: false }),
  dish('r7', 'Kore Bulgogi Stili Tavuk', 'bulgogi', { gogus: 0.64, sogan: 0.24, salca: 0.08, pirinc: 0.3 }, [
    'Pirinci haşlayıp demlemeye bırakın.',
    'Tavuk ve soğanı tavada yüksek ateşte soteleyin.',
    'Salça bazını az suyla açıp tavaya ekleyin.',
    'Parlak kıvam alınca pirinçle servis edin.',
  ], { suggest: false }),
  dish('r8', 'İspanyol Patatas Bravas Yumurta', 'patatas bravas|bravas', { patates: 0.9, yumurta: 4, salca: 0.1, zeytinyagi: 0.06 }, [
    'Patatesleri dışı çıtır olana kadar kızartın.',
    'Salçayı az suyla açıp hızlı bir sos hazırlayın.',
    'Patatesleri sosla buluşturun.',
    'Üzerine yumurta ekleyip sıcak servis edin.',
  ], { suggest: false }),
  dish('r9', 'Fransız Kremalı Patates Graten', 'patates graten|graten', { patates: 0.733, sut: 0.333, peynir: 0.133, tuz: 0.008 }, [
    'Patatesleri ince dilimleyip tepsiye kat kat dizin.',
    'Süt ve tuzu çırpıp tepsiye gezdirin.',
    'Peyniri üzerine serpiştirin.',
    'Fırında yumuşayıp kızarana kadar pişirin.',
  ], { suggest: false }),
  dish('r10', 'Yunan Limonlu Tavuk Salata Bowl', 'yunan', { gogus: 0.56, domates: 0.4, salatalik: 0.4, limon: 0.08 }, [
    'Tavuğu tavada kızartıp dinlendirin.',
    'Domates ve salatalığı iri doğrayın.',
    'Limon suyu ve zeytinyağını karıştırın.',
    'Tüm malzemeleri bowl formunda birleştirin.',
  ], { suggest: false }),
  dish('r11', 'Lübnan Esintili Serin Yoğurtlu Bowl', 'lubnan', { yogurt: 0.6, salatalik: 0.4, domates: 0.3, sarimsak: 0.4 }, [
    'Yoğurdu sarımsak ve tuzla karıştırın.',
    'Sebzeleri küçük küpler halinde doğrayın.',
    'Yoğurtlu sosu sebzelerle birleştirin.',
    'Soğuk şekilde servis edin.',
  ], { suggest: false }),
  dish('r12', 'Fas Baharatlı Tavuk Pirinç Pilaf', 'fas baharatli|pilaf', { gogus: 0.467, pirinc: 0.293, sogan: 0.12, zeytinyagi: 0.027 }, [
    'Soğanı yağda yumuşatın.',
    'Tavukları ekleyip renk aldırın.',
    'Pirinci ayrı pişirip tavukla buluşturun.',
    'Kısa dinlendirip servis edin.',
  ], { suggest: false }),
  dish('r13', 'Amerikan Mac and Cheese Fusion', 'mac and cheese|peynirli makarna', { makarna: 0.48, peynir: 0.24, sut: 0.4, tereyag: 0.04 }, [
    'Makarnayı haşlayıp süzün.',
    'Tencerede süt, tereyağı ve peyniri eritip sos yapın.',
    'Makarnayı sosa alıp yoğun kıvam verin.',
    'Sıcak ve kremamsı şekilde servis edin.',
  ], { suggest: false }),
  dish('r14', 'Vietnam Esintili Taze Tavuklu Bowl', 'vietnam', { gogus: 0.52, salatalik: 0.4, domates: 0.36, limon: 0.06 }, [
    'Tavuğu hızlıca soteleyin.',
    'Sebzeleri ince doğrayın.',
    'Limon ve tuzla hafif bir sos hazırlayın.',
    'Malzemeleri bowl şeklinde bir araya getirin.',
  ], { suggest: false }),
  dish('r15', 'Brezilya Tropik Sütlü Pirinç Tatlısı', 'sutlac|pirinc tatlisi|brezilya', { sut: 1, pirinc: 0.1, seker: 0.08, yogurt: 0.1 }, [
    'Pirinci sütle birlikte orta ateşte pişirin.',
    'Şeker ekleyip kıvam alana kadar karıştırın.',
    'Son aşamada yoğurtla dokuyu dengeleyin.',
    'Soğutup kâselerde servis edin.',
  ], { suggest: false, main: false }),
];

export const recipes: Record<string, Recipe> = Object.fromEntries(list.map((r) => [r.id, r]));

export const swapTable: Swaps = {
  kusbasi: { to: 'but', ratio: 1.4, reason: 'budget' },
  kiyma: { to: 'ymercimek', ratio: 0.7, reason: 'budget' },
  gogus: { to: 'but', ratio: 1.3, reason: 'budget' },
  tereyag: { to: 'yag', ratio: 0.9, reason: 'allergy' },
  bulgur: { to: 'pirinc', ratio: 0.9, reason: 'allergy' },
};
