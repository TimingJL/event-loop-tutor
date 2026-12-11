import { useEffect, useRef, useState } from 'react';
import type { DisplayStep } from '../engine/simplify';
import type { Item } from '../lessons/types';
import { KindBadge } from './KindBadge';
import { rangeText } from './range';
import { scrollWithin } from './scroll';
import { RichText } from './TermLink';

/** 手機版只顯示目前這一行前後幾行。 */
const NEAR = 3;

/**
 * 這一步的說明。固定在程式碼區底部、高度固定，
 * 所以程式碼的排版不會因為說明長短而移動。文字太長時在框裡捲動。
 */
function StepNote({ step, stepIndex, look }: { step: DisplayStep; stepIndex: number; look: string[] }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.scrollTo({ top: 0 });
  }, [stepIndex, step.title]);

  return (
    <div ref={ref} className="note-dock" aria-live="polite">
      <p className="note-where">
        <span className="note-step">第 {stepIndex + 1} 步</span>
        <span className={`note-line${step.line === null ? ' none' : ''}`}>
          {step.line !== null ? `▶ 第 ${step.line} 行` : '沒有對應到某一行程式碼'}
        </span>
        <KindBadge kind={step.kind} />
      </p>
      <p className="note-title">{step.title}</p>
      {look.length > 0 && (
        <p className="note-look">
          <span aria-hidden="true">👀 </span>這一步看：{look.join(' → ')}
        </p>
      )}
      <p className="note-text">
        <RichText text={step.explain} />
      </p>
      {step.analogy && (
        <p className="note-analogy">
          🏦 <RichText text={step.analogy} />
        </p>
      )}
      {step.parts.length > 1 && (
        <p className="note-parts">
          這一步合併了 {step.parts.length} 個小步驟：{step.parts.join(' → ')}。切到「詳細」可以一個一個看。
        </p>
      )}
    </div>
  );
}

export function CodeView({
  code,
  step,
  stepIndex,
  look,
  focus,
  frame,
}: {
  code: string;
  step: DisplayStep;
  stepIndex: number;
  /** 這一步要看的地方，照順序 */
  look: string[];
  focus: number | null;
  /** call stack 裡正在執行的那件工作，程式碼左邊會標出它的範圍 */
  frame: Item | undefined;
}) {
  const ref = useRef<HTMLPreElement>(null);
  const [expanded, setExpanded] = useState(false);
  const lines = code.split('\n');
  const line = step.line;

  useEffect(() => {
    scrollWithin(ref.current, ref.current?.querySelector('.code-line.on'));
  }, [stepIndex, code, line]);

  const center = focus ?? 1;
  const hasFar = lines.length > NEAR * 2 + 1;

  return (
    <section className={`panel code-panel${expanded ? ' expanded' : ''}`} aria-label="程式碼和這一步的說明">
      <div className="panel-head">
        <h2>程式碼</h2>
        {frame && (
          <span className="frame-legend" title="程式碼左邊的藍線，是現在正在執行的那件工作涵蓋的範圍">
            <i aria-hidden="true" />
            正在執行：{frame.label}（{rangeText(frame.range)}）
          </span>
        )}
        {hasFar && (
          <button type="button" className="mini-btn mobile-only" onClick={() => setExpanded((value) => !value)}>
            {expanded ? '只看附近' : '看全部'}
          </button>
        )}
      </div>
      <pre ref={ref} className="code">
        {lines.map((text, index) => {
          const number = index + 1;
          const on = line === number;
          const far = Math.abs(number - center) > NEAR;
          const inFrame = !!frame && number >= frame.range[0] && number <= frame.range[1];
          return (
            <div key={number} className={`code-line${on ? ' on' : ''}${far ? ' far' : ''}${inFrame ? ' in-frame' : ''}`}>
              <span className="ln">{on ? '▶' : number}</span>
              <code>{text || ' '}</code>
            </div>
          );
        })}
      </pre>
      <StepNote step={step} stepIndex={stepIndex} look={look} />
    </section>
  );
}
