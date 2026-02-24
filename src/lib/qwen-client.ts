type QwenCallOptions = {
  systemPrompt: string;
  userPrompt: string;
  temperature?: number;
  timeoutMs?: number;
  tag?: string;
};

type QwenCallResult =
  | { ok: true; parsed: any; model: string; rawContent: string }
  | { ok: false; errorType: string; errorMessage: string; status?: number };

function extractJsonObject(content: unknown): any {
  if (typeof content === 'object' && content !== null) return content;
  const raw = typeof content === 'string' ? content.trim() : '';
  if (!raw) return {};

  const cleaned = raw
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```$/i, '')
    .trim();

  try {
    return JSON.parse(cleaned);
  } catch {
    const start = cleaned.indexOf('{');
    const end = cleaned.lastIndexOf('}');
    if (start >= 0 && end > start) {
      try {
        return JSON.parse(cleaned.slice(start, end + 1));
      } catch {
        return {};
      }
    }
    return {};
  }
}

export function getQwenModelList() {
  const envList = (process.env.QWEN_MODELS || '')
    .split(',')
    .map((m) => m.trim())
    .filter(Boolean);
  const baseModel = (process.env.QWEN_MODEL || '').trim();
  return Array.from(
    new Set([
      ...envList,
      baseModel,
      'qwen3.5-plus',
      'qwen-plus-latest',
      'qwen-plus',
      'qwen-turbo',
    ].filter(Boolean))
  );
}

function classifyQwenError(status?: number, message = '') {
  const msg = message.toLowerCase();
  if (status === 401 || status === 403) return 'auth_or_permission';
  if (status === 429) return 'rate_limit';
  if (msg.includes('insufficient') || msg.includes('quota') || msg.includes('billing')) return 'quota_or_billing';
  if (msg.includes('model') && (msg.includes('not found') || msg.includes('invalid'))) return 'invalid_model';
  if (status && status >= 500) return 'provider_server';
  return 'unknown';
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function callQwenJson(options: QwenCallOptions): Promise<QwenCallResult> {
  const apiKey = (process.env.QWEN_API_KEY || '').trim();
  if (!apiKey) {
    return { ok: false, errorType: 'missing_api_key', errorMessage: 'QWEN_API_KEY is missing' };
  }

  const modelsToTry = getQwenModelList();
  const timeoutMs = options.timeoutMs ?? 11000;
  const retriesPerModel = 2;

  let lastErrorType = 'unknown';
  let lastErrorMessage = 'QWEN call failed';
  let lastStatus: number | undefined;

  for (const model of modelsToTry) {
    for (let attempt = 1; attempt <= retriesPerModel; attempt += 1) {
      const startedAt = Date.now();
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), timeoutMs);
      try {
        const response = await fetch('https://dashscope-intl.aliyuncs.com/compatible-mode/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model,
            messages: [
              { role: 'system', content: options.systemPrompt },
              { role: 'user', content: options.userPrompt },
            ],
            temperature: options.temperature ?? 0.4,
            response_format: { type: 'json_object' },
          }),
          signal: controller.signal,
        });

        clearTimeout(timeout);
        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
          lastStatus = response.status;
          const errMsg = String(data?.error?.message || data?.message || response.statusText || 'QWEN error');
          lastErrorType = classifyQwenError(response.status, errMsg);
          lastErrorMessage = errMsg;
          await logAiEvent({
            provider: 'qwen',
            tag: options.tag,
            model,
            success: false,
            error_type: lastErrorType,
            error_message: lastErrorMessage,
            status_code: response.status,
            latency_ms: Date.now() - startedAt,
          });
          if (response.status === 429 || response.status >= 500) {
            await sleep(250 * attempt);
            continue;
          }
          break;
        }

        const rawContent = String(data?.choices?.[0]?.message?.content || '').trim();
        if (!rawContent) {
          lastErrorType = 'empty_content';
          lastErrorMessage = 'QWEN returned empty content';
          await logAiEvent({
            provider: 'qwen',
            tag: options.tag,
            model,
            success: false,
            error_type: lastErrorType,
            error_message: lastErrorMessage,
            latency_ms: Date.now() - startedAt,
          });
          await sleep(150 * attempt);
          continue;
        }

        const parsed = extractJsonObject(rawContent);
        if (!parsed || (typeof parsed !== 'object' && !Array.isArray(parsed))) {
          lastErrorType = 'invalid_json';
          lastErrorMessage = 'QWEN returned invalid JSON payload';
          await logAiEvent({
            provider: 'qwen',
            tag: options.tag,
            model,
            success: false,
            error_type: lastErrorType,
            error_message: lastErrorMessage,
            latency_ms: Date.now() - startedAt,
          });
          await sleep(150 * attempt);
          continue;
        }

        await logAiEvent({
          provider: 'qwen',
          tag: options.tag,
          model,
          success: true,
          latency_ms: Date.now() - startedAt,
        });
        return { ok: true, parsed, model, rawContent };
      } catch (err) {
        clearTimeout(timeout);
        const message = err instanceof Error ? err.message : 'Unknown fetch error';
        lastErrorType = message.toLowerCase().includes('aborted') ? 'timeout' : 'network_or_runtime';
        lastErrorMessage = message;
        await logAiEvent({
          provider: 'qwen',
          tag: options.tag,
          model,
          success: false,
          error_type: lastErrorType,
          error_message: lastErrorMessage,
          latency_ms: Date.now() - startedAt,
        });
        await sleep(250 * attempt);
      }
    }
  }

  const tag = options.tag ? `[${options.tag}] ` : '';
  console.error(`${tag}QWEN failure`, { type: lastErrorType, status: lastStatus, message: lastErrorMessage });
  return { ok: false, errorType: lastErrorType, errorMessage: lastErrorMessage, status: lastStatus };
}
import { logAiEvent } from '@/lib/ai-observability';
