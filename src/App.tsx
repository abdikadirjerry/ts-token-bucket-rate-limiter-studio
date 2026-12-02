import { useEffect, useState } from 'react';
import { AlgorithmTradeoffCard } from './components/AlgorithmTradeoffCard';
import { BucketReservoirCanvas } from './components/BucketReservoirCanvas';
import { DecisionAndHeadersPanel } from './components/DecisionAndHeadersPanel';
import { PolicyAndBurstDeck } from './components/PolicyAndBurstDeck';
import { TopGatewayHeader } from './components/TopGatewayHeader';
import {
  advanceClockAndEvaluate,
  createInitialLimiterState,
  DEFAULT_POLICY,
} from './engine/rateLimiterEngine';
import { buildBurstBatch } from './engine/trafficPresets';
import type { LimiterEngineState, LimiterPolicy } from './types/rateLimiter';

export function App() {
  const [policy, setPolicy] = useState<LimiterPolicy>(() => ({ ...DEFAULT_POLICY }));
  const [state, setState] = useState<LimiterEngineState>(() =>
    createInitialLimiterState(DEFAULT_POLICY)
  );
  const [autoRefill, setAutoRefill] = useState<boolean>(false);

  useEffect(() => {
    if (!autoRefill) return;
    const timer = window.setInterval(() => {
      setState((prev) => advanceClockAndEvaluate(prev, policy, 1000, []));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [autoRefill, policy]);

  const handleUpdatePolicy = (patch: Partial<LimiterPolicy>) => {
    const nextPolicy = { ...policy, ...patch };
    setPolicy(nextPolicy);
    setState(createInitialLimiterState(nextPolicy));
  };

  const handleSendBurst = (count: number, route: string, cost: number) => {
    const batch = buildBurstBatch(count, route, cost);
    setState((prev) => advanceClockAndEvaluate(prev, policy, 0, batch));
  };

  return (
    <div className="min-h-screen bg-[#0d070b] text-pink-50">
      <TopGatewayHeader
        policy={policy}
        state={state}
        autoRefill={autoRefill}
        onToggleAutoRefill={() => setAutoRefill((v) => !v)}
        onRefillTick={() =>
          setState((prev) => advanceClockAndEvaluate(prev, policy, 1000, []))
        }
        onReset={() => {
          setAutoRefill(false);
          setState(createInitialLimiterState(policy));
        }}
      />

      <main className="mx-auto grid max-w-7xl grid-cols-1 gap-5 px-6 py-6 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <PolicyAndBurstDeck
            policy={policy}
            onUpdatePolicy={handleUpdatePolicy}
            onSendBurst={handleSendBurst}
          />
        </div>

        <div className="flex flex-col gap-5 lg:col-span-8">
          <AlgorithmTradeoffCard algorithm={policy.algorithm} />
          <BucketReservoirCanvas policy={policy} state={state} />
          <DecisionAndHeadersPanel decisions={state.decisions} />
        </div>
      </main>
    </div>
  );
}

export default App;
