import { useCallback, useEffect, useMemo, useState } from 'react';
import { roundRows } from '../engine/rounds';
import { stateAt } from '../engine/state';
import { AREAS, AREA_NAME, diffAreas } from '../engine/changes';
import { displayStep, groupOf, groupSteps, type Mode } from '../engine/simplify';
import { lessons } from '../lessons';
import type { Area, Item, Step } from '../lessons/types';
import { AreaBox } from '../components/AreaBox';
import { CodeView } from '../components/CodeView';
import { Controls } from '../components/Controls';
import { LessonPicker } from '../components/LessonPicker';
import { EventLoopBox } from '../components/EventLoopBox';
import { OutputPanel } from '../components/OutputPanel';
import { RoundTable } from '../components/RoundTable';

const HINT_KEY = 'event-loop-tutor:hint-dismissed';

function readHintDismissed(): boolean {
  try {
    return window.localStorage.getItem(HINT_KEY) === '1';
  } catch {
    return false;
  }
}

/** 這一步沒有對應的行時，沿用前面最近一步的行，讓手機版的程式碼不會跳來跳去。 */
function focusLine(steps: Step[], index: number): number | null {
  for (let i = index; i >= 0; i--) {
    const line = steps[i].line;
    if (line !== null) return line;
  }
  return null;
}

/** call stack 的說明：直接說出誰正在執行、誰在等誰，不用「上面／下面」。 */
function stackHint(stack: Item[]): string {
  if (stack.length === 0) return '現在沒有任何程式在執行。';
  const [running, ...waiting] = stack;
  const waits = waiting.map((item, i) => `${item.label} 要等 ${(i === 0 ? running : waiting[i - 1]).label} 做完才能繼續`);
  return [`正在執行：${running.label}。`, waits.length ? `${waits.join('；')}。` : ''].join('');
}

/** call stack 每一項旁邊的標記：正在執行的那個，和其他項目在等誰。 */
function stackMarks(stack: Item[]): Map<string, string> {
  return new Map(stack.map((item, i) => [item.id, i === 0 ? '正在執行' : `等 ${stack[i - 1].label} 做完`]));
}

const SKIP_SPACE = new Set(['BUTTON', 'A', 'INPUT', 'SELECT', 'TEXTAREA', 'SUMMARY']);

const MODE_KEY = 'event-loop-tutor:mode';

function readMode(): Mode {
  try {
    return window.localStorage.getItem(MODE_KEY) === 'detail' ? 'detail' : 'simple';
  } catch {
    return 'simple';
  }
}

export function PracticePage({ keysEnabled, inert }: { keysEnabled: boolean; inert: boolean }) {
  const [lessonId, setLessonId] = useState(lessons[0].id);
  /** 目前位置，一律用「詳細步驟」的編號記，所以切換簡單／詳細時會停在同一個地方 */
  const [pos, setPos] = useState(0);
  const [mode, setModeState] = useState<Mode>(readMode);
  const [hintDismissed, setHintDismissed] = useState(readHintDismissed);
  const lesson = lessons.find((item) => item.id === lessonId) ?? lessons[0];
  const lastDetail = lesson.steps.length - 1;
  const nextLesson = lessons[lessons.indexOf(lesson) + 1];

  const groups = useMemo(() => groupSteps(lesson, mode), [lesson, mode]);
  const gi = groupOf(groups, Math.min(pos, lastDetail));
  const group = groups[gi];
  const last = groups.length - 1;
  const finished = group.end === lastDetail;
  const current = useMemo(() => displayStep(lesson, group), [lesson, group]);

  const state = useMemo(() => stateAt(lesson, group.end), [lesson, group]);
  const before = useMemo(() => stateAt(lesson, group.start - 1), [lesson, group]);
  const rows = useMemo(() => roundRows(lesson, group.end), [lesson, group]);
  const stack = useMemo(() => [...state.stack].reverse(), [state]);
  const changes = useMemo(() => diffAreas(before, state), [before, state]);
  const stackChange = useMemo(
    () => ({ ...changes.stack, removed: [...changes.stack.removed].reverse() }),
    [changes],
  );

  // Event Loop 這一步從哪個 queue 搬了什麼到 call stack
  const moving = useMemo(() => {
    for (let i = group.start; i <= group.end; i++) {
      const kind = lesson.steps[i].kind;
      if (kind !== 'take-microtask' && kind !== 'take-task') continue;
      const from: Area = kind === 'take-microtask' ? 'microtasks' : 'tasks';
      const item = stateAt(lesson, i - 1)[from][0];
      return item ? { from: AREA_NAME[from], label: item.label } : null;
    }
    return null;
  }, [lesson, group]);

  // 這一步該看哪裡：有變動的區塊維持清楚，其他變淡
  const changed = (area: Area) => changes[area].added.size > 0 || changes[area].removed.length > 0;
  const printed = state.output.some((row) => row.step >= group.start && row.step <= group.end);
  const prevPhase = gi > 0 ? lesson.steps[groups[gi - 1].end].phase : null;
  const rulesActive = prevPhase === null || prevPhase !== current.phase || finished;
  const look = useMemo(() => {
    const list: string[] = [];
    if (current.line !== null) list.push(`第 ${current.line} 行程式碼`);
    const order: Area[] = [
      ...AREAS.filter((area) => changes[area].removed.length > 0),
      ...AREAS.filter((area) => changes[area].added.size > 0),
    ];
    if (moving) list.push('Event Loop');
    for (const area of order) if (!list.includes(AREA_NAME[area])) list.push(AREA_NAME[area]);
    if (printed) list.push('印出結果');
    if (rulesActive && gi > 0 && !moving) list.push('Event Loop');
    return list;
  }, [current, changes, printed, rulesActive, gi, moving]);

  const go = useCallback(
    (next: number) => {
      const target = groups[Math.max(0, Math.min(groups.length - 1, next))];
      setPos(target.end);
    },
    [groups],
  );
  const jumpToDetail = useCallback((detail: number) => setPos(groups[groupOf(groups, detail)].end), [groups]);

  const setMode = (next: Mode) => {
    setModeState(next);
    try {
      window.localStorage.setItem(MODE_KEY, next);
    } catch {
      // 存不進去也沒關係
    }
  };

  useEffect(() => {
    if (!keysEnabled) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const tag = (event.target as HTMLElement | null)?.tagName ?? '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        go(gi - 1);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        go(gi + 1);
      } else if (event.key === 'Home') {
        event.preventDefault();
        go(0);
      } else if (event.key === 'End') {
        event.preventDefault();
        go(last);
      } else if (event.key === ' ' && !SKIP_SPACE.has(tag)) {
        event.preventDefault();
        go(gi + 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [go, last, gi, keysEnabled]);

  const dismissHint = () => {
    setHintDismissed(true);
    try {
      window.localStorage.setItem(HINT_KEY, '1');
    } catch {
      // 存不進去也沒關係，只是下次還會看到提示
    }
  };

  const pickLesson = (id: string) => {
    setLessonId(id);
    setPos(0);
  };

  return (
    <div className="app" inert={inert}>
      <header className="bar">
        <span className="brand">Event Loop 小教室</span>
        <LessonPicker lessons={lessons} currentId={lesson.id} onPick={pickLesson} />
        <p className="summary" title={lesson.summary}>
          {lesson.summary}
        </p>
        <div className="mode-switch" role="group" aria-label="步驟要拆多細">
          <button type="button" aria-pressed={mode === 'simple'} onClick={() => setMode('simple')}>
            簡單
          </button>
          <button type="button" aria-pressed={mode === 'detail'} onClick={() => setMode('detail')}>
            詳細
          </button>
        </div>
        <a className="guide-btn" href="#guide">
          <span aria-hidden="true">📖 </span>說明
        </a>
      </header>

      {!hintDismissed && (
        <div className="hint-bar" role="note">
          <span>
            第一次來？先看 <a href="#guide">📖 說明</a>，3 分鐘看懂規則。之後按「下一步」或空白鍵，一步一步看程式怎麼跑。
          </span>
          <button type="button" onClick={dismissHint} aria-label="關閉提示">
            ✕
          </button>
        </div>
      )}

      {finished && (
        <div className="finish-bar" role="status">
          <span>
            <strong>✔ 執行完畢</strong>　印出順序：
            <code>{state.output.map((row) => row.text).join(' → ') || '（沒有印出任何東西）'}</code>
          </span>
          <span className="finish-actions">
            <button type="button" onClick={() => go(0)}>
              ↺ 再看一次
            </button>
            {nextLesson && (
              <button type="button" className="primary" onClick={() => pickLesson(nextLesson.id)}>
                下一題：{nextLesson.title} →
              </button>
            )}
          </span>
        </div>
      )}

      <main className="board">
        <div className="col col-left">
          <CodeView
            code={lesson.code}
            step={current}
            stepIndex={gi}
            look={look}
            focus={current.line ?? focusLine(lesson.steps, group.end)}
            frame={state.stack.at(-1)}
          />
        </div>

        <div className="col col-right">
          <AreaBox
            title="櫃檯"
            term="call stack"
            hint={stackHint(stack)}
            tone="stack"
            items={stack}
            marks={stackMarks(stack)}
            change={stackChange}
            dim={!changed('stack')}
          />
          <AreaBox
            title="瀏覽器後台"
            term="Web APIs"
            hint="幫忙計時、等網路"
            tone="webapi"
            items={state.webApis}
            queue
            change={changes.webApis}
            dim={!changed('webApis')}
          />
          <EventLoopBox step={current} moving={moving} dim={!moving && !rulesActive} />
          <AreaBox
            title="號碼牌"
            term="task queue"
            hint="補件區空了才叫，一次只叫一個"
            tone="task"
            items={state.tasks}
            mark="下一個"
            queue
            change={changes.tasks}
            dim={!changed('tasks')}
          />
          <AreaBox
            title="補件區"
            term="microtask queue"
            hint="優先處理，一次全部清空"
            tone="micro"
            items={state.microtasks}
            mark="下一個"
            queue
            change={changes.microtasks}
            dim={!changed('microtasks')}
          />
          <OutputPanel
            output={state.output}
            fresh={[group.start, group.end]}
            stepNumber={(detail) => groupOf(groups, detail) + 1}
            onJump={jumpToDetail}
            finished={finished}
            dim={!printed && !finished}
          />
          <RoundTable rows={rows} step={group.end} finished={finished} dim={!rulesActive} />
        </div>
      </main>

      <Controls index={gi} last={last} onGo={go} />
    </div>
  );
}
