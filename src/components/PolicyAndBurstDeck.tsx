import { useState } from 'react';
import { GATEWAY_ROUTES } from '../engine/trafficPresets';
import type { LimiterAlgorithm, LimiterPolicy } from '../types/rateLimiter';

interface PolicyAndBurstDeckProps {
  policy: LimiterPolicy;
  onUpdatePolicy: (patch: Partial<LimiterPolicy>) => void;
  onSendBurst: (count: number, route: string, cost: number) => void;
}

export function PolicyAndBurstDeck({
  policy,
  onUpdatePolicy,
  onSendBurst,
}: PolicyAndBurstDeckProps) {
  const [selectedRouteIdx, setSelectedRouteIdx] = useState<number>(0);
  const activeRoute = GATEWAY_ROUTES[selectedRouteIdx] ?? GATEWAY_ROUTES[0];

  return (
    <section className="flex flex-col gap-4 rounded-xl border border-pink-950/90 bg-[#1a1017] p-5">
      <div className="border-b border-pink-950/90 pb-3">
        <h2 className="text-sm font-bold tracking-wide text-pink-50 uppercase">
          Rate Limiter Policy &amp; Burst Generator
        </h2>
        <p className="text-xs text-slate-400">
          Switch algorithms, tune burst capacity, and fire weighted traffic spikes
        </p>
      </div>

      {/* Algorithm Switcher */}
      <div className="grid grid-cols-2 gap-2 rounded-lg border border-pink-950 bg-[#0d070b] p-1.5 font-mono text-xs">
        {(['TOKEN_BUCKET', 'SLIDING_WINDOW_LOG'] as LimiterAlgorithm[]).map((alg) => (
          <button
            key={alg}
            type="button"
            onClick={() => onUpdatePolicy({ algorithm: alg })}
            className={`rounded-md py-2 font-bold transition ${
              policy.algorithm === alg
                ? 'bg-pink-500 text-slate-950'
                : 'text-slate-400 hover:text-pink-200'
            }`}
          >
            {alg === 'TOKEN_BUCKET' ? 'Token Bucket' : 'Sliding Window'}
          </button>
        ))}
      </div>

      {/* Algorithm Parameters */}
      {policy.algorithm === 'TOKEN_BUCKET' ? (
        <div className="space-y-3 rounded-lg border border-pink-950 bg-[#0d070b] p-3.5 text-xs">
          <div>
            <div className="flex justify-between font-mono text-slate-300">
              <span>Bucket Burst Capacity</span>
              <span className="font-bold text-pink-400">{policy.bucketCapacity} tokens</span>
            </div>
            <input
              type="range"
              min={4}
              max={30}
              value={policy.bucketCapacity}
              onChange={(e) => onUpdatePolicy({ bucketCapacity: Number(e.target.value) })}
              className="mt-1.5 w-full accent-pink-500"
            />
          </div>

          <div>
            <div className="flex justify-between font-mono text-slate-300">
              <span>Token Drip Refill Rate</span>
              <span className="font-bold text-yellow-300">{policy.refillTokensPerSec} tok/s</span>
            </div>
            <input
              type="range"
              min={1}
              max={10}
              value={policy.refillTokensPerSec}
              onChange={(e) =>
                onUpdatePolicy({ refillTokensPerSec: Number(e.target.value) })
              }
              className="mt-1.5 w-full accent-yellow-400"
            />
          </div>
        </div>
      ) : (
        <div className="space-y-3 rounded-lg border border-pink-950 bg-[#0d070b] p-3.5 text-xs">
          <div>
            <div className="flex justify-between font-mono text-slate-300">
              <span>Max Requests per Window</span>
              <span className="font-bold text-pink-400">{policy.windowMaxRequests} reqs</span>
            </div>
            <input
              type="range"
              min={3}
              max={25}
              value={policy.windowMaxRequests}
              onChange={(e) =>
                onUpdatePolicy({ windowMaxRequests: Number(e.target.value) })
              }
              className="mt-1.5 w-full accent-pink-500"
            />
          </div>

          <div>
            <div className="flex justify-between font-mono text-slate-300">
              <span>Rolling Window Duration</span>
              <span className="font-bold text-cyan-300">{policy.windowSizeSec}s</span>
            </div>
            <input
              type="range"
              min={3}
              max={20}
              value={policy.windowSizeSec}
              onChange={(e) => onUpdatePolicy({ windowSizeSec: Number(e.target.value) })}
              className="mt-1.5 w-full accent-cyan-400"
            />
          </div>
        </div>
      )}

      {/* Weighted Endpoint Selector & Burst Controls */}
      <div className="space-y-2.5 rounded-lg border border-pink-950 bg-[#0d070b] p-3.5 text-xs">
        <label className="block font-semibold text-slate-400">
          Target API Endpoint &amp; Token Weight
        </label>
        <select
          value={selectedRouteIdx}
          onChange={(e) => setSelectedRouteIdx(Number(e.target.value))}
          className="w-full rounded-lg border border-pink-900 bg-[#1a1017] px-3 py-2 font-mono text-xs text-pink-100"
        >
          {GATEWAY_ROUTES.map((r, i) => (
            <option key={r.route} value={i}>
              {r.route} — {r.label}
            </option>
          ))}
        </select>

        <div className="grid grid-cols-3 gap-2 pt-1 font-mono">
          <button
            type="button"
            onClick={() => onSendBurst(1, activeRoute.route, activeRoute.cost)}
            className="rounded-lg bg-cyan-400 py-2 text-xs font-extrabold text-slate-950 hover:bg-cyan-300"
          >
            1 REQ
          </button>
          <button
            type="button"
            onClick={() => onSendBurst(5, activeRoute.route, activeRoute.cost)}
            className="rounded-lg bg-pink-500 py-2 text-xs font-extrabold text-slate-950 hover:bg-pink-400"
          >
            BURST ×5
          </button>
          <button
            type="button"
            onClick={() => onSendBurst(12, activeRoute.route, activeRoute.cost)}
            className="rounded-lg bg-rose-500 py-2 text-xs font-extrabold text-white hover:bg-rose-400"
          >
            SPIKE ×12
          </button>
        </div>
      </div>
    </section>
  );
}
