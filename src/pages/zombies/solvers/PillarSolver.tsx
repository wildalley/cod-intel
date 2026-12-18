import { useState } from 'react';
import { Button } from '../../../components/ui/button';
import { RIDDLES } from './pillar';

export default function PillarSolver() {
  const [current,choose] = useState<typeof RIDDLES[number] | null>(null);
  return <div className="legacy">
    <div className="rex-pillar-tool container">


      <header className="rex-pillar-hero">
        <div className="rex-pillar-eyebrow">炼狱雷克斯 · 德拉瓦卡神殿</div>
        <h1>德拉瓦卡石柱谜语求解器</h1>
        <p>对照本局简体或繁體中文谜语选择句子，工具给出左、中、右三个操作拉杆的次数，并显示对应英文。</p>
        <p className="rex-pillar-help">简体句子与答案依据用户提供的攻略视频截图整理；繁體已按实机截图补充两句，另外两句待核对。部分中文措辞与英文不同，请按整句匹配。</p>
      </header>

      <div className="rex-pillar-layout">
        <section className="rex-pillar-card" aria-labelledby="rex-pillar-input-title">
          <div className="rex-pillar-card-head"><div><div className="rex-pillar-kicker">第一步</div><h2 id="rex-pillar-input-title">选择墙上的谜语</h2></div><span className="rex-pillar-badge">四选一</span></div>
          <div id="rex-pillar-riddles" className="rex-pillar-riddle-list">
            {RIDDLES.map((r,i)=><Button variant="plain" className={'rex-pillar-riddle'+(r===current?' selected':'')}
              key={r.id} aria-pressed={r===current} onClick={()=>choose(r)}>
              <span className="rex-pillar-riddle-no">{i+1}</span>
              <span><strong>{r.simplified}</strong><small>繁體：{r.traditional || '待实机核对'}<br/>对应英文：{r.english}</small></span>
            </Button>)}
          </div>
          <div className="rex-pillar-actions"><Button id="rex-pillar-reset" onClick={()=>choose(null)}>清空选择</Button></div>
        </section>

        <section className="rex-pillar-card rex-pillar-result-card" aria-labelledby="rex-pillar-result-title" aria-live="polite">
          <div className="rex-pillar-card-head"><div><div className="rex-pillar-kicker">第二步</div><h2 id="rex-pillar-result-title">拉杆答案</h2></div><span id="rex-pillar-status" className={current?"rex-pillar-status success":"rex-pillar-status"}>{current?"已匹配":"等待选择"}</span></div>
          {current ? <div id="rex-pillar-result" className="rex-pillar-result-box">
            <div className="rex-pillar-answer-grid">
              {current.counts.map((n,i)=><div className="rex-pillar-answer" key={i}>
                <span>{['左拉杆','中拉杆','右拉杆'][i]}</span><strong>{n}</strong><small>拉 {n} 次</small>
              </div>)}
            </div>
            <div className="rex-pillar-matched">
              <strong>简体中文：</strong>{current.simplified}<br/>
              <strong>繁體中文：</strong>{current.traditional || '待实机核对'}<br/>
              <strong>对应英文：</strong>{current.english}<br/>
              <strong>符号方向：</strong>{current.targets}<br/>
              <strong>完成后：</strong>回中央柱拉确认杆，打开天花板秘密通道。
            </div>
          </div> : <div id="rex-pillar-result" className="rex-pillar-result-empty"><div className="rex-pillar-result-icon">?</div><p>选择与你游戏画面一致的简体或繁體中文句子。</p></div>}
        </section>
      </div>

      <section className="rex-pillar-card rex-pillar-mechanism" aria-labelledby="rex-pillar-mechanism-title">
        <div className="rex-pillar-card-head"><div><div className="rex-pillar-kicker">机关原理</div><h2 id="rex-pillar-mechanism-title">为什么这样操作</h2></div></div>
        <div className="rex-pillar-symbol-layout" aria-label="四枚符号柱的固定位置">
          <span><strong>银河</strong><small>左上 · 初始朝南</small></span><span><strong>月亮</strong><small>右上 · 初始朝西</small></span><span><strong>漫游者</strong><small>左下 · 初始朝东</small></span><span><strong>太阳</strong><small>右下 · 原文 Sun，部分攻略译为“星星”</small></span>
        </div>
        <div className="rex-pillar-lever-grid"><div><strong>左拉杆</strong><span>银河顺时针<br/>漫游者逆时针</span></div><div><strong>中拉杆</strong><span>漫游者顺时针<br/>太阳逆时针</span></div><div><strong>右拉杆</strong><span>月亮逆时针<br/>太阳顺时针</span></div></div>
        <p className="rex-pillar-help"><strong>位置速记：</strong>左拉杆在东北墙、护甲购买墙旁；中拉杆在蓝色文字对面的东墙、弹药箱附近；右拉杆在东南墙、GobbleGum 机左侧。墙面很暗，建议提高亮度或先截图确认。</p>
        <ol><li>与墙上的蓝色文字互动，读出本局谜语。</li><li>确认石柱处于初始状态，再按工具给出的次数操作<strong>左、中、右</strong>三个拉杆；顺序通常不影响最终朝向。若已转动且记不清次数，提交错误组合后等下一回合重试。</li><li>完成后回到中央柱，与确认拉杆互动。正确时石柱下降，天花板会打开秘密通道。</li></ol>
        <div className="rex-pillar-warning"><strong>不要把操作杆与确认杆混淆：</strong>这里的“中拉杆”是控制漫游者与太阳的操作拉杆；中央柱上的确认拉杆只负责最后提交，不计入答案次数。若输入错误，机关通常会锁到下一回合。</div>
      </section>
    </div>
  </div>;
}
