import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Price } from './models.ts';
import { summarizeUsage, summarizeTurnUsage, type RawUsage } from './usage.ts';

const price: Price = {
  input: 2, cacheRead: 0.2, cacheWrite: 2.5, output: 10,
  longPrompt: { overTokens: 100_000, input: 4, cacheRead: 0.4, cacheWrite: 5, output: 20 },
};
const raw: RawUsage = {
  inputTokens: 1000,
  inputTokenDetails: { noCacheTokens: 100, cacheReadTokens: 600, cacheWriteTokens: 300 },
  outputTokens: 200,
  outputTokenDetails: { reasoningTokens: 50 },
};

function prompt({ noCache = 0, cacheRead = 0, cacheWrite = 0 }): RawUsage {
  return {
    inputTokens: noCache + cacheRead + cacheWrite,
    inputTokenDetails: { noCacheTokens: noCache, cacheReadTokens: cacheRead, cacheWriteTokens: cacheWrite },
    outputTokens: 1000,
    outputTokenDetails: { reasoningTokens: 0 },
  };
}

function assertCost(actual: number, expected: number) {
  assert.ok(Math.abs(actual - expected) < 1e-12, `expected $${expected}, got $${actual}`);
}

test('charges each input category once and reasoning as part of output', () => {
  assertCost(summarizeUsage(raw, price).costUsd, 0.00307);
});

test('derives uncached input only when the SDK does not report it', () => {
  const usage = summarizeUsage({ ...raw, inputTokenDetails: { ...raw.inputTokenDetails, noCacheTokens: undefined } }, price);
  assert.equal(usage.noCacheTokens, 100);
  assert.equal(summarizeUsage({ ...raw, inputTokenDetails: { ...raw.inputTokenDetails, noCacheTokens: 0 } }, price).noCacheTokens, 0);
});

test('a prompt over the limit pays the long-prompt rates for the whole call, and one at the limit does not', () => {
  assertCost(summarizeUsage(prompt({ noCache: 100_000 }), price).costUsd, 0.21);
  assertCost(summarizeUsage(prompt({ noCache: 100_001 }), price).costUsd, 0.420004);
});

test('cached tokens count toward the long-prompt limit', () => {
  assertCost(summarizeUsage(prompt({ noCache: 10_000, cacheRead: 60_000, cacheWrite: 30_000 }), price).costUsd, 0.117);
  assertCost(summarizeUsage(prompt({ noCache: 10_000, cacheRead: 60_000, cacheWrite: 40_000 }), price).costUsd, 0.284);
});

test('a model without long-prompt rates charges the same rates at any size', () => {
  const { longPrompt: _, ...flat } = price;
  assertCost(summarizeUsage(prompt({ noCache: 200_000 }), flat).costUsd, 0.41);
});

test('a turn costs the sum of its calls, even when their tokens together pass the long-prompt limit', () => {
  const call = summarizeUsage(prompt({ noCache: 60_000 }), price);
  const turn = summarizeTurnUsage({ ...prompt({ noCache: 120_000 }), outputTokens: 2000 }, [call, call]);
  assertCost(turn.costUsd, 0.26);
  assert.equal(turn.inputTokens, 120_000);
  assert.equal(turn.outputTokens, 2000);
  assert.equal(turn.steps, 2);
});
