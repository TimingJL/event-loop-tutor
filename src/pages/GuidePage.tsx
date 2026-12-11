import { useEffect, useRef } from 'react';

/** 說明面板：從右邊滑出，關掉後操作台停在原來那一步。 */
export function GuideDrawer({ hash, onClose }: { hash: string; onClose: () => void }) {
  const bodyRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  useEffect(() => {
    const body = bodyRef.current;
    if (!body) return;
    const id = hash.slice(1);
    const target = id && id !== 'guide' ? body.querySelector<HTMLElement>(`#${CSS.escape(id)}`) : null;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const top = target ? target.getBoundingClientRect().top - body.getBoundingClientRect().top + body.scrollTop - 12 : 0;
    body.scrollTo({ top, behavior: reduced ? 'auto' : 'smooth' });
    if (target) {
      target.classList.remove('flash');
      void target.offsetWidth;
      target.classList.add('flash');
    }
  }, [hash]);

  return (
    <div className="drawer-layer">
      <div className="drawer-backdrop" onClick={onClose} aria-hidden="true" />
      <aside className="drawer" role="dialog" aria-modal="true" aria-labelledby="drawer-title">
        <div className="drawer-head">
          <h1 id="drawer-title">📖 說明</h1>
          <nav className="drawer-toc" aria-label="說明目錄">
            <a href="#guide-what">什麼是</a>
            <a href="#guide-analogy">比喻</a>
            <a href="#guide-steps">步驟</a>
            <a href="#guide-mistakes">常見誤會</a>
            <a href="#guide-howto">怎麼用</a>
          </nav>
          <button ref={closeRef} type="button" className="close-btn" onClick={onClose} aria-label="關閉說明">
            ✕
          </button>
        </div>
        <div ref={bodyRef} className="drawer-body">
          <GuideContent onClose={onClose} />
        </div>
      </aside>
    </div>
  );
}

function GuideContent({ onClose }: { onClose: () => void }) {
  return (
    <article className="guide">
      <section id="guide-what">
        <h2>一、什麼是 Event Loop</h2>
        <p>
          JavaScript <strong>一次只能做一件事</strong>，就像銀行只有一個櫃檯行員。
        </p>
        <p>
          可是網頁常常要等東西，例如等計時器、等網路回應、等使用者點按鈕。如果行員一直站著等，後面的人全都卡住，網頁就會當掉。
        </p>
        <p>
          所以 JavaScript 的做法是：<strong>要等的事先交出去，不在櫃檯上等。等好了再排隊回來辦。</strong>
        </p>
        <p>
          <strong>Event Loop 就是行員決定「下一個辦誰」的規則。</strong>
        </p>
      </section>

      <section id="guide-analogy">
        <h2>二、銀行比喻</h2>
        <p>操作台中間的四個區塊，用的就是這四種顏色。先把顏色認熟，等一下看步驟不會迷路。</p>
        <p>task queue 也有人叫 macrotask queue，是同一個東西。畫面上只放一個「號碼牌」區塊。</p>
        <div className="table-wrap">
          <table className="glossary">
            <thead>
              <tr>
                <th>程式裡的名詞</th>
                <th>中文</th>
                <th>銀行比喻</th>
                <th>說明</th>
              </tr>
            </thead>
            <tbody>
              <tr id="guide-stack" className="tone-stack">
                <td data-label="名詞">call stack</td>
                <td data-label="中文">執行中（call stack）</td>
                <td data-label="比喻">櫃檯</td>
                <td data-label="說明">正在執行的程式。只有一個行員，一次只能辦一件事。呼叫函式時，那個函式也會放進 call stack，而且先執行它；原本的程式要等它做完才繼續。例如整段程式碼呼叫 a() 時，正在執行的是 a()，整段程式碼在等 a() 做完。</td>
              </tr>
              <tr id="guide-task" className="tone-task">
                <td data-label="名詞">task queue（macrotask queue）</td>
                <td data-label="中文">一般排隊區（task queue）</td>
                <td data-label="比喻">號碼牌</td>
                <td data-label="說明">setTimeout、點擊事件等。按順序叫號，一次只叫一個。</td>
              </tr>
              <tr id="guide-microtask" className="tone-micro">
                <td data-label="名詞">microtask queue</td>
                <td data-label="中文">優先排隊區（microtask queue）</td>
                <td data-label="比喻">補件區</td>
                <td data-label="說明">.then、await 後面的程式。每次都要全部清空，才能叫下一號。</td>
              </tr>
              <tr id="guide-webapi" className="tone-webapi">
                <td data-label="名詞">Web APIs</td>
                <td data-label="中文">瀏覽器後台</td>
                <td data-label="比喻">銀行後台</td>
                <td data-label="說明">幫忙計時、等網路。時間到了，就把工作放進一般排隊區。</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section id="guide-steps">
        <h2>三、執行步驟</h2>
        <p>行員永遠照這個順序做：</p>
        <ol>
          <li>
            <strong>先把整段程式從頭到尾跑完</strong>：這是第一位客人。
          </li>
          <li>
            <strong>把優先排隊區（補件區）清空</strong>：裡面有幾個就辦幾個。辦到一半又有人來補件，也要一起辦完。
          </li>
          <li>
            <strong>從一般排隊區叫一個號碼</strong>：只叫<strong>一個</strong>，辦完。
          </li>
          <li>
            <strong>回到第 2 步</strong>，一直重複，直到兩個排隊區都空了。
          </li>
        </ol>
        <p className="flow" aria-label="執行順序">
          <span>跑完整段程式碼</span>
          <span className="arrow" aria-hidden="true">
            →
          </span>
          <span>清空補件區</span>
          <span className="arrow" aria-hidden="true">
            →
          </span>
          <span>叫一號</span>
          <span className="arrow" aria-hidden="true">
            →
          </span>
          <span>清空補件區</span>
          <span className="arrow" aria-hidden="true">
            →
          </span>
          <span>叫一號</span>
          <span className="arrow" aria-hidden="true">
            →
          </span>
          <span>…</span>
        </p>
        <p>瀏覽器會在第 2 步和第 3 步之間找機會更新畫面。初學者可以先不管。</p>
      </section>

      <section id="guide-mistakes">
        <h2>四、常見誤會</h2>
        <ul>
          <li>
            <strong>setTimeout(..., 0) 不是馬上執行</strong>
            ：它只是「0 毫秒後拿號碼牌」，還是要等櫃檯空了、補件區清空了，才輪到它。
          </li>
          <li>
            <strong>補件區一定比號碼牌先</strong>：所以 .then 一定比 setTimeout 先跑。
          </li>
          <li>
            <strong>號碼牌一次只叫一個，補件區一次清空</strong>：兩邊規則不一樣，這是最容易搞錯的地方。
          </li>
          <li>
            <strong>new Promise(...) 裡面的程式是馬上執行的</strong>：只有 .then 裡面的才要排隊。因為 new Promise 裡面是「開始做事」的程式，要馬上開始才會有結果；.then 是預約「結果出來之後要做的事」，本來就是之後才跑。
          </li>
          <li>
            <strong>就算 Promise 已經完成，.then 也一律排隊</strong>：不會因為結果早就出來了就馬上執行。這樣程式的順序才固定。例如：
            <pre className="guide-code">{`let x = 0;
promise.then(() => console.log(x));
x = 1;`}</pre>
            如果「已經完成就馬上執行」，會印出 0；「還沒完成才排隊」，會印出 1。同一段程式結果不一定，很難寫也很難除錯。所以 JavaScript 規定一律排隊，永遠印出 1。排的是 microtask queue，因為 .then 通常是接著上一件事繼續做，希望目前的程式一跑完就馬上處理。
          </li>
          <li>
            <strong>await 會把函式切成兩半</strong>：await 前面的部分馬上執行，後面的部分被放進補件區。
          </li>
          <li>
            <strong>async 函式不會晚一點才跑</strong>：呼叫 async 函式時，裡面的程式一樣從第一行馬上開始，遇到 await 才暫停。所以 await b() 會先把 b() 跑完，拿到結果之後才開始等。
          </li>
        </ul>
      </section>

      <section id="guide-howto">
        <h2>五、怎麼使用操作台</h2>
        <p>上方的下拉選單選一題。換題目會回到第 1 步。建議從第 1 題開始，一次看懂一個規則。</p>
        <ul>
          <li>
            <strong>簡單／詳細</strong>：右上角可以切換。「簡單」把小步驟合在一起，步數比較少；「詳細」每一個小動作都分開。建議先用簡單看懂，再用詳細看細節。
          </li>
          <li>
            <strong>左邊：程式碼和說明框</strong>。▶ 和黃底是這一步對到的那一行；藍線是現在正在執行的那件工作涵蓋的範圍。下面的說明框寫這一步在做什麼，「👀 這一步看：」告訴你接著要看哪裡。
          </li>
          <li>
            <strong>右邊：五個框</strong>。call stack、Web APIs、Event Loop、task queue、microtask queue。這一步有動到的框會亮起來，沒動到的會變淡（滑鼠移過去就恢復）。剛放進來的東西標「＋」，剛被拿走的會留一個劃掉的虛線框，寫它去了哪裡。
          </li>
          <li>
            <strong>Event Loop 框</strong>：把東西從 queue 搬到 call stack 的就是它。搬東西的那一步，它會亮起來並寫出搬了什麼。下面的 ①②③ 是它遵守的規則，「◀ 現在」是目前在做的那一條。
          </li>
          <li>
            <strong>印出結果</strong>：旁邊寫是第幾步印的，點一下可以跳回那一步。
          </li>
          <li>
            <strong>每一輪的狀態</strong>：預設收起來，按一下才展開。列出每一輪執行了什麼、印了什麼、queue 裡還剩什麼。
          </li>
        </ul>
        <p>
          畫面底部的控制列有「從頭」「上一步」「下一步」「跳到最後」，也可以拖拉進度條。鍵盤：→ 或空白鍵是下一步，← 上一步，Home 從頭，End 跳到最後。
        </p>
        <p>
          <button type="button" className="start" onClick={onClose}>
            關閉說明，開始練習
          </button>
        </p>
      </section>
    </article>
  );
}
