import type { LimiterEngineState, LimiterPolicy } from '../types/rateLimiter';

interface TopGatewayHeaderProps {
  policy: LimiterPolicy;
  state: LimiterEngineState;
  autoRefill: boolean;
  onToggleAutoRefill: () => void;
  onRefillTick: () => void;
  onReset: () => void;
}

export function TopGatewayHeader({
  policy,
  state,
  autoRefill,
  onToggleAutoRefill,
  onRefillTick,
  onReset,
}: TopGatewayHeaderProps) {
  const totalReqs = state.totalAdmitted + state.totalThrottled;
  const throttleRatePct =
    totalReqs > 0 ? Math.round((state.totalThrottled / totalReqs) * 1000) / 10 : 0;

  const availableDisplay =
    policy.algorithm === 'TOKEN_BUCKET'
      ? `${(Math.round(state.tokens * 10) / 10).toFixed(1)} / ${policy.bucketCapacity}`
      : `${Math.max(0, policy.windowMaxRequests - state.slidingWindowTimestampsMs.length)} / ${policy.windowMaxRequests}`;

  return (
    <header className="border-b border-pink-950/80 bg-[#080407] px-6 py-4">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <span className="font-mono text-lg font-extrabold tracking-wider text-pink-50">
              VELVET<span className="text-pink-500">GATE</span>
            </span>
            <span className="rounded border border-pink-500/50 bg-pink-500/15 px-2.5 py-0.5 font-mono text-xs font-bold text-pink-300">
              {policy.algorithm === 'TOKEN_BUCKET'
                ? 'TOKEN BUCKET SHAPER'
                : 'SLIDING-WINDOW LOG'}
            </span>
          </div>
          <p className="mt-0.5 text-xs text-slate-400">
            API Gateway Rate Limiter, Weighted Cost Burst Simulator &amp; HTTP 429 Header Inspector
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onToggleAutoRefill}
            className={`rounded-lg px-3.5 py-2 font-mono text-xs font-extrabold transition ${
              autoRefill
                ? 'bg-pink-500 text-slate-950 hover:bg-pink-400'
                : 'border border-pink-900 bg-[#1a1017] text-pink-200 hover:border-pink-400'
            }`}
          >
            {autoRefill ? 'PAUSE CLOCK' : 'LIVE CLOCK (1s)'}
          </button>

          <button
            type="button"
            onClick={onRefillTick}
            className="rounded-lg border border-yellow-500/50 bg-yellow-500/15 px-3.5 py-2 font-mono text-xs font-bold text-yellow-300 hover:bg-yellow-500/25"
          >
            ADVANCE +1s REFILL
          </button>

          <button
            type="button"
            onClick={onReset}
            className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 font-mono text-xs text-slate-300 hover:border-slate-500"
          >
            RESET BUCKET
          </button>
        </div>
      </div>

      <div className="mx-auto mt-4 grid max-w-7xl grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-pink-950/90 bg-[#1a1017] p-3.5">
          <div className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
            Available Burst Quota
          </div>
          <div className="mt-1 font-mono text-2xl font-extrabold text-pink-400">
            {availableDisplay}
          </div>
        </div>

        <div className="rounded-xl border border-pink-950/90 bg-[#1a1017] p-3.5">
          <div className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
            Admitted (HTTP 200 OK)
          </div>
          <div className="mt-1 font-mono text-2xl font-extrabold text-cyan-400">
            {state.totalAdmitted} reqs
          </div>
        </div>

        <div className="rounded-xl border border-pink-950/90 bg-[#1a1017] p-3.5">
          <div className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
            Throttled (HTTP 429)
          </div>
          <div className="mt-1 font-mono text-2xl font-extrabold text-rose-400">
            {state.totalThrottled}{' '}
            <span className="text-xs font-normal text-slate-400">({throttleRatePct}%)</span>
          </div>
        </div>

        <div className="rounded-xl border border-pink-950/90 bg-[#1a1017] p-3.5">
          <div className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
            Gateway Logical Clock
          </div>
          <div className="mt-1 font-mono text-2xl font-extrabold text-yellow-300">
            {(state.clockMs / 1000).toFixed(1)}s
          </div>
        </div>
      </div>
    </header>
  );
}
