export type Section = 'lacivert' | 'marul' | 'kayisi' | 'buz';

const PATHS: Record<string, Section> = {
  '/': 'lacivert', '/yemek': 'lacivert', '/plan': 'marul', '/alisveris': 'kayisi', '/urun': 'kayisi', '/liste-ekle': 'kayisi', '/izmar': 'kayisi', '/sepet': 'buz', '/karsilastir': 'buz', '/liste': 'buz',
};
/** Hesap, hukuk ve hata sayfalarının bölüm rengi yoktur */
export const sectionOf = (path: string): Section | undefined => PATHS[parentOf(path)];

const PARENTS: [string, string][] = [['/yemek/', '/yemek'], ['/yemekler/', '/yemek'], ['/menu/', '/plan'], ['/urun/', '/urun']];
/** Tek tek yemek, menü ve ürün sayfaları bağlı oldukları bölüm sayılır */
export const parentOf = (path: string) => PARENTS.find(([p]) => path.startsWith(p))?.[1] ?? path;

/** makul.css'teki bölüm zeminleriyle aynıdır: [açık, koyu] */
const COLORS: Record<Section, [string, string]> = {
  lacivert: ['#0e2b3f', '#143a54'], marul: ['#cde59a', '#46601a'], kayisi: ['#ffc592', '#f0a868'], buz: ['#c3e1f3', '#194c6b'],
};
/** Tarayıcı çubuğunun rengi. Koyu temayı kullanıcı açtığı için onu Shell sonradan yazar */
export const barColor = (section: Section | undefined, dark: boolean) => (section ? COLORS[section] : ['#ffffff', '#17181a'])[dark ? 1 : 0];
export const themeColor = (section?: Section) => barColor(section, false);
