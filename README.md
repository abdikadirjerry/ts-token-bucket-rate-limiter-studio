# VelvetGate — Token Bucket & Sliding-Window Rate Limiter Studio (`ts-token-bucket-rate-limiter-studio`)

An interactive **API Gateway Rate Limiter, Weighted-Cost Burst Simulator, and HTTP 429 `Retry-After` Studio** built with **React, TypeScript (`verbatimModuleSyntax`), and Tailwind CSS**.

## Core Engineering Features
- **Dual Rate-Limiting Algorithms (`src/engine/rateLimiterEngine.ts`):** Switch live between an O(1) continuous-drip **Token Bucket** shaper and a millisecond-accurate **Sliding-Window Log** limiter.
- **Weighted Route Cost & Burst Spike Simulator (`src/components/PolicyAndBurstDeck.tsx`):** Fire lightweight reads (1 token), batch settlements (4 tokens), or CSV exports (6 tokens) in single or burst waves.
- **Live Reservoir Gauge & `X-RateLimit-*` Header Inspector:** Visualizes real-time token capacity, HTTP `200`/`429` admission logs, and computed `Retry-After` backoff headers.

## Running Locally
```bash
npm install
npm run dev
```
