import { useState } from 'react';
import { LAYOUT, applyPress, solveFlip } from '../../lib/flip';

export function FlipSolver() {
  const [state, setState] = useState<number[]>(() => new Array(10).fill(0));
  const [result, setResult] = useState<number[] | null | undefined>(undefined);

  const toggle = (cell: number) => {
    setState(prev => { const next = prev.slice(); next[cell] = 1 - next[cell]!; return next; });
    setResult(undefined);
  };
  // Replay the presses to show the board after each step.
  const steps = result ? result.reduce<{ press: number; board: number[] }[]>((acc, press) => {
    const prev = acc.length ? acc[acc.length - 1]!.board : state;
    return [...acc, { press, board: applyPress(prev, press) }];
  }, []) : [];

  return (
    <div className="grid flip-layout">
      <section className="panel">
        <div className="panel-title"><span>初始状态（点格子切换 0 / 1）</span></div>
        <div className="flip-grid">
          {LAYOUT.map(cell => (
            <button key={cell} type="button" className={`flip-cell${state[cell] ? ' on' : ''}`} onClick={() => toggle(cell)} aria-pressed={Boolean(state[cell])} aria-label={`${cell} 号格，当前 ${state[cell]}`}>
              <small>{cell}</small><b>{state[cell]}</b>
            </button>
          ))}
        </div>
        <div className="row" style={{ marginTop: 14 }}>
          <button className="btn primary" type="button" onClick={() => setResult(solveFlip(state))}>求解</button>
          <button className="btn" type="button" onClick={() => { setState(new Array(10).fill(0)); setResult(undefined); }}>↺ 清零</button>
        </div>
      </section>
      <section className="panel" aria-live="polite">
        <div className="panel-title"><span>结果</span>{result && <b className="mono">{result.length} 步</b>}</div>
        {result === undefined && <p className="empty">设定初始状态后点击求解。</p>}
        {result === null && <p className="empty" style={{ color: 'var(--red)' }}>无解。</p>}
        {result && (
          <>
            <p style={{ fontSize: 16 }}>{result.length ? <>按下 <strong style={{ color: 'var(--accent)' }}>{result.map(i => `${i} 号`).join('、')}</strong>（顺序无关）</> : '已经是全 0，无需操作'}</p>
            <div className="flip-steps">
              {steps.map((step, index) => (
                <div key={index} className="flip-step">
                  <div className="note">第 {index + 1} 步 · 按 {step.press} 号</div>
                  <div className="flip-grid mini">{LAYOUT.map(cell => <span key={cell} className={`flip-cell${step.board[cell] ? ' on' : ''}`}><b>{step.board[cell]}</b></span>)}</div>
                </div>
              ))}
            </div>
          </>
        )}
      </section>
    </div>
  );
}
