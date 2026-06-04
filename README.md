# @thalam/ai-sdk-provider

[Vercel AI SDK](https://ai-sdk.dev) provider for **thalam.** — one OpenAI-compatible endpoint for every leading AI model.

Built in the UAE. Text, image, and video models from a single endpoint, with per-key spend caps and audit logs as a built-in governance layer.

- **One endpoint** — DeepSeek, Qwen, Kimi, GLM, MiniMax, Claude, GPT, Llama, Grok, Mistral and more
- **Drop-in OpenAI compatibility** — every Vercel AI SDK feature works unchanged
- **Pay per token** — no subscription, no minimums
- **AED or USD invoicing** on Enterprise contracts

## Install

```bash
npm install @thalam/ai-sdk-provider ai
# or: pnpm add @thalam/ai-sdk-provider ai
# or: yarn add @thalam/ai-sdk-provider ai
```

Sign up at [thalam.ai](https://www.thalam.ai) — new accounts get **$1 in starter credit** to test, then pay as you go.

## Quickstart

```ts
import { thalam } from '@thalam/ai-sdk-provider';
import { generateText } from 'ai';

const { text } = await generateText({
  model: thalam('deepseek/deepseek-v3.2'),
  prompt: 'Explain quantum entanglement in 2 sentences.',
});

console.log(text);
```

Set `THALAM_API_KEY` in your environment, or pass `apiKey` explicitly:

```ts
import { createThalam } from '@thalam/ai-sdk-provider';

const thalam = createThalam({
  apiKey: process.env.THALAM_API_KEY,
});
```

## Streaming

```ts
import { thalam } from '@thalam/ai-sdk-provider';
import { streamText } from 'ai';

const result = streamText({
  model: thalam('qwen/qwen3-max'),
  prompt: 'Write a haiku about Dubai.',
});

for await (const chunk of result.textStream) {
  process.stdout.write(chunk);
}
```

## Tool calling

```ts
import { thalam } from '@thalam/ai-sdk-provider';
import { generateText, tool } from 'ai';
import { z } from 'zod';

const { text } = await generateText({
  model: thalam('deepseek/deepseek-v4-pro'),
  tools: {
    weather: tool({
      description: 'Get the weather in a city',
      parameters: z.object({ city: z.string() }),
      execute: async ({ city }) => ({ temp: 32, unit: 'C', city }),
    }),
  },
  prompt: 'What is the weather in Dubai?',
});
```

## Structured outputs (with Zod)

```ts
import { thalam } from '@thalam/ai-sdk-provider';
import { generateObject } from 'ai';
import { z } from 'zod';

const { object } = await generateObject({
  model: thalam('deepseek/deepseek-v3.2'),
  schema: z.object({
    title: z.string(),
    tags: z.array(z.string()),
  }),
  prompt: 'Generate metadata for a blog post about MENA fintech.',
});
```

## Available models

The full live catalog is at [thalam.ai/models](https://www.thalam.ai/models) or via:

```ts
const res = await fetch('https://api.thalam.ai/v1/models', {
  headers: { Authorization: `Bearer ${process.env.THALAM_API_KEY}` },
});
const { data } = await res.json();
```

Common text-model IDs (exported as constants for editor auto-complete):

| Constant                  | ID                                            |
|---------------------------|-----------------------------------------------|
| `deepseekV4Pro`           | `deepseek/deepseek-v4-pro`                    |
| `deepseekV4Flash`         | `deepseek/deepseek-v4-flash`                  |
| `deepseekV3_2`            | `deepseek/deepseek-v3.2`                      |
| `deepseekR1_0528`         | `deepseek/deepseek-r1-0528`                   |
| `qwen3Max`                | `qwen/qwen3-max`                              |
| `qwen3_5_397B`            | `qwen/qwen3.5-397b-a17b`                      |
| `qwen3Coder480B`          | `qwen/qwen3-coder-480b-a35b-instruct`         |
| `glm5_1`                  | `zhipu/glm-5.1`                               |
| `kimiK2Thinking`          | `moonshotai/kimi-k2-thinking`                 |
| `kimiK2_5`                | `moonshotai/kimi-k2.5`                        |
| `claudeOpus4_8`           | `anthropic/claude-opus-4.8`                   |
| `claudeOpus4_7`           | `anthropic/claude-opus-4.7`                   |
| `claudeSonnet4_6`         | `anthropic/claude-sonnet-4.6`                 |
| `gpt5_4`                  | `openai/gpt-5.4`                              |
| `grok4`                   | `xai/grok-4`                                  |
| `llama3_3_70B`            | `meta-llama/llama-3.3-70b-instruct`           |

```ts
import { thalam, ThalamChatModelIds } from '@thalam/ai-sdk-provider';

const model = thalam(ThalamChatModelIds.deepseekV4Pro);
```

## Configuration

```ts
import { createThalam } from '@thalam/ai-sdk-provider';

const thalam = createThalam({
  apiKey: process.env.THALAM_API_KEY,        // default: env THALAM_API_KEY
  baseURL: 'https://api.thalam.ai/v1',        // default
  name: 'thalam',                             // shown in error messages
  headers: { 'X-Custom': '...' },             // optional extra headers
  fetch: globalThis.fetch,                    // override (for testing)
});
```

## Links

- [thalam.ai](https://www.thalam.ai)
- [Documentation](https://www.thalam.ai/docs)
- [Model catalog](https://www.thalam.ai/models)
- [Pricing](https://www.thalam.ai/pricing)
- [Vercel AI SDK](https://ai-sdk.dev)

## License

Apache-2.0
