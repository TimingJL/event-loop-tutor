import { useEffect, useRef } from 'react';
import type { RoundRow } from '../engine/rounds';
import type { Item } from '../lessons/types';
import { scrollWithin } from './scroll';

const PHASE_LABEL = {
  1: '① 整段程式碼',
  2: '② 清空 microtask',
  3: '③ 拿一個 task',
} as const;

function showItems(items: Item[]): string {
  return items.length > 0 ? items.map((item) => item.label).join('、') : '（空）';
}

export function RoundTable({
  rows,
  step,
  finished,
  dim = false,
}: {
  rows: RoundRow[];
  step: number;
  finished: boolean;
  dim?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    scrollWithin(ref.current, ref.current?.querySelector('tr.on'));
  }, [step, rows.length]);

  return (
    <details className={`panel rounds slot-rounds${dim ? ' dim' : ''}`}>
      <summary>每一輪的狀態（按這裡展開）</summary>
      <div ref={ref} className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>輪次</th>
              <th>執行了什麼</th>
              <th>印出</th>
              <th>microtask 剩</th>
              <th>task 剩</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={5}>還沒開始</td>
              </tr>
            ) : (
              rows.map((row) => {
                const on = step >= row.firstStep && step <= row.lastStep;
                return (
                  <tr key={`${row.round}-${row.phase}-${row.firstStep}`} className={on ? 'on' : undefined}>
                    <td>
                      第 {row.round} 輪
                      <small className="rule-tag">{PHASE_LABEL[row.phase]}</small>
                    </td>
                    <td>{row.ran.length > 0 ? row.ran.join('、') : '—'}</td>
                    <td>{row.printed.length > 0 ? row.printed.join('、') : '—'}</td>
                    <td>{showItems(row.microtasksLeft)}</td>
                    <td>{showItems(row.tasksLeft)}</td>
                  </tr>
                );
              })
            )}
            {finished && (
              <tr className="on finished">
                <td>
                  結束
                  <small className="rule-tag">■ 都空了</small>
                </td>
                <td colSpan={4}>✔ call stack、microtask queue、task queue 都空了，程式執行完畢。</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </details>
  );
}
