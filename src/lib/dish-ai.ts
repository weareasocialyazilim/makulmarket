import Anthropic from '@anthropic-ai/sdk';
import { jsonSchemaOutputFormat } from '@anthropic-ai/sdk/helpers/json-schema';
import { catalog } from '@/lib/makul';
import { draftPrompt, draftSchema } from '@/lib/makul/dish-draft';
import { callQwenJson } from '@/lib/qwen-client';

/*
 * Sağlayıcı AI_DISH_PROVIDER ile seçilir: "claude" ya da "qwen". Boşsa özellik kapalıdır.
 * Her çağrı para harcar; açmadan önce sağlayıcının panelinden aylık harcama sınırı koyun.
 */
export type DishProvider = 'claude' | 'qwen';

export function dishProvider(): DishProvider | null {
  const provider = process.env.AI_DISH_PROVIDER?.trim();
  if (provider === 'claude' && process.env.ANTHROPIC_API_KEY?.trim()) return provider;
  if (provider === 'qwen' && process.env.QWEN_API_KEY?.trim()) return provider;
  return null;
}

async function askClaude(name: string): Promise<unknown> {
  const client = new Anthropic({ timeout: 25_000, maxRetries: 0 });
  const response = await client.messages.create({
    model: process.env.AI_DISH_MODEL?.trim() || 'claude-opus-5-6',
    max_tokens: 4000,
    system: draftPrompt(catalog),
    messages: [{ role: 'user', content: `Yemek adı: ${name}` }],
    output_config: { effort: 'low', format: jsonSchemaOutputFormat(draftSchema(catalog)) },
  });
  if (response.stop_reason !== 'end_turn') throw new Error(`Taslak tamamlanmadı: ${response.stop_reason}`);
  const text = response.content.findLast((b) => b.type === 'text');
  return JSON.parse(text?.type === 'text' ? text.text : '');
}

async function askQwen(name: string): Promise<unknown> {
  const result = await callQwenJson({
    systemPrompt: `${draftPrompt(catalog)}\n\nYalnızca şu şemaya uyan JSON döndür:\n${JSON.stringify(draftSchema(catalog))}`,
    userPrompt: `Yemek adı: ${name}`,
    temperature: 0.2,
    timeoutMs: 12_000,
    tag: 'dish-draft',
  });
  if (!result.ok) throw new Error(`Qwen: ${result.errorType}`);
  return result.parsed;
}

export const askForDish = (provider: DishProvider, name: string) => (provider === 'claude' ? askClaude(name) : askQwen(name));
