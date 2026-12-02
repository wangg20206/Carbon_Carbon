# AI 校園個人碳排放（NKUST Campus Personal Carbon）

高科大校園減碳集點專題網站，提供前端 SPA 介面與 Node.js 後端 REST API 及持久化資料庫。

## 啟動方式

建議使用 Node.js 20 或 22 以上版本，在專案資料夾執行：

```bash
npm start
```

啟動後開啟：`http://127.0.0.1:4173`

## 環境變數設定（選用）

1. **AI 助手與影像判斷（Gemini API）**：
   ```bash
   set GEMINI_API_KEY=你的金鑰
   ```
2. **忘記密碼真實寄信驗證碼（SMTP 或 Resend）**：
   * 使用 Resend API：`set RESEND_API_KEY=你的金鑰`、`set MAIL_FROM=noreply@yourdomain.com`
   * 或使用 SMTP（如 Gmail 應用程式密碼）：`set SMTP_HOST=smtp.gmail.com`、`set SMTP_PORT=465`、`set SMTP_USER=你的信箱`、`set SMTP_PASS=應用程式密碼`
   * 未設定郵件服務時，忘記密碼流程會在畫面顯示系統產生的 6 位數驗證碼供本地開發使用。
3. **實體餐盤機台 AI 驗證回呼安全金鑰**：
   * `set PLATE_MACHINE_KEY=機台共用的驗證密鑰`（選用）

## 實體餐盤辨識機對接 API

使用者於「餐盤使用」頁面掃描機器專屬 QR Code（如 `PLATE-M01` ～ `PLATE-M05`）並投入餐盤後，現實中的機台 AI 程式（例如 Python YOLO / Raspberry Pi）可透過以下 HTTP POST 回傳判斷結果：

```http
POST /api/machine/plate/verdict
Content-Type: application/json

{
  "machineId": "PLATE-M01",
  "success": true,
  "message": "偵測到環保不鏽鋼餐盤，辨識成功"
}
```

* `success` 為 `true` 時系統自動發放 `+25 點` 與 `0.48 kg CO₂e`；為 `false` 時前端畫面會顯示 `message` 失敗原因且不發放點數。
* 若有多筆同時排隊，也可額外帶入畫面上的 `"sessionId": "PS-xxxxxx"` 精準指定連線。

## 執行測試

```bash
npm test
```
