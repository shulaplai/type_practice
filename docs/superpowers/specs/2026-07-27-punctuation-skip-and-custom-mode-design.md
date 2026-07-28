# Design Spec: 標點符號自動跳過 + 自訂貼上文字模式

Date: 2026-07-27
Status: approved

## Overview

兩個核心改動：
1. **標點符號自動跳過**：所有練習模式中，標點符號不需要用戶打字，自動跳過
2. **自訂文字模式**：用戶貼上中文文字，系統自動轉粵拼後進行逐字解鎖練習

---

## Part 1: 標點符號自動跳過

### 問題

古文模式（`classicalTexts.js`）中，標點符號被當作獨立字符，`jyutping` 值為 `","` 或 `"."`，用戶需要手動輸入標點才能通過。

### 設計

#### 1.1 延伸 `normalizeJyutping` (`src/utils/jyutping.js`)

```js
export function normalizeJyutping(str) {
  return str
    .trim()
    .toLowerCase()
    .replace(/[；;]/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/[^\w\s]/g, '');  // 移除所有標點符號 (non-word, non-space)
}
```

比對時完全無視標點符號，確保任何模式下的標點都不影響正確/錯誤判定。

#### 1.2 `src/hooks/useClassicalMode.js` — 跳過標點字符

新增 helper function:

```js
const isPunctuation = (char) => /^[，。？！、；：「」『』""''.,!?;:、\s]$/.test(char);
```

改動兩處：

1. `nextChar` — 推進時自動跳過標點字符（遇到標點繼續跳到下一個非標點字符）
2. `submitAnswer` / auto-detect — 如果當前字符是標點，自動 unlock + 跳過

#### 1.3 `src/data/classicalTexts.js` — 清理數據

標點符號的 `jyutping` 改為 `null`：

```js
// Before
{ char: "，", jyutping: "," },
// After
{ char: "，", jyutping: null },
```

#### 1.4 `src/components/CharacterGrid.jsx` — 標點顯示

- 標點字符在 grid 中預設顯示為「已解鎖」外觀（綠色邊框）
- `isPunctuation` 檢查已有，只需調整 `isUnlocked` 邏輯讓標點始終被視為已解鎖

### 影響範圍

- 練習/測驗模式：無實際影響（詩詞數據不含標點），但 `normalizeJyutping` 作為安全網
- 古文模式：標點自動跳過

---

## Part 2: 自訂貼上文字模式

### 新增檔案

| File | Purpose |
|------|---------|
| `src/data/jyutpingDict.js` | 中文字 → 粵拼對照字典 JSON |
| `src/pages/CustomPage.jsx` | 新頁面：三步驟（貼上 → 預覽修正 → 練習）|
| `src/hooks/useCustomMode.js` | 管理貼上文字狀態與練習邏輯 |

### 修改檔案

| File | Change |
|------|--------|
| `src/App.jsx` | 加 `<Route path="/custom" element={<CustomPage />} />` |
| `src/pages/HomePage.jsx` | 加第四張模式卡片「自訂模式」 |
| `src/components/CharacterGrid.jsx` | 加可編輯模式（點擊修改 Jyutping） |

### 流程

```
Step 1: 貼上文字          Step 2: 預覽 + 修正         Step 3: 逐字練習
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│ TextArea         │     │ CharacterGrid    │     │ CharacterGrid    │
│ (貼中文文字)      │ ──▶ │ (顯示所有字+粵拼)  │ ──▶ │ (逐字解鎖模式)   │
│                  │     │                  │     │                  │
│ [轉換] button     │     │ 點擊字 → 改粵拼   │     │ 標點自動跳過     │
│                  │     │                  │     │                  │
│                  │     │ [開始練習] button │     │ 完成 → 顯示成績  │
└─────────────────┘     └─────────────────┘     └─────────────────┘
```

### 字典格式 (`jyutpingDict.js`)

```js
const jyutpingDict = {
  "我": "ngo5",
  "你": "nei5",
  "人": "jan4",
  // ...~9,000+ 常用中文字
};
export default jyutpingDict;
```

來源：RIME 粵拼字典 / 粵語審音配詞字庫開放數據，打包為靜態 JSON。

### `useCustomMode` Hook

狀態：
- `phase`: `'input'` | `'preview'` | `'practice'` | `'complete'`
- `characters`: `[{ char: string, jyutping: string }]` — 轉換後的字符陣列
- `charIndex`: 當前練習位置
- `unlockedUpTo`: 已解鎖的最右索引
- `userInput`, `result`, `score` — 與 `useClassicalMode` 相同

核心 method：
- `convertText(rawText)` — 拆分文字 → 查字典 → 產生 characters array
- `updateJyutping(index, newJyutping)` — 手動修正某個字的粵拼
- `startPractice()` — 進入練習階段
- `submitAnswer()`, `nextChar()`, `retry()`, `resetAll()` — 與現有模式一致

### CustomPage 組件結構

```
CustomPage
├── Phase: 'input'
│   └── TextArea + [轉換] Button
├── Phase: 'preview'
│   ├── CharacterGrid (editable=true, onEdit={updateJyutping})
│   └── [開始練習] Button
├── Phase: 'practice'
│   ├── ProgressBar
│   ├── CharacterGrid (editable=false, show current/unlocked state)
│   ├── TypingInput
│   └── Feedback display
└── Phase: 'complete'
    └── Score summary + [再嚟一次] + [返首頁]
```

### CharacterGrid 加強

新增 props：
- `editable`: boolean — 是否可點擊編輯
- `onEdit(charIndex, newJyutping)`: callback — 點擊編輯後儲存
- `editable` 模式下，每個字卡右上角顯示小鉛筆 icon，點擊彈出 dialog 修改粵拼

### 路由

`/custom` — 自訂模式頁面

### 首頁卡片

```js
{
  path: '/custom',
  icon: <CreateIcon sx={{ fontSize: 64, color: '#6A1B9A' }} />,
  title: '自訂模式',
  subtitle: '自己文字',
  description: '貼上你想要練習嘅中文文字，自動轉粵拼，逐字解鎖練習！',
  features: ['貼上文字自動轉粵拼', '支援修改多音字', '逐字解鎖玩法'],
  color: '#6A1B9A',
}
```

---

## Implementation Order

1. `normalizeJyutping` 延伸 + `classicalTexts.js` 數據清理
2. `useClassicalMode.js` 標點跳過邏輯
3. `CharacterGrid.jsx` 標點顯示 + editable mode
4. `jyutpingDict.js` 字典檔
5. `useCustomMode.js` hook
6. `CustomPage.jsx` 頁面
7. `App.jsx` + `HomePage.jsx` 路由同卡片

---

## Edge Cases

- 用戶貼上空白文字 → 顯示提示「請輸入文字」
- 字典冇嘅字 → 顯示 jyutping 為 `?`，用戶必須手動填寫
- 用戶未修正 `?` 就開始練習 → 提示「有未設定粵拼嘅字，請先修正」
- 標點符號（中英文）喺貼上文字入面 → 自動 skip，唔當做練習字符
- 英文/數字混合 → 保留原樣，但標註為非中文字，自動 skip
