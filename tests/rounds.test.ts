import { describe, expect, it } from 'vitest';
import { roundRows } from '../src/engine/rounds';
import { lesson3 } from '../src/lessons/lesson3';

describe('roundRows', () => {
  const last = lesson3.steps.length - 1;

  it('整題分成三列，結束那一步不顯示', () => {
    const rows = roundRows(lesson3, last);
    expect(rows.map((row) => [row.round, row.phase])).toEqual([
      [1, 1],
      [1, 2],
      [2, 3],
    ]);
    expect(rows[0].printed).toEqual(['1', '4']);
    expect(rows[0].ran).toEqual(['整段程式碼']);
    expect(rows[0].microtasksLeft.map((item) => item.label)).toEqual(["() => console.log('3')"]);
    expect(rows[0].tasksLeft.map((item) => item.id)).toEqual(['timeout-2']);
    expect(rows[1].printed).toEqual(['3']);
    expect(rows[1].ran).toEqual(["() => console.log('3')"]);
    expect(rows[1].microtasksLeft).toEqual([]);
    expect(rows[2].printed).toEqual(['2']);
    expect(rows[2].tasksLeft).toEqual([]);
    expect(rows[2].microtasksLeft).toEqual([]);
  });

  it('只顯示到目前這一步', () => {
    const rows = roundRows(lesson3, 4);
    expect(rows).toHaveLength(1);
    expect(rows[0].phase).toBe(1);
    expect(rows[0].printed).toEqual(['1']);
    expect(rows[0].microtasksLeft.map((item) => item.id)).toEqual(['then-3']);
    expect(rows[0].firstStep).toBe(0);
    expect(rows[0].lastStep).toBe(4);
  });

  it('還沒開始沒有列', () => {
    expect(roundRows(lesson3, -1)).toEqual([]);
  });
});
