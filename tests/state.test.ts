import { describe, expect, it } from 'vitest';
import { stateAt } from '../src/engine/state';
import { lesson3 } from '../src/lessons/lesson3';
import type { Lesson, Step } from '../src/lessons/types';

function lesson(steps: Step[], code = 'x'): Lesson {
  return { id: 't', title: '測試', summary: '測試', code, steps };
}

function step(partial: Partial<Step> & Pick<Step, 'ops'>): Step {
  return {
    line: null,
    kind: 'run',
    phase: 1,
    round: 1,
    title: '測試',
    explain: '測試',
    ...partial,
  };
}

describe('stateAt', () => {
  it('第 0 步只有主程式在櫃檯上', () => {
    const state = stateAt(lesson3, 0);
    expect(state.stack.map((item) => item.id)).toEqual(['main']);
    expect(state.microtasks).toEqual([]);
    expect(state.tasks).toEqual([]);
    expect(state.webApis).toEqual([]);
    expect(state.output).toEqual([]);
  });

  it('主程式跑完前，2 在號碼牌、3 在補件區，已印出 1 和 4', () => {
    const state = stateAt(lesson3, 5);
    expect(state.output.map((row) => row.text)).toEqual(['1', '4']);
    expect(state.output.map((row) => row.step)).toEqual([1, 5]);
    expect(state.stack.map((item) => item.id)).toEqual(['main']);
    expect(state.microtasks.map((item) => item.id)).toEqual(['then-3']);
    expect(state.tasks.map((item) => item.id)).toEqual(['timeout-2']);
    expect(state.webApis).toEqual([]);
  });

  it('最後四個區塊都是空的，印出順序是 1 4 3 2', () => {
    const state = stateAt(lesson3, lesson3.steps.length - 1);
    expect(state.stack).toEqual([]);
    expect(state.microtasks).toEqual([]);
    expect(state.tasks).toEqual([]);
    expect(state.webApis).toEqual([]);
    expect(state.output.map((row) => row.text)).toEqual(['1', '4', '3', '2']);
  });

  it('還沒開始時是空的', () => {
    expect(stateAt(lesson3, -1)).toEqual({
      stack: [],
      microtasks: [],
      tasks: [],
      webApis: [],
      output: [],
    });
  });

  it('步驟超出範圍會丟出錯誤', () => {
    expect(() => stateAt(lesson3, 99)).toThrow(/超出範圍/);
  });

  it('櫃檯是空的不能再 pop', () => {
    const sample = lesson([step({ kind: 'pop-stack', ops: [{ type: 'pop' }] })]);
    expect(() => stateAt(sample, 0)).toThrow(/空的/);
  });

  it('補件區是空的不能拿', () => {
    const sample = lesson([
      step({ kind: 'take-microtask', ops: [{ type: 'move', from: 'microtasks' }] }),
    ]);
    expect(() => stateAt(sample, 0)).toThrow(/空的/);
  });

  it('櫃檯還有人時不能從補件區拿東西', () => {
    const sample = lesson([
      step({
        kind: 'start',
        ops: [{ type: 'push', area: 'stack', item: { id: 'main', label: '主程式', range: [1, 1] } }],
      }),
      step({
        kind: 'to-microtask',
        ops: [{ type: 'push', area: 'microtasks', item: { id: 'then', label: 'then', range: [1, 1] } }],
      }),
      step({ kind: 'take-microtask', ops: [{ type: 'move', from: 'microtasks' }] }),
    ]);
    expect(() => stateAt(sample, 2)).toThrow(/櫃檯還有人/);
  });

  it('補件區還沒空不能叫號', () => {
    const sample = lesson([
      step({
        kind: 'webapi-to-task',
        ops: [{ type: 'push', area: 'tasks', item: { id: 't', label: 't', range: [1, 1] } }],
      }),
      step({
        kind: 'to-microtask',
        ops: [{ type: 'push', area: 'microtasks', item: { id: 'p', label: 'p', range: [1, 1] } }],
      }),
      step({ kind: 'take-task', ops: [{ type: 'move', from: 'tasks' }] }),
    ]);
    expect(() => stateAt(sample, 2)).toThrow(/不能叫號/);
  });

  it('後台沒有這個項目會丟出錯誤', () => {
    const sample = lesson([step({ kind: 'webapi-to-task', ops: [{ type: 'moveWebApi', id: 'missing' }] })]);
    expect(() => stateAt(sample, 0)).toThrow(/找不到/);
  });
});

describe('moveWebApi 換名稱', () => {
  it('移進 task queue 時拿掉「延遲 0ms」小字', () => {
    const state = stateAt(lesson3, 3);
    expect(state.webApis).toEqual([]);
    expect(state.tasks).toEqual([{ id: 'timeout-2', label: "() => console.log('2')", range: [2, 2] }]);
  });
});
