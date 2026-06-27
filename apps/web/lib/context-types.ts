export interface ContextSegment {
  id: string;
  label: string;
  tokens: number;
  color: string;
}

export interface ContextUsageSnapshot {
  segments: ContextSegment[];
  totalTokens: number;
  baselineTokens: number;
  maxTokens: number;
  percentFull: number;
  model: string;
  modelName: string;
  routingMode: "auto" | "manual";
  maxContextMode: boolean;
}
