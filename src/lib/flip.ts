// 3×3 flip puzzle: pressing a cell toggles itself and its orthogonal
// neighbours; the goal is all zeros. Cells are numbered like a phone keypad
// laid out as a numpad (7 8 9 / 4 5 6 / 1 2 3), matching the original tool.
export const NEIGHBORS: Record<number, number[]> = {
  1: [1, 2, 4], 2: [1, 2, 3, 5], 3: [2, 3, 6],
  4: [1, 4, 5, 7], 5: [2, 4, 5, 6, 8], 6: [3, 5, 6, 9],
  7: [4, 7, 8], 8: [5, 7, 8, 9], 9: [6, 8, 9],
};
export const LAYOUT = [7, 8, 9, 4, 5, 6, 1, 2, 3];

/** state[1..9] are 0/1; returns the cells to press (order irrelevant), or null if unsolvable. */
export function solveFlip(state: number[]): number[] | null {
  let best: number[] | null = null;
  for (let mask = 0; mask < 512; mask += 1) {
    const cur = state.slice();
    const presses: number[] = [];
    for (let i = 1; i <= 9; i += 1) {
      if (!((mask >> (i - 1)) & 1)) continue;
      presses.push(i);
      for (const n of NEIGHBORS[i]!) cur[n] = cur[n]! ^ 1;
    }
    if (cur.slice(1).every(v => v === 0) && (!best || presses.length < best.length)) best = presses;
  }
  return best;
}

export function applyPress(state: number[], cell: number): number[] {
  const next = state.slice();
  for (const n of NEIGHBORS[cell]!) next[n] = next[n]! ^ 1;
  return next;
}
