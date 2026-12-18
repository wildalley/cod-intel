const SIZE = 4;
const CELL_COUNT = SIZE * SIZE;
export const COORDS = Array.from({length: CELL_COUNT}, (_, index) => {
  const row = Math.floor(index / SIZE);
  const col = index % SIZE;
  return `${String.fromCharCode(65 + row)}${col + 1}`;
});
const TARGET_PATTERNS = [
  [6, 3], [7, 2], [7, 1, 1], [7, 1], [8], [7]
];
export const EXAMPLE = [
  0, 1, 1, 0,
  0, 1, 1, 0,
  0, 0, 0, 0,
  0, 0, 0, 0
];

function combinations(values, size) {
  const output = [];
  function visit(start, selected) {
    if (selected.length === size) {
      output.push(selected.slice());
      return;
    }
    const needed = size - selected.length;
    for (let index = start; index <= values.length - needed; index += 1) {
      selected.push(values[index]);
      visit(index + 1, selected);
      selected.pop();
    }
  }
  visit(0, []);
  return output;
}

function neighbours(index) {
  const row = Math.floor(index / SIZE);
  const col = index % SIZE;
  const output = [];
  if (row > 0) output.push(index - SIZE);
  if (row < SIZE - 1) output.push(index + SIZE);
  if (col > 0) output.push(index - 1);
  if (col < SIZE - 1) output.push(index + 1);
  return output;
}

function connectedGroups(occupied, uranium) {
  const visited = new Set();
  const groups = [];
  for (let start = 0; start < CELL_COUNT; start += 1) {
    if (!occupied.has(start) || visited.has(start)) continue;
    const queue = [start];
    const group = [];
    visited.add(start);
    while (queue.length) {
      const current = queue.shift();
      group.push(current);
      for (const next of neighbours(current)) {
        if (occupied.has(next) && !visited.has(next)) {
          visited.add(next);
          queue.push(next);
        }
      }
    }
    if (group.some(cell => uranium.has(cell))) groups.push(group);
  }
  return groups;
}

function sortedPattern(groups) {
  return groups.map(group => group.length).sort((a, b) => b - a);
}

function patternKey(pattern) {
  return pattern.join('+');
}

function patternRank(pattern) {
  const key = patternKey(pattern);
  const order = ['6+3', '7+2', '7+1+1', '7+1', '8', '7'];
  const rank = order.indexOf(key);
  return rank === -1 ? 99 : rank;
}

/** @param {boolean[]} existing */
export function solveClaw(existing) {
  const emptyCells = existing.map((value, index) => value ? -1 : index).filter(index => index >= 0);
  const solutions = [];
  for (const placement of combinations(emptyCells, 3)) {
    const occupied = new Set(existing.map((value, index) => value ? index : -1).filter(index => index >= 0));
    const uranium = new Set(placement);
    placement.forEach(cell => occupied.add(cell));
    const pattern = sortedPattern(connectedGroups(occupied, uranium));
    if (TARGET_PATTERNS.some(target => patternKey(target) === patternKey(pattern))) {
      solutions.push({placement, pattern});
    }
  }

  solutions.sort((a, b) => {
    const rank = patternRank(a.pattern) - patternRank(b.pattern);
    if (rank !== 0) return rank;
    return a.placement.join(',').localeCompare(b.placement.join(','));
  });
  return solutions;
}
