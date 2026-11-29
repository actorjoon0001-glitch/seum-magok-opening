import { describe, expect, it } from 'vitest';
import { createHistory, pushHistory, redo, undo } from './history';

describe('history', () => {
  it('되돌리기/다시하기', () => {
    let h = createHistory(1);
    h = pushHistory(h, 2);
    h = pushHistory(h, 3);
    h = undo(h);
    expect(h.present).toBe(2);
    h = undo(h);
    expect(h.present).toBe(1);
    expect(undo(h)).toBe(h);
    h = redo(h);
    expect(h.present).toBe(2);
  });

  it('새 변경은 다시하기 기록을 지운다', () => {
    let h = pushHistory(pushHistory(createHistory('a'), 'b'), 'c');
    h = undo(h);
    h = pushHistory(h, 'd');
    expect(h.future).toEqual([]);
    expect(h.past).toEqual(['a', 'b']);
  });

  it('최대 개수 유지', () => {
    let h = createHistory(0);
    for (let i = 1; i <= 10; i++) h = pushHistory(h, i, 3);
    expect(h.past).toEqual([7, 8, 9]);
  });

  it('같은 값은 기록하지 않음', () => {
    const h = createHistory({ a: 1 });
    expect(pushHistory(h, h.present)).toBe(h);
  });
});
