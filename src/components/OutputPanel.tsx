import { useEffect, useRef } from 'react';
import { scrollWithin } from './scroll';

export function OutputPanel({
  output,
  fresh,
  stepNumber,
  onJump,
  finished,
  dim = false,
}: {
  finished: boolean;
  dim?: boolean;
  output: { text: string; step: number }[];
  /** 這一步涵蓋的詳細步驟範圍，這段時間印出的行要標示 */
  fresh: [number, number];
  /** 詳細步驟編號 → 畫面上的第幾步（簡單模式會合併步驟） */
  stepNumber: (detail: number) => number;
  onJump: (step: number) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const list = ref.current;
    scrollWithin(list, list?.querySelector('.fresh') ?? list?.lastElementChild?.lastElementChild);
  }, [output.length, fresh[1]]);

  return (
    <section className={`panel output-panel slot-out${dim ? ' dim' : ''}`} aria-label="印出結果">
      <div className="panel-head">
        <h2>印出結果</h2>
        {output.length > 0 && <span className="panel-meta">共 {output.length} 行</span>}
      </div>
      {finished && output.length > 0 && (
        <p className="final-order">
          <span>最後的順序</span>
          <code>{output.map((row) => row.text).join(' → ')}</code>
        </p>
      )}
      <div ref={ref} className="console">
        {output.length === 0 ? (
          <p className="empty">（還沒印出）</p>
        ) : (
          <ol className="output-list">
            {output.map((row, index) => (
              <li key={`${row.step}-${index}`} className={row.step >= fresh[0] && row.step <= fresh[1] ? 'fresh' : undefined}>
                <button type="button" onClick={() => onJump(row.step)} title={`跳到第 ${stepNumber(row.step)} 步`}>
                  <code>{row.text}</code>
                  <span className="at">第 {stepNumber(row.step)} 步</span>
                </button>
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}
