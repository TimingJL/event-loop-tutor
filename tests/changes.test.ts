import { describe, expect, it } from 'vitest';
import { diffAreas } from '../src/engine/changes';
import { stateAt } from '../src/engine/state';
import { lesson3 } from '../src/lessons/lesson3';

function diffAt(step: number) {
  return diffAreas(stateAt(lesson3, step - 1), stateAt(lesson3, step));
}

describe('diffAreas', () => {
  it('第 1 步：整段程式碼剛放上 call stack', () => {
    const d = diffAt(0);
    expect([...d.stack.added]).toEqual([['main', '＋ 剛放上']]);
    expect(d.microtasks.added.size).toBe(0);
  });

  it('setTimeout 從 Web APIs 移到 task queue', () => {
    const d = diffAt(3);
    expect([...d.tasks.added]).toEqual([['timeout-2', '＋ 從 Web APIs 來']]);
    expect(d.webApis.removed.map((r) => r.note)).toEqual(['→ 移到 task queue']);
  });

  it('從 microtask queue 拿到 call stack', () => {
    const index = lesson3.steps.findIndex((s) => s.kind === 'take-microtask');
    const d = diffAt(index);
    expect(d.microtasks.removed.map((r) => [r.item.id, r.note])).toEqual([['then-3', '→ 移到 call stack']]);
    expect([...d.stack.added]).toEqual([['then-3', '＋ 從 microtask queue 來']]);
  });

  it('執行完畢離開 call stack', () => {
    const index = lesson3.steps.findIndex((s) => s.kind === 'pop-stack');
    expect(diffAt(index).stack.removed.map((r) => [r.item.id, r.note])).toEqual([['main', '執行完畢，離開']]);
  });

  it('沒有動作的步驟沒有任何變動', () => {
    const index = lesson3.steps.findIndex((s) => s.kind === 'check');
    const d = diffAt(index);
    for (const area of Object.values(d)) {
      expect(area.added.size + area.removed.length).toBe(0);
    }
  });
});
