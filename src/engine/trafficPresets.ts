export interface RouteProfile {
  route: string;
  cost: number;
  label: string;
}

export const GATEWAY_ROUTES: RouteProfile[] = [
  { route: 'GET /v1/ledger/balance', cost: 1, label: 'Lightweight Read (1 token)' },
  { route: 'POST /v1/settlements/batch', cost: 4, label: 'Heavy Mutation (4 tokens)' },
  { route: 'POST /v1/reports/export-csv', cost: 6, label: 'Expensive Export (6 tokens)' },
];

const CLIENT_IPS = ['198.51.100.14', '203.0.113.42', '192.0.2.88', '198.51.100.91'];

export function buildBurstBatch(
  count: number,
  route: string,
  cost: number
): Array<{ clientIp: string; route: string; cost: number }> {
  return Array.from({ length: count }, (_, idx) => ({
    clientIp: CLIENT_IPS[idx % CLIENT_IPS.length],
    route,
    cost,
  }));
}
