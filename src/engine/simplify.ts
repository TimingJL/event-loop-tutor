import type { Kind, Lesson, Step } from '../lessons/types';

/** 畫面上的一步：對應詳細步驟 steps[start..end]（連續的一段）。 */
export interface StepGroup {
  start: number;
  end: number;
}

export type Mode = 'simple' | 'detail';

/** 顯示用的一步：合併後的標題、說明等。parts 是合併前每一小步的標題。 */
export interface DisplayStep extends Step {
  parts: string[];
}

const TAKES: Kind[] = ['take-microtask', 'take-task'];

function hasTake(lesson: Lesson, group: StepGroup): boolean {
  for (let i = group.start; i <= group.end; i++) {
    if (TAKES.includes(lesson.steps[i].kind)) return true;
  }
  return false;
}

/**
 * 簡單模式的合併規則：
 * 1. 「行員檢查」（check）併進下一步
 * 2. setTimeout 的「交給 Web APIs」和緊接著的「放進 task queue」合成一步
 * 3. 從排隊區拿出來（take-*）之後，緊接著的「直接執行」和「離開 call stack」都併進同一步
 * 詳細模式：每一小步各自一步。
 */
export function groupSteps(lesson: Lesson, mode: Mode): StepGroup[] {
  const steps = lesson.steps;
  if (mode === 'detail') return steps.map((_, i) => ({ start: i, end: i }));

  const groups: StepGroup[] = [];
  let pendingFrom: number | null = null;

  for (let i = 0; i < steps.length; i++) {
    const kind = steps[i].kind;
    if (kind === 'check') {
      pendingFrom ??= i;
      continue;
    }
    const last = groups.at(-1);
    const touchesLast = last !== undefined && last.end === i - 1 && pendingFrom === null;
    const lastKind = last ? steps[last.end].kind : null;

    const joinTimer = touchesLast && kind === 'webapi-to-task' && lastKind === 'to-webapi';
    const joinCallback =
      touchesLast &&
      (kind === 'run' || kind === 'pop-stack') &&
      lastKind !== 'pop-stack' &&
      hasTake(lesson, last);

    if (joinTimer || joinCallback) {
      last.end = i;
    } else {
      groups.push({ start: pendingFrom ?? i, end: i });
      pendingFrom = null;
    }
  }
  return groups;
}

/** 找出詳細步驟 index 在哪一個 group 裡。 */
export function groupOf(groups: StepGroup[], index: number): number {
  const found = groups.findIndex((group) => index >= group.start && index <= group.end);
  return found === -1 ? groups.length - 1 : found;
}

/** 把一個 group 的小步驟合成畫面上要顯示的一步。 */
export function displayStep(lesson: Lesson, group: StepGroup): DisplayStep {
  const all = lesson.steps.slice(group.start, group.end + 1);
  if (all.length === 1) return { ...all[0], parts: [] };

  // 標題、說明只用「有做事」的小步驟；行員檢查和離開 call stack 只是過場
  const doing = all.filter((step) => step.kind !== 'check' && step.kind !== 'pop-stack');
  const shown = doing.length > 0 ? doing : all;
  const main =
    all.find((step) => TAKES.includes(step.kind)) ??
    all.find((step) => step.kind === 'done') ??
    shown[shown.length - 1];

  return {
    ...main,
    line: shown.find((step) => step.line !== null)?.line ?? null,
    title: shown.map((step) => step.title).join('，'),
    explain: shown.map((step) => step.explain).join(''),
    analogy: main.analogy ?? shown.find((step) => step.analogy)?.analogy ?? all.find((step) => step.analogy)?.analogy,
    phaseNote: all.find((step) => step.phaseNote)?.phaseNote,
    parts: all.map((step) => step.title),
  };
}
