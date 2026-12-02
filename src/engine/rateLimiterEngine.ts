import type {
  LimiterEngineState,
  LimiterPolicy,
  RequestDecision,
  TimelineSample,
} from '../types/rateLimiter';

export const DEFAULT_POLICY: LimiterPolicy = {
  algorithm: 'TOKEN_BUCKET',
  bucketCapacity: 12,
  refillTokensPerSec: 3,
  windowSizeSec: 10,
  windowMaxRequests: 10,
  requestCost: 1,
};

export function createInitialLimiterState(policy: LimiterPolicy): LimiterEngineState {
  return {
    clockMs: 0,
    tokens: policy.bucketCapacity,
    slidingWindowTimestampsMs: [],
    totalAdmitted: 0,
    totalThrottled: 0,
    decisions: [],
    timeline: [
      {
        tickSec: 0,
        tokensAvailable: policy.bucketCapacity,
        admittedCount: 0,
        throttledCount: 0,
      },
    ],
  };
}

function refillBucket(
  currentTokens: number,
  elapsedMs: number,
  policy: LimiterPolicy
): number {
  const accrued = (elapsedMs / 1000) * policy.refillTokensPerSec;
  return Math.min(policy.bucketCapacity, currentTokens + accrued);
}

export function advanceClockAndEvaluate(
  state: LimiterEngineState,
  policy: LimiterPolicy,
  advanceMs: number,
  incomingRequests: Array<{ clientIp: string; route: string; cost?: number }>
): LimiterEngineState {
  const nextClockMs = state.clockMs + advanceMs;
  let tokens = refillBucket(state.tokens, advanceMs, policy);
  const windowMs = policy.windowSizeSec * 1000;
  let windowLog = state.slidingWindowTimestampsMs.filter(
    (ts) => nextClockMs - ts < windowMs
  );

  let totalAdmitted = state.totalAdmitted;
  let totalThrottled = state.totalThrottled;
  const newDecisions: RequestDecision[] = [];
  let batchAdmitted = 0;
  let batchThrottled = 0;

  incomingRequests.forEach((req, idx) => {
    const cost = req.cost ?? policy.requestCost;
    const reqId = (state.decisions[0]?.id ?? 0) + newDecisions.length + 1 + idx;

    if (policy.algorithm === 'TOKEN_BUCKET') {
      const allowed = tokens >= cost;
      if (allowed) {
        tokens -= cost;
        totalAdmitted += 1;
        batchAdmitted += 1;
      } else {
        totalThrottled += 1;
        batchThrottled += 1;
      }

      const deficit = Math.max(0, cost - tokens);
      const retryAfterSec = allowed
        ? 0
        : Math.max(1, Math.ceil(deficit / Math.max(0.1, policy.refillTokensPerSec)));
      const remaining = Math.floor(tokens);

      newDecisions.unshift({
        id: reqId,
        timestampMs: nextClockMs,
        clientIp: req.clientIp,
        route: req.route,
        cost,
        allowed,
        statusCode: allowed ? 200 : 429,
        remainingQuota: remaining,
        retryAfterSec,
        headers: {
          'X-RateLimit-Policy': `token-bucket; burst=${policy.bucketCapacity}; rate=${policy.refillTokensPerSec}/s`,
          'X-RateLimit-Limit': String(policy.bucketCapacity),
          'X-RateLimit-Remaining': String(remaining),
          ...(allowed ? {} : { 'Retry-After': String(retryAfterSec) }),
        },
      });
    } else {
      const allowed = windowLog.length < policy.windowMaxRequests;
      if (allowed) {
        windowLog = [...windowLog, nextClockMs];
        totalAdmitted += 1;
        batchAdmitted += 1;
      } else {
        totalThrottled += 1;
        batchThrottled += 1;
      }

      const oldestTs = windowLog[0] ?? nextClockMs;
      const retryAfterSec = allowed
        ? 0
        : Math.max(1, Math.ceil((oldestTs + windowMs - nextClockMs) / 1000));
      const remaining = Math.max(0, policy.windowMaxRequests - windowLog.length);

      newDecisions.unshift({
        id: reqId,
        timestampMs: nextClockMs,
        clientIp: req.clientIp,
        route: req.route,
        cost: 1,
        allowed,
        statusCode: allowed ? 200 : 429,
        remainingQuota: remaining,
        retryAfterSec,
        headers: {
          'X-RateLimit-Policy': `sliding-window; w=${policy.windowSizeSec}s; max=${policy.windowMaxRequests}`,
          'X-RateLimit-Limit': String(policy.windowMaxRequests),
          'X-RateLimit-Remaining': String(remaining),
          ...(allowed ? {} : { 'Retry-After': String(retryAfterSec) }),
        },
      });
    }
  });

  const sample: TimelineSample = {
    tickSec: Math.round((nextClockMs / 1000) * 10) / 10,
    tokensAvailable:
      policy.algorithm === 'TOKEN_BUCKET'
        ? Math.round(tokens * 10) / 10
        : Math.max(0, policy.windowMaxRequests - windowLog.length),
    admittedCount: batchAdmitted,
    throttledCount: batchThrottled,
  };

  return {
    clockMs: nextClockMs,
    tokens,
    slidingWindowTimestampsMs: windowLog,
    totalAdmitted,
    totalThrottled,
    decisions: [...newDecisions, ...state.decisions].slice(0, 35),
    timeline: [...state.timeline, sample].slice(-24),
  };
}
