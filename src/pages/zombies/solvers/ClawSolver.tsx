import { useState } from 'react';
import { Button } from '../../../components/ui/button';
import { Disclosure } from '../../../components/ui/disclosure';
import { COORDS, EXAMPLE, solveClaw } from './claw';

const empty = () => COORDS.map(()=>false);

export default function ClawSolver() {
  const [cells,setCells] = useState<boolean[]>(empty);
  const [results,solve] = useState<ReturnType<typeof solveClaw> | null>(null);
  const [index,setIndex] = useState(0);
  const count = cells.filter(Boolean).length;
  const chosen = results?.[index];
  const change = (next:boolean[])=>{ setCells(next); solve(null); setIndex(0); };
  return <div className="legacy">
    <div className="claw-tool container">


      <header className="claw-hero">
        <div className="claw-eyebrow">TOTENREICH · MACHINE WORKSHOP</div>
        <h1>抓娃娃机 / Atomkraft 核心求解器</h1>
        <p>把机台右侧已经存在的节点标成绿色，工具会枚举三块铀应该放在哪三个空位。</p>
      </header>

      <div className="claw-layout">
        <section className="claw-card claw-input-card" aria-labelledby="claw-input-title">
          <div className="claw-card-head">
            <div>
              <div className="claw-kicker">STEP 01</div>
              <h2 id="claw-input-title">标记机台上的已有节点</h2>
            </div>
            <span className="claw-count" id="claw-count">{count} 个</span>
          </div>
          <p className="claw-instruction">只点<strong>已经有线/已经亮起的节点</strong>，空圆孔不要点。点击一次即可切换。</p>

          <div className="claw-legend" aria-label="节点图例">
            <span><i className="claw-legend-dot existing"></i>已有节点</span>
            <span><i className="claw-legend-dot empty"></i>空位 / 可放铀</span>
            <span><i className="claw-legend-dot suggested"></i>建议放铀</span>
          </div>

          <div className="claw-grid-wrap">
            <div className="claw-grid-labels top" aria-hidden="true"><span>1</span><span>2</span><span>3</span><span>4</span></div>
            <div className="claw-grid-row">
              <div className="claw-grid-labels side" aria-hidden="true"><span>A</span><span>B</span><span>C</span><span>D</span></div>
              <div className="claw-grid" id="claw-grid" role="group" aria-label="四乘四抓娃娃机节点布局">
                {COORDS.map((coord,i)=>{
                  const order = (chosen?.placement.indexOf(i) ?? -1)+1;
                  return <Button key={coord} variant="plain" aria-pressed={cells[i]}
                    className={'claw-cell'+(cells[i]?' existing':order?' suggested':'')}
                    aria-label={coord+(cells[i]?' 已有节点':order?' 建议放第 '+order+' 块铀':' 空位')}
                    onClick={()=>change(cells.map((on,j)=>i===j?!on:on))}>
                    <span className="claw-cell-mark">{cells[i]?'◆':order || '·'}</span>
                    <span className="claw-cell-code">{coord}</span>
                  </Button>;
                })}
              </div>
            </div>
          </div>

          <div className="claw-actions">
            <Button variant="primary" id="claw-solve" onClick={()=>{ setIndex(0); solve(solveClaw(cells)); }}>找可行摆法</Button>
            <Button id="claw-demo" onClick={()=>change(EXAMPLE.map(Boolean))}>载入示例</Button>
            <Button variant="ghost" id="claw-reset" onClick={()=>change(empty())}>清空</Button>
          </div>
          <p className="claw-small-note">坐标按行列读取：A1 是左上角，D4 是右下角。带编号的格子就是三块铀要放的位置。</p>
        </section>

        <section className="claw-card claw-result-card" aria-labelledby="claw-result-title" aria-live="polite">
          <div className="claw-card-head">
            <div>
              <div className="claw-kicker">STEP 02</div>
              <h2 id="claw-result-title">摆放建议</h2>
            </div>
            <span id="claw-status" className={'claw-status'+(!results?'':chosen?' success':' error')}>
              {!results?'等待布局':chosen?'找到 '+results.length+' 组':count>13?'节点过多':'本布局无解'}
            </span>
          </div>
          <div id="claw-result" className={chosen?'claw-result-box':'claw-result-empty'}>
            {!results ? <><div className="claw-result-icon">＋</div><p>先标记已有节点，再点击“找可行摆法”。</p></>
              : count>13 ? <p>至少要留出 3 个空位给三块铀。请检查是否把空孔误点成已有节点。</p>
              : !chosen ? <><h3>没有找到常见绿区摆法</h3>
                <p>请确认绿色格是机台已有节点，空孔未被误选。确认无误后可在下一回合重新读取布局。</p></>
              : <>
                <div className="claw-answer-banner"><span>{index?'当前结构':'推荐结构'}</span><strong>{chosen.pattern.join('+')}</strong></div>
                <h3>三块铀放在：</h3>
                <div className="claw-placement-list">{chosen.placement.map((cell:number,i:number)=>
                  <span key={cell}><b>{i+1}</b>{COORDS[cell]}</span>)}</div>
                <p className="claw-result-copy">回到机台，按编号 1 → 2 → 3 核对位置即可。建议结构优先级为 6+3、7+2。</p>
                {results.length>1 && <Disclosure className="claw-alternatives" title={'全部摆法（'+results.length+' 组）'}>
                  {results.map((option,i)=><Button className="claw-alt" variant="plain" key={i} aria-pressed={i===index}
                    onClick={()=>setIndex(i)}>{option.pattern.join('+')} · {option.placement.map((c:number)=>COORDS[c]).join('、')}</Button>)}
                </Disclosure>}
              </>}
          </div>
        </section>
      </div>

      <section className="claw-card claw-rules">
        <div className="claw-card-head">
          <div>
            <div className="claw-kicker">HOW TO USE</div>
            <h2>进游戏照着做</h2>
          </div>
        </div>
        <ol>
          <li>进入 Machine Workshop，先观察右侧 4×4 节点盘；把<strong>已有节点</strong>按同样位置点成绿色。</li>
          <li>点击“找可行摆法”，按格子上的编号把三块铀放入对应空位；顺序不重要，编号只是方便核对。</li>
          <li>优先使用结果中的第一组摆法。目标是让带铀的连通组落在常见绿区结构（优先 <strong>6+3</strong> 或 <strong>7+2</strong>），不要凭“看起来连得多”随便补最后一格。</li>
          <li>如果标记无误却显示无解，先不要继续试同一套位置：失败后等下一回合，机台布局会刷新，再重新标记。</li>
        </ol>
        <div className="claw-warning"><strong>注意：</strong>这是按 4 邻接（上下左右）计算的布局工具；它不会读取游戏画面，也不会替你操作爪子。看到“已有节点/空孔”时一定不要点反。</div>
      </section>
    </div>
  </div>;
}
