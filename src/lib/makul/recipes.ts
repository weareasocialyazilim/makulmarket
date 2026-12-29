import type { Recipe, Swaps } from './types';

/** Yemek sayfalarının adresleri. Yemeğin adı değişse de adres değişmez, eski bağlantılar çalışsın */
const SLUGS: Record<string, string> = {
  karniyarik: 'karniyarik',
  menemen: 'menemen',
  mercimek: 'mercimek-corbasi',
  fasulye: 'etli-kuru-fasulye',
  nohut: 'etli-nohut',
  sote: 'tavuk-sote',
  firin: 'firinda-tavuk-ve-patates',
  izmir: 'izmir-kofte',
  makarna: 'kiymali-makarna',
  ispanak: 'yogurtlu-ispanak',
  pirasa: 'zeytinyagli-pirasa',
  patates: 'kiymali-patates-yemegi',
  kavurma: 'et-sote',
  bulgur: 'domatesli-bulgur-pilavi',
  pilav: 'pirinc-pilavi',
  cacik: 'cacik',
  salata: 'coban-salata',
  kabakdolma: 'etli-kabak-dolmasi',
  mucver: 'mucver',
  kapuska: 'kiymali-kapuska',
  karnabahar: 'firinda-peynirli-karnabahar',
  tazefasulye: 'zeytinyagli-taze-fasulye',
  barbunya: 'zeytinyagli-barbunya',
  mantar: 'mantar-sote',
  imam: 'imam-bayildi',
  musakka: 'patlican-musakka',
  sulukofte: 'sulu-kofte',
  taskebabi: 'tas-kebabi',
  tavuklupilav: 'nohutlu-tavuklu-pilav',
  ymercimek: 'yesil-mercimek-yemegi',
  firinmakarna: 'firin-makarna',
  ispanakyumurta: 'yumurtali-ispanak',
  mercimekkofte: 'mercimek-koftesi',
  kisir: 'kisir',
  ezogelin: 'ezogelin-corbasi',
  yayla: 'yayla-corbasi',
  sehriye: 'sehriye-corbasi',
  irmikhelva: 'irmik-helvasi',
  r1: 'italyan-arrabbiata-penne',
  r2: 'japon-teriyaki-tavuk-pirinc-bowl',
  r3: 'tay-stili-kremali-sebzeli-noodle',
  r4: 'meksika-fajita-tavuk-bowl',
  r5: 'hint-tikka-masala-pirinc-tabagi',
  r6: 'cin-usulu-wok-makarna',
  r7: 'kore-bulgogi-stili-tavuk',
  r8: 'ispanyol-patatas-bravas-yumurta',
  r9: 'fransiz-kremali-patates-graten',
  r10: 'yunan-limonlu-tavuk-salata-bowl',
  r11: 'lubnan-esintili-serin-yogurtlu-bowl',
  r12: 'fas-baharatli-tavuk-pirinc-pilaf',
  r13: 'amerikan-mac-and-cheese-fusion',
  r14: 'vietnam-esintili-taze-tavuklu-bowl',
  r15: 'brezilya-tropik-sutlu-pirinc-tatlisi',
};

/** Miktarlar 4 kişiliktir. Sarımsak baş, maydanoz demet, yumurta ve ekmek adet; diğerleri kg ya da litredir */
const dish = (
  id: string,
  name: string,
  aliases: string,
  ingredients: Record<string, number>,
  steps: string[],
  o: { main?: boolean; suggest?: boolean } = {},
): Recipe => ({ id, slug: SLUGS[id], name, aliases: aliases.split('|'), ingredients, steps, main: o.main ?? true, suggest: o.suggest ?? true });

const list: Recipe[] = [
  dish('karniyarik', 'Karnıyarık', 'karniyarik', { patlican: 1.2, kiyma: 0.3, domates: 0.4, biber: 0.2, sogan: 0.2, sarimsak: 0.25, salca: 0.03, yag: 0.1, tuz: 0.01 }, [
    'Patlıcanları alacalı soyup tuzlu suda beklet, kurula ve yağda kızart.',
    'Soğanı ve kıymayı kavur; biber, sarımsak, domates ve salçayı ekleyip pişir.',
    'Patlıcanların ortasını aç, harcı doldur, az salçalı suyla 25 dakika fırınla.',
  ]),
  dish('menemen', 'Menemen', 'menemen', { yumurta: 8, domates: 0.8, biber: 0.3, yag: 0.04, tuz: 0.005, ekmek: 1 }, [
    'Biberleri yağda yumuşat, doğranmış domatesi ekle.',
    'Domates suyunu çekince yumurtaları kır, tuzla ve istediğin kıvamda pişir.',
  ]),
  dish('mercimek', 'Mercimek çorbası', 'mercimek corba|mercimek', { kmercimek: 0.2, sogan: 0.15, havuc: 0.15, salca: 0.02, tereyag: 0.03, tuz: 0.01, pul: 0.005, ekmek: 1, patates: 0.15 }, [
    'Soğanı, havucu ve patatesi doğra, yıkanmış mercimek ve 1,5 litre suyla yumuşayana kadar kaynat.',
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
  dish('firin', 'Fırında tavuk ve patates', 'firinda tavuk|firin tavuk|tavuk patates|tavuk', { but: 1.2, patates: 0.6, salca: 0.03, sarimsak: 0.25, yag: 0.05, tuz: 0.01 }, [
    'Salça, yağ, ezilmiş sarımsak ve tuzu karıştır.',
    'Tavukları ve iri doğranmış patatesleri bu sosla harmanlayıp tepsiye diz.',
    '200 derece fırında tavuğun içi tamamen pişene kadar, yaklaşık 50 dakika tut.',
  ]),
  dish('izmir', 'İzmir köfte', 'izmir kofte|kofte', { kiyma: 0.5, patates: 0.8, domates: 0.3, sogan: 0.1, yumurta: 1, ekmek: 0.5, salca: 0.03, yag: 0.05, tuz: 0.01, biber: 0.15 }, [
    'Kıyma, rendelenmiş soğan, yumurta, bayat ekmek içi ve tuzu yoğurup köfte yap.',
    'Köfteleri ve elma dilim patatesleri hafifçe kızartıp biberlerle tepsiye diz.',
    'Domatesli ve salçalı sosu dök, 190 derecede 35 dakika pişir.',
  ]),
  dish('makarna', 'Kıymalı makarna', 'kiymali makarna|makarna|bolonez', { makarna: 0.4, kiyma: 0.25, sogan: 0.1, salca: 0.04, yag: 0.03, tuz: 0.01 }, [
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
  dish('bulgur', 'Domatesli bulgur pilavı', 'bulgur pilavi|bulgur', { bulgur: 0.3, sogan: 0.15, domates: 0.3, biber: 0.15, salca: 0.03, yag: 0.05, tuz: 0.01, yogurt: 0.5 }, [
    'Soğanı ve biberi yağda kavur, salçayı ve domatesi ekle.',
    'Bulguru ve iki katı sıcak suyu ekle, suyunu çekene kadar pişir.',
    '10 dakika demleyip yoğurtla servis et.',
  ]),
  dish('pilav', 'Pirinç pilavı', 'pirinc pilavi|pilav', { pirinc: 0.27, tereyag: 0.04, tuz: 0.005 }, [
    'Pirinci nişastası gidene kadar yıkayıp süz, tereyağında çevir.',
    'Bir buçuk katı sıcak suyu ve tuzu ekle, kısık ateşte suyunu çektir ve demle.',
  ], { main: false }),
  dish('cacik', 'Cacık', 'cacik', { yogurt: 0.75, salatalik: 0.4, sarimsak: 0.25, tuz: 0.005, zeytinyagi: 0.02 }, [
    'Yoğurdu bir bardak soğuk suyla çırp.',
    'Rendelenmiş salatalığı, ezilmiş sarımsağı ve tuzu ekle, üzerine zeytinyağı gezdir.',
  ], { main: false }),
  dish('salata', 'Çoban salata', 'coban salata|salata', { domates: 0.5, salatalik: 0.4, biber: 0.1, sogan: 0.1, maydanoz: 0.5, limon: 0.1, zeytinyagi: 0.04, tuz: 0.005 }, [
    'Bütün sebzeleri küçük doğra.',
    'Limonu sıkıp zeytinyağı ve tuzla karıştır, bekletmeden servis et.',
  ], { main: false }),

  dish('kabakdolma', 'Etli kabak dolması', 'kabak dolmasi|kabak dolma|dolma', { kabak: 1.4, kiyma: 0.25, pirinc: 0.18, sogan: 0.15, salca: 0.04, yogurt: 0.5, yag: 0.03, tuz: 0.01 }, [
    'Kabakların içini oy.',
    'Kıyma, yıkanmış pirinç, rendelenmiş soğan, salçanın yarısı ve tuzu karıştırıp kabakları doldur.',
    'Kalan salçayı sulandırıp üzerine dök, kısık ateşte 40 dakika pişir ve yoğurtla servis et.',
  ]),
  dish('mucver', 'Mücver', 'mucver', { kabak: 0.8, yumurta: 2, un: 0.08, peynir: 0.1, sogan: 0.1, maydanoz: 1, yogurt: 0.4, yag: 0.08, tuz: 0.005 }, [
    'Kabağı rendele, tuzlayıp 10 dakika beklet ve suyunu iyice sık.',
    'Yumurta, un, ezilmiş peynir, soğan ve maydanozla karıştır.',
    'Kaşıkla kızgın yağa döküp iki yüzünü de kızart, yoğurtla servis et.',
  ]),
  dish('kapuska', 'Kıymalı kapuska', 'kapuska|lahana yemegi|lahana', { lahana: 0.8, kiyma: 0.2, sogan: 0.15, pirinc: 0.06, salca: 0.04, yag: 0.04, pul: 0.003, tuz: 0.01, ekmek: 1 }, [
    'Soğanı ve kıymayı yağda kavur, salçayı ve pul biberi ekle.',
    'Doğranmış lahanayı ekleyip sönene kadar çevir.',
    'Pirinci ve iki bardak sıcak suyu ekle, kısık ateşte 35 dakika pişir.',
  ]),
  dish('karnabahar', 'Fırında peynirli karnabahar', 'karnabahar', { karnabahar: 1, sut: 0.35, un: 0.025, tereyag: 0.03, peynir: 0.1, tuz: 0.005, ekmek: 1 }, [
    'Karnabaharı çiçeklerine ayırıp 8 dakika haşla ve süz.',
    'Unu tereyağında kavur, sütü yavaşça ekleyip koyulaşana kadar çırp.',
    'Karnabaharın üzerine sosu ve peyniri dök, 200 derecede 25 dakika fırınla.',
  ]),
  dish('tazefasulye', 'Zeytinyağlı taze fasulye', 'taze fasulye|yesil fasulye', { tfasulye: 0.8, domates: 0.4, sogan: 0.2, zeytinyagi: 0.06, seker: 0.005, tuz: 0.005, ekmek: 1 }, [
    'Soğanı zeytinyağında yumuşat, ayıklanmış fasulyeyi ekleyip 5 dakika çevir.',
    'Domatesi, şekeri ve tuzu ekle.',
    'Az suyla kısık ateşte 40 dakika pişir, ılık ya da soğuk servis et.',
  ]),
  dish('barbunya', 'Zeytinyağlı barbunya', 'barbunya', { barbunya: 0.35, havuc: 0.2, patates: 0.25, sogan: 0.2, salca: 0.03, zeytinyagi: 0.06, seker: 0.005, tuz: 0.01, ekmek: 1, sarimsak: 0.25 }, [
    'Barbunyayı akşamdan ıslat, ertesi gün yumuşayana kadar haşla.',
    'Soğanı, sarımsağı ve havucu zeytinyağında çevir, salçayı ekle.',
    'Patatesi, barbunyayı, şekeri ve suyu ekleyip 25 dakika daha pişir.',
  ]),
  dish('mantar', 'Mantar sote', 'mantar sote|mantar', { mantar: 0.8, biber: 0.25, domates: 0.3, sogan: 0.15, yag: 0.04, tuz: 0.005, ekmek: 1 }, [
    'Mantarı yüksek ateşte suyunu çekene kadar sotele.',
    'Yağı, soğanı ve biberi ekleyip 5 dakika çevir.',
    'Domatesi ve tuzu ekle, 10 dakika pişir.',
  ]),
  dish('imam', 'İmam bayıldı', 'imam bayildi', { patlican: 1.2, sogan: 0.4, domates: 0.5, biber: 0.15, sarimsak: 0.5, zeytinyagi: 0.08, seker: 0.005, tuz: 0.01, ekmek: 1 }, [
    'Patlıcanları alacalı soy, fırında ya da tavada yumuşat.',
    'Soğanı ve sarımsağı zeytinyağında kavur, biberi, domatesi, şekeri ve tuzu ekle.',
    'Patlıcanların içini doldur, az suyla kısık ateşte 30 dakika pişir.',
  ]),
  dish('musakka', 'Patlıcan musakka', 'musakka', { patlican: 1, kiyma: 0.25, patates: 0.4, domates: 0.4, biber: 0.15, sogan: 0.15, salca: 0.03, yag: 0.08, tuz: 0.01 }, [
    'Patlıcanı ve patatesi halka doğrayıp hafifçe kızart.',
    'Soğanı ve kıymayı kavur, biberi, domatesi ve salçayı ekle.',
    'Sebzeleri ve harcı kat kat diz, az suyla 25 dakika pişir.',
  ]),
  dish('sulukofte', 'Sulu köfte', 'sulu kofte|eksili kofte', { kiyma: 0.3, pirinc: 0.06, patates: 0.4, havuc: 0.2, sogan: 0.1, un: 0.03, salca: 0.03, yag: 0.03, tuz: 0.01 }, [
    'Kıyma, pirinç, rendelenmiş soğan ve tuzu yoğur, küçük köfteler yapıp una bula.',
    'Salçayı yağda çevir, 1,5 litre sıcak su, havuç ve patatesi ekle.',
    'Kaynayınca köfteleri at, kısık ateşte 30 dakika pişir.',
  ]),
  dish('taskebabi', 'Tas kebabı', 'tas kebabi', { kusbasi: 0.6, patates: 0.6, havuc: 0.2, sogan: 0.25, salca: 0.03, tereyag: 0.03, tuz: 0.01 }, [
    'Eti tereyağında suyunu çekene kadar kavur, soğanı ekle.',
    'Salçayı ve sıcak suyu ekleyip et yumuşayana kadar pişir.',
    'Patatesi ve havucu ekle, 20 dakika daha pişir.',
  ]),
  dish('tavuklupilav', 'Nohutlu tavuklu pilav', 'tavuklu pilav|nohutlu pilav|tavuk pilav', { but: 0.8, pirinc: 0.25, nohut: 0.07, tereyag: 0.04, tuz: 0.01 }, [
    'Nohudu akşamdan ıslatıp haşla. Tavuğu ayrı haşla, etini didikle, suyunu sakla.',
    'Yıkanmış pirinci tereyağında çevir, bir buçuk katı sıcak tavuk suyunu ekle.',
    'Nohudu katıp suyunu çektir, tavuğu üzerine koyup demle.',
  ]),
  dish('ymercimek', 'Yeşil mercimek yemeği', 'yesil mercimek', { ymercimek: 0.35, sehriye: 0.05, sogan: 0.15, havuc: 0.15, salca: 0.03, yag: 0.04, tuz: 0.01, yogurt: 0.4 }, [
    'Mercimeği 10 dakika haşlayıp süz.',
    'Soğanı ve havucu yağda kavur, salçayı ekle.',
    'Mercimeği, şehriyeyi ve sıcak suyu ekle, 25 dakika pişir ve yoğurtla servis et.',
  ]),
  dish('firinmakarna', 'Fırın makarna', 'firin makarna|firinda makarna', { makarna: 0.4, sut: 0.6, un: 0.04, tereyag: 0.04, yumurta: 1, peynir: 0.15, tuz: 0.005 }, [
    'Makarnayı haşla. Unu tereyağında kavurup sütle koyu bir sos yap.',
    'Sos ılıyınca yumurtayı ve peynirin yarısını kat, makarnayla karıştır.',
    'Tepsiye dök, kalan peyniri serp, 190 derecede 35 dakika pişir.',
  ]),
  dish('ispanakyumurta', 'Yumurtalı ıspanak', 'yumurtali ispanak|ispanakli yumurta', { ispanak: 0.5, yumurta: 4, sogan: 0.15, yag: 0.04, pul: 0.002, tuz: 0.005, ekmek: 1 }, [
    'Soğanı yağda kavur, yıkanıp doğranmış ıspanağı ekle ve suyunu çektir.',
    'Çukurlar açıp yumurtaları kır, kapağı kapalı pişir. Pul biber serp.',
  ]),
  dish('mercimekkofte', 'Mercimek köftesi', 'mercimek koftesi|mercimek kofte', { kmercimek: 0.18, bulgur: 0.17, sogan: 0.15, salca: 0.03, maydanoz: 0.5, limon: 0.1, yag: 0.05, pul: 0.005, tuz: 0.01 }, [
    'Mercimeği haşla, suyu azalınca bulguru ekleyip kapağı kapalı dinlendir.',
    'Soğanı yağda kavur, salçayı ve pul biberi ekleyip mercimeğe kat.',
    'Maydanozu ve limonu ekle, yoğur ve elinle şekil ver.',
  ]),
  dish('kisir', 'Kısır', 'kisir', { bulgur: 0.25, domates: 0.3, salatalik: 0.2, sogan: 0.1, maydanoz: 1, limon: 0.15, salca: 0.04, zeytinyagi: 0.07, pul: 0.003, tuz: 0.005 }, [
    'Bulguru aynı ölçüde kaynar suyla ıslatıp 15 dakika beklet.',
    'Salçayı zeytinyağında çevirip bulgura kat.',
    'İnce doğranmış sebzeleri, maydanozu, limonu ve baharatı ekleyip karıştır.',
  ], { main: false }),
  dish('ezogelin', 'Ezogelin çorbası', 'ezogelin', { kmercimek: 0.12, bulgur: 0.03, pirinc: 0.03, sogan: 0.15, salca: 0.04, tereyag: 0.03, pul: 0.003, tuz: 0.01, ekmek: 1 }, [
    'Mercimek, bulgur ve pirinci yıka, 1,2 litre suyla yumuşayana kadar kaynat.',
    'Soğanı tereyağında kavur, salçayı ve pul biberi ekle.',
    'Karışımı çorbaya kat, 10 dakika daha kaynat.',
  ]),
  dish('yayla', 'Yayla çorbası', 'yayla corbasi|yayla|yogurt corbasi', { yogurt: 0.3, pirinc: 0.05, yumurta: 1, un: 0.02, tereyag: 0.03, tuz: 0.005 }, [
    'Pirinci bir litre suda yumuşayana kadar haşla.',
    'Yoğurt, yumurta ve unu çırp, çorbanın sıcak suyuyla ılıştırıp karıştırarak ekle.',
    'Kaynayana kadar karıştır, kızdırılmış tereyağını gezdir.',
  ], { main: false }),
  dish('sehriye', 'Şehriye çorbası', 'sehriye corbasi|sehriye', { sehriye: 0.07, domates: 0.2, salca: 0.02, tereyag: 0.03, limon: 0.1, tuz: 0.005 }, [
    'Salçayı ve rendelenmiş domatesi tereyağında çevir.',
    '1,2 litre sıcak su ve tuzu ekle, kaynayınca şehriyeyi at.',
    '10 dakika pişir, limonla servis et.',
  ], { main: false }),
  dish('irmikhelva', 'İrmik helvası', 'irmik helvasi|helva', { irmik: 0.25, sut: 0.5, seker: 0.2, tereyag: 0.1 }, [
    'İrmiği tereyağında kısık ateşte rengi dönene kadar kavur.',
    'Sütü ve şekeri ısıt, dikkatle irmiğe ekle.',
    'Suyunu çekince kapağını kapatıp 15 dakika demle.',
  ], { main: false }),

  // Sitenin önceki sürümündeki dünya mutfağı tarifleri, 4 kişiliğe çevrildi
  dish('r1', 'İtalyan Arrabbiata Penne', 'arrabbiata|penne', { makarna: 0.4, salca: 0.04, sarimsak: 0.6, zeytinyagi: 0.04, domates: 0.6, pul: 0.005, tuz: 0.005 }, [
    'Makarnayı tuzlu suda diri kıvamda haşlayın.',
    'Tavada zeytinyağı, sarımsak ve pul biberi kısa süre çevirin.',
    'Rendelenmiş domatesi, salçayı ve tuzu ekleyip koyulaşana kadar pişirin.',
    'Makarnayı sosla birleştirip sıcak servis edin.',
  ], { suggest: false }),
  dish('r2', 'Japon Teriyaki Tavuk Pirinç Bowl', 'teriyaki', { gogus: 0.7, pirinc: 0.36, sogan: 0.16, zeytinyagi: 0.03, soya: 0.06, seker: 0.04 }, [
    'Pirinci ayrı tencerede yumuşak kıvamda pişirin.',
    'Soğanı yağda çevirip tavukları ekleyin.',
    'Soya sosunu, şekeri ve biraz suyu ekleyip sos parlayana kadar pişirin.',
    'Pirincin üzerine tavuğu alıp kâse şeklinde servis edin.',
  ], { suggest: false }),
  dish('r3', 'Tay Stili Kremalı Sebzeli Noodle', 'noodle|tay stili', { makarna: 0.35, sut: 0.4, domates: 0.4, sogan: 0.16, sarimsak: 0.1, yag: 0.02, tuz: 0.005 }, [
    'Makarnayı kısa süre haşlayıp süzün.',
    'Soğanı, sarımsağı ve domatesi tavada yağla yumuşatın.',
    'Sütü ve tuzu ekleyip hafif koyulaşana kadar pişirin.',
    'Makarnayı sosa alıp 2 dakika birlikte çevirin.',
  ], { suggest: false }),
  dish('r4', 'Meksika Fajita Tavuk Bowl', 'fajita', { gogus: 0.6, domates: 0.5, sogan: 0.16, pirinc: 0.32, biber: 0.3, yag: 0.03, tuz: 0.005 }, [
    'Pirinci haşlayıp dinlendirin.',
    'Tavuğu yüksek ateşte yağda, soğan ve biberle birlikte soteleyin.',
    'Domatesi ve tuzu ekleyip kısa süre çevirin.',
    'Pirinç üstüne fajita karışımını paylaştırın.',
  ], { suggest: false }),
  dish('r5', 'Hint Tikka Masala Pirinç Tabağı', 'tikka masala|tikka', { gogus: 0.5, salca: 0.03, pirinc: 0.267, domates: 0.4, yogurt: 0.15, sogan: 0.1, sarimsak: 0.25, yag: 0.02, tuz: 0.005 }, [
    'Pirinci ayrı tencerede pişirin.',
    'Tavuğu yoğurt, ezilmiş sarımsak ve tuzla karıştırıp dinlendirin, yağda mühürleyip kenara alın.',
    'Aynı tavada soğanı çevirin, rendelenmiş domatesi ve salçayı ekleyip koyulaştırın.',
    'Tavuğu sosa geri ekleyip pirinçle servis edin.',
  ], { suggest: false }),
  dish('r6', 'Çin Usulü Wok Makarna', 'wok', { makarna: 0.35, sogan: 0.14, sarimsak: 0.5, zeytinyagi: 0.04, tuz: 0.005 }, [
    'Makarnayı kısa haşlayıp süzün.',
    'Wok tavada yağ, soğan ve sarımsağı yüksek ateşte çevirin.',
    'Makarnayı ekleyip hızlıca karıştırın.',
    'Tuzlayıp bekletmeden servis edin.',
  ], { suggest: false }),
  dish('r7', 'Kore Bulgogi Stili Tavuk', 'bulgogi', { gogus: 0.5, sogan: 0.15, salca: 0.03, pirinc: 0.3, sarimsak: 0.25, seker: 0.03, yag: 0.02, tuz: 0.005 }, [
    'Pirinci haşlayıp demlemeye bırakın.',
    'Tavuğu, soğanı ve sarımsağı yağda yüksek ateşte soteleyin.',
    'Salçayı, şekeri ve tuzu az suyla açıp tavaya ekleyin.',
    'Parlak kıvam alınca pirinçle servis edin.',
  ], { suggest: false }),
  dish('r8', 'İspanyol Patatas Bravas Yumurta', 'patatas bravas|bravas', { patates: 0.9, yumurta: 4, salca: 0.03, zeytinyagi: 0.06, domates: 0.4, sogan: 0.1, sarimsak: 0.25, pul: 0.005, tuz: 0.005 }, [
    'Patatesleri zeytinyağında dışı çıtır olana kadar kızartın.',
    'Soğanı ve sarımsağı çevirin; rendelenmiş domates, salça, pul biber ve tuzla sos hazırlayın.',
    'Patatesleri sosla buluşturun.',
    'Üzerine yumurta ekleyip sıcak servis edin.',
  ], { suggest: false }),
  dish('r9', 'Fransız Kremalı Patates Graten', 'patates graten|graten', { patates: 0.733, sut: 0.5, peynir: 0.133, tuz: 0.008, tereyag: 0.02, sarimsak: 0.1 }, [
    'Tepsiyi sarımsak ve tereyağıyla ovun, patatesleri ince dilimleyip kat kat dizin.',
    'Süt ve tuzu çırpıp tepsiye gezdirin.',
    'Peyniri üzerine serpiştirin.',
    'Fırında yumuşayıp kızarana kadar pişirin.',
  ], { suggest: false }),
  dish('r10', 'Yunan Limonlu Tavuk Salata Bowl', 'yunan', { gogus: 0.56, domates: 0.4, salatalik: 0.4, limon: 0.08, zeytinyagi: 0.04, tuz: 0.005 }, [
    'Tavuğu tavada kızartıp dinlendirin.',
    'Domates ve salatalığı iri doğrayın.',
    'Limon suyu, zeytinyağı ve tuzu karıştırın.',
    'Tüm malzemeleri bowl formunda birleştirin.',
  ], { suggest: false }),
  dish('r11', 'Lübnan Esintili Serin Yoğurtlu Bowl', 'lubnan', { yogurt: 0.6, salatalik: 0.4, domates: 0.3, sarimsak: 0.4, tuz: 0.005 }, [
    'Yoğurdu sarımsak ve tuzla karıştırın.',
    'Sebzeleri küçük küpler halinde doğrayın.',
    'Yoğurtlu sosu sebzelerle birleştirin.',
    'Soğuk şekilde servis edin.',
  ], { suggest: false }),
  dish('r12', 'Fas Baharatlı Tavuk Pirinç Pilaf', 'fas baharatli|pilaf', { gogus: 0.467, pirinc: 0.293, sogan: 0.12, zeytinyagi: 0.027, tuz: 0.005 }, [
    'Soğanı yağda yumuşatın.',
    'Tavukları ekleyip tuzlayın ve renk aldırın.',
    'Pirinci ayrı pişirip tavukla buluşturun.',
    'Kısa dinlendirip servis edin.',
  ], { suggest: false }),
  dish('r13', 'Amerikan Mac and Cheese Fusion', 'mac and cheese|peynirli makarna', { makarna: 0.35, peynir: 0.24, sut: 0.4, tereyag: 0.04, un: 0.02, tuz: 0.005 }, [
    'Makarnayı haşlayıp süzün.',
    'Unu tereyağında kavurun, süt, tuz ve peyniri ekleyip sos yapın.',
    'Makarnayı sosa alıp yoğun kıvam verin.',
    'Sıcak ve kremamsı şekilde servis edin.',
  ], { suggest: false }),
  dish('r14', 'Vietnam Esintili Taze Tavuklu Bowl', 'vietnam', { gogus: 0.52, salatalik: 0.4, domates: 0.36, limon: 0.1, havuc: 0.25, sarimsak: 0.1, seker: 0.01, zeytinyagi: 0.02, tuz: 0.005 }, [
    'Tavuğu zeytinyağında hızlıca soteleyin.',
    'Sebzeleri ince doğrayın.',
    'Limon, ezilmiş sarımsak, şeker ve tuzla hafif bir sos hazırlayın.',
    'Malzemeleri bowl şeklinde bir araya getirin.',
  ], { suggest: false }),
  dish('r15', 'Brezilya Tropik Sütlü Pirinç Tatlısı', 'sutlac|pirinc tatlisi|brezilya', { sut: 1, pirinc: 0.1, seker: 0.08 }, [
    'Pirinci sütle birlikte orta ateşte pişirin.',
    'Şeker ekleyip kıvam alana kadar karıştırın.',
    'Koyulaşınca ocaktan alıp ılıtın.',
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
