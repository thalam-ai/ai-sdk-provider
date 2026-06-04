// Smoke test for @thalam/ai-sdk-provider against the live API.
//
// Run with:
//   THALAM_API_KEY=tl-... node tests/smoke.test.mjs
//
// Exits 0 on success, 1 on failure. Designed for local + CI verification.

import { createThalam, ThalamChatModelIds } from '../dist/index.js';
import { generateText, streamText } from 'ai';

const apiKey = process.env.THALAM_API_KEY;
if (!apiKey) {
  console.error('FAIL: THALAM_API_KEY env var not set');
  process.exit(1);
}

const thalam = createThalam({ apiKey });

let passed = 0;
let failed = 0;

async function runTest(name, fn) {
  process.stdout.write(`  • ${name} ... `);
  try {
    await fn();
    console.log('PASS');
    passed++;
  } catch (err) {
    console.log('FAIL');
    console.error(`    ${err.message}`);
    failed++;
  }
}

console.log('Running smoke tests against api.thalam.ai...\n');

await runTest('basic generateText (deepseek-v3.2)', async () => {
  const { text } = await generateText({
    model: thalam(ThalamChatModelIds.deepseekV3_2),
    prompt: 'Reply with exactly the word "OK" and nothing else.',
    maxOutputTokens: 5,
    temperature: 0,
  });
  if (!text.toUpperCase().includes('OK')) {
    throw new Error(`Expected response to contain "OK", got: ${JSON.stringify(text)}`);
  }
});

await runTest('streamText (deepseek-v3.2)', async () => {
  const result = streamText({
    model: thalam(ThalamChatModelIds.deepseekV3_2),
    prompt: 'Count 1, 2, 3 separated by spaces. No other text.',
    maxOutputTokens: 15,
    temperature: 0,
  });
  let chunks = 0;
  let full = '';
  for await (const c of result.textStream) {
    chunks++;
    full += c;
  }
  if (chunks < 1) throw new Error('No stream chunks received');
  if (!/1.*2.*3/.test(full)) throw new Error(`Stream content unexpected: ${full}`);
});

await runTest('arbitrary model ID accepted (qwen3-max)', async () => {
  const { text } = await generateText({
    model: thalam('qwen/qwen3-max'),
    prompt: 'Reply with one word: yes',
    maxOutputTokens: 5,
    temperature: 0,
  });
  if (!text.toLowerCase().includes('yes')) {
    throw new Error(`Expected "yes", got: ${JSON.stringify(text)}`);
  }
});

console.log(`\nResult: ${passed} passed, ${failed} failed`);
process.exit(failed > 0 ? 1 : 0);
