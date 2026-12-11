import type { Kind } from '../lessons/types';

const META: Record<Kind, { label: string; tone: string }> = {
  start: { label: '開始執行', tone: 'stack' },
  run: { label: '直接執行', tone: 'run' },
  'push-stack': { label: '放上 call stack', tone: 'stack' },
  'pop-stack': { label: '離開 call stack', tone: 'stack' },
  'to-webapi': { label: '交給 Web APIs', tone: 'webapi' },
  'webapi-to-task': { label: '放進 task queue', tone: 'task' },
  'to-microtask': { label: '放進 microtask queue', tone: 'micro' },
  'take-microtask': { label: '從 microtask queue 拿出來', tone: 'micro' },
  'take-task': { label: '從 task queue 拿一個', tone: 'task' },
  check: { label: '行員檢查規則', tone: 'muted' },
  done: { label: '全部結束', tone: 'run' },
};

export function KindBadge({ kind }: { kind: Kind }) {
  const meta = META[kind];
  return <span className={`badge tone-${meta.tone}`}>{meta.label}</span>;
}
