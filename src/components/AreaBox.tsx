import type { AreaChange } from '../engine/changes';
import type { Item } from '../lessons/types';
import { rangeText } from './range';

export function AreaBox({
  title,
  term,
  hint,
  tone,
  items,
  change,
  mark,
  marks,
  queue = false,
  dim = false,
}: {
  /** 這一步沒有變化，變淡 */
  dim?: boolean;
  title: string;
  term: string;
  hint: string;
  tone: 'stack' | 'micro' | 'task' | 'webapi';
  items: Item[];
  /** 這一步在這個區塊裡動了哪些東西 */
  change: AreaChange;
  /** 第一個項目旁邊的標記，例如「下一個」「辦理中」 */
  mark?: string;
  /** 指定每個項目旁邊的標記（id → 文字），有給就不用 mark */
  marks?: Map<string, string>;
  /** 排隊區：項目由左到右橫排 */
  queue?: boolean;
}) {
  const active = change.added.size > 0 || change.removed.length > 0;
  const empty = items.length === 0 && change.removed.length === 0;
  return (
    <section className={`area tone-${tone} slot-${tone}${active ? ' active' : ''}${dim ? ' dim' : ''}`} aria-label={`${term}（${title}）`}>
      <div className="area-head">
        <h2>
          {term}
          <span className="term-sub">{title}</span>
        </h2>
      </div>
      <p className="hint">{hint}</p>
      {empty ? (
        <p className="empty">（空）</p>
      ) : (
        <ol className={`area-list${queue ? ' queue' : ''}`}>
          {/* 剛被拿走的先留一個虛線框，說明它去了哪裡（被拿走的一定是正在執行的那個，或排隊排第一個的那個） */}
          {change.removed.map(({ item, note }) => (
            <li key={`gone-${item.id}`} className="area-item gone">
              <span className="item-label">
                <span>
                  {item.label}
                  <span className="item-range">（{rangeText(item.range)}）</span>
                </span>
              </span>
              <em className="tag">{note}</em>
            </li>
          ))}
          {items.map((item, index) => {
            const added = change.added.get(item.id);
            return (
              <li key={item.id} className={`area-item${index === 0 ? ' first' : ''}${added ? ' added' : ''}`}>
                <span className="item-label">
                  <span>
                    {item.label}
                    <span className="item-range">（{rangeText(item.range)}）</span>
                  </span>
                  {item.note && <small className="item-note">{item.note}</small>}
                </span>
                {added ? (
                  <em className="tag">{added}</em>
                ) : marks?.has(item.id) ? (
                  <em className={index === 0 ? 'next' : 'wait'}>{marks.get(item.id)}</em>
                ) : (
                  mark && index === 0 && <em className="next">{mark}</em>
                )}
              </li>
            );
          })}
          {items.length === 0 && <li className="empty">（現在是空的）</li>}
        </ol>
      )}
    </section>
  );
}
