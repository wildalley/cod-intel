import { Button } from '../../components/ui/button';
import { useState } from 'react';
import { LAYOUT, applyPress, solveFlip } from '../../lib/flip';
import { useT } from '../../lib/i18n';

export function FlipSolver() {
  const tr = useT();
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
        <div className="panel-title"><span>{tr('初始状态（点格子切换 0 / 1）')}</span></div>
        <div className="flip-grid">
          {LAYOUT.map(cell => (
            <Button variant="plain" key={cell} className={`flip-cell${state[cell] ? ' on' : ''}`} onClick={() => toggle(cell)} aria-pressed={Boolean(state[cell])} aria-label={tr('{cell} 号格，当前 {value}', { cell, value: state[cell]! })}>
              <small>{cell}</small><b>{state[cell]}</b>
            </Button>
          ))}
        </div>
        <div className="row" style={{ marginTop: 14 }}>
          <Button variant="primary" onClick={() => setResult(solveFlip(state))}>{tr('求解')}</Button>
          <Button onClick={() => { setState(new Array(10).fill(0)); setResult(undefined); }}>{tr('↺ 清零')}</Button>
        </div>
      </section>
      <section className="panel" aria-live="polite">
        <div className="panel-title"><span>{tr('结果')}</span>{result && <b className="mono">{tr('{n} 步', { n: result.length })}</b>}</div>
        {result === undefined && <p className="empty">{tr('设定初始状态后点击求解。')}</p>}
        {result === null && <p className="empty" style={{ color: 'var(--red)' }}>{tr('无解。')}</p>}
        {result && (
          <>
            <p style={{ fontSize: 16 }}>{result.length ? <>{tr('按下')} <strong style={{ color: 'var(--accent)' }}>{result.map(i => tr('{n} 号', { n: i })).join(tr('、'))}</strong>{tr('（顺序无关）')}</> : tr('已经是全 0，无需操作')}</p>
            <div className="flip-steps">
              {steps.map((step, index) => (
                <div key={index} className="flip-step">
                  <div className="note">{tr('第 {n} 步 · 按 {cell} 号', { n: index + 1, cell: step.press })}</div>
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
