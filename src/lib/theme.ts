/** Görünüm bu cihazın tercihidir: hesaba gitmez. Kayıt yoksa açık tema */
export const THEME_KEY = 'makulmarket-tema';

/** Sayfa çizilmeden çalışır, koyu temayı seçen beyaz parlama görmez */
export const THEME_SCRIPT = `try{if(localStorage.getItem('${THEME_KEY}')==='dark')document.documentElement.dataset.theme='dark'}catch(e){}`;

/** Logo açılışı oturumda bir kez oynar. İçerik beklemez, yalnızca üstteki logo hareket eder */
export const OPENING_SCRIPT = `try{if(!sessionStorage.getItem('makul-acildi')){sessionStorage.setItem('makul-acildi','1');document.documentElement.dataset.acilis=''}}catch(e){}`;

export const isDark = () => document.documentElement.dataset.theme === 'dark';

export function setDark(dark: boolean) {
  if (dark) document.documentElement.dataset.theme = 'dark';
  else delete document.documentElement.dataset.theme;
  try {
    if (dark) localStorage.setItem(THEME_KEY, 'dark');
    else localStorage.removeItem(THEME_KEY);
  } catch {
    // Depolama kapalı: tercih yalnızca bu ziyarette geçerli
  }
  dispatchEvent(new Event('makul-tema'));
}
