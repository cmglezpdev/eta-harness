import { AppError } from "./errors.ts";

export const EFFORTS = ["none", "minimal", "low", "medium", "high", "xhigh", "max"] as const;
export type Effort = (typeof EFFORTS)[number];

export interface Rates {
  input: number;
  output: number;
  cacheRead: number;
  cacheWrite: number;
}

export interface Price extends Rates {
  longPrompt?: Rates & { overTokens: number };
}

export interface ModelInfo {
  id: string;
  label: string;
  efforts: Effort[];
  defaultEffort: Effort;
  price: Price;
  contextWindow: number;
}

export const MODELS: ModelInfo[] = [
  {
    id: "claude-sonnet-5-6",
    label: "Claude Sonnet 5.6",
    efforts: ["low", "medium", "high", "xhigh", "max"],
    defaultEffort: "low",
    price: { input: 2, output: 10, cacheRead: 0.1, cacheWrite: 2.5 },
    contextWindow: 1_000_000,
  },
  {
    id: "claude-haiku-5-5",
    label: "Claude Haiku 5.5",
    efforts: ["none", "low", "medium", "high", "xhigh", "max"],
    defaultEffort: "low",
    price: {
      input: 0.1, output: 0.5, cacheRead: 0.01, cacheWrite: 0.125,
      longPrompt: { overTokens: 100_000, input: 0.5, output: 2.5, cacheRead: 0.05, cacheWrite: 0.625 },
    },
    contextWindow: 1_000_000,
  },
  {
    id: "claude-opus-5-6",
    label: "Claude Opus 5.6",
    efforts: ["low", "medium", "high", "xhigh", "max"],
    defaultEffort: "low",
    price: { input: 4, output: 20, cacheRead: 0.2, cacheWrite: 5 },
    contextWindow: 1_000_000,
  },
];

export const DEFAULT_MODEL = MODELS[0]!;

export const TITLE_MODEL = findModel("claude-haiku-5-5")!;

export function findModel(id: string): ModelInfo | undefined {
  return MODELS.find((m) => m.id === id);
}

export function resolveModel(id: string, effort: Effort): ModelInfo {
  const model = findModel(id);
  if (!model) throw new AppError("invalid", `Unknown model: ${id}`);
  if (!model.efforts.includes(effort)) throw new AppError("invalid", `${model.label} doesn't support effort "${effort}"`);
  return model;
}
