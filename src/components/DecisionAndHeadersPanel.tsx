import type { RequestDecision } from '../types/rateLimiter';

interface DecisionAndHeadersPanelProps {
  decisions: RequestDecision[];
}

export function DecisionAndHeadersPanel({ decisions }: DecisionAndHeadersPanelProps) {
  const latestDecision = decisions[0] ?? null;

  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
      <section className="rounded-xl border border-pink-950/90 bg-[#1a1017] p-5 xl:col-span-7">
        <div className="mb-3 flex items-center justify-between border-b border-pink-950/90 pb-3">
          <h2 className="text-sm font-bold tracking-wide text-pink-50 uppercase">
            Gateway Admission &amp; HTTP 429 Decision Log
          </h2>
          <span className="font-mono text-xs text-slate-400">Latest {decisions.length} reqs</span>
        </div>

        <div className="max-h-60 overflow-y-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-pink-950 bg-[#0d070b] font-mono text-[11px] text-slate-400 uppercase">
                <th className="px-2.5 py-2">Time</th>
                <th className="px-2.5 py-2">Status</th>
                <th className="px-2.5 py-2">Endpoint</th>
                <th className="px-2.5 py-2">Cost</th>
                <th className="px-2.5 py-2">Rem</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-pink-950/60 font-mono">
              {decisions.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-6 text-center font-sans text-slate-500">
                    Click &ldquo;1 REQ&rdquo;, &ldquo;BURST ×5&rdquo;, or &ldquo;SPIKE ×12&rdquo; to evaluate gateway traffic.
                  </td>
                </tr>
              ) : (
                decisions.map((d) => (
                  <tr key={d.id} className="hover:bg-pink-950/30">
                    <td className="px-2.5 py-2 text-slate-400">
                      {(d.timestampMs / 1000).toFixed(1)}s
                    </td>
                    <td className="px-2.5 py-2">
                      <span
                        className={`rounded px-2 py-0.5 text-[10px] font-bold ${
                          d.allowed
                            ? 'bg-cyan-500/20 text-cyan-300'
                            : 'bg-rose-500/20 text-rose-300'
                        }`}
                      >
                        {d.statusCode} {d.allowed ? 'OK' : '429'}
                      </span>
                    </td>
                    <td className="px-2.5 py-2 text-pink-100">{d.route}</td>
                    <td className="px-2.5 py-2 text-yellow-300">{d.cost}</td>
                    <td className="px-2.5 py-2 text-slate-300">{d.remainingQuota}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-xl border border-pink-950/90 bg-[#1a1017] p-5 xl:col-span-5">
        <div className="mb-3 flex items-center justify-between border-b border-pink-950/90 pb-3">
          <h2 className="text-sm font-bold tracking-wide text-pink-50 uppercase">
            Emitted HTTP RateLimit Headers
          </h2>
          {latestDecision && (
            <span
              className={`font-mono text-xs font-bold ${
                latestDecision.allowed ? 'text-cyan-400' : 'text-rose-400'
              }`}
            >
              HTTP/1.1 {latestDecision.statusCode}
            </span>
          )}
        </div>

        <pre className="overflow-x-auto rounded-lg border border-pink-950 bg-[#0d070b] p-3.5 font-mono text-xs text-cyan-300">
          {latestDecision
            ? Object.entries(latestDecision.headers)
                .map(([k, v]) => `${k}: ${v}`)
                .join('\n')
            : 'X-RateLimit-Policy: token-bucket\nX-RateLimit-Remaining: 12'}
        </pre>
      </section>
    </div>
  );
}
