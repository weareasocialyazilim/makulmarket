/*
 * Fotoğraftan liste okuyan programı ve Türkçe harf verisini kendi sitemizden sunmak için public/okuyucu altına kopyalar
 * (git'e girmez). Böylece fotoğraf okunurken başka bir siteye istek gitmez. Hepsi Apache-2.0 lisanslıdır.
 */
import { copyFileSync, mkdirSync, rmSync } from 'node:fs';

const to = 'public/okuyucu/7';
rmSync('public/okuyucu', { recursive: true, force: true });
mkdirSync(to, { recursive: true });
const copy = (from, name) => copyFileSync(`node_modules/${from}`, `${to}/${name}`);
copy('tesseract.js/dist/worker.min.js', 'worker.min.js');
copy('tesseract.js/LICENSE.md', 'LICENSE.txt');
for (const kind of ['', '-simd', '-relaxedsimd']) copy(`tesseract.js-core/tesseract-core${kind}-lstm.wasm.js`, `tesseract-core${kind}-lstm.wasm.js`);
copy('@tesseract.js-data/tur/4.0.0_best_int/tur.traineddata.gz', 'tur.traineddata.gz');
