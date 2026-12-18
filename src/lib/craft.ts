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

/** Deduct stock once, after combining the costs of the whole station's queue. */
export function craftPlan(
  recipes: readonly { id: string; cost: Record<string, number> }[],
  plan: Record<string, number>,
  stock: Record<string, number>,
) {
  let quantity = 0;
  const totals: Record<string, number> = Object.create(null);
  for (const recipe of recipes) {
    const count = plan[recipe.id] ?? 0;
    if (!Number.isSafeInteger(count) || count <= 0) continue;
    quantity += count;
    for (const [name, need] of Object.entries(recipe.cost)) {
      totals[name] = (totals[name] ?? 0) + need * count;
    }
  }
  const shortfall = Object.entries(totals)
    .map(([name, need]) => [name, need - (stock[name] ?? 0)] as const)
    .filter(([, missing]) => missing > 0);
  return { quantity, totals, shortfall };
}
