import { expect, it } from 'vitest';
import { EXAMPLE, solveClaw } from './claw';

it('keeps the example solutions in order and only places uranium on empty cells', () => {
  const board = EXAMPLE.map(Boolean);
  const results = solveClaw(board);
  expect(board).toEqual(EXAMPLE.map(Boolean));
  expect(results).toHaveLength(58);
  expect(results[0]).toEqual({placement:[0,10,11], pattern:[7]});
  for (const {placement} of results) {
    expect(placement).toHaveLength(3);
    expect(new Set(placement).size).toBe(3);
    expect(placement.every((cell:number) => board[cell] === false)).toBe(true);
  }
});

it('requires at least three empty cells', () => {
  expect(solveClaw(Array.from({length:16}, (_,i) => i < 14))).toEqual([]);
});
