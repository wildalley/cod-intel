// Migrated verbatim from blog/tools-src/content/totenreich-claw-solver.html; runs after the markup mounts.
export function mount() {
(() => {
  const SIZE = 4;
  const CELL_COUNT = SIZE * SIZE;
  const COORDS = Array.from({length: CELL_COUNT}, (_, index) => {
    const row = Math.floor(index / SIZE);
    const col = index % SIZE;
    return `${String.fromCharCode(65 + row)}${col + 1}`;
  });
  const TARGET_PATTERNS = [
    [6, 3], [7, 2], [7, 1, 1], [7, 1], [8], [7]
  ];
  const EXAMPLE = [
    0, 1, 1, 0,
    0, 1, 1, 0,
    0, 0, 0, 0,
    0, 0, 0, 0
  ];

  const grid = document.getElementById('claw-grid');
  const result = document.getElementById('claw-result');
  const count = document.getElementById('claw-count');
  const status = document.getElementById('claw-status');
  const existing = Array(CELL_COUNT).fill(false);
  let suggestions = [];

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

  function cellButton(index) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'claw-cell';
    button.setAttribute('role', 'gridcell');
    button.dataset.index = index;
    button.setAttribute('aria-label', `${COORDS[index]} 空位`);
    button.addEventListener('click', () => {
      existing[index] = !existing[index];
      suggestions = [];
      renderGrid();
      showWaiting();
    });
    return button;
  }

  function renderGrid() {
    const suggested = new Map(suggestions.map((cell, index) => [cell, index + 1]));
    for (const button of grid.children) {
      const index = Number(button.dataset.index);
      button.className = 'claw-cell';
      button.textContent = '';
      if (existing[index]) {
        button.classList.add('existing');
        button.setAttribute('aria-label', `${COORDS[index]} 已有节点`);
        button.innerHTML = '<span class="claw-cell-mark">◆</span><span class="claw-cell-code"></span>';
      } else if (suggested.has(index)) {
        button.classList.add('suggested');
        button.setAttribute('aria-label', `${COORDS[index]} 建议放第 ${suggested.get(index)} 块铀`);
        button.innerHTML = `<span class="claw-cell-mark">${suggested.get(index)}</span><span class="claw-cell-code"></span>`;
      } else {
        button.setAttribute('aria-label', `${COORDS[index]} 空位`);
        button.innerHTML = '<span class="claw-cell-mark">·</span><span class="claw-cell-code"></span>';
      }
      button.querySelector('.claw-cell-code').textContent = COORDS[index];
    }
    const marked = existing.filter(Boolean).length;
    count.textContent = `${marked} 个`;
  }

  function showWaiting() {
    status.textContent = '等待布局';
    status.className = 'claw-status';
    result.innerHTML = '<div class="claw-result-icon">＋</div><p>布局已更新。点击“找可行摆法”重新计算。</p>';
  }

  function solve() {
    const emptyCells = existing.map((value, index) => value ? -1 : index).filter(index => index >= 0);
    if (emptyCells.length < 3) {
      suggestions = [];
      status.textContent = '节点过多';
      status.className = 'claw-status error';
      result.innerHTML = '<div class="claw-result-icon">!</div><p>至少要留出 3 个空位给三块铀。请检查是否把空孔误点成已有节点。</p>';
      renderGrid();
      return;
    }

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
    const chosen = solutions[0];
    suggestions = chosen ? chosen.placement : [];
    renderGrid();

    if (!chosen) {
      status.textContent = '本布局无解';
      status.className = 'claw-status error';
      result.innerHTML = `
        <div class="claw-result-icon">×</div>
        <h3>没有找到常见绿区摆法</h3>
        <p>请先确认：绿色格是机台<strong>已有节点</strong>，不是三块铀，也没有把空孔点反。</p>
        <div class="claw-no-solution">如果标记确认无误，失败后等下一回合再重新读一次布局；少数随机布局确实可能没有可行组合。</div>`;
      return;
    }

    status.textContent = `找到 ${solutions.length} 组`;
    status.className = 'claw-status success';
    const placements = chosen.placement.map(cell => COORDS[cell]);
    const alternatives = solutions.slice(1, 4).map(solution =>
      `<button type="button" class="claw-alt" data-placement="${solution.placement.join(',')}">${patternKey(solution.pattern)} · ${solution.placement.map(cell => COORDS[cell]).join(' / ')}</button>`
    ).join('');
    result.innerHTML = `
      <div class="claw-answer-banner"><span>推荐结构</span><strong>${patternKey(chosen.pattern)}</strong></div>
      <h3>三块铀放在：</h3>
      <div class="claw-placement-list">${placements.map((cell, index) => `<span><b>${index + 1}</b>${cell}</span>`).join('')}</div>
      <p class="claw-result-copy">回到机台，按蓝色 <strong>1 → 2 → 3</strong> 核对位置即可。建议结构优先级：<strong>6+3</strong>、<strong>7+2</strong>。</p>
      ${alternatives ? `<details class="claw-alternatives"><summary>查看其他可行摆法（${solutions.length - 1} 组）</summary><div>${alternatives}</div></details>` : ''}
    `;
    result.querySelectorAll('.claw-alt').forEach(button => {
      button.addEventListener('click', () => {
        suggestions = button.dataset.placement.split(',').map(Number);
        renderGrid();
      });
    });
  }

  function loadExample() {
    EXAMPLE.forEach((value, index) => { existing[index] = Boolean(value); });
    suggestions = [];
    renderGrid();
    showWaiting();
  }

  function reset() {
    existing.fill(false);
    suggestions = [];
    renderGrid();
    showWaiting();
  }

  for (let index = 0; index < CELL_COUNT; index += 1) grid.appendChild(cellButton(index));
  document.getElementById('claw-solve').addEventListener('click', solve);
  document.getElementById('claw-demo').addEventListener('click', loadExample);
  document.getElementById('claw-reset').addEventListener('click', reset);
  renderGrid();
})();
}
