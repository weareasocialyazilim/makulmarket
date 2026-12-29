import type { Viewport } from 'next';

export type Section = 'domates' | 'marul' | 'kayisi' | 'buz';

const PATHS: Record<string, Section> = {
  '/': 'domates', '/yemek': 'domates', '/plan': 'marul', '/alisveris': 'kayisi', '/sepet': 'buz', '/karsilastir': 'buz', '/liste': 'buz',
};
/** Hesap, hukuk ve hata sayfalarının bölüm rengi yoktur */
export const sectionOf = (path: string): Section | undefined => PATHS[path];

/** makul.css'teki bölüm zeminleriyle aynıdır: [açık, koyu] */
const COLORS: Record<Section, [string, string]> = {
  domates: ['#c5351d', '#8e2513'], marul: ['#cde59a', '#3e5216'], kayisi: ['#ffc592', '#71401a'], buz: ['#c3e1f3', '#1c4a66'],
};
export const themeColor = (section?: Section): Viewport['themeColor'] => {
  const [light, dark] = section ? COLORS[section] : ['#ffffff', '#160d0c'];
  return [
    { media: '(prefers-color-scheme: light)', color: light },
    { media: '(prefers-color-scheme: dark)', color: dark },
  ];
};
