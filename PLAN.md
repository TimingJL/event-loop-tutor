# Event Loop 小教室：開發規劃

> 這份文件是給 AI 開發工具（Cursor）照著實作用的完整規劃。
> 請依照「開發順序」一個階段一個階段做，每個階段做完都要能跑起來、測試要通過。

---

## 1. 這個專案要做什麼

一個網頁，幫助**完全不懂**的人理解 JavaScript 的 Event Loop。

使用者可以一步一步看一段程式怎麼執行，每一步都用中文說明：
- 現在跑到第幾行
- 這一步在做什麼（直接執行？放進 call stack？放進哪個排隊區？從排隊區拿出來？）
- 為什麼是這個順序
- 用銀行櫃檯來比喻

### 要解決的問題（參考 JS Visualizer 9000 的缺點）

| 現有工具的問題 | 我們的做法 |
|---|---|
| 沒有說明什麼是 call stack、microtask queue、task queue | 有一個說明頁，練習時名詞可以點回說明 |
| 步驟直接執行，沒說這一步在做什麼 | 每一步都有標題、說明、動作種類標籤 |
| 看不懂 Event Loop 的四個步驟為什麼這樣跑 | 畫面上固定顯示規則，標出現在在哪一步，並說明原因 |
| 不能上一步、不能從頭播放 | 從頭、上一步、下一步、跳到最後，支援鍵盤左右鍵 |
| 只有英文 | 全中文（繁體） |
| 印出的結果用一閃而過的提示框 | 固定的「印出結果」區塊，標出是第幾步印的 |
| 看不出每一輪的狀態 | 「每一輪的狀態」表格 |

### 這一版不做的事

- **不讓使用者自己貼程式碼**：題目和步驟都是事先寫好的資料
- 不處理 Node.js 特有的東西（`setImmediate`、`process.nextTick`）
- 不處理「瀏覽器更新畫面」那一步（說明頁提一句就好）
- 不做多語言

---

## 2. 技術選擇

- **Vite + React + TypeScript**
- 樣式：一般 CSS（CSS Modules 或單一 CSS 檔都可以），**不需要 UI 套件**
- 測試：**Vitest**
- 程式碼顯示：自己用 `<pre>` 加行號做，不需要語法上色套件（之後要加再說）
- 不需要後端，部署成靜態網站（之後可以放 Vercel）
- 開發用的 port 不要用 5174（已被其他專案使用）

---

## 3. 名詞與銀行比喻（全站統一用這套）

| 程式裡的名詞 | 中文顯示 | 銀行比喻 | 說明 |
|---|---|---|---|
| call stack | 執行中（call stack） | 櫃檯 | 正在執行的程式。只有一個行員，一次只能辦一件事 |
| task queue（也叫 macrotask queue） | 一般排隊區（task queue） | 號碼牌 | `setTimeout`、點擊事件等。按順序叫號，**一次只叫一個** |
| microtask queue | 優先排隊區（microtask queue） | 補件區 | `.then`、`await` 後面的程式。**每次都要全部清空**才能叫下一號 |
| Web APIs | 瀏覽器後台 | 銀行後台 | 幫忙計時、等網路。時間到了就把工作放進一般排隊區 |
| event loop | Event Loop | 行員的規則 | 決定下一個辦誰 |

注意：**task queue 和 macrotask queue 是同一個東西**，畫面上只用一個區塊，說明頁要講清楚這件事。

---

## 4. 頁面結構（已被第 14 節取代：版面以第 14 節為準，這裡只留內容參考）

上方有兩個分頁，用網址的 `#` 切換：

- `#guide` → **先看說明**
- `#practice` → **開始練習**（預設進第一題）

第一次進來顯示說明頁。說明頁最下面有「開始練習」按鈕。

### 4.1 說明頁（`#guide`）

每一段都要有 `id`，讓練習頁可以連過來（例如 `#guide-microtask`，點了之後切到說明頁並捲到該段）。

內容如下（可以微調文字，但意思不要改）：

#### 一、什麼是 Event Loop（id: `guide-what`）

JavaScript **一次只能做一件事**，就像銀行只有一個櫃檯行員。

可是網頁常常要等東西，例如等計時器、等網路回應、等使用者點按鈕。如果行員一直站著等，後面的人全都卡住，網頁就會當掉。

所以 JavaScript 的做法是：**要等的事先交出去，不在櫃檯上等。等好了再排隊回來辦。**

**Event Loop 就是行員決定「下一個辦誰」的規則。**

#### 二、銀行比喻（id: `guide-analogy`）

用第 3 節的表格。每個區塊用跟練習頁一樣的顏色，讓使用者認得出來。
每一列再拆出各自的 id：`guide-stack`、`guide-task`、`guide-microtask`、`guide-webapi`。

要寫一句：「task queue 也有人叫 macrotask queue，是同一個東西。」

#### 三、執行步驟（id: `guide-steps`）

行員永遠照這個順序做：

1. **先把整段程式從頭到尾跑完**：這是第一位客人
2. **把優先排隊區（補件區）清空**：裡面有幾個就辦幾個。辦到一半又有人來補件，也要一起辦完
3. **從一般排隊區叫一個號碼**：只叫**一個**，辦完
4. **回到第 2 步**，一直重複，直到兩個排隊區都空了

最好配一張簡單的流程圖（可以用 SVG 或 CSS 畫）：
`跑完主程式 → 清空補件區 → 叫一號 → 清空補件區 → 叫一號 → …`

補一句：瀏覽器會在第 2 步和第 3 步之間找機會更新畫面，初學者可以先不管。

#### 四、常見誤會（id: `guide-mistakes`）

- **`setTimeout(..., 0)` 不是馬上執行**：它只是「0 毫秒後拿號碼牌」，還是要等櫃檯空了、補件區清空了才輪到它
- **補件區一定比號碼牌先**：所以 `.then` 一定比 `setTimeout` 先跑
- **號碼牌一次只叫一個，補件區一次清空**：兩邊規則不一樣，這是最容易搞錯的地方
- **`new Promise(...)` 裡面的程式是馬上執行的**：只有 `.then` 裡面的才要排隊
- **`await` 會把函式切成兩半**：`await` 前面的部分馬上執行，後面的部分被放進補件區

#### 五、怎麼使用練習頁（id: `guide-howto`）

簡單說明練習頁每個區塊是什麼、按鈕怎麼用、顏色代表什麼。

### 4.2 練習頁（`#practice`）

#### 桌面版配置

```
┌─ 題目選單 ─────────────────────────────────────────────────────────┐
│ [1. 只有一般程式] [2. setTimeout] [3. Promise vs setTimeout] ...  │
└────────────────────────────────────────────────────────────────────┘
┌─ 程式碼 ──────────────────┐ ┌─ 這一步在做什麼 ───────────────────┐
│ 1   console.log('1');     │ │ 第 5 步／共 13 步                  │
│ 2   setTimeout(...)       │ │ [🟣 放進優先排隊區]                 │
│ 3 ▶ Promise...then(...)   │ │ 標題：.then 的程式先去補件區排隊    │
│ 4   console.log('4');     │ │ 說明：……                           │
└───────────────────────────┘ │ 🏦 比喻：……                         │
                              └────────────────────────────────────┘
┌─ Event Loop 規則（目前在哪一步）──────────────────────────────────┐
│ ① 跑完主程式 ✔   ② 清空補件區   ③ 叫一號   ④ 回到 ②              │
│ 目前在 ①：主程式還沒跑完，所以排隊區的東西都要等                  │
└────────────────────────────────────────────────────────────────────┘
┌─ 櫃檯（call stack）─┐ ┌─ 補件區（microtask）─┐ ┌─ 號碼牌（task）─┐ ┌─ 後台 ─┐
│ 主程式              │ │ then → log('3')      │ │ timeout → log('2')│ │       │
└─────────────────────┘ └──────────────────────┘ └───────────────────┘ └───────┘
┌─ 印出結果 ─────────────────┐
│ 1    ← 第 2 步              │
│ 4    ← 第 6 步              │
└─────────────────────────────┘
          [⏮ 從頭]  [◀ 上一步]  [下一步 ▶]  [跳到最後 ⏭]
┌─ 每一輪的狀態 ────────────────────────────────────────────────────┐
│ 輪次 │ 規則步驟     │ 執行了什麼 │ 印出 │ 補件區剩 │ 號碼牌剩       │
│ 第1輪 │ ① 主程式    │ 整段程式   │ 1, 4 │ log('3') │ log('2')       │
│      │ ② 清空補件區 │ log('3')   │ 3    │ （空）   │ log('2')       │
│ 第2輪 │ ③ 叫一號    │ log('2')   │ 2    │ （空）   │ （空）         │
└───────────────────────────────────────────────────────────────────┘
```

#### 手機版

全部改成上下排列，順序：題目選單 → 程式碼 → 這一步在做什麼 → 控制按鈕 → 四個區塊（兩欄）→ 印出結果 → Event Loop 規則 → 每一輪的狀態。
控制按鈕在手機版要**固定在畫面最下方**，方便一直按。

#### 各區塊詳細規格

**題目選單**
- 顯示題號和題名，目前這題要標出來
- 切換題目時回到第 0 步

**程式碼區**
- 有行號
- 目前這一步的行要標示（背景色 + 左邊箭頭）
- 如果這一步沒有對應的行（例如「主程式結束」），就不標

**這一步在做什麼**
- 「第 N 步／共 M 步」
- **動作種類標籤**（有顏色，見下表）
- 標題（一句話）
- 說明（2～4 句）
- 比喻（選填，前面加銀行圖示，字體較淡）
- 說明文字裡的名詞（call stack、microtask queue 等）要做成連結，點了跳到說明頁對應段落

**動作種類**（`kind`），顏色要跟四個區塊的顏色對應：

| kind | 標籤文字 | 顏色對應 |
|---|---|---|
| `start` | 開始執行 | 櫃檯色 |
| `run` | 直接執行 | 綠色 |
| `push-stack` | 放上櫃檯（call stack） | 櫃檯色 |
| `pop-stack` | 離開櫃檯（call stack） | 櫃檯色 |
| `to-webapi` | 交給瀏覽器後台 | 後台色 |
| `webapi-to-task` | 後台放進一般排隊區 | 號碼牌色 |
| `to-microtask` | 放進優先排隊區 | 補件區色 |
| `take-microtask` | 從優先排隊區拿出來執行 | 補件區色 |
| `take-task` | 從一般排隊區叫一號 | 號碼牌色 |
| `check` | 行員檢查規則 | 灰色 |
| `done` | 全部結束 | 灰色 |

**Event Loop 規則區**
- 固定顯示 ① ② ③ ④ 四個步驟
- 目前所在的步驟要亮起來，已經做過的打勾
- 下面一行字說明「為什麼現在在這一步」（來自步驟資料的 `phaseNote`，沒有的話用該步驟的預設說明）

**四個區塊（櫃檯、補件區、號碼牌、後台）**
- 每個區塊標題同時顯示比喻和英文名詞，例如「櫃檯（call stack）」
- 區塊內的項目照順序排；排隊區的「下一個會被拿出來的」要標「下一個」
- 這一步有變動的項目要有短暫動畫（新加入：淡入＋輕微放大；被拿走：淡出）。使用者有設定減少動畫（`prefers-reduced-motion`）時不要動畫
- 空的時候顯示「（空）」

**印出結果區**
- 固定顯示，不要用提示框
- 每一行旁邊標「第 N 步」，點了可以跳到那一步
- 這一步剛印出的那一行要標示

**控制按鈕**
- 從頭、上一步、下一步、跳到最後
- 第 0 步時「從頭」「上一步」不能按；最後一步時「下一步」「跳到最後」不能按
- 鍵盤：← 上一步、→ 下一步、Home 從頭、End 跳到最後
- **不需要自動播放**（這版不做）

**每一輪的狀態表**
- 只顯示**到目前這一步為止**的列（還沒發生的不顯示）
- 目前所在的那一列要標示
- 欄位：輪次、規則步驟、執行了什麼、印出、補件區剩、號碼牌剩
- 這張表**由步驟資料自動算出來**，不要另外手寫（見 5.4）

---

## 5. 資料格式

### 5.1 型別

```ts
// src/lessons/types.ts

export type Area = 'stack' | 'microtasks' | 'tasks' | 'webApis';

export interface Item {
  id: string;     // 同一題裡唯一，例如 'main', 'then-3', 'timeout-2'
  label: string;  // 畫面上顯示的文字，例如 "then → log('3')"
}

export type Op =
  | { type: 'push'; area: Area; item: Item }          // 放進某區塊的尾端（stack 是放到最上面）
  | { type: 'pop' }                                   // 從 stack 最上面拿掉
  | { type: 'move'; from: 'microtasks' | 'tasks'; }   // 從排隊區最前面拿出來，放上 stack
  | { type: 'moveWebApi'; id: string }                // 把後台指定 id 的項目移到 tasks 尾端
  | { type: 'print'; text: string };                  // 印出一行

export type Kind =
  | 'start' | 'run' | 'push-stack' | 'pop-stack'
  | 'to-webapi' | 'webapi-to-task' | 'to-microtask'
  | 'take-microtask' | 'take-task' | 'check' | 'done';

// Event Loop 規則的四個步驟
// 1 = 跑主程式, 2 = 清空補件區, 3 = 叫一號, 4 = 結束
export type Phase = 1 | 2 | 3 | 4;

export interface Step {
  line: number | null;   // 對應的程式碼行號（從 1 開始），沒有就 null
  kind: Kind;
  phase: Phase;
  round: number;         // 第幾輪：主程式和它之後的清空補件區是第 1 輪，每叫一號就 +1
  title: string;
  explain: string;
  analogy?: string;
  phaseNote?: string;    // 為什麼現在在這個規則步驟
  ops: Op[];
}

export interface Lesson {
  id: string;
  title: string;
  summary: string;       // 這題要學什麼，一句話
  code: string;          // 要顯示的程式碼
  steps: Step[];
}
```

### 5.2 狀態怎麼算

**不要在每一步存完整狀態**。狀態一律從第 0 步把 `ops` 一路套用到第 N 步算出來（題目很短，每次重算沒有效能問題）。這樣上一步、從頭都很簡單，也不會出現資料前後對不上。

```ts
// src/engine/state.ts
export interface State {
  stack: Item[];
  microtasks: Item[];
  tasks: Item[];
  webApis: Item[];
  output: { text: string; step: number }[];
}

export function stateAt(lesson: Lesson, stepIndex: number): State
// 從空狀態開始，依序套用 steps[0..stepIndex] 的 ops
```

`stateAt` 遇到不合法的操作（例如 `pop` 時 stack 是空的、`move` 時排隊區是空的）要**丟出錯誤**，讓測試抓得到。

### 5.3 規則檢查（寫進測試）

每一題都要通過這些檢查：

1. 所有 `ops` 都能正常套用，不會丟錯
2. `move from 'microtasks'` 時，stack 必須是空的
3. `move from 'tasks'` 時，stack 和 microtasks 都必須是空的
4. 最後一步之後，四個區塊都是空的
5. 最後一步的 `kind` 是 `done`，`phase` 是 4
6. `line` 不是 null 時，要在程式碼行數範圍內
7. `round` 不會變小，而且只在 `take-task` 那一步 +1；同一輪裡 `phase` 的順序只能是：第 1 輪 `1 → 2`，之後每一輪 `3 → 2`（叫號後回去清空補件區），最後一步是 `4`
8. **所有 `print` 依序串起來，要跟真的執行這段程式的結果一模一樣**（見 5.5）

### 5.4 每一輪的狀態表怎麼算

```ts
// src/engine/rounds.ts
export interface RoundRow {
  round: number;
  phase: 1 | 2 | 3;
  ran: string[];          // 這一段執行了什麼（取 kind 是 start / take-microtask / take-task 的那幾步拿出來的項目 label）
  printed: string[];      // 這一段印出的內容
  microtasksLeft: Item[]; // 這一段最後一步之後的補件區
  tasksLeft: Item[];      // 這一段最後一步之後的號碼牌
  firstStep: number;
  lastStep: number;
}

export function roundRows(lesson: Lesson, uptoStep: number): RoundRow[]
// 把 steps[0..uptoStep] 依照 (round, phase) 分組，每組一列。phase 4 不顯示
```

### 5.5 用真的執行結果來對答案

寫一個測試，用 Node 的 `vm` 執行每一題的 `code`：
- 把 `console.log` 換掉，收集印出的內容
- 執行完後等一下（例如 `await new Promise(r => setTimeout(r, 50))`），讓所有計時器和 Promise 都跑完
- 比對收集到的結果和 `print` 串起來的結果

這是為了避免題目資料寫錯。**資料跟真實結果不一樣時，以真實結果為準，修改資料。**

---

## 6. 步驟怎麼拆（寫題目資料時的規則）

為了讓每一題的拆法一致：

1. 第一步一定是 `start`：`push` 一個 `{ id: 'main', label: '主程式' }` 到 stack，phase 1，round 1
2. `console.log(...)` 只算**一步**，`kind: 'run'`，ops 只有 `print`。不要為了 console.log 另外 push/pop stack
3. 呼叫**自己寫的函式**（包括 async 函式）要拆開：`push-stack` 一步、裡面每一行各一步、`pop-stack` 一步
4. `setTimeout(fn, 0)`：
   - 一步 `to-webapi`：push 到 webApis，說明「交給瀏覽器後台計時」
   - 緊接著一步 `webapi-to-task`：`moveWebApi`，說明「0 毫秒很快就到了，後台把它放進一般排隊區。注意：只是排隊，還沒執行」
   - （這是簡化的畫法，說明頁的「常見誤會」有提到）
5. `.then(fn)` 遇到**已經完成**的 Promise：一步 `to-microtask`
6. `.then(fn)` 遇到**還沒完成**的 Promise：一步 `run`，說明「先登記：等這個 Promise 完成時，再把 fn 放進優先排隊區」，**不要**放進任何區塊。等前一個 then 跑完、Promise 完成的那一步，再加一步 `to-microtask`
7. `new Promise(executor)`：executor 裡面的程式**直接執行**，每行照一般規則拆
8. `await x`：
   - 一步 `to-microtask`：push 一個項目，label 例如「a() 在 await 之後的部分」
   - 一步 `pop-stack`：這個 async 函式先離開櫃檯，說明「函式暫停，先讓出櫃檯」
   - 之後輪到它時用 `take-microtask` 拿出來，繼續執行 await 後面的程式
9. 主程式最後一行跑完後，一步 `pop-stack` 把 `main` 拿掉，並加一步 `check`：說明「櫃檯空了，照規則先看補件區」
10. 每次從補件區拿東西前、補件區清空後、叫號前，都要有一步 `check` 說明行員為什麼做這個決定（例如「補件區還有 1 個，繼續辦」「補件區空了，可以叫下一號」）
11. 叫號：`take-task` 一步（`move from 'tasks'`），`round` +1，phase 3。這個 callback 跑完 `pop-stack` 後，phase 回到 2（清空補件區）
12. 最後一步 `done`，phase 4，說明兩個排隊區都空了，程式結束
13. 說明文字用白話中文，避免艱深用詞。第一次出現的名詞加上比喻

---

## 7. 題目清單

依照由淺到深排列。**預期輸出都已經用 Node 實際跑過確認**，但寫資料時還是要靠 5.5 的測試再確認一次。

### 第 1 題：只有一般程式
學什麼：程式從上到下一行一行跑。
```js
console.log('A');
console.log('B');
console.log('C');
```
預期輸出：`A B C`

### 第 2 題：setTimeout 0 不是馬上執行
學什麼：`setTimeout` 要等主程式跑完。
```js
console.log('1');
setTimeout(() => console.log('2'), 0);
console.log('3');
```
預期輸出：`1 3 2`

### 第 3 題：Promise 比 setTimeout 先
學什麼：補件區比號碼牌優先。
```js
console.log('1');
setTimeout(() => console.log('2'), 0);
Promise.resolve().then(() => console.log('3'));
console.log('4');
```
預期輸出：`1 4 3 2`

### 第 4 題：補件區要全部清空
學什麼：then 接 then，新加入的也要在同一輪辦完；號碼牌一次只叫一個。
```js
setTimeout(() => console.log('t1'), 0);
setTimeout(() => console.log('t2'), 0);
Promise.resolve()
  .then(() => console.log('p1'))
  .then(() => console.log('p2'));
Promise.resolve().then(() => console.log('p3'));
```
預期輸出：`p1 p3 p2 t1 t2`
重點說明：`p2` 一開始只是「登記」，要等 `p1` 跑完才放進補件區，所以排在 `p3` 後面。

### 第 5 題：叫一號之後，也要清空補件區
學什麼：每叫完一號，都要先清空補件區才叫下一號。
```js
setTimeout(() => {
  console.log('t1');
  Promise.resolve().then(() => console.log('p'));
}, 0);
setTimeout(() => console.log('t2'), 0);
```
預期輸出：`t1 p t2`

### 第 6 題：async / await 基本
學什麼：`await` 把函式切成兩半，後半段去補件區排隊。
```js
async function foo() {
  console.log('foo 開始');
  await null;
  console.log('foo 結束');
}
console.log('主程式開始');
foo();
console.log('主程式結束');
```
預期輸出：`主程式開始 foo 開始 主程式結束 foo 結束`

### 第 7 題：綜合面試題
學什麼：把前面學到的全部用上；`new Promise` 裡面是馬上執行的。
```js
console.log('1');
setTimeout(() => console.log('2'), 0);
async function a() {
  console.log('3');
  await b();
  console.log('4');
}
async function b() {
  console.log('5');
}
a();
new Promise((resolve) => {
  console.log('6');
  resolve();
}).then(() => console.log('7'));
console.log('8');
```
預期輸出：`1 3 5 6 8 4 7 2`

---

## 8. 第 3 題完整資料（範例，其他題照這個格式寫）

```ts
// src/lessons/lesson3.ts
import type { Lesson } from './types';

export const lesson3: Lesson = {
  id: 'promise-vs-timeout',
  title: 'Promise 比 setTimeout 先',
  summary: '優先排隊區（補件區）一定比一般排隊區（號碼牌）先處理。',
  code: `console.log('1');
setTimeout(() => console.log('2'), 0);
Promise.resolve().then(() => console.log('3'));
console.log('4');`,
  steps: [
    {
      line: null, kind: 'start', phase: 1, round: 1,
      title: '開始執行整段程式',
      explain: '整段程式會先被放上 call stack，從第一行開始執行。',
      analogy: '整段程式就是第一位客人，被叫到櫃檯。',
      phaseNote: '規則第 ① 步：先把整段程式跑完。',
      ops: [{ type: 'push', area: 'stack', item: { id: 'main', label: '主程式' } }],
    },
    {
      line: 1, kind: 'run', phase: 1, round: 1,
      title: '印出 1',
      explain: 'console.log 是一般程式，直接執行，馬上印出 1。',
      ops: [{ type: 'print', text: '1' }],
    },
    {
      line: 2, kind: 'to-webapi', phase: 1, round: 1,
      title: 'setTimeout 交給瀏覽器後台',
      explain: 'setTimeout 不會馬上執行裡面的程式，而是請瀏覽器幫忙計時 0 毫秒。',
      analogy: '客人說要等一下，先去後台登記。',
      ops: [{ type: 'push', area: 'webApis', item: { id: 'timeout-2', label: "計時 0ms → log('2')" } }],
    },
    {
      line: 2, kind: 'webapi-to-task', phase: 1, round: 1,
      title: '時間到，放進一般排隊區',
      explain: '0 毫秒很快就到了，後台把要執行的程式放進一般排隊區（task queue）。注意：它只是在排隊，還沒有執行。',
      analogy: '客人拿到號碼牌，坐在旁邊等叫號。',
      ops: [{ type: 'moveWebApi', id: 'timeout-2' }],
    },
    {
      line: 3, kind: 'to-microtask', phase: 1, round: 1,
      title: '.then 的程式放進優先排隊區',
      explain: 'Promise.resolve() 已經完成了，所以 .then 裡面的程式馬上被放進優先排隊區（microtask queue）。但它也只是排隊，要等主程式跑完才會執行。',
      analogy: '這位客人去補件區等，補件區比號碼牌優先。',
      ops: [{ type: 'push', area: 'microtasks', item: { id: 'then-3', label: "then → log('3')" } }],
    },
    {
      line: 4, kind: 'run', phase: 1, round: 1,
      title: '印出 4',
      explain: '一般程式，直接執行。雖然 2 和 3 寫在前面，但它們都在排隊，所以 4 先印出來。',
      ops: [{ type: 'print', text: '4' }],
    },
    {
      line: null, kind: 'pop-stack', phase: 1, round: 1,
      title: '主程式跑完了',
      explain: '最後一行跑完，主程式離開 call stack，call stack 現在是空的。',
      analogy: '第一位客人辦完離開，櫃檯空了。',
      ops: [{ type: 'pop' }],
    },
    {
      line: null, kind: 'check', phase: 2, round: 1,
      title: '行員檢查：補件區有人嗎？',
      explain: '依照規則，櫃檯空了之後要先看優先排隊區。裡面有 1 個，所以先處理它，一般排隊區要繼續等。',
      phaseNote: '規則第 ② 步：把補件區清空。',
      ops: [],
    },
    {
      line: 3, kind: 'take-microtask', phase: 2, round: 1,
      title: '從優先排隊區拿出 then',
      explain: '把 .then 裡的程式從優先排隊區拿出來，放上 call stack 執行。',
      ops: [{ type: 'move', from: 'microtasks' }],
    },
    {
      line: 3, kind: 'run', phase: 2, round: 1,
      title: '印出 3',
      explain: '執行 .then 裡面的 console.log，印出 3。',
      ops: [{ type: 'print', text: '3' }],
    },
    {
      line: null, kind: 'pop-stack', phase: 2, round: 1,
      title: 'then 執行完畢',
      explain: '.then 的程式跑完，離開 call stack。',
      ops: [{ type: 'pop' }],
    },
    {
      line: null, kind: 'check', phase: 2, round: 1,
      title: '行員檢查：補件區空了',
      explain: '優先排隊區已經空了，現在才可以從一般排隊區叫號。',
      ops: [],
    },
    {
      line: 2, kind: 'take-task', phase: 3, round: 2,
      title: '叫號：拿出 setTimeout 的程式',
      explain: '從一般排隊區拿出第一個（也是唯一一個），放上 call stack 執行。一次只叫一個。',
      analogy: '行員叫下一號。',
      phaseNote: '規則第 ③ 步：從一般排隊區叫一號。',
      ops: [{ type: 'move', from: 'tasks' }],
    },
    {
      line: 2, kind: 'run', phase: 3, round: 2,
      title: '印出 2',
      explain: '執行 setTimeout 裡面的 console.log，印出 2。',
      ops: [{ type: 'print', text: '2' }],
    },
    {
      line: null, kind: 'pop-stack', phase: 3, round: 2,
      title: 'setTimeout 的程式執行完畢',
      explain: '離開 call stack。',
      ops: [{ type: 'pop' }],
    },
    {
      line: null, kind: 'done', phase: 4, round: 2,
      title: '全部結束',
      explain: '行員再檢查一次：優先排隊區和一般排隊區都空了，程式全部執行完畢。最後印出的順序是 1、4、3、2。',
      ops: [],
    },
  ],
};
```

> 注意：第 3 條規則（叫號後 phase 回到 2）在這題沒有出現，因為叫完號之後補件區是空的就直接結束了。第 5 題會用到：t1 跑完後要有 `check`（phase 2）→ `take-microtask` → … → `check` → `take-task`（round 3, phase 3）。

---

## 9. 檔案結構

```
event-loop-tutor/
├─ index.html
├─ package.json
├─ vite.config.ts
├─ src/
│  ├─ main.tsx
│  ├─ App.tsx                  // 分頁切換（#guide / #practice）
│  ├─ styles/
│  │  ├─ tokens.css            // 顏色、字體變數（含深色模式）
│  │  └─ global.css
│  ├─ lessons/
│  │  ├─ types.ts
│  │  ├─ index.ts              // 匯出所有題目的陣列
│  │  ├─ lesson1.ts ... lesson7.ts
│  ├─ engine/
│  │  ├─ state.ts              // stateAt()
│  │  ├─ rounds.ts             // roundRows()
│  │  └─ validate.ts           // 5.3 的規則檢查，給測試用
│  ├─ pages/
│  │  ├─ GuidePage.tsx
│  │  └─ PracticePage.tsx
│  └─ components/
│     ├─ LessonPicker.tsx
│     ├─ CodeView.tsx
│     ├─ StepExplain.tsx
│     ├─ KindBadge.tsx
│     ├─ LoopRules.tsx         // Event Loop 規則區
│     ├─ AreaBox.tsx           // 櫃檯／補件區／號碼牌／後台
│     ├─ OutputPanel.tsx
│     ├─ Controls.tsx
│     ├─ RoundTable.tsx
│     └─ TermLink.tsx          // 名詞連結，點了跳到說明頁
└─ tests/
   ├─ state.test.ts            // stateAt 的單元測試
   ├─ rounds.test.ts
   ├─ lessons.test.ts          // 每一題跑 5.3 的所有檢查
   └─ realOutput.test.ts       // 5.5：用 vm 執行比對輸出
```

---

## 10. 外觀

- 繁體中文字體優先：`"Noto Sans TC", system-ui, sans-serif`，程式碼用 `"JetBrains Mono", ui-monospace, monospace`（可從 Google Fonts 載入）
- 四個區塊各有一個固定顏色，全站一致（說明頁、標籤、區塊、表格都用同一組）：
  - 櫃檯（call stack）：藍
  - 補件區（microtask）：紫
  - 號碼牌（task）：橘
  - 後台（Web APIs）：灰綠
  - 「直接執行」：綠
- 要支援淺色和深色模式（跟著系統設定）
- 不要用滿版漸層、不要每個區塊都加大陰影；保持乾淨好讀
- 手機寬度（約 400px）也要能用，頁面不能左右捲動

---

## 11. 開發順序

每一階段做完都要 `npm run dev` 能正常開、`npm test` 全部通過，再進下一階段。

1. **建立專案**：Vite + React + TS + Vitest，設定好 `tokens.css`
2. **資料和計算**：`types.ts`、`stateAt`、`roundRows`、`validate`，加上第 3 題資料。寫好所有測試並通過
3. **練習頁（不含樣式細節）**：所有區塊都顯示出來，按鈕和鍵盤能用，只用第 3 題
4. **說明頁** 和分頁切換、名詞連結跳轉
5. **補上第 1、2、4、5、6、7 題資料**，每一題都要通過 `lessons.test.ts` 和 `realOutput.test.ts`
6. **外觀**：顏色、動畫、深色模式、手機版
7. **最後檢查**：照第 12 節逐項確認

---

## 12. 完成標準

- [ ] 說明頁五段內容齊全，每段都有 id 可以跳轉
- [ ] 7 題都能選，切換題目會回到第 0 步
- [ ] 每一步都顯示：第幾步、動作種類標籤、標題、說明（有比喻的顯示比喻）
- [ ] 程式碼區會標出目前這一行
- [ ] Event Loop 規則區會標出目前在 ①②③④ 哪一步，並說明原因
- [ ] 四個區塊的內容每一步都正確，有變動時有動畫（減少動畫設定下不動）
- [ ] 印出結果固定顯示，標出第幾步印的，點了可以跳過去
- [ ] 上一步、下一步、從頭、跳到最後都能用；鍵盤 ← → Home End 都能用
- [ ] 每一輪的狀態表只顯示到目前這一步，目前這一列有標示
- [ ] 說明文字裡的名詞點了會跳到說明頁對應段落
- [ ] `npm test` 全部通過（包含用真的執行結果比對）
- [ ] 手機寬度可正常使用，控制按鈕固定在下方
- [ ] 淺色、深色模式都清楚好讀

---

## 13. 之後可以加的功能（這一版不要做）

- **先猜再看**：開始前讓使用者排出他猜的輸出順序，再一步一步看答案
- 自動播放（可調速度）
- 使用者自己貼程式碼（需要自己模擬執行，只支援一小部分語法）
- 瀏覽器 vs Node.js 的差異（`setImmediate`、`process.nextTick`）
- 英文版

---

## 14. 第二輪修改：改成一整個畫面的操作台

> 這一節**取代**第 4 節的頁面結構和版面。資料格式、計算、測試照舊。
> 目標：參考 JS Visualizer 9000，一進來就是操作台。**程式碼、印出結果、四個區塊、這一步的說明要同時看得到，不需要捲動頁面。**

### 14.1 頁面結構

- **不再分成兩個分頁**。網頁一打開就是操作台
- 說明頁改成**從右邊滑出的側邊面板**：
  - 頂列有「📖 說明」按鈕，按了打開
  - 說明文字裡的名詞（call stack 等）點了，也會打開面板，並捲到對應段落
  - 按 Esc、按關閉按鈕、點面板外面，都可以關掉
  - 打開時操作台留在原地，**目前看到第幾步不會被重設**
  - 網址：打開時加上 `#guide` 或 `#guide-microtask` 這類段落 id；關掉就清掉。直接開這種網址時，面板要打開到該段
- 第一次來的人：操作台上方顯示一條提示「第一次來？先看 📖 說明，3 分鐘看懂規則」，可以關掉。關掉後用 localStorage 記住，下次不再顯示（localStorage 讀寫要包 try/catch）

### 14.2 電腦版版面（寬度 ≥ 1200px）

整個頁面高度固定是視窗高度（`height: 100dvh`），**頁面本身不能捲動**。內容太多時，只有該區塊自己捲動。

```
┌ 頂列 ─────────────────────────────────────────────────────────────────────┐
│ Event Loop 小教室   題目：[ 7. 綜合面試題 ▾ ]  這題要學：new Promise…  [📖 說明] │
├────────────────────────┬──────────────────────────┬───────────────────────┤
│ 程式碼                  │ 櫃檯（call stack）        │ 這一步在做什麼          │
│  1 console.log('1');   │ ┌──────────────────────┐ │ 第 18 步／共 30 步      │
│  2 setTimeout(...)     │ │ a() 在 await 之後     │ │ [從補件區拿出來執行]    │
│ ▶6   console.log('4'); │ └──────────────────────┘ │ 拿出 a 的後半段         │
│  …                     ├──────────────────────────┤ 說明……                 │
│ （自己捲動，目前這行    │ 補件區（microtask queue） │ 🏦 比喻……              │
│   自動捲到看得見）      │ 下一個 → [then→log 7]     ├───────────────────────┤
│                        ├──────────────────────────┤ Event Loop 規則         │
├────────────────────────┤ 號碼牌（task queue）       │ ①跑完主程式 ✔           │
│ 印出結果（console）     │ 下一個 → [setTimeout→log 2]│ ②清空補件區 ◀ 現在     │
│ 1      第 2 步          ├──────────────────────────┤ ③叫一號                 │
│ 3      第 6 步          │ 瀏覽器後台（Web APIs）     │ ④回到 ②                 │
│ 5      第 8 步          │ （空）                    │ 為什麼在這一步：……       │
│ …（自己捲動）           │                          ├───────────────────────┤
│                        │                          │ 每一輪的狀態（自己捲動） │
├────────────────────────┴──────────────────────────┴───────────────────────┤
│ [⏮ 從頭] [◀ 上一步]  ━━━━━━━━●━━━━━━━━━━  第 18／30 步  [下一步 ▶] [跳到最後 ⏭] │
└───────────────────────────────────────────────────────────────────────────┘
```

**三欄的寬度**：左 32%、中 30%、右 38%（用 CSS grid，`minmax(0, …fr)`）

**左欄**
- 上面是**程式碼**（約佔 60% 高度），下面是**印出結果**（約 40%）
- 程式碼：行號欄要窄（只留 2～3 個字寬），不要有大段空白。目前這一行改變時，自動捲到看得見的地方（`scrollIntoView({ block: 'nearest' })`）
- 印出結果：做成像終端機的樣子，每一行矮矮的：左邊印出的文字，右邊小字「第 N 步」。點一行就跳到那一步。剛印出的那一行要標示，而且自動捲到看得見

**中欄：四個區塊，由上到下**
1. 櫃檯（call stack）：項目從下往上疊，**最上面那個是正在辦的**，標「辦理中」
2. 補件區（microtask queue）：項目**由左到右橫排**，最左邊標「下一個」。放不下就換行
3. 號碼牌（task queue）：同上
4. 瀏覽器後台（Web APIs）
- 每個區塊的標題列顯示「比喻名稱（英文名詞）」和一句很短的規則，例如「優先處理，一次全部清空」
- 四個區塊的高度依照內容自動分配。整欄放不下時，中欄自己捲動
- **這一步有動到的區塊**，邊框要亮起來（跟動作種類同色），讓人一眼看到變化在哪裡

**右欄：由上到下**
1. **這一步在做什麼**：跟原本一樣（第幾步、動作標籤、標題、說明、比喻）
2. **Event Loop 規則**：①②③④ 改成**直的排列**，比較省寬度。目前這一步旁邊標「◀ 現在」，做過的打勾。下面一行寫為什麼在這一步
3. **每一輪的狀態**：表格放在最下面，這一塊自己捲動。目前所在的那一列自動捲到看得見

**底部控制列**（固定在最下面）
- 從頭、上一步、**進度條**、「第 N／M 步」、下一步、跳到最後
- 進度條可以拖拉或點擊，直接跳到某一步
- 「下一步」按鈕要最明顯
- 鍵盤：← → Home End 照舊；另外**空白鍵 = 下一步**
- 鍵盤操作在說明面板打開時要停用（不然在面板裡按空白鍵會捲動又跳步）

**頂列**
- 題目改成**下拉選單**（省空間），旁邊用小字顯示這一題的 summary
- 換題目時回到第 1 步

### 14.3 中等寬度（768px ～ 1199px）

一樣不能捲動頁面，改成兩欄：
- 左欄：程式碼（上）＋印出結果（下）
- 右欄：這一步在做什麼（上）＋四個區塊（下，兩個一排）
- **Event Loop 規則**縮成一行，放在「這一步在做什麼」的標題下面：`① ✔ → ② ◀現在 → ③ → ④`
- **每一輪的狀態**改成右欄最下面的一個可以展開的區塊（預設收起）

### 14.4 手機版（< 768px）

手機放不下全部，**允許頁面捲動**，但順序要讓人在按下一步時，看得到最重要的東西：
1. 頂列（題目下拉選單、說明按鈕）
2. 程式碼：**只顯示目前這一行的前後 3 行**，右上角有「看全部」可以展開
3. 這一步在做什麼
4. 四個區塊（兩個一排，用小字）
5. 印出結果（橫排小方塊：`1` `3` `5`，下面小字標第幾步）
6. Event Loop 規則（一行）
7. 每一輪的狀態（可以展開，預設收起）
- 底部控制列固定在最下面（現在的做法保留）

### 14.5 上一輪檢查發現的問題，一起修

1. **號碼牌裡的名稱**：從後台移到號碼牌後，名稱還是「計時 0ms → …」，會誤導
   - `moveWebApi` 加一個可選的 `label`，移進號碼牌時換成新名稱，例如 `setTimeout → log('2')`
   - 7 題資料都要改
2. **比喻太少**：每一個 `to-microtask`、`take-microtask`、`take-task`、`webapi-to-task`、`check` 步驟都要有 `analogy`。加一個測試檢查這件事
3. **動作種類要跟實際動作一致**：在 `validate.ts` 加檢查，例如：
   - `to-microtask` 的 ops 必須有 push 到 `microtasks`
   - `take-microtask` 必須有 `move from 'microtasks'`
   - `take-task` 必須有 `move from 'tasks'`
   - `to-webapi` 必須有 push 到 `webApis`
   - `webapi-to-task` 必須有 `moveWebApi`
   - `push-stack` 必須有 push 到 `stack`；`pop-stack` 必須有 `pop`
   - `run` 的 ops 只能是 `print` 或空的
   - `check`、`done` 的 ops 必須是空的
4. **網頁小圖示**：補一個 favicon（SVG 就好），消掉一打開就出現的 404 錯誤

### 14.6 這一輪的完成標準

- [ ] 在 **1366×768** 和 **1440×900** 的視窗下，頁面本身**完全不會捲動**，程式碼、印出結果、四個區塊、這一步在做什麼、底部控制列全部同時看得到
- [ ] 第 7 題（最長的一題）一路按到最後，上面這點都還成立（只有各區塊自己捲動）
- [ ] 目前這一行、剛印出的那一行、每一輪狀態表的目前那一列，都會自動捲到看得見
- [ ] 這一步有動到的區塊，邊框會亮起來
- [ ] 說明是側邊面板；打開關掉都不會重設目前的步驟；名詞連結會打開面板並捲到對應段落
- [ ] 進度條可以拖拉、點擊跳步；空白鍵是下一步；面板打開時鍵盤跳步停用
- [ ] 768～1199px 是兩欄、不捲動；手機版照 14.4 的順序
- [ ] 14.5 的四點都完成，`npm test` 全部通過
- [ ] 淺色、深色模式都清楚
