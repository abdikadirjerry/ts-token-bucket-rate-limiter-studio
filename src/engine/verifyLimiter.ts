import {
  advanceClockAndEvaluate,
  createInitialLimiterState,
  DEFAULT_POLICY,
} from './rateLimiterEngine';
import { buildBurstBatch } from './trafficPresets';

const policy = { ...DEFAULT_POLICY, bucketCapacity: 5, refillTokensPerSec: 2 };
let state = createInitialLimiterState(policy);

// Fire 7 requests of cost 1 -> first 5 allowed (200), next 2 throttled (429)
state = advanceClockAndEvaluate(
  state,
  policy,
  0,
  buildBurstBatch(7, 'GET /v1/ledger/balance', 1)
);

if (state.totalAdmitted !== 5 || state.totalThrottled !== 2) {
  throw new Error(
    `Expected 5 admitted and 2 throttled, got ${state.totalAdmitted}/${state.totalThrottled}`
  );
}

// Advance clock by 1000ms -> refills 2 tokens
state = advanceClockAndEvaluate(state, policy, 1000, []);
if (Math.abs(state.tokens - 2) > 0.001) {
  throw new Error(`Expected 2 tokens after 1s refill, got ${state.tokens}`);
}

console.log('[PASS] VelvetGate token bucket depletion and refill invariants verified.');
