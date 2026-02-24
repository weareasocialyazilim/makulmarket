"use server";
import { generateRecipe } from "@/ai/flows/ai-recipe-generator";
import type { GenerateRecipeInput, GenerateRecipeOutput } from "@/ai/flows/ai-recipe-generator";

// ─── Konu Sınırlaması: Off-topic prompt'ları reddet ─────────────────────────
const FOOD_KEYWORDS = [
  'yemek', 'tarif', 'malzeme', 'pişir', 'ye', 'içecek', 'yap', 'tat', 'aç',
  'taze', 'et', 'tavuk', 'balık', 'sebze', 'meyve', 'pilav', 'çorba', 'tatlı',
  'hamur', 'fırın', 'izgara', 'salata', 'makarna', 'ekmek', 'çay', 'kahve',
  'kahvaltı', 'akşam', 'öğle', 'diyet', 'protein', 'sağlıklı', 'sos', 'baharat',
  'kıyma', 'unlu', 'börek', 'mantı', 'kebap', 'dolma', 'menemen', 'omlet',
  'pasta', 'kek', 'kurabiye', 'dondurma', 'meze', 'mezze', 'yoğurt', 'peynir',
  'süt', 'yumurta', 'soğan', 'sarımsak', 'domates', 'patates', 'havuç', 'biber',
  'unu', 'tuz', 'şeker', 'yağ', 'zeytinyağı', 'tereyağı', 'un', 'nişasta',
  'recipe', 'cook', 'food', 'ingredient', 'meal', 'eat', 'dish', 'bake',
  'var', 'lazım', 'nasıl', 'ne', 'hangi', 'kaç', 'tarif',
];

const BLOCKED_PATTERNS = [
  /kod\s*(yaz|oluştur|üret)/i,
  /python|javascript|typescript|java\b|c\+\+|html|css|sql/i,
  /siyaset|politika|seçim|parti|cumhurbaşkan/i,
  /matematik|geometri|cebir|türev|integral|denklem/i,
  /hava\s*durumu|sıcaklık\s*kaç\s*derece/i,
  /tarih\s*(anlat|anlat|öğret|söyle)/i,
  /kim\s*(bilim|tarih|siyaset)/i,
  /fiyat\s*ne\s*(kadar|olur)/i,
  /borsa|hisse|döviz|kripto|bitcoin/i,
  /film|dizi|müzik|şarkı|sanatçı/i,
  /spor\s*(skor|maç|golü)/i,
  /tel(e)?\s*(ni|num|numar)/i,
  /çevir(i)?\s*(yap|et)/i,
  /\bai\b.*\b(hakkında|nedir|anlat)/i,
  /şaka|espri|fıkra/i,
];

// Prompt'un yemekle ilgili olup olmadığını kontrol et
function validateRecipePrompt(prompt: string): { valid: boolean; error?: string } {
  const lower = prompt.toLowerCase().trim();

  // Çok kısa prompt'ları reddet
  if (lower.length < 3) {
    return { valid: false, error: 'Lütfen daha açıklayıcı bir şey yazın (ör: "Evde yumurta ve un var, ne yapabilirim?").' };
  }

  // Bariz off-topic kalıpları yakala
  for (const pattern of BLOCKED_PATTERNS) {
    if (pattern.test(lower)) {
      return {
        valid: false,
        error: 'Bu alan yalnızca yemek tarifleri ve alışveriş için kullanılabilir. Lütfen yemek veya malzeme yazın.',
      };
    }
  }

  // En az bir yemek anahtar kelimesi içermeli
  const hasFoodKeyword = FOOD_KEYWORDS.some(kw => lower.includes(kw));
  if (!hasFoodKeyword && lower.length > 50) {
    // Uzun ama gıda kelimesi yoksa — şüpheli
    return {
      valid: false,
      error: 'Lütfen yemek, malzeme veya tarif ile ilgili bir şeyler yazın.',
    };
  }

  return { valid: true };
}

export type GenerateRecipeActionResult =
  | { ok: true; recipe: GenerateRecipeOutput }
  | { ok: false; error: string };

export async function generateRecipeAction(input: GenerateRecipeInput): Promise<GenerateRecipeActionResult> {
  const validation = validateRecipePrompt(input.userPrompt);
  if (!validation.valid) {
    return {
      ok: false,
      error: validation.error ?? "Lütfen yemek veya malzeme ile ilgili bir ifade yazın.",
    };
  }

  try {
    const recipe = await generateRecipe(input);
    return { ok: true, recipe };
  } catch (error) {
    const message =
      error instanceof Error && error.message
        ? error.message
        : "Tarif üretilemedi. Lütfen tekrar deneyin.";
    return { ok: false, error: message };
  }
}
