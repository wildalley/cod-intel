// Migrated verbatim from blog/tools-src/content/cod-rex-infernus-pillar-solver.html; runs after the markup mounts.
export function mount() {
(() => {
  const RIDDLES = [
    { id: 'runner-moon', english: 'I drift to the runner that travels moons, who borrow from galaxies when stars stay true', simplified: '当群星恪守本真之时，我漂向漫游诸月的行者，那向浩瀚星河借取梦想之人。', traditional: '我飄向那個穿梭眾月的旅人、他在群星依舊指引時，向銀河借取力量。。。', targets: '漫游者→北 · 月亮→南 · 银河→东 · 太阳→西', counts: [3, 2, 1] },
    { id: 'runner-stars', english: 'I remember the runner that travels to stars, while moons and galaxies stay true', simplified: '当诸月和星辰恪守本真之时，我记得那个奔向浩瀚星河的行者。', traditional: null, targets: '漫游者→西 · 月亮→北 · 银河→南 · 太阳→东', counts: [0, 2, 3] },
    { id: 'stars-moon', english: 'I drift to stars that remember moons, who borrow the runner that travels the galaxy', simplified: '我漂向记得诸月的群星，它们是借取了浩瀚星河之力的漫游行者。', traditional: '我飄向曾與群月相伴的星辰，它們借用在銀河疾馳的旅人。', targets: '漫游者→南 · 太阳→北 · 月亮→东 · 银河→西', counts: [1, 2, 2] },
    { id: 'galaxy-moon', english: 'I remember galaxies that drift to moons, who borrow the runner that travels the stars', simplified: '我记得飘向诸月的浩瀚星河，它们是借取了群星之力的漫游行者。', traditional: null, targets: '银河→北 · 漫游者→西 · 月亮→东 · 太阳→南', counts: [2, 0, 2] }
  ];
  const list = document.getElementById('rex-pillar-riddles');
  const result = document.getElementById('rex-pillar-result');
  const status = document.getElementById('rex-pillar-status');

  function showAnswer(riddle) {
    list.querySelectorAll('.rex-pillar-riddle').forEach(button => button.classList.toggle('selected', button.dataset.id === riddle.id));
    status.textContent = '已匹配';
    status.className = 'rex-pillar-status success';
    result.className = 'rex-pillar-result-box';
    result.innerHTML = `<div class="rex-pillar-answer-grid"><div class="rex-pillar-answer"><span>左拉杆</span><strong>${riddle.counts[0]}</strong><small>拉 ${riddle.counts[0]} 次</small></div><div class="rex-pillar-answer"><span>中拉杆</span><strong>${riddle.counts[1]}</strong><small>拉 ${riddle.counts[1]} 次</small></div><div class="rex-pillar-answer"><span>右拉杆</span><strong>${riddle.counts[2]}</strong><small>拉 ${riddle.counts[2]} 次</small></div></div><div class="rex-pillar-matched"><strong>简体中文：</strong>${riddle.simplified}<br><strong>繁體中文：</strong>${riddle.traditional || '待实机核对'}<br><strong>对应英文：</strong>${riddle.english}<br><strong>符号方向：</strong>${riddle.targets}<br><strong>完成后：</strong>回中央柱拉确认杆，打开天花板秘密通道。</div>`;
  }

  function reset() {
    list.querySelectorAll('.rex-pillar-riddle').forEach(button => button.classList.remove('selected'));
    status.textContent = '等待选择';
    status.className = 'rex-pillar-status';
    result.className = 'rex-pillar-result-empty';
    result.innerHTML = '<div class="rex-pillar-result-icon">?</div><p>选择与你游戏画面一致的简体或繁體中文句子。</p>';
  }

  RIDDLES.forEach((riddle, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'rex-pillar-riddle';
    button.dataset.id = riddle.id;
    button.innerHTML = `<span class="rex-pillar-riddle-no">${index + 1}</span><span><strong>${riddle.simplified}</strong><small>繁體：${riddle.traditional || '待实机核对'}<br>对应英文：${riddle.english}</small></span>`;
    button.addEventListener('click', () => showAnswer(riddle));
    list.appendChild(button);
  });
  document.getElementById('rex-pillar-reset').addEventListener('click', reset);
})();
}
