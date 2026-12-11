import type { Item, Lesson, Op } from '../lessons/types';

export interface State {
  stack: Item[];
  microtasks: Item[];
  tasks: Item[];
  webApis: Item[];
  output: { text: string; step: number }[];
}

export function emptyState(): State {
  return { stack: [], microtasks: [], tasks: [], webApis: [], output: [] };
}

function fail(step: number, message: string): never {
  throw new Error(`第 ${step + 1} 步：${message}`);
}

function applyOp(state: State, op: Op, step: number): State {
  switch (op.type) {
    case 'push':
      return { ...state, [op.area]: [...state[op.area], op.item] };
    case 'pop': {
      if (state.stack.length === 0) fail(step, '櫃檯是空的，不能再拿東西下來');
      return { ...state, stack: state.stack.slice(0, -1) };
    }
    case 'move': {
      const queue = state[op.from];
      if (queue.length === 0) fail(step, `${op.from === 'microtasks' ? '補件區' : '號碼牌'}是空的，沒有東西可以拿`);
      if (op.from === 'microtasks' && state.stack.length > 0) {
        fail(step, '櫃檯還有人，不能從補件區拿東西');
      }
      if (op.from === 'tasks' && (state.stack.length > 0 || state.microtasks.length > 0)) {
        fail(step, '櫃檯或補件區還沒空，不能叫號');
      }
      const [item, ...rest] = queue;
      return { ...state, [op.from]: rest, stack: [...state.stack, item] };
    }
    case 'moveWebApi': {
      const index = state.webApis.findIndex((item) => item.id === op.id);
      if (index < 0) fail(step, `後台找不到「${op.id}」`);
      // 離開 Web APIs 時拿掉「延遲 0ms」這類只在計時時才有意義的小字
      const { note: _note, ...rest } = state.webApis[index];
      const item = op.label ? { ...rest, label: op.label } : rest;
      return {
        ...state,
        webApis: state.webApis.filter((_, i) => i !== index),
        tasks: [...state.tasks, item],
      };
    }
    case 'print':
      return { ...state, output: [...state.output, { text: op.text, step }] };
  }
}

/** 從空狀態套用 steps[0..stepIndex]。stepIndex 為 -1 時回傳空狀態。 */
export function stateAt(lesson: Lesson, stepIndex: number): State {
  if (!Number.isInteger(stepIndex) || stepIndex < -1 || stepIndex >= lesson.steps.length) {
    throw new Error(`步驟 ${stepIndex} 超出範圍`);
  }
  let state = emptyState();
  for (let i = 0; i <= stepIndex; i++) {
    for (const op of lesson.steps[i].ops) state = applyOp(state, op, i);
  }
  return state;
}
