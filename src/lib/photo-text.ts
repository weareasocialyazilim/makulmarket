import type { Worker } from 'tesseract.js';
import { tidyPhotoText } from './makul/shopping-list';

/**
 * Fotoğraftaki yazıyı kullanıcının cihazında okur. Fotoğraf hiçbir yere gönderilmez ve saklanmaz;
 * yalnızca okuyucu program ve Türkçe harf verisi sitemizden iner (public/okuyucu).
 */
const FILES = '/okuyucu/7';
const LIMIT = 90_000;
export type PhotoProblem = 'image' | 'load' | 'slow' | 'stopped';
export class PhotoError extends Error {
  constructor(readonly kind: PhotoProblem) {
    super(kind);
  }
}

async function decode(file: File): Promise<ImageBitmap | HTMLImageElement> {
  try {
    return await createImageBitmap(file, { imageOrientation: 'from-image' });
  } catch {
    const url = URL.createObjectURL(file);
    try {
      const img = new Image();
      img.src = url;
      await img.decode();
      return img;
    } catch {
      throw new PhotoError('image');
    } finally {
      URL.revokeObjectURL(url);
    }
  }
}

/** Okumaya yetecek boya getirir; telefon fotoğrafının tamamı hem yavaş okunur hem belleği zorlar */
async function prepare(file: File): Promise<HTMLCanvasElement> {
  const img = await decode(file);
  const scale = Math.min(2, 1800 / Math.max(img.width, img.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(img.width * scale));
  canvas.height = Math.max(1, Math.round(img.height * scale));
  const c = canvas.getContext('2d');
  if (!c) throw new PhotoError('image');
  c.fillStyle = '#fff';
  c.fillRect(0, 0, canvas.width, canvas.height);
  c.drawImage(img, 0, 0, canvas.width, canvas.height);
  if ('close' in img) img.close();
  return canvas;
}

/** Okunan satırlar. `onProgress` 0-1 arası, yalnızca okuma başlayınca gelir */
export async function readPhoto(file: File, signal: AbortSignal, onProgress: (done: number) => void): Promise<string> {
  const canvas = await prepare(file);
  let worker: Worker | undefined;
  let over = false;
  let stop: (kind: PhotoProblem) => void = () => {};
  const stopped = new Promise<never>((_, reject) => {
    stop = (kind) => reject(new PhotoError(kind));
  });
  const cancel = () => stop('stopped');
  signal.addEventListener('abort', cancel);
  const timer = setTimeout(() => stop('slow'), LIMIT);
  const work = async () => {
    try {
      const { createWorker, OEM, PSM } = await import('tesseract.js');
      worker = await createWorker('tur', OEM.LSTM_ONLY, {
        workerPath: `${FILES}/worker.min.js`,
        corePath: FILES,
        langPath: FILES,
        workerBlobURL: false,
        // Tarayıcı dosyayı kendi önbelleğinde tutar, ayrıca kayıt açılmaz
        cacheMethod: 'none',
        logger: (m) => m.status === 'recognizing text' && onProgress(m.progress),
        errorHandler: () => stop('load'),
      });
      if (over) {
        void worker.terminate();
        return '';
      }
      await worker.setParameters({ tessedit_pageseg_mode: PSM.SINGLE_COLUMN, debug_file: '/dev/null' });
    } catch {
      throw new PhotoError('load');
    }
    const { data } = await worker.recognize(canvas, {}, { text: true, blocks: true });
    const lines = (data.blocks ?? []).flatMap((b) => b.paragraphs.flatMap((p) => p.lines));
    // Desenden ya da el yazısından uydurulan satırların güveni düşüktür, basılı yazınınki 70'in üstündedir.
    // Karar fotoğrafın tamamına göre verilir: okunan bir listenin zayıf satırı sessizce atılmaz
    const sure = lines.map((l) => l.confidence).sort((a, b) => a - b);
    if (!sure.length || sure[sure.length >> 1] < 60) return '';
    return tidyPhotoText(lines.map((l) => l.text).join('\n'));
  };
  try {
    if (signal.aborted) throw new PhotoError('stopped');
    return await Promise.race([work(), stopped]);
  } finally {
    over = true;
    clearTimeout(timer);
    signal.removeEventListener('abort', cancel);
    canvas.width = canvas.height = 0;
    void worker?.terminate();
  }
}
