# 後量子密碼學（PQC）轉型全景戰略地圖 — 互動網頁版

**Live：** https://tomclin.github.io/pqc-transition-map/
**Concept & framework:** Tom Lin

資料驅動的互動資訊圖：PQC 產業生態價值鏈 × 全球轉型時間軸（US／EU／Industry）× 技術成熟度四態 × 企業遷移七步 × Readiness 自評工具（8 維、／100 計分、成熟度分級與下一步建議）。桌機優先、RWD、深淺色雙模式、可列印。

```
index.html      ← 主產品（模板，不含任何事實）
data.json       ← 唯一母版／事實層（src: V5.3_2026-12）★ 改事實只改這個檔
apps_script/    ← doPost.gs 範本（選填的自評結果回收後端）
CHECKSUMS.txt   ← SHA-256（index.html／data.json／doPost.gs）
```

## 資料更新方式（哪個檔改事實）

**事實只存在 `data.json`。** HTML 模板不硬編碼任何日期、廠商名、狀態。

- 改事實＝改 `data.json` 一檔 → HTML／PDF／PNG 三種輸出自動再生。
- 事實變動即升版：`meta.src` 改為 `V5.x_YYYY-MM`；頁尾版本戳自動渲染。
- 每次複核更新 `meta.last_review`。
- 版本沿革：`V4_2026-06`（原始圖）→ `V5_2026-08`（成熟度本體論：四態圖例 Technology Maturity、FIPS 206 預期、第三輪九候選、時間軸規劃態）→ `V5.1_2026-08`（Scorecard 統一 8 維：新增「資料壽命風險（Data-lifetime Risk）」，與英文教學版對齊）→ `V5.2_2026-12`（2026-12-13 美歐時程複核：NIST IR 8547 定稿、歐盟協調路線圖分級目標、NSA CNSA 2.0 獨立軌；NIST 12/3 預告不當作截止日）→ `V5.3_2026-12`（2026-12-14 勘誤：額外簽章第三輪 HAWK 由提交團隊退出，其餘 8 個候選照列；5 月九個晉級的歷史敘述保留）。

### 複核 SOP（下次：2027-Q1）
1. 活點清單：**FN-DSA／FIPS 206 定案、HQC FIPS 發布、額外簽章第三輪進展**——有變動就改 `data.json` 對應項。
2. `meta.info_as_of`、`meta.last_review` 更新；事實變動則升版 `meta.src`。
3. 重出 PDF／PNG，重算 checksum：`shasum -a 256 index.html data.json apps_script/doPost.gs > CHECKSUMS.txt`。
4. 內容複核後 push 上線。

## 本機預覽

```bash
python3 -m http.server 8000
```
開 `http://localhost:8000`。（直接 `file://` 開啟會被瀏覽器擋 `fetch("data.json")`，頁面會顯示提示。）

## 部署（GitHub Pages）

- 託管：GitHub Pages（`main` branch／root）。更新＝push to `main`，數十秒後生效。
- Push 前 secrets 檢查：`git grep -iE "AIza|oauth|token|api[_-]?key"` 應為空。Apps Script Web App URL 視為公開投遞口，**可**入版控。
- Custom domain 列 backlog。

## Apps Script 部署 SOP（自評結果回收，選用）

前端計分純 client-side；**提交為選填動作**。POST 失敗不阻斷使用者看到分數與建議。

1. 在 Google Drive 建一個 Sheet，複製其 Sheet ID（URL 中 `/d/` 與 `/edit` 之間）。
2. [script.google.com](https://script.google.com) → 新專案 → 貼上 `apps_script/doPost.gs` 全文 → 改 `SHEET_ID` 兩行。
3. 部署 → 新增部署作業 → 類型「網頁應用程式」→ **執行身分：我（Execute as Me）／存取權：任何人（Anyone）** → 部署，複製 Web App URL（`https://script.google.com/macros/s/…/exec`）。
4. **Web App URL 設定位置：`index.html` 開頭 `<script>` 區的 `const APPS_SCRIPT_URL = ""`**，貼入 URL 後「送出自評結果」區塊自動出現；留空則整段隱藏。
5. CORS：前端以 `text/plain` content-type POST 規避 preflight（Apps Script 標準作法）。
6. 前端【禁止】內嵌任何 Google API key／OAuth token／憑證；不得使用 Sheets API 直連（Apps Script 為唯一寫入口）。
7. 目前定位為自用；開放外部填答前，需先補隱私聲明與資料歸屬評估。

### Sheet 欄位規格（工作表 `responses`，首列自動建）
| 欄 | 名稱 | 說明 |
|---|---|---|
| A | received_at | 伺服器收件時間 |
| B | client_ts | 前端送出時間（ISO） |
| C | src | 資料版本戳（如 V5_2026-08） |
| D–K | inventory／datalifetime／agility／pki／hybrid／hardware／supplychain／governance | 8 維分數（1–5，未填為空） |
| L | total | ／100 合計 |
| M | tier | 起步／進行中／領先 |
| N | contact | 聯絡方式（選填） |

## PDF／PNG 輸出（build artifacts，不手工修圖）

- **PDF：** 頁首「列印／匯出 PDF」鈕（＝瀏覽器列印對話框 → 另存 PDF；print CSS 內建：白底、隱藏互動控件、卡片不跨頁）。A4 直印實測 6 頁（2026-08-06，headless Chrome）。
- **8K PNG：** headless 高倍截圖，例：
  ```bash
  npx playwright screenshot --viewport-size=1480,2400 --device-scale-factor=5 --full-page https://tomclin.github.io/pqc-transition-map/ pqc_map_8k.png
  ```
- 版面問題回 HTML／CSS 修，輸出物不修圖。

## Checksums

```bash
shasum -a 256 -c CHECKSUMS.txt
```
