import type { Lesson } from '../lessons/types';
import { stateAt, type State } from './state';

export interface RoundRow {
  round: number;
  phase: 1 | 2 | 3;
  ran: string[];
  printed: string[];
  microtasksLeft: State['microtasks'];
  tasksLeft: State['tasks'];
  firstStep: number;
  lastStep: number;
}

function takenLabel(lesson: Lesson, index: number): string {
  const step = lesson.steps[index];
  if (step.kind === 'start') {
    const op = step.ops.find((item) => item.type === 'push' && item.area === 'stack');
    return op && op.type === 'push' ? op.item.label : '（不明）';
  }
  const before = stateAt(lesson, index - 1);
  if (step.kind === 'take-microtask') return before.microtasks[0]?.label ?? '（不明）';
  if (step.kind === 'take-task') return before.tasks[0]?.label ?? '（不明）';
  return '（不明）';
}

/** 把 steps[0..uptoStep] 依 (round, phase) 分成一列。phase 4（結束）不顯示。 */
export function roundRows(lesson: Lesson, uptoStep: number): RoundRow[] {
  if (!Number.isInteger(uptoStep) || uptoStep < -1 || uptoStep >= lesson.steps.length) {
    throw new Error(`步驟 ${uptoStep} 超出範圍`);
  }
  const rows: RoundRow[] = [];
  let current: RoundRow | null = null;

  for (let i = 0; i <= uptoStep; i++) {
    const step = lesson.steps[i];
    if (step.phase === 4) continue;
    if (!current || current.round !== step.round || current.phase !== step.phase) {
      current = {
        round: step.round,
        phase: step.phase,
        ran: [],
        printed: [],
        microtasksLeft: [],
        tasksLeft: [],
        firstStep: i,
        lastStep: i,
      };
      rows.push(current);
    }
    if (step.kind === 'start' || step.kind === 'take-microtask' || step.kind === 'take-task') {
      current.ran.push(takenLabel(lesson, i));
    }
    for (const op of step.ops) {
      if (op.type === 'print') current.printed.push(op.text);
    }
    const state = stateAt(lesson, i);
    current.microtasksLeft = state.microtasks;
    current.tasksLeft = state.tasks;
    current.lastStep = i;
  }
  return rows;
}
