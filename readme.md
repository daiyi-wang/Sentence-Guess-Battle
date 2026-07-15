# 句子猜字競賽遊戲（Sentence Guess Battle）

## 1. 專案目標

開發一個適合教室使用的教育性網頁小遊戲，玩法類似 Hangman，但練習目標不是單一單字，而是完整英文句子。

兩位學生輪流使用同一支麥克風作答，可以：

1. 猜一個英文字母。
2. 挑戰說出完整句子。

系統會依照學生的作答結果：

- 揭露句子中的字母。
- 計算分數。
- 顯示玩家顏色。
- 播放短暫放大動畫。
- 增加該玩家的錯誤圖像部位。
- 顯示清楚的文字回饋。
- 自動切換下一位玩家。

本系統以教室投影、觸控螢幕或電子白板操作為主要情境，但不應依賴多點觸控功能。

---

# 2. 使用情境

- 教師在教室中開啟網頁。
- 兩位學生站在同一台電腦、觸控螢幕或電子白板前。
- 兩位學生共用一支麥克風。
- 系統不需要辨識目前是哪一位學生在說話。
- 系統依據目前回合，自動將分數、錯誤與作答結果歸屬於該玩家。
- 教師可在遊戲前輸入句子題庫，或使用預設題庫。
- 每場遊戲可進行固定題數，最後比較總分。

---

# 3. 核心遊戲概念

以句子：

```text
Are there any apples in the refrigerator?
```

為例。

遊戲開始時，所有英文字母以底線顯示，單字之間保留空格，標點符號直接顯示：

```text
___ _____ ___ ______ __ ___ ____________?
```

注意：

- 每個英文字母對應一條底線。
- 單字之間保留真正的空格。
- 問號、句號、逗號、驚嘆號、撇號等標點符號直接顯示。
- 句首大寫資訊在答案揭露後應正確顯示。
- 比對時不區分大小寫。

當玩家猜中某個字母時，句子中所有該字母同時揭露。

例如玩家猜 `r` 後：

```text
_r_ ___r_ ___ ______ __ ___ r__r_____r__r?
```

該字母在句中出現幾次，玩家就得到幾分。

---

# 4. 玩家設定

遊戲固定為兩位玩家。

預設名稱：

- Student 1
- Student 2

建議允許教師在遊戲開始前修改玩家名稱。

每位玩家擁有：

- 玩家名稱。
- 固定代表色。
- 目前總分。
- 本題錯誤次數。
- 自己的錯誤圖像。
- 回合高亮提示。

## 玩家代表色

建議預設：

- Student 1：藍色。
- Student 2：橘色。

玩家名稱、分數框、外框、回合提示及其猜中的字母，皆使用相同代表色。

不可只靠顏色表達目前玩家，還需搭配：

- `Your Turn` 文字。
- 箭頭。
- 發光外框。
- 或明顯的目前玩家標記。

---

# 5. 畫面配置

畫面可分為以下區域。

## 5.1 上方：標題與遊戲進度

顯示：

- 遊戲名稱。
- 第幾題，例如 `Question 2 / 5`。
- 暫停按鈕。
- 重新開始按鈕。
- 教師控制按鈕。

## 5.2 左側：Student 1 區域

顯示：

- 玩家名稱。
- 總分。
- 本題錯誤數。
- 錯誤圖像。
- 目前是否輪到此玩家。

## 5.3 中央：句子區域

顯示：

- 以底線呈現的目標句子。
- 已揭露字母。
- 玩家猜中字母的顏色。
- 當次得分動畫。
- 系統回饋訊息。
- 麥克風狀態。

句子必須足夠大，適合投影與電子白板觀看。

若句子過長：

- 可自動換行。
- 不可切斷單字。
- 單字間距需清楚。
- 行距需足夠。
- 不能因字母揭露造成整行大幅跳動。

## 5.4 右側：Student 2 區域

內容與 Student 1 相同。

## 5.5 下方：已使用字母區域

顯示 A–Z：

```text
A B C D E F G H I J K L M
N O P Q R S T U V W X Y Z
```

規則：

- 尚未猜過的字母維持正常狀態。
- 已使用的字母變灰或顯示使用標記。
- 已使用字母不可直接點擊作答。
- 此區只提供視覺提示。
- 學生仍必須透過麥克風作答。

可顯示是哪位玩家先猜中該字母：

- 使用玩家代表色。
- 或加上小型玩家標記。

## 5.6 最下方：作答模式區域

顯示兩個大型按鈕：

```text
Guess a Letter
Challenge the Sentence
```

學生先選擇作答模式，再使用麥克風。

---

# 6. 遊戲開始流程

1. 教師選擇或輸入題庫。
2. 設定本場題數。
3. 輸入或確認兩位玩家名稱。
4. 系統隨機決定第一題由哪位玩家先開始。
5. 顯示目前玩家。
6. 將目標句子轉換為底線格式。
7. 清空本題已使用字母。
8. 清空兩位玩家本題錯誤圖像。
9. 保留兩位玩家累積總分。
10. 開始第一個回合。

---

# 7. 作答模式一：Guess a Letter

## 7.1 操作流程

1. 目前玩家按下 `Guess a Letter`。
2. 畫面顯示：

```text
Say one letter.
```

3. 啟動共用麥克風。
4. 學生說出一個字母，例如：

```text
R
```

或：

```text
Letter R
```

5. 系統辨識後，不立即判定答案。
6. 系統先顯示辨識結果：

```text
I heard: R
```

7. 顯示兩個按鈕：

```text
Confirm
Try Again
```

8. 玩家或教師按下 `Confirm` 後，系統才比對：
   - 是否為有效英文字母。
   - 是否已使用過。
   - 是否存在於目標句子中。
9. 若按下 `Try Again`，重新錄音，不進行答案判定。

## 7.2 輸入正規化

系統應支援以下語音結果：

- `R`
- `r`
- `Letter R`
- `letter r`
- `The letter R`

正規化後只取出單一英文字母。

若辨識結果不是單一英文字母，例如：

- 一個單字。
- 多個字母。
- 無法理解的內容。
- 空白結果。

則不判定對錯、不扣分、不畫圖，顯示：

```text
Please say one English letter.
```

並讓玩家重新錄音。

---

# 8. 猜字母判定規則

## 8.1 猜中尚未使用且存在的字母

例如玩家猜 `r`，且句中有 6 個 `r`。

系統需：

1. 揭露句中所有 `r`。
2. 玩家得到 6 分。
3. 每個新揭露的 `r` 使用該玩家代表色。
4. 字母出現時播放短暫放大動畫。
5. 動畫結束後恢復正常字級。
6. 玩家顏色持續保留。
7. 顯示得分動畫：

```text
+6 points
```

8. 顯示回饋：

```text
Great! The letter R appears 6 times.
```

9. 將 `R` 標記為已使用。
10. 切換到另一位玩家。

若字母只出現一次：

```text
Great! The letter A appears 1 time.
```

文法需依數量使用 `time` 或 `times`。

## 8.2 猜到尚未使用但不存在的字母

系統需：

1. 不揭露任何字母。
2. 不增加分數。
3. 在目前玩家的錯誤圖像增加一個部位。
4. 將該字母標記為已使用。
5. 顯示：

```text
There is no X in the sentence.
One mistake added.
```

6. 播放錯誤音效或輕微震動動畫。
7. 切換到另一位玩家。

## 8.3 猜到已使用過的字母

重複已使用字母要受罰，因為代表學生沒有專心觀察。

系統需：

1. 不改變已揭露字母。
2. 不改變原本字母的玩家顏色。
3. 目前玩家的錯誤圖像增加一個部位。
4. 不扣除已獲得的分數。
5. 顯示是哪位玩家先猜過此字母，例如：

```text
R was already guessed by Student 1.
One mistake added.
Please try again.
```

6. 不切換玩家。
7. 允許目前玩家在同一回合重新作答。
8. 重新作答時可：
   - 再猜另一個字母。
   - 改為挑戰完整句子。

若重複字母原本是猜錯、並未出現在句子中，也顯示：

```text
R has already been used.
One mistake added.
Please try again.
```

## 8.4 補答時再次重複字母

若玩家因重複字母而獲得補答機會，但補答時再次說出已使用字母：

1. 再增加一個錯誤圖像部位。
2. 顯示：

```text
That letter has already been used again.
One mistake added.
Turn over.
```

3. 切換到另一位玩家。

此規則避免單一回合無限延長。

---

# 9. 玩家顏色與字母動畫

每次玩家猜中尚未揭露的字母時：

1. 該字母先由底線位置出現。
2. 字母短暫放大。
3. 可加入輕微彈跳效果。
4. 顯示玩家代表色。
5. 約 0.6–1 秒後恢復正常大小。
6. 玩家顏色持續保留到本題結束。

注意：

- 字母不應一直保持放大。
- 句子中所有字元最後需維持相同基準字級。
- 動畫不可造成整行文字劇烈位移。
- 必須支援 `prefers-reduced-motion`，降低動畫需求的使用者可關閉或簡化動畫。

當完整句子答對後：

- 所有字母統一顯示為完整答案樣式。
- 不再保留藍橘混色。
- 建議使用深色或綠色。
- 顯示完整句子，方便全班朗讀。

---

# 10. 作答模式二：Challenge the Sentence

## 10.1 操作流程

1. 目前玩家按下 `Challenge the Sentence`。
2. 顯示：

```text
Say the complete sentence.
```

3. 啟動麥克風。
4. 玩家說完整句子。
5. 系統顯示語音辨識結果，例如：

```text
I heard:
Are there any apples in the refrigerator?
```

6. 顯示：

```text
Confirm
Try Again
```

7. 按下 `Confirm` 後，系統才比對是否為正確句子。
8. 按下 `Try Again` 則重新錄音，不判定對錯。

## 10.2 完整句子正規化

比對時應忽略：

- 大小寫。
- 句首與句尾空白。
- 多餘的連續空白。
- 句尾標點符號。
- 常見標點差異。
- 語音辨識產生的輕微停頓。

比對時不可忽略：

- 單字缺漏。
- 單字增加。
- 單字順序錯誤。
- 重要單字替換。
- 文法結構不同。

例如目標句：

```text
Are there any apples in the refrigerator?
```

下列答案應判定錯誤：

```text
Are there some apples in the refrigerator?
```

```text
Are any apples in the refrigerator?
```

```text
There are any apples in the refrigerator.
```

---

# 11. 挑戰完整句子的判定規則

## 11.1 挑戰成功

系統需：

1. 揭露完整句子。
2. 統一完整句子的顯示顏色。
3. 播放成功動畫。
4. 顯示：

```text
Correct!
You completed the sentence.
```

5. 計算挑戰獎勵分：

```text
10 points + number of unrevealed letters
```

例如尚有 18 個字母未揭露：

```text
Sentence bonus: 10 + 18 = 28 points
```

6. 將獎勵加入目前玩家總分。
7. 顯示本題得分摘要。
8. 本題立即結束。
9. 顯示下一題按鈕：

```text
Next Sentence
```

## 11.2 挑戰失敗

系統需：

1. 不顯示正確答案。
2. 不指出哪個單字說錯。
3. 不扣除原有分數。
4. 目前玩家的錯誤圖像增加一個部位。
5. 顯示：

```text
Not quite.
One mistake added.
Try again later!
```

6. 切換到另一位玩家。

---

# 12. 錯誤圖像設計

每位玩家各自擁有一個錯誤圖像，不共用。

可採用較適合兒童與教室的可愛圖像，例如：

- 機器人逐步組裝或故障。
- 太空人逐步被困住。
- 小怪獸逐步出現。
- 傳統線條人物，但避免過度恐怖。

建議錯誤上限為 6 次，依序顯示：

1. 頭。
2. 身體。
3. 左手。
4. 右手。
5. 左腳。
6. 右腳。

## 玩家達到 6 次錯誤

當某位玩家本題累積 6 次錯誤：

1. 顯示：

```text
Student 1 has reached the mistake limit.
```

2. 該玩家本題不再進行一般回合。
3. 另一位玩家獲得一次最後挑戰完整句子的機會。
4. 若另一位玩家答對，依完整句子規則計分。
5. 若另一位玩家答錯，公布完整答案。
6. 本題結束。
7. 進入下一題。

若兩位玩家同時接近錯誤上限，仍依目前回合順序處理。

---

# 13. 回合切換規則總表

| 作答結果 | 得分 | 增加錯誤 | 是否換人 | 是否可補答 |
|---|---:|---:|---|---|
| 猜中尚未使用的字母 | 出現次數 | 否 | 是 | 否 |
| 猜錯尚未使用的字母 | 0 | 是 | 是 | 否 |
| 第一次重複已使用字母 | 0 | 是 | 否 | 是 |
| 補答時再次重複字母 | 0 | 是 | 是 | 否 |
| 完整句子正確 | 10 + 未揭露字母數 | 否 | 本題結束 | 否 |
| 完整句子錯誤 | 0 | 是 | 是 | 否 |
| 無效語音輸入 | 0 | 否 | 否 | 重新錄音 |

---

# 14. 系統回饋訊息規格

所有回饋訊息必須集中管理，不可散落在程式各處，方便未來修改或多語化。

建議建立：

```javascript
const messages = {
  // ...
};
```

以下訊息需完整實作。

## 14.1 回合提示

```text
Student 1's Turn
Student 2's Turn
Your Turn
Choose an action.
```

## 14.2 猜字母模式

```text
Say one letter.
Listening...
I heard: R
Please confirm the letter.
Please say one English letter.
I could not hear you clearly.
Please try again.
```

## 14.3 猜中字母

```text
Great! The letter R appears 6 times.
Great! The letter A appears 1 time.
+6 points
```

## 14.4 字母不存在

```text
There is no X in the sentence.
One mistake added.
```

## 14.5 重複字母

```text
R was already guessed by Student 1.
R was already guessed by Student 2.
R has already been used.
One mistake added.
Please try again.
```

## 14.6 補答再次重複

```text
That letter has already been used again.
One mistake added.
Turn over.
```

## 14.7 挑戰完整句子

```text
Say the complete sentence.
Listening...
I heard:
Please confirm the sentence.
```

## 14.8 完整句子正確

```text
Correct!
You completed the sentence.
Sentence bonus: 10 + 18 = 28 points
Excellent work!
```

## 14.9 完整句子錯誤

```text
Not quite.
One mistake added.
Try again later!
```

## 14.10 錯誤上限

```text
Student 1 has reached the mistake limit.
Student 2 has reached the mistake limit.
Final challenge!
Say the complete sentence.
```

## 14.11 題目結束

```text
The correct sentence is:
Next Sentence
Question Complete
```

## 14.12 遊戲結束

```text
Game Over
Final Scores
Student 1 Wins!
Student 2 Wins!
It's a Tie!
Play Again
```

## 14.13 麥克風與瀏覽器錯誤

```text
Microphone access is required.
Please allow microphone access in your browser.
Speech recognition is not supported in this browser.
Please use the teacher controls for manual input.
No speech was detected.
The microphone is busy.
Please try again.
```

---

# 15. 回饋顯示方式

回饋訊息應依類型有不同視覺樣式：

- 一般提示：中性色。
- 成功：綠色或正向圖示。
- 玩家 1 得分：藍色。
- 玩家 2 得分：橘色。
- 錯誤：紅色或警示圖示。
- 麥克風聆聽中：脈衝動畫。
- 需要確認：黃色或醒目提示框。

訊息不可只靠顏色區分，需搭配：

- 圖示。
- 文字。
- 動畫。
- 或明確標題。

重要訊息需保留足夠時間，不可閃過太快。

---

# 16. 語音辨識技術

優先使用瀏覽器可用的 Web Speech API：

```javascript
window.SpeechRecognition || window.webkitSpeechRecognition
```

要求：

- 辨識語言預設為 `en-US`。
- 可在設定中切換 `en-GB`。
- 一次只啟動一個語音辨識工作。
- 語音辨識結束後才顯示確認畫面。
- `Confirm` 前不得直接進行遊戲判定。
- `Try Again` 要清除上一次暫存辨識結果。

必須考慮：

- Chrome 支援狀況。
- HTTPS 或 localhost 麥克風權限。
- 教室環境噪音。
- 單一英文字母辨識困難。
- B/D/E、M/N、P/T/V、G/Z 等混淆。

---

# 17. 教師控制區

畫面角落提供可展開的教師控制區。

至少包含：

- 暫停遊戲。
- 繼續遊戲。
- 手動輸入辨識到的字母。
- 手動輸入完整句子。
- 將完整句子判定為正確。
- 將完整句子判定為錯誤。
- 重試錄音。
- 切換目前玩家。
- 撤銷上一個判定。
- 顯示正確答案。
- 跳過本題。
- 重新開始本題。
- 重新開始整場遊戲。
- 靜音音效。

教師手動操作時，仍需套用相同的計分與回饋規則。

---

# 18. 題庫格式

題庫建議使用 JavaScript 陣列或 JSON。

基本格式：

```javascript
const sentenceBank = [
  {
    id: 1,
    sentence: "Are there any apples in the refrigerator?",
    category: "There is / There are",
    difficulty: "easy"
  },
  {
    id: 2,
    sentence: "How much butter do we need?",
    category: "Food",
    difficulty: "easy"
  }
];
```

可擴充欄位：

```javascript
{
  id: 1,
  sentence: "Are there any apples in the refrigerator?",
  category: "There is / There are",
  difficulty: "easy",
  audioHint: "",
  translation: "冰箱裡有蘋果嗎？",
  note: ""
}
```

遊戲畫面預設不顯示中文翻譯，除非教師在設定中開啟。

---

# 19. 句子處理規則

系統必須正確處理：

- 大小寫英文字母。
- 空格。
- 問號。
- 句號。
- 逗號。
- 驚嘆號。
- 撇號。
- 連字號。

範例：

```text
What's your favorite food?
```

顯示為：

```text
____'_ ____ ________ ____?
```

撇號直接顯示，不轉換為底線。

連字號可直接顯示：

```text
twenty-one
```

顯示為：

```text
______-___
```

計分只計算英文字母，不計算空格與標點。

---

# 20. 計分方式

## 猜字母

每揭露一個尚未揭露的字母，得到 1 分。

例如：

- `r` 出現 6 次：6 分。
- `a` 出現 3 次：3 分。

## 完整句子獎勵

```text
10 + 尚未揭露的英文字母數
```

已揭露字母不重複計入完整句子獎勵。

## 錯誤

- 不扣除既有分數。
- 增加錯誤圖像部位。
- 依規則決定是否換人。

## 遊戲總分

每題分數累積至整場遊戲。

最後比較總分：

- 分數高者獲勝。
- 同分則顯示平手。

---

# 21. 題目結束畫面

每題結束後顯示：

- 完整正確句子。
- 本題勝出玩家。
- Student 1 本題得分。
- Student 2 本題得分。
- 目前累積總分。
- 本題猜過的字母。
- 下一題按鈕。

可提供全班跟讀提示：

```text
Read the sentence together.
```

---

# 22. 遊戲結束畫面

完成設定題數後，顯示：

```text
Game Over
```

內容包含：

- Student 1 最終總分。
- Student 2 最終總分。
- 勝利者。
- 平手結果。
- 各題得分摘要。
- 重新遊戲按鈕。
- 返回設定按鈕。

勝利訊息：

```text
Student 1 Wins!
```

```text
Student 2 Wins!
```

```text
It's a Tie!
```

---

# 23. 狀態管理

建議至少維護以下狀態：

```javascript
const gameState = {
  status: "setup",
  currentQuestionIndex: 0,
  totalQuestions: 5,
  currentPlayer: 1,
  currentMode: null,
  targetSentence: "",
  normalizedSentence: "",
  revealedLetters: [],
  usedLetters: {},
  players: {
    1: {
      name: "Student 1",
      score: 0,
      questionScore: 0,
      mistakes: 0,
      color: "player1"
    },
    2: {
      name: "Student 2",
      score: 0,
      questionScore: 0,
      mistakes: 0,
      color: "player2"
    }
  },
  recognizedText: "",
  pendingConfirmation: false,
  retryAfterDuplicate: false
};
```

`usedLetters` 應記錄：

```javascript
usedLetters = {
  r: {
    guessedBy: 1,
    exists: true
  },
  x: {
    guessedBy: 2,
    exists: false
  }
};
```

這樣才能顯示：

```text
R was already guessed by Student 1.
```

---

# 24. 建議元件或模組

若使用原生 JavaScript，可拆分為：

- `gameState.js`
- `sentenceUtils.js`
- `speechRecognition.js`
- `scoring.js`
- `feedbackMessages.js`
- `uiRenderer.js`
- `teacherControls.js`
- `sentenceBank.js`

若使用 React 或 Vue，可拆分為：

- `GameSetup`
- `PlayerPanel`
- `SentenceBoard`
- `UsedLetters`
- `ActionPanel`
- `MicrophoneControl`
- `ConfirmationDialog`
- `FeedbackBanner`
- `MistakeFigure`
- `TeacherControls`
- `QuestionSummary`
- `GameSummary`

---

# 25. 響應式與教室顯示需求

主要優先支援：

- 1920 × 1080 投影畫面。
- 桌上型電腦。
- 筆記型電腦。
- 大型觸控螢幕。
- 電子白板。

也需基本支援平板。

介面要求：

- 大按鈕。
- 大字體。
- 高對比。
- 足夠間距。
- 避免誤觸。
- 不依賴 hover。
- 所有操作都可用滑鼠或單點觸控完成。
- 不偵測或依賴多點觸控。
- 不需同時按下兩個按鈕。

---

# 26. 無障礙需求

- 所有按鈕有清楚文字。
- 支援鍵盤操作。
- 有可見 focus 樣式。
- 顏色不是唯一辨識方式。
- 重要狀態使用 `aria-live`。
- 麥克風狀態提供文字提示。
- 動畫支援 `prefers-reduced-motion`。
- 文字與背景需符合基本對比需求。

---

# 27. 音效與動畫

建議音效：

- 猜中字母。
- 得分。
- 猜錯。
- 完整句子成功。
- 遊戲勝利。
- 麥克風開始聆聽。

需提供靜音按鈕。

動畫：

- 字母短暫放大。
- 得分數字向上浮動。
- 目前玩家外框發光。
- 錯誤圖像新增部位時淡入。
- 挑戰成功時完整句子亮起。

動畫不可過長，避免拖慢課堂節奏。

---

# 28. 瀏覽器與離線考量

優先支援最新版 Chrome。

注意：

- Web Speech API 可能需要網路。
- 麥克風通常需要 HTTPS 或 localhost。
- 若語音辨識不可用，教師控制區必須能手動輸入。
- 遊戲核心判定、計分與題庫功能應可離線運作。
- 不應因語音功能失敗而讓整個遊戲無法使用。

---

# 29. 儲存需求

第一版可不需要帳號與後端。

可使用 `localStorage` 儲存：

- 玩家名稱。
- 音效設定。
- 語音辨識語言。
- 自訂題庫。
- 上次設定的題數。

不需儲存學生個人語音。

---

# 30. 圖像素材與 `images` 目錄使用規格

本專案已預先提供部分遊戲美工素材，統一放置於 `images` 目錄。

目前的目錄結構如下：

```text
images/
├─ background/
├─ buttons/
├─ feedback/
├─ layout/
├─ logo/
├─ players/
├─ results/
└─ robots/
```

Codex 在開發介面前，應先檢查上述資料夾中的現有圖片，並優先使用適合的素材。

## 30.1 各資料夾用途

### `images/background/`

放置：

- 遊戲主背景。
- 首頁背景。
- 其他全畫面或大型背景素材。

### `images/buttons/`

放置：

- `Guess a Letter`。
- `Challenge the Sentence`。
- `Confirm`。
- `Try Again`。
- 其他操作按鈕素材。

### `images/feedback/`

放置：

- 一般提示訊息框。
- 成功訊息框。
- 警示或錯誤訊息框。
- 其他回饋狀態圖示。

### `images/layout/`

放置：

- 句子顯示區框架。
- 已使用字母區框架。
- 其他版面裝飾框或功能區底板。

### `images/logo/`

放置：

- 遊戲主 Logo。
- 遊戲副標題或標誌相關素材。

### `images/players/`

放置：

- Player 1 與 Player 2 角色圖。
- 玩家資訊面板。
- 玩家名稱牌。
- 回合標示相關素材。

### `images/results/`

放置：

- `Game Over`。
- `Winner`。
- `It's a Tie`。
- 獎盃。
- 題目結束與遊戲結算相關素材。

### `images/robots/`

放置：

- Player 1 的錯誤階段圖。
- Player 2 的錯誤階段圖。
- 其他與錯誤次數或懲罰狀態相關的角色圖像。

## 30.2 使用現有圖片的原則

1. 開發前先掃描並確認 `images` 各子資料夾中實際存在的檔案。
2. 依照檔名、資料夾位置與圖片內容判斷用途。
3. 有適合的現有圖片時，應優先使用，不要無故以 emoji、外部圖片或臨時 CSS 圖案取代。
4. 不可因圖片原始尺寸與介面需求不同，就放棄使用該圖片。
5. 可依實際版面需求適當調整：
   - 顯示寬度。
   - 顯示高度。
   - `max-width`。
   - `max-height`。
   - `object-fit`。
   - 裁切位置。
   - 留白。
   - 響應式縮放。
6. 調整圖片大小時，應盡量維持原始比例，避免人物、Logo、按鈕或面板被拉伸變形。
7. 若圖片是素材表，包含多個元件，但專案中尚未拆成獨立檔案：
   - 可先以 CSS `object-position`、`background-position`、裁切容器或 sprite 方式使用。
   - 若這種做法會造成程式過度複雜，則可建立裁切後的衍生圖片檔。
   - 衍生圖片應使用清楚、有意義的英文檔名。
8. 不要直接修改或覆蓋原始素材；如需裁切、壓縮或轉檔，應另存新檔。
9. 所有圖片應使用相對路徑載入，不可寫死本機絕對路徑。
10. 圖片載入失敗時，介面仍應維持可操作，不可造成整個遊戲中斷。

## 30.3 建議的圖片呈現方式

背景圖片可使用：

```css
.game-page {
  background-image: url("../images/background/game-background.png");
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
}
```

一般介面圖片可使用：

```css
.ui-image {
  display: block;
  width: 100%;
  height: auto;
  max-width: 100%;
  object-fit: contain;
}
```

需要限制面板高度時可使用：

```css
.player-panel-image {
  width: 100%;
  height: 100%;
  object-fit: contain;
}
```

按鈕圖片需保留可點擊範圍，並提供清楚的 focus、hover 與 pressed 狀態。

即使使用圖片按鈕，也應保留真正的 `<button>` 元素與可存取文字，不可只放一張圖片當成無語意的點擊區。

## 30.4 圖片尺寸與響應式調整

Codex 可依照實際畫面配置自行決定素材顯示尺寸，不需要完全按照圖片原始像素呈現。

需要同時考慮：

- 1920 × 1080 教室投影。
- 筆記型電腦。
- 大型觸控螢幕。
- 平板。
- 不同句子長度。
- 玩家名稱長度。
- 瀏覽器視窗縮放。

建議：

- 大型背景使用 `cover` 或依版面需求改用 `contain`。
- Logo 使用 `contain`，避免被裁切。
- 玩家角色、錯誤機器人與獎盃使用 `contain`。
- 裝飾框可在必要時使用九宮格切片、CSS 邊框或背景圖方式延展，但不可讓角落圖案嚴重變形。
- 長寬比不同時，優先保留內容完整與可讀性，而不是強行填滿容器。
- 在小螢幕上可縮小或隱藏純裝飾性素材，但不可隱藏重要操作與狀態資訊。

## 30.5 找不到合適圖片時的替代方案

並非所有介面狀態都一定有預先提供的圖片。

若某個功能沒有相對應素材，Codex 應自行採用合理替代方案完成介面，不需要停止開發或等待補圖。

替代方案優先順序：

1. 使用 CSS 建立乾淨且符合整體風格的面板、按鈕、標籤或裝飾。
2. 使用專案現有素材重新組合，但不可造成錯誤語意。
3. 使用簡潔的 SVG 圖示。
4. 使用可自由使用且適合專案的開源圖示庫。
5. 最後才使用 Unicode 符號或 emoji。

替代素材必須：

- 與既有藍色、橘色、綠色與警示色系協調。
- 符合兒童教育遊戲風格。
- 不影響操作與可讀性。
- 不包含授權不明的網路圖片。
- 不依賴容易失效的外部圖片網址。
- 不阻礙未來替換成正式素材。

## 30.6 圖片載入失敗的備援

所有重要圖片應有備援呈現。

例如：

- Logo 載入失敗時，以文字顯示 `Sentence Guess Battle`。
- 玩家角色載入失敗時，顯示玩家名稱縮寫或簡單 CSS 頭像。
- 錯誤機器人載入失敗時，以六段式錯誤指示器取代。
- 麥克風圖片載入失敗時，顯示可理解的 SVG 或文字圖示。
- 結算圖片載入失敗時，仍要顯示純文字勝負結果。
- 圖片按鈕載入失敗時，按鈕文字與功能仍必須正常存在。

圖片只能加強視覺效果，不可成為唯一承載功能或關鍵資訊的方式。

## 30.7 檔名與新增素材規則

若 Codex 因裁切或介面需要新增衍生圖片，請使用：

- 英文。
- 小寫。
- kebab-case。
- 可辨識用途的名稱。

範例：

```text
game-background.png
sentence-guess-battle-logo.png
sentence-display-frame.png
used-letters-panel.png
player-1-avatar.png
player-2-avatar.png
player-1-panel.png
player-2-panel.png
guess-letter-button.png
challenge-sentence-button.png
confirm-button.png
try-again-button.png
feedback-neutral.png
feedback-success.png
feedback-warning.png
player-1-mistake-1.png
player-1-mistake-6.png
player-2-mistake-1.png
player-2-mistake-6.png
game-over.png
winner.png
tie.png
trophy.png
```

不要使用：

```text
image1.png
pic-new.png
final-final.png
未命名.png
```

## 30.8 實作要求

在程式中建立集中管理的素材路徑設定，避免相同路徑散落於多個元件中。

例如：

```javascript
const imageAssets = {
  background: {
    main: "./images/background/game-background.png"
  },
  logo: {
    main: "./images/logo/sentence-guess-battle-logo.png"
  },
  players: {
    player1Avatar: "./images/players/player-1-avatar.png",
    player2Avatar: "./images/players/player-2-avatar.png"
  },
  results: {
    gameOver: "./images/results/game-over.png",
    winner: "./images/results/winner.png",
    tie: "./images/results/tie.png",
    trophy: "./images/results/trophy.png"
  }
};
```

實際檔名必須以 `images` 資料夾中現有檔案為準，不可假設範例檔名一定存在。

若檔名不同：

- 優先更新素材路徑設定。
- 不要為了符合範例而重複複製大量相同圖片。
- 若有必要重新命名，需同步更新所有引用位置。

---

# 31. 驗收條件

完成後至少需通過以下測試。

## 30.1 句子顯示

- 英文字母正確轉換為底線。
- 空格正確保留。
- 標點符號正確顯示。
- 長句可換行。
- 單字不被錯誤拆開。

## 30.2 猜中字母

- 一次揭露全部相同字母。
- 得分等於出現次數。
- 使用正確玩家顏色。
- 有短暫放大動畫。
- 動畫後恢復正常字級。
- 換到另一位玩家。

## 30.3 猜錯字母

- 不揭露字母。
- 增加目前玩家錯誤部位。
- 顯示正確回饋。
- 換到另一位玩家。

## 30.4 重複字母

- 增加目前玩家錯誤部位。
- 不改變原字母顏色。
- 不立即換人。
- 允許重新作答。
- 顯示原先猜該字母的玩家。
- 補答再次重複後，增加錯誤並換人。

## 30.5 完整句子

- Confirm 前不判定。
- 忽略大小寫與句尾標點。
- 單字錯誤時判定失敗。
- 正確時加入挑戰獎勵。
- 錯誤時增加錯誤圖像並換人。
- 錯誤時不洩漏正確答案。

## 30.6 遊戲流程

- 題目可正常切換。
- 每題錯誤圖像重設。
- 總分持續累積。
- 完成指定題數後顯示勝負。
- 平手可正確顯示。

## 30.7 語音失敗備援

- 不支援語音辨識時顯示提示。
- 教師可手動輸入字母。
- 教師可手動輸入句子。
- 手動輸入沿用相同判定與計分規則。

---

# 32. 第一版開發範圍

第一版必須完成：

- 兩位玩家。
- 玩家名稱設定。
- 玩家顏色。
- 固定題數遊戲。
- 句子底線呈現。
- 猜字母。
- 挑戰完整句子。
- 語音辨識。
- Confirm / Try Again。
- 字母得分。
- 完整句子獎勵。
- 重複字母處罰與補答。
- 每位玩家獨立錯誤圖像。
- 系統完整回饋訊息。
- 教師手動輸入備援。
- 題目摘要。
- 最終勝負畫面。
- 響應式大畫面介面。
- 音效開關。

第一版不需要：

- 帳號系統。
- 後端資料庫。
- 學生學習歷程。
- 線上多人連線。
- 自動辨識不同說話者。
- 多點觸控偵測。
- AI 語意評分。
- 錄製或保存學生語音。

---

# 33. 開發原則

1. 優先確保教室操作穩定。
2. 語音辨識結果一定先確認，再進行判定。
3. 不可因瀏覽器不支援語音而讓遊戲無法進行。
4. 所有回饋訊息集中管理。
5. 遊戲規則與 UI 顯示邏輯分離。
6. 每次判定結果都必須有清楚的文字回饋。
7. 不以顏色作為唯一資訊來源。
8. 不依賴多點觸控。
9. 所有重要規則需有單元測試或可重現測試案例。
10. 程式碼需有清楚註解，方便教師未來修改題庫與訊息。

---

# 34. 建議專案名稱

可使用：

```text
Sentence Guess Battle
```

副標題：

```text
Listen, Guess, and Complete the Sentence!
```
