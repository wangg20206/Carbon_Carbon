# AI 校園碳排放收集網站

繁體中文校園減碳集點展示網站，使用 HTML、CSS、JavaScript，不需要後端、API 金鑰或前端建置步驟。

## 本機啟動

安裝 Node.js 22 或更新版本後，在專案資料夾執行：

```bash
node scripts/serve.mjs
```

開啟 http://127.0.0.1:4173 。請透過網址使用，不要直接以檔案方式開啟 HTML。也可以執行 `npm run preview`；預覽不需要先安裝依賴。

## 執行測試

```bash
npm ci
npm test
```

包含 13 項功能測試，涵蓋登入、內頁限制、點數、重複領取、臺北跨日、QR 編解碼、帳號區隔、紀錄篩選與相機生命週期。使用 Node.js 與 happy-dom；視覺及實體手機驗收限制見 VERIFICATION.txt。

## 功能

- 登入後才顯示內容，提供登出功能。
- 個人儀表板：點數、估算減碳量、行動次數、七日趨勢與行動分布。
- 相機掃碼、手動輸入據點代碼、每日限領一次。
- 行動紀錄與分類篩選，支援桌機與手機版面。

| 行動 | 據點代碼 | 點數 | 每次示範減碳量 |
|---|---|---:|---:|
| 搭乘校車 | BUS01 | 30 | 0.50 kg CO₂e |
| 自備餐盤 | PLATE01 | 10 | 0.05 kg CO₂e |
| 冷氣節能 | AC01 | 20 | 0.20 kg CO₂e |

## 修改與部署

- `dist/domain.js`：行動、據點、點數、減碳量及日期規則。
- `dist/app.js`：登入、導覽、儀表板、掃碼與紀錄介面。
- `dist/styles.css`：美編與響應式樣式。
- `dist/index.html`：HTML 入口與網站標題。
- `dist/assets/`：設計套件的執行資源。
- `dist/vendor/`：QR 元件與授權文件。
- `scripts/serve.mjs`：本機伺服器。
- `tests/`：功能測試。

`dist` 內的 JavaScript 是可直接修改的原始碼，不是編譯後的壓縮程式。靜態部署時，將網站根目錄設為 `dist`，不需要建置指令。

## 上傳 GitHub

解壓縮後，將 ai-campus-carbon 資料夾**裡面的檔案與子資料夾**上傳到你的 repository，包含 .gitignore、dist、scripts、tests、README.md、package.json 與 package-lock.json。請上傳解壓縮的內容，不要只上傳 ZIP。

下載包未包含 Git 歷史、node_modules、本機快取、測試瀏覽器或私人 Sites 專案綁定。此包不會自動啟用網站部署。

## 展示模式

請使用虛構姓名與學號。此版本不驗證真實學生身分，登入狀態使用 sessionStorage，行動紀錄使用 localStorage 並依展示學號區隔。紀錄不跨裝置或網站網址同步，清除網站資料會刪除紀錄。

手機相機需要 HTTPS 與授權，無法使用時可手動輸碼。減碳量為示範估算，不是正式碳盤查數據。此版未接 AI、真實帳密或雲端資料庫。

## 第三方資源

QR 解碼使用 jsQR 1.4.0，QR 產生使用 qrcode-generator 1.4.4；授權文件位於 dist/vendor。設計執行資源取自使用者先前下載的 design-taste-frontend skill，保留原始標示。測試依賴版本見 package-lock.json。
