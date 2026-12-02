export type LimiterAlgorithm = 'TOKEN_BUCKET' | 'SLIDING_WINDOW_LOG';

export interface LimiterPolicy {
  algorithm: LimiterAlgorithm;
  bucketCapacity: number;
  refillTokensPerSec: number;
  windowSizeSec: number;
  windowMaxRequests: number;
  requestCost: number;
}

export interface RequestDecision {
  id: number;
  timestampMs: number;
  clientIp: string;
  route: string;
  cost: number;
  allowed: boolean;
  statusCode: 200 | 429;
  remainingQuota: number;
  retryAfterSec: number;
  headers: Record<string, string>;
}

export interface TimelineSample {
  tickSec: number;
  tokensAvailable: number;
  admittedCount: number;
  throttledCount: number;
}

export interface LimiterEngineState {
  clockMs: number;
  tokens: number;
  slidingWindowTimestampsMs: number[];
  totalAdmitted: number;
  totalThrottled: number;
  decisions: RequestDecision[];
  timeline: TimelineSample[];
}
