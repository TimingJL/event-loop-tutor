import type { Kind, Lesson, Op, Phase } from '../lessons/types';
import { stateAt } from './state';

/** 每一種動作標籤，ops 裡一定要有的動作。標籤和實際動作對不上，畫面就會誤導人。 */
const KIND_NEEDS: Partial<Record<Kind, (op: Op) => boolean>> = {
  start: (op) => op.type === 'push' && op.area === 'stack',
  'push-stack': (op) => op.type === 'push' && op.area === 'stack',
  'pop-stack': (op) => op.type === 'pop',
  'to-webapi': (op) => op.type === 'push' && op.area === 'webApis',
  'webapi-to-task': (op) => op.type === 'moveWebApi',
  'to-microtask': (op) => op.type === 'push' && op.area === 'microtasks',
  'take-microtask': (op) => op.type === 'move' && op.from === 'microtasks',
  'take-task': (op) => op.type === 'move' && op.from === 'tasks',
};

/** 這些步驟一定要有銀行比喻。 */
export const KINDS_NEED_ANALOGY: Kind[] = ['to-microtask', 'take-microtask', 'take-task', 'webapi-to-task', 'check'];

function checkKind(where: string, kind: Kind, ops: Op[], errors: string[]): void {
  const need = KIND_NEEDS[kind];
  if (need && !ops.some(need)) errors.push(`${where} 標成「${kind}」，但 ops 裡沒有對應的動作`);
  if (kind === 'run' && ops.some((op) => op.type !== 'print')) errors.push(`${where} 是「直接執行」，ops 只能是印出或空的`);
  if ((kind === 'check' || kind === 'done') && ops.length > 0) errors.push(`${where} 是「${kind}」，不應該有任何動作`);
}

/** 檢查一題的步驟是否符合 Event Loop 的拆法。不合法就丟出錯誤，訊息裡列出所有問題。 */
export function validateLesson(lesson: Lesson): void {
  const errors: string[] = [];
  const steps = lesson.steps;
  if (steps.length === 0) errors.push('沒有任何步驟');

  const lineCount = lesson.code.split('\n').length;
  let expectedRound = 1;
  let trackedRound = steps[0]?.round ?? 1;
  let lastPhase: Phase | null = null;

  for (let i = 0; i < steps.length; i++) {
    const step = steps[i];
    const where = `第 ${i + 1} 步`;
    if (step.line !== null && (step.line < 1 || step.line > lineCount)) {
      errors.push(`${where} 的行號 ${step.line} 超出程式碼（共 ${lineCount} 行）`);
    }
    checkKind(where, step.kind, step.ops, errors);
    if (KINDS_NEED_ANALOGY.includes(step.kind) && !step.analogy) errors.push(`${where}（${step.title}）缺少銀行比喻`);
    if (step.kind === 'take-task') expectedRound += 1;
    if (step.round !== expectedRound) {
      errors.push(`${where} 的輪次是 ${step.round}，應該是 ${expectedRound}`);
    }
    if (i > 0 && step.round < steps[i - 1].round) errors.push(`${where} 的輪次變小了`);

    if (step.phase === 4) {
      if (i !== steps.length - 1) errors.push(`${where} 不該是結束，結束只能是最後一步`);
      continue;
    }

    if (step.round !== trackedRound) {
      trackedRound = step.round;
      lastPhase = null;
    }
    if (step.round === 1) {
      if (step.phase !== 1 && step.phase !== 2) errors.push(`${where} 在第 1 輪只能是整段程式碼或清空補件區`);
      if (lastPhase === null && step.phase !== 1) errors.push(`${where}：第 1 輪要從整段程式碼開始`);
      if (lastPhase === 2 && step.phase === 1) errors.push(`${where}：整段程式碼跑完不能再回到整段程式碼`);
    } else {
      if (step.phase !== 3 && step.phase !== 2) errors.push(`${where} 在第 ${step.round} 輪只能是叫號或清空補件區`);
      if (lastPhase === null && step.phase !== 3) errors.push(`${where}：這一輪要從叫號開始`);
      if (lastPhase === 2 && step.phase === 3) errors.push(`${where}：清空補件區之後不能在同一輪再叫號`);
    }
    lastPhase = step.phase;
  }

  const last = steps[steps.length - 1];
  if (!last || last.kind !== 'done') errors.push('最後一步的動作種類必須是「全部結束」');
  if (!last || last.phase !== 4) errors.push('最後一步必須是規則的結束');

  if (steps.length > 0) {
    try {
      const end = stateAt(lesson, steps.length - 1);
      if (end.stack.length) errors.push('結束時櫃檯還有東西');
      if (end.microtasks.length) errors.push('結束時補件區還有東西');
      if (end.tasks.length) errors.push('結束時號碼牌還有東西');
      if (end.webApis.length) errors.push('結束時後台還有東西');
    } catch (error) {
      errors.push(error instanceof Error ? error.message : String(error));
    }
  }

  // 每個項目的範圍要在程式碼裡；直接執行的那一行，要落在 call stack 最上面那件工作的範圍裡
  for (let i = 0; i < steps.length; i++) {
    const where = `第 ${i + 1} 步`;
    for (const op of steps[i].ops) {
      if (op.type !== 'push') continue;
      const [start, end] = op.item.range;
      if (start < 1 || end > lineCount || start > end) {
        errors.push(`${where}：「${op.item.label}」的範圍 ${start}～${end} 不對（程式碼共 ${lineCount} 行）`);
      }
    }
    const step = steps[i];
    if (step.kind === 'run' && step.line !== null) {
      try {
        const top = stateAt(lesson, i).stack.at(-1);
        if (top && (step.line < top.range[0] || step.line > top.range[1])) {
          errors.push(`${where} 在第 ${step.line} 行，但 call stack 最上面的「${top.label}」是第 ${top.range[0]}～${top.range[1]} 行`);
        }
      } catch {
        // stateAt 的錯誤在上面已經記錄
      }
    }
  }

  if (errors.length > 0) throw new Error(`${lesson.title}：\n${errors.join('\n')}`);
}
