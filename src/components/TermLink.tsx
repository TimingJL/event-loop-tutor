import type { ReactNode } from 'react';

const TERM_RE = /macrotask queue|microtask queue|task queue|call stack|Web APIs|Event Loop/gi;

const HREF: Record<string, string> = {
  'macrotask queue': '#guide-task',
  'microtask queue': '#guide-microtask',
  'task queue': '#guide-task',
  'call stack': '#guide-stack',
  'web apis': '#guide-webapi',
  'event loop': '#guide-what',
};

/** 把說明裡的名詞做成連結，點了回到說明頁的那一段。 */
export function RichText({ text }: { text: string }) {
  const nodes: ReactNode[] = [];
  let last = 0;
  for (const match of text.matchAll(TERM_RE)) {
    const index = match.index ?? 0;
    if (index > last) nodes.push(text.slice(last, index));
    const raw = match[0];
    nodes.push(
      <a key={`${index}-${raw}`} className="term" href={HREF[raw.toLowerCase()]}>
        {raw}
      </a>,
    );
    last = index + raw.length;
  }
  if (last < text.length) nodes.push(text.slice(last));
  return <>{nodes}</>;
}
