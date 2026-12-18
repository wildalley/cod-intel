export type Threat = 'Low' | 'Medium' | 'High' | 'Critical' | 'Extreme';

export const THREAT: Record<Threat, { rank: number }> = {
  Low: { rank: 1 },
  Medium: { rank: 2 },
  High: { rank: 3 },
  Critical: { rank: 4 },
  Extreme: { rank: 5 },
};
