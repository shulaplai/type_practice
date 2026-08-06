# 🀄 粵拼打字練習（Jyutping Typing Practice）

一個結合文化學習（唐詩・古文）與語言技能（廣東話拼音）嘅粵拼打字練習網站。透過「睇住打、聽住打、背住打」嘅方式，幫助想練習粵拼（Jyutping）嘅人自我提升，亦適合作為廣東話教學工具。

## ✨ 功能模式

| 模式 | 簡介 |
| --- | --- |
| **練習模式** | 睇住拼音提示，跟住打出來，適合初學者熟悉粵拼輸入 |
| **測驗模式** | 冇拼音提示，靠自己記憶打出正確粵拼，提交後顯示對錯 |
| **古文模式** | 顯示成篇古文同粵拼，逐個字打啱就會解鎖亮起 |
| **自訂模式** | 貼上自己嘅中文文字，自動轉粵拼，支援修改多音字，逐字解鎖練習 |
| **聽寫模式** | 聽住廣東話語音朗讀（支援慢速重播），打出正確粵拼 |
| **複習模式** | 自動收集各模式打錯嘅字，按錯次數排序重點複習 |

### 核心特色

- **逐字解鎖玩法**：每個字打啱先會解鎖，唔啱可以重試
- **語音朗讀**：聽寫模式使用瀏覽器 Web Speech API 朗讀廣東話
- **錯字銀行**：自動記錄錯字，生成個人複習清單
- **粵拼字典**：收錄 **29,143 個字** 嘅 LSHK Jyutping 對應（由外部 `cantonese.json` 自動生成）

## 🚀 快速開始

```bash
npm install     # 安裝依賴
npm run dev     # 開發伺服器（Vite HMR）
npm run build   # 生產建置
npm run preview # 預覽生產版本
npm run lint    # Oxlint 檢查
```

## 📁 專案結構

```
src/
├── pages/          # 六個模式頁面 + 首頁
├── components/     # 共用元件（字卡、拼音提示、輸入框等）
├── hooks/          # 模式邏輯（usePoemQueue / useClassicalMode / useCustomMode / useReviewMode 等）
├── data/           # 唐詩、古文、粵拼字典資料
├── utils/          # 粵拼工具、錯誤銀行、語音
└── theme.js        # MUI 主題
scripts/
└── build-dict.js   # 由外部 cantonese.json 生成粵拼字典
```

## 🗂️ 資料來源

- `src/data/poems.js` — 唐詩選集
- `src/data/classicalTexts.js` — 古文經典（如《三字經》），每個字獨立 Jyutping entry
- `src/data/jyutpingDict.js` — 自動生成嘅單字 → 粵拼字典（29,143 條），用於自訂模式自動轉換

## 🛠️ 技術棧

**Vite 8** · **React 19** · **MUI 9** · **React Router 7** · **Oxlint**

拼音標準：LSHK Jyutping（粵拼）
