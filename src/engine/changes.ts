import type { Area, Item } from '../lessons/types';
import type { State } from './state';

export const AREAS: Area[] = ['stack', 'microtasks', 'tasks', 'webApis'];

export const AREA_NAME: Record<Area, string> = {
  stack: 'call stack',
  microtasks: 'microtask queue',
  tasks: 'task queue',
  webApis: 'Web APIs',
};

export interface AreaChange {
  /** 這一步新出現在這個區塊的項目：id → 小標籤文字 */
  added: Map<string, string>;
  /** 這一步從這個區塊離開的項目，和它去了哪裡 */
  removed: { item: Item; note: string }[];
}

function whereIs(state: State, id: string): Area | null {
  return AREAS.find((area) => state[area].some((item) => item.id === id)) ?? null;
}

/** 比較上一步和這一步，找出每個區塊裡「哪一個東西」動了、從哪裡來、到哪裡去。 */
export function diffAreas(before: State, after: State): Record<Area, AreaChange> {
  const result = {} as Record<Area, AreaChange>;
  for (const area of AREAS) {
    const beforeIds = new Set(before[area].map((item) => item.id));
    const afterIds = new Set(after[area].map((item) => item.id));
    const added = new Map<string, string>();
    for (const item of after[area]) {
      if (beforeIds.has(item.id)) continue;
      const from = whereIs(before, item.id);
      added.set(item.id, from ? `＋ 從 ${AREA_NAME[from]} 來` : area === 'stack' ? '＋ 剛放上' : '＋ 剛放進來');
    }
    const removed = before[area]
      .filter((item) => !afterIds.has(item.id))
      .map((item) => {
        const to = whereIs(after, item.id);
        return {
          item,
          note: to ? `→ 移到 ${AREA_NAME[to]}` : area === 'stack' ? '執行完畢，離開' : '已拿出來執行完',
        };
      });
    result[area] = { added, removed };
  }
  return result;
}
