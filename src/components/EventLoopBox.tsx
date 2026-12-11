import type { Phase, Step } from '../lessons/types';

const RULES: { id: 1 | 2 | 3 | 5; n: string; label: string }[] = [
  { id: 1, n: '①', label: '跑完整段程式碼' },
  { id: 2, n: '②', label: '清空 microtask queue' },
  { id: 3, n: '③', label: '從 task queue 拿一個，再回到 ②' },
  { id: 5, n: '■', label: '兩個 queue 都空了 → 結束' },
];

const DEFAULT_NOTE: Record<Phase, string> = {
  1: '先把整段程式碼跑完。queue 裡的東西都要等。',
  2: '把 microtask queue 全部清空，才可以拿下一個 task。',
  3: '從 task queue 拿一個出來執行，一次只拿一個。',
  4: '兩個 queue 都空了，這段程式結束。',
};

function ruleState(id: 1 | 2 | 3 | 5, phase: Phase): 'current' | 'done' | 'idle' | 'finished' {
  if (phase === 4) return id === 5 ? 'finished' : 'done';
  if (id === 5) return 'idle';
  if (id === phase) return 'current';
  if (id < phase) return 'done';
  return 'idle';
}

/** Event Loop 框：把東西從 queue 搬到 call stack 的就是它。規則也放在這裡。 */
export function EventLoopBox({
  step,
  moving,
  dim = false,
}: {
  step: Step;
  /** 這一步 Event Loop 從哪個 queue 搬了什麼到 call stack */
  moving: { from: string; label: string } | null;
  dim?: boolean;
}) {
  return (
    <section
      className={`area tone-loop slot-loop${moving ? ' active' : ''}${dim ? ' dim' : ''}`}
      aria-label="Event Loop"
    >
      <div className="area-head">
        <h2>
          Event Loop
          <span className="term-sub">行員的規則</span>
        </h2>
        <a className="mini-link" href="#guide-steps">
          為什麼？
        </a>
      </div>
      <div className="loop-body">
        <span className={`loop-icon${moving ? ' spin' : ''}`} aria-hidden="true">
          ↻
        </span>
        {moving ? (
          <p className="loop-move">
            把 <code>{moving.label}</code>
            <br />從 <b>{moving.from}</b> 搬到 <b>call stack</b>
          </p>
        ) : (
          <p className="loop-move idle">{step.phaseNote ?? DEFAULT_NOTE[step.phase]}</p>
        )}
      </div>
      <ol className="rule-steps">
        {RULES.map((rule) => {
          const state = ruleState(rule.id, step.phase);
          return (
            <li
              key={rule.id}
              className={state}
              aria-current={state === 'current' || state === 'finished' ? 'step' : undefined}
            >
              <span className="n">{rule.n}</span>
              <span className="label">{rule.label}</span>
              {state === 'done' && <span className="status">✔</span>}
              {state === 'current' && <span className="status now">◀ 現在</span>}
              {state === 'finished' && <span className="status">✔</span>}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
