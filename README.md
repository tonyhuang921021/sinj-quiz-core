# Sinj Quiz Core

I’m a medical student in Taiwan and the maintainer of a free practice site for Taiwan’s medical licensing exam. The site recorded 589,244 answer attempts during the 2026 exam season. I built sinj-quiz-core to make the reusable parts of that work available to other educators and developers: scoring answers, resuming unfinished quizzes, and comparing progress. It runs offline with no dependencies and is released under the MIT license. You can run the demo and tests without an account, API key, or access to the original question bank.

五個零相依的 JavaScript 函式，處理選擇題計分、中斷續作與進度比較。可離線執行，適用於自製測驗、練習工具或教學範例。

Five dependency-free JavaScript functions for scoring a choice, resuming an interrupted quiz and comparing progress. They run offline and never access a database, network or browser storage.

## 快速開始 · Quick start

使用 Node.js 20 以上版本，在解壓或複製後的專案目錄執行。無須安裝套件。<br>
Run from the project directory with Node.js 20 or later. No install step is needed.

```sh
npm test
npm run demo
```

也可直接執行 `node --test test/core.test.mjs` 和 `node example.mjs`。<br>
The demo accepts Z, reports a ready session and prefers the candidate with eight attempts over four.

## 使用範例 · Example

在專案根目錄的 .mjs 檔案使用以下程式。<br>
Save this example in a .mjs file at the repository root.

```js
import {
  getQuestionAnswerLabel, isQuestionAnswerCorrect,
  getQuizSessionNavigationIntent, getRequestedResumeStatus,
  isMeaningfullyMoreCompleteProgress
} from "./index.mjs";

const rule = { answer: "X", answerCreditType: "multiple_accepted", acceptedAnswers: ["X", "Z"] };
console.log(getQuestionAnswerLabel(rule));             // X、Z
console.log(isQuestionAnswerCorrect(rule, "Z"));      // true

const intent = getQuizSessionNavigationIntent(new URLSearchParams("resume=1&sessionId=demo"));
console.log(getRequestedResumeStatus({
  intent, session: { id: "other" }, reusable: true
}));                                                 // mismatch
console.log(isMeaningfullyMoreCompleteProgress(8, 4)); // true
```

## 行為與限制 · Behavior and limits

- **計分**　每次傳入單一合法選項。一般題比對主答案。多個答案均給分時，任選一個採計選項即可。清單為空時回退至主答案。<br>
  **Scoring** accepts one valid choice. Both `multiple_accepted` and `multiple_answers` accept any one listed answer. An empty list falls back to `answer`. With `all_credit`, every submitted choice receives credit. Validate input first.
- **續作**　`new=1` 優先於 `resume=1`。應先確認使用者有權讀取紀錄，再比較識別碼。<br>
  **Resume** returns `not-requested`, `missing`, `mismatch`, `ready` or `unusable`. A leading `user-xxx:` namespace is ignored for matching. The caller must authorize access, check ownership and decide whether the session is reusable.
- **進度**　僅比較同一份測驗的非負整數題數。候選進度須領先至少三題，並達十題或目前題數的兩倍。<br>
  **Progress** takes candidate and current attempt counts in that order. A candidate must lead by at least three and either reach ten attempts or double the current count. No record is changed.

## 來源與維護 · Origin and maintenance

這套工具將 [Anatomy Confidence Quiz 的測驗規則](https://github.com/tonyhuang921021/anatomy-confidence-quiz/tree/6cd397f63d49ad0d97626083d3a85560fb3e86da/lib) 整理成獨立實作。資料全部為虛構範例。回報問題請附 Node.js 版本、最小重現步驟與預期結果。修改規則時請補上測試。

This standalone implementation follows the scoring, resume and progress behavior of Anatomy Confidence Quiz. Only synthetic examples are included. Please use synthetic inputs in reports, include expected and actual results, and add a regression test when changing behavior.

## 授權 · License

[MIT](./LICENSE) © 2026 Sinj

本授權僅涵蓋此專案的程式、合成範例、測試及文件。原網站、試題、詳解、教材、影音、第三方內容和使用者資料均不在範圍內。<br>
The license covers the code, synthetic examples, tests and documentation in this repository. It does not extend to the original website, exam content, explanations, teaching materials, media, third-party content or learner data.
