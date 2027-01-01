import type { FinishReason } from "ai";
import type { Price } from "./models.ts";

export interface TurnUsage {
  inputTokens: number;
  noCacheTokens: number;
  cacheReadTokens: number;
  cacheWriteTokens: number;
  outputTokens: number;
  reasoningTokens: number;
  costUsd: number;
  steps: number;
}

export type StepUsage = { finishReason: FinishReason; usage: TurnUsage };

export interface RawUsage {
  inputTokens: number | undefined;
  inputTokenDetails: {
    noCacheTokens: number | undefined;
    cacheReadTokens: number | undefined;
    cacheWriteTokens: number | undefined;
  };
  outputTokens: number | undefined;
  outputTokenDetails: { reasoningTokens: number | undefined };
}

const perToken = (usdPerMillion: number) => usdPerMillion / 1_000_000;

function countTokens(raw: RawUsage) {
  const inputTokens = raw.inputTokens ?? 0;
  const cacheReadTokens = raw.inputTokenDetails.cacheReadTokens ?? 0;
  const cacheWriteTokens = raw.inputTokenDetails.cacheWriteTokens ?? 0;
  return {
    inputTokens,
    noCacheTokens:
      raw.inputTokenDetails.noCacheTokens ?? Math.max(0, inputTokens - cacheReadTokens - cacheWriteTokens),
    cacheReadTokens,
    cacheWriteTokens,
    outputTokens: raw.outputTokens ?? 0,
    reasoningTokens: raw.outputTokenDetails.reasoningTokens ?? 0,
  };
}

export function summarizeUsage(raw: RawUsage, { longPrompt, ...base }: Price): TurnUsage {
  const tokens = countTokens(raw);
  const rates = longPrompt && tokens.inputTokens > longPrompt.overTokens ? longPrompt : base;
  return {
    ...tokens,
    costUsd:
      tokens.noCacheTokens * perToken(rates.input) +
      tokens.cacheReadTokens * perToken(rates.cacheRead) +
      tokens.cacheWriteTokens * perToken(rates.cacheWrite) +
      tokens.outputTokens * perToken(rates.output),
    steps: 1,
  };
}

export function summarizeTurnUsage(raw: RawUsage, steps: TurnUsage[]): TurnUsage {
  return {
    ...countTokens(raw),
    costUsd: steps.reduce((total, step) => total + step.costUsd, 0),
    steps: steps.length,
  };
}
