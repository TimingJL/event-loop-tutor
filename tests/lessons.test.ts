import { describe, expect, it } from 'vitest';
import { validateLesson } from '../src/engine/validate';
import { lessons } from '../src/lessons';

describe('每一題都符合 Event Loop 的拆法', () => {
  it('有 7 題，由淺到深', () => {
    expect(lessons.map((lesson) => lesson.title)).toEqual([
      '只有一般程式',
      'setTimeout 0 不是馬上執行',
      'Promise 比 setTimeout 先',
      '補件區要全部清空',
      '叫一號之後，也要清空補件區',
      'async / await 基本',
      '綜合面試題',
    ]);
  });

  for (const lesson of lessons) {
    it(lesson.title, () => {
      expect(() => validateLesson(lesson)).not.toThrow();
    });
  }
});

describe('validateLesson 會抓到標籤和動作對不上', () => {
  it('標成放進補件區，實際卻放進號碼牌', () => {
    const bad = structuredClone(lessons[2]);
    const step = bad.steps.find((item) => item.kind === 'to-microtask')!;
    step.ops = [{ type: 'push', area: 'tasks', item: { id: 'x', label: 'x', range: [1, 1] } }];
    expect(() => validateLesson(bad)).toThrow(/ops 裡沒有對應的動作/);
  });

  it('缺少比喻', () => {
    const bad = structuredClone(lessons[2]);
    const step = bad.steps.find((item) => item.kind === 'take-task')!;
    delete step.analogy;
    expect(() => validateLesson(bad)).toThrow(/缺少銀行比喻/);
  });
});

describe('validateLesson 會抓到範圍寫錯', () => {
  it('直接執行的那一行不在 call stack 最上面那件工作的範圍裡', () => {
    const bad = structuredClone(lessons[6]);
    const push = bad.steps.flatMap((s) => s.ops).find((op) => op.type === 'push' && op.item.id === 'fn-a');
    if (push?.type !== 'push') throw new Error('找不到 a()');
    push.item.range = [9, 9];
    expect(() => validateLesson(bad)).toThrow(/call stack 最上面的「a\(\)」是第 9～9 行/);
  });
});
