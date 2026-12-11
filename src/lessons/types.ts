export type Area = 'stack' | 'microtasks' | 'tasks' | 'webApis';

export interface Item {
  id: string;
  label: string;
  /** 項目下面的小字說明，例如「最後一行跑完才離開」 */
  note?: string;
  /** 這件工作涵蓋程式碼的第幾行到第幾行（放上 call stack 時，程式碼左邊會標出這個範圍） */
  range: [number, number];
}

export type Op =
  | { type: 'push'; area: Area; item: Item }
  | { type: 'pop' }
  | { type: 'move'; from: 'microtasks' | 'tasks' }
  /** 移進 task queue；label：要換的名稱（可省略）。項目的小字說明會拿掉 */
  | { type: 'moveWebApi'; id: string; label?: string }
  | { type: 'print'; text: string };

export type Kind =
  | 'start'
  | 'run'
  | 'push-stack'
  | 'pop-stack'
  | 'to-webapi'
  | 'webapi-to-task'
  | 'to-microtask'
  | 'take-microtask'
  | 'take-task'
  | 'check'
  | 'done';

/** 1 跑整段程式碼、2 清空補件區、3 叫一號、4 結束。畫面上的「回到 ②」是規則說明，不是這個 4。 */
export type Phase = 1 | 2 | 3 | 4;

export interface Step {
  line: number | null;
  kind: Kind;
  phase: Phase;
  round: number;
  title: string;
  explain: string;
  analogy?: string;
  phaseNote?: string;
  ops: Op[];
}

export interface Lesson {
  id: string;
  title: string;
  summary: string;
  code: string;
  steps: Step[];
}
