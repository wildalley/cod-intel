/** How many copies the stash covers, and what one more copy is still missing. */
export function craftable(cost: Record<string, number>, stash: Record<string, number>) {
  const parts = Object.entries(cost).filter(([, need]) => need > 0);
  if (!parts.length) return { count: 0, missing: [] as [string, number][] };
  const count = Math.min(...parts.map(([name, need]) => Math.floor((stash[name] ?? 0) / need)));
  const missing = parts
    .map(([name, need]) => [name, need * (count + 1) - (stash[name] ?? 0)] as [string, number])
    .filter(([, n]) => n > 0);
  return { count, missing };
}
