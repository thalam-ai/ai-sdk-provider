/**
 * @thalam/ai-sdk-provider
 *
 * Vercel AI SDK provider for thalam. — one OpenAI-compatible endpoint
 * for every leading AI model (text, image, video).
 *
 * Wraps `@ai-sdk/openai-compatible` and points it at `https://api.thalam.ai/v1`.
 *
 * Usage:
 *   import { thalam } from '@thalam/ai-sdk-provider';
 *   import { generateText } from 'ai';
 *
 *   const { text } = await generateText({
 *     model: thalam('deepseek/deepseek-v3.2'),
 *     prompt: 'Hello',
 *   });
 *
 * Configuration:
 *   THALAM_API_KEY — env var read by default
 *   apiKey         — pass to createThalam() to override
 *   baseURL        — pass to createThalam() if you're using a self-hosted gateway
 */

import {
  createOpenAICompatible,
  type OpenAICompatibleProvider,
  type OpenAICompatibleProviderSettings,
} from '@ai-sdk/openai-compatible';

const DEFAULT_BASE_URL = 'https://api.thalam.ai/v1';
const DEFAULT_NAME = 'thalam';

/**
 * Options accepted by `createThalam`. All optional — defaults pick up
 * the API key from `process.env.THALAM_API_KEY`.
 */
export interface ThalamProviderSettings
  extends Omit<OpenAICompatibleProviderSettings, 'baseURL' | 'apiKey' | 'name'> {
  /** API key. Defaults to `process.env.THALAM_API_KEY`. */
  apiKey?: string;
  /** Override base URL (use for self-hosted / staging only). */
  baseURL?: string;
  /** Provider name shown in error messages. Default: 'thalam'. */
  name?: string;
}

/**
 * Common thalam. model IDs surfaced as constants for editor auto-complete.
 * You can still pass any string ID — this is just a hint list. Visit
 * https://www.thalam.ai/models for the live catalog or call `GET /v1/models`.
 */
export const ThalamChatModelIds = {
  // DeepSeek
  deepseekV4Pro: 'deepseek/deepseek-v4-pro',
  deepseekV4Flash: 'deepseek/deepseek-v4-flash',
  deepseekV3_2: 'deepseek/deepseek-v3.2',
  deepseekV3_1Terminus: 'deepseek/deepseek-v3.1-terminus',
  deepseekR1_0528: 'deepseek/deepseek-r1-0528',
  // Qwen
  qwen3Max: 'qwen/qwen3-max',
  qwen3_5_397B: 'qwen/qwen3.5-397b-a17b',
  qwen3_5_122B: 'qwen/qwen3.5-122b-a10b',
  qwen3Coder480B: 'qwen/qwen3-coder-480b-a35b-instruct',
  qwen3Coder30B: 'qwen/qwen3-coder-30b-a3b-instruct',
  qwen3CoderNext: 'qwen/qwen3-coder-next',
  // GLM
  glm5: 'zhipu/glm-5',
  glm5_1: 'zhipu/glm-5.1',
  glm4_6V: 'zhipu/glm-4.6v',
  // Kimi
  kimiK2Thinking: 'moonshotai/kimi-k2-thinking',
  kimiK2_5: 'moonshotai/kimi-k2.5',
  // MiniMax
  miniMaxM2_7: 'minimax/minimax-m2.7',
  miniMaxM2_5: 'minimax/minimax-m2.5',
  // OpenAI
  gpt5_4: 'openai/gpt-5.4',
  gpt5Mini: 'openai/gpt-5-mini',
  gptOss120B: 'openai/gpt-oss-120b',
  // Anthropic
  claudeOpus4_8: 'anthropic/claude-opus-4.8',
  claudeOpus4_7: 'anthropic/claude-opus-4.7',
  claudeSonnet4_6: 'anthropic/claude-sonnet-4.6',
  // xAI
  grok4: 'xai/grok-4',
  // Llama
  llama3_3_70B: 'meta-llama/llama-3.3-70b-instruct',
  llama4Maverick: 'meta-llama/llama-4-maverick-17b-128e-instruct-fp8',
  llama4Scout: 'meta-llama/llama-4-scout-17b-16e-instruct',
  // Mistral
  mistralNemo: 'mistralai/mistral-nemo',
  // Google
  gemma4_31B: 'google/gemma-4-31b-it',
} as const;

export type ThalamChatModelId =
  | (typeof ThalamChatModelIds)[keyof typeof ThalamChatModelIds]
  | (string & {});

/**
 * Create a thalam. provider instance.
 *
 * @example
 *   import { createThalam } from '@thalam/ai-sdk-provider';
 *   const thalam = createThalam({ apiKey: 'tl-...' });
 *   const model = thalam('deepseek/deepseek-v3.2');
 *
 * @example
 *   // Using the default export (reads THALAM_API_KEY from env)
 *   import { thalam } from '@thalam/ai-sdk-provider';
 *   const model = thalam('qwen/qwen3-max');
 */
export function createThalam(
  options: ThalamProviderSettings = {},
): OpenAICompatibleProvider<ThalamChatModelId, string, string, string> {
  // Resolve the API key from the explicit option, falling back to the
  // THALAM_API_KEY env var. Resolved lazily (no throw) so that importing the
  // package — and evaluating the default `thalam` instance below — never
  // crashes when the env var is absent. `@ai-sdk/openai-compatible` adds the
  // `Authorization: Bearer <apiKey>` header itself; a missing key surfaces as a
  // 401 at request time rather than at import.
  const apiKey =
    options.apiKey ??
    (typeof process !== 'undefined' ? process.env?.THALAM_API_KEY : undefined);

  return createOpenAICompatible<ThalamChatModelId, string, string, string>({
    name: options.name ?? DEFAULT_NAME,
    baseURL: options.baseURL ?? DEFAULT_BASE_URL,
    apiKey,
    headers: {
      ...(options.headers ?? {}),
      'X-Thalam-Provider-SDK': '@thalam/ai-sdk-provider',
    },
    queryParams: options.queryParams,
    fetch: options.fetch,
  });
}

/**
 * Default provider instance. Reads `THALAM_API_KEY` from the environment.
 *
 * @example
 *   import { thalam } from '@thalam/ai-sdk-provider';
 *   import { generateText } from 'ai';
 *
 *   const { text } = await generateText({
 *     model: thalam('deepseek/deepseek-v3.2'),
 *     prompt: 'Explain quantum entanglement in 2 sentences.',
 *   });
 */
export const thalam = createThalam();
