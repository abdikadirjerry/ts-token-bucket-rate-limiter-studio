import type { LimiterAlgorithm } from '../types/rateLimiter';

interface AlgorithmTradeoffCardProps {
  algorithm: LimiterAlgorithm;
}

export function AlgorithmTradeoffCard({ algorithm }: AlgorithmTradeoffCardProps) {
  return (
    <section className="rounded-xl border border-pink-950/90 bg-[#1a1017] px-5 py-3.5 text-xs">
      {algorithm === 'TOKEN_BUCKET' ? (
        <div className="flex flex-wrap items-center justify-between gap-2 font-mono">
          <span className="text-pink-300">
            <strong>Token Bucket:</strong> O(1) memory per key; permits controlled burst spikes up to capacity while bounding average sustained throughput.
          </span>
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-2 font-mono">
          <span className="text-cyan-300">
            <strong>Sliding-Window Log:</strong> Eliminates fixed-window boundary doubling spikes by tracking exact millisecond arrival timestamps.
          </span>
        </div>
      )}
    </section>
  );
}
