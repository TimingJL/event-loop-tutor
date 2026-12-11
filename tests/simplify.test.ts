import { describe, expect, it } from 'vitest';
import { displayStep, groupOf, groupSteps } from '../src/engine/simplify';
import { lessons } from '../src/lessons';
import { lesson3 } from '../src/lessons/lesson3';
import { lesson4 } from '../src/lessons/lesson4';

describe('groupSteps', () => {
  for (const lesson of lessons) {
    it(`${lesson.title}：兩種模式都把每一小步剛好分配一次`, () => {
      for (const mode of ['simple', 'detail'] as const) {
        const groups = groupSteps(lesson, mode);
        expect(groups[0].start).toBe(0);
        expect(groups.at(-1)!.end).toBe(lesson.steps.length - 1);
        for (let i = 1; i < groups.length; i++) {
          expect(groups[i].start).toBe(groups[i - 1].end + 1);
        }
      }
    });

    it(`${lesson.title}：簡單模式沒有單獨的「行員檢查」`, () => {
      for (const group of groupSteps(lesson, 'simple')) {
        const kinds = lesson.steps.slice(group.start, group.end + 1).map((step) => step.kind);
        expect(kinds.every((kind) => kind === 'check')).toBe(false);
      }
    });
  }

  it('詳細模式每一小步各自一步', () => {
    expect(groupSteps(lesson4, 'detail')).toHaveLength(lesson4.steps.length);
  });

  it('第 4 題簡單模式從 32 步變成 14 步', () => {
    expect(groupSteps(lesson4, 'simple')).toHaveLength(14);
  });

  it('setTimeout 的兩小步合成一步，callback 的拿出、執行、離開合成一步', () => {
    const groups = groupSteps(lesson3, 'simple');
    const kinds = groups.map((group) => lesson3.steps.slice(group.start, group.end + 1).map((step) => step.kind));
    expect(kinds).toContainEqual(['to-webapi', 'webapi-to-task']);
    expect(kinds).toContainEqual(['check', 'take-microtask', 'run', 'pop-stack']);
    expect(kinds).toContainEqual(['check', 'take-task', 'run', 'pop-stack']);
  });

  it('合併後的標題把做事的小步驟接起來，動作標籤用「拿出來」', () => {
    const groups = groupSteps(lesson3, 'simple');
    const group = groups.find((g) => lesson3.steps[g.end].kind === 'pop-stack' && g.start !== g.end)!;
    const step = displayStep(lesson3, group);
    expect(step.kind).toBe('take-microtask');
    expect(step.title).toBe('從優先排隊區拿出 then，印出 3');
    expect(step.parts).toHaveLength(4);
  });

  it('groupOf 找得到每一小步在哪一大步', () => {
    const groups = groupSteps(lesson4, 'simple');
    for (let i = 0; i < lesson4.steps.length; i++) {
      const g = groups[groupOf(groups, i)];
      expect(i >= g.start && i <= g.end).toBe(true);
    }
  });
});
