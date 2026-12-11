# Event Loop 小教室

一步一步看懂 JavaScript Event Loop 的中文教學網頁。

每一步都會說明：現在跑到第幾行、這一步在做什麼、東西被放進 call stack、microtask queue 還是 task queue，以及為什麼是這個順序。並用「銀行櫃檯叫號」來比喻。

## 功能

- 7 題由淺到深的練習題，從單純的 `console.log` 到 `async / await` 綜合面試題
- 一個畫面看完全部：程式碼、call stack、Web APIs、Event Loop、task queue、microtask queue、印出結果
- 上一步、下一步、從頭、跳到最後，也可以拖拉進度條；鍵盤 ← → 空白鍵
- 「簡單／詳細」切換：簡單模式把小步驟合在一起，詳細模式每個小動作都分開
- 每一步標出要看哪裡，沒有變化的區塊會變淡
- 說明面板：什麼是 Event Loop、銀行比喻、執行步驟、常見誤會

## 開發

```bash
npm install
npm run dev     # 開發伺服器 http://localhost:5180
npm test        # 測試
npm run build   # 打包
```

## 題目資料怎麼確保正確

每一題的步驟都是事先寫好的資料（`src/lessons/`）。測試會檢查：

- 印出的順序和真的執行這段程式的結果一模一樣
- 每一步都符合 Event Loop 的規則（例如 call stack 還有東西時不能從 queue 拿東西）
- 動作標籤和實際動作一致、每個項目標的程式碼行數正確

技術：Vite + React + TypeScript + Vitest。
