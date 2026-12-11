export function Controls({ index, last, onGo }: { index: number; last: number; onGo: (step: number) => void }) {
  const atStart = index === 0;
  const atEnd = index === last;
  return (
    <footer className="controls" role="group" aria-label="步驟控制">
      <button type="button" onClick={() => onGo(0)} disabled={atStart} aria-label="從頭">
        ⏮ <span className="btn-text">從頭</span>
      </button>
      <button type="button" onClick={() => onGo(index - 1)} disabled={atStart} aria-label="上一步">
        ◀ <span className="btn-text">上一步</span>
      </button>
      {atEnd ? (
        <button type="button" className="primary" onClick={() => onGo(0)}>
          ↺ 再看一次
        </button>
      ) : (
        <button type="button" className="primary" onClick={() => onGo(index + 1)}>
          下一步 ▶
        </button>
      )}
      <button type="button" onClick={() => onGo(last)} disabled={atEnd} aria-label="跳到最後">
        <span className="btn-text">跳到最後</span> ⏭
      </button>
      <div className="progress">
        <span className="count">
          第 <b>{index + 1}</b>／{last + 1} 步
        </span>
        <input
          id="step-progress"
          type="range"
          min={0}
          max={last}
          value={index}
          onChange={(event) => onGo(Number(event.target.value))}
          aria-label="跳到第幾步"
          aria-valuetext={`第 ${index + 1} 步，共 ${last + 1} 步`}
        />
      </div>
      <span className="key-hint">← → 空白鍵</span>
    </footer>
  );
}
