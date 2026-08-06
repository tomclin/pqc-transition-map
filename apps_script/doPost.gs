/**
 * PQC Readiness Scorecard — Apps Script Web App(patch-01)
 * 唯一寫入口:前端 POST(text/plain JSON)→ append 至 Tom 個人帳號(lintom2010)Drive 內的 Google Sheet。
 *
 * 部署 SOP 見 repo README.md §Apps Script 部署。
 * 此檔由 Tom 手動貼進 script.google.com 部署;repo 內版本為範本,不含任何憑證。
 */

// ★ 部署前唯一要改的兩行:Sheet ID 與工作表名稱
const SHEET_ID = 'PASTE_YOUR_SHEET_ID_HERE';
const SHEET_NAME = 'responses';

// 欄位規格(A→L)— 與 README §Sheet 欄位規格一致
const HEADER = [
  'received_at',   // 伺服器收件時間(Apps Script 端)
  'client_ts',     // 前端送出時間(ISO)
  'src',           // 資料版本戳(如 V4_2026-06)
  'inventory', 'datalifetime', 'agility', 'pki', 'hybrid', 'hardware', 'supplychain', 'governance', // 8 維分數(1–5 或空;V5.1 統一 8 維,Tom 裁 2026-08-06)
  'total',         // /100 合計
  'tier',          // 成熟度分級(起步/進行中/領先)
  'contact'        // 聯絡方式(選填)
];

const DIM_IDS = ['inventory', 'datalifetime', 'agility', 'pki', 'hybrid', 'hardware', 'supplychain', 'governance'];

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);

    // 基本防呆:total 必須是 0–100 的數字;分數必須是 1–5 或 null
    const total = Number(data.total);
    if (!isFinite(total) || total < 0 || total > 100) return reply(false, 'bad total');
    const scores = data.scores || {};
    for (const id of DIM_IDS) {
      const v = scores[id];
      if (v !== null && v !== undefined && (!isFinite(Number(v)) || v < 1 || v > 5)) return reply(false, 'bad score');
    }

    const ss = SpreadsheetApp.openById(SHEET_ID);
    let sheet = ss.getSheetByName(SHEET_NAME);
    if (!sheet) {
      sheet = ss.insertSheet(SHEET_NAME);
      sheet.appendRow(HEADER);
    }

    sheet.appendRow([
      new Date(),
      String(data.timestamp || ''),
      String(data.src || ''),
      ...DIM_IDS.map(id => scores[id] == null ? '' : Number(scores[id])),
      total,
      String(data.tier || '').slice(0, 20),
      String(data.contact || '').slice(0, 200)
    ]);

    return reply(true);
  } catch (err) {
    return reply(false, String(err));
  }
}

function reply(ok, error) {
  const body = ok ? { ok: true } : { ok: false, error: error || 'unknown' };
  return ContentService
    .createTextOutput(JSON.stringify(body))
    .setMimeType(ContentService.MimeType.JSON);
}
