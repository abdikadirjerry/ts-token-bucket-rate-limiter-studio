import type { LimiterEngineState, LimiterPolicy } from '../types/rateLimiter';

interface BucketReservoirCanvasProps {
  policy: LimiterPolicy;
  state: LimiterEngineState;
}

export function BucketReservoirCanvas({ policy, state }: BucketReservoirCanvasProps) {
  const maxCap =
    policy.algorithm === 'TOKEN_BUCKET' ? policy.bucketCapacity : policy.windowMaxRequests;
  const currentAvail =
    policy.algorithm === 'TOKEN_BUCKET'
      ? state.tokens
      : Math.max(0, policy.windowMaxRequests - state.slidingWindowTimestampsMs.length);

  const fillRatio = maxCap > 0 ? Math.min(1, Math.max(0, currentAvail / maxCap)) : 0;
  const tankHeight = 165;
  const liquidHeight = Math.round(tankHeight * fillRatio);
  const liquidY = 35 + (tankHeight - liquidHeight);

  return (
    <section className="rounded-xl border border-pink-950/90 bg-[#1a1017] p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-pink-950/90 pb-3">
        <div>
          <h2 className="text-sm font-bold tracking-wide text-pink-50 uppercase">
            Token Reservoir &amp; Quota Depletion Telemetry
          </h2>
          <p className="text-xs text-slate-400">
            Visualizes real-time bucket capacity, drip refill rate, and admitted vs. throttled bursts
          </p>
        </div>
        <span className="font-mono text-xs text-yellow-300">
          {policy.algorithm === 'TOKEN_BUCKET'
            ? `+${policy.refillTokensPerSec} tokens/sec drip`
            : `${policy.windowMaxRequests} reqs / ${policy.windowSizeSec}s window`}
        </span>
      </div>

      <div className="grid grid-cols-1 items-center gap-4 md:grid-cols-12">
        {/* SVG Reservoir Tank */}
        <div className="md:col-span-4">
          <svg
            viewBox="0 0 200 230"
            className="mx-auto w-full max-w-[190px] rounded-xl border border-pink-950 bg-[#0d070b]"
            role="img"
            aria-label="Token Bucket Reservoir Gauge"
          >
            {/* Refill Drip Pipe */}
            <rect x="92" y="6" width="16" height="24" rx="3" fill="#334155" />
            <circle cx="100" cy="31" r="4" fill="#facc15" />

            {/* Tank Walls */}
            <rect
              x="36"
              y="35"
              width="128"
              height={tankHeight}
              rx="10"
              fill="#140a11"
              stroke="#831843"
              strokeWidth="2.5"
            />

            {/* Liquid Fill */}
            {liquidHeight > 0 && (
              <rect
                x="39"
                y={liquidY}
                width="122"
                height={Math.max(4, liquidHeight - 2)}
                rx="7"
                fill={fillRatio > 0.25 ? '#ec4899' : '#f43f5e'}
                opacity="0.85"
              />
            )}

            {/* Capacity Readout */}
            <text
              x="100"
              y="116"
              textAnchor="middle"
              fill="#ffffff"
              fontSize="16"
              fontWeight="bold"
              fontFamily="monospace"
            >
              {Math.round(currentAvail * 10) / 10} / {maxCap}
            </text>
            <text
              x="100"
              y="134"
              textAnchor="middle"
              fill="#fbcfe8"
              fontSize="9.5"
              fontFamily="monospace"
            >
              {Math.round(fillRatio * 100)}% CAPACITY
            </text>
          </svg>
        </div>

        {/* Recent Tick Bars */}
        <div className="md:col-span-8">
          <div className="mb-2 flex items-center justify-between font-mono text-[11px] text-slate-400">
            <span>QUOTA HISTORY (RECENT 24 SAMPLES)</span>
            <span>
              <span className="text-cyan-400">■ 200 OK</span> /{' '}
              <span className="text-rose-400">■ 429 THROTTLED</span>
            </span>
          </div>

          <div className="flex h-44 items-end gap-1.5 rounded-xl border border-pink-950 bg-[#0d070b] p-3">
            {state.timeline.map((sample, idx) => {
              const heightPct = maxCap > 0 ? Math.min(100, (sample.tokensAvailable / maxCap) * 100) : 0;
              return (
                <div
                  key={`${sample.tickSec}-${idx}`}
                  className="flex h-full flex-1 flex-col items-center justify-end gap-1"
                  title={`t=${sample.tickSec}s | quota=${sample.tokensAvailable} | ok=${sample.admittedCount} | 429=${sample.throttledCount}`}
                >
                  {sample.throttledCount > 0 && (
                    <span className="h-2 w-2 rounded-full bg-rose-500" />
                  )}
                  <div
                    style={{ height: `${Math.max(6, heightPct)}%` }}
                    className="w-full rounded-t bg-gradient-to-t from-pink-600 to-cyan-400 transition-all"
                  />
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
