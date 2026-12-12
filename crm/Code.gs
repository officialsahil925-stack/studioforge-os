/**
 * StudioForge OS 2.0 — Client-Isolated Google Sheets CRM Backend
 * Setup:
 * 1. Create a dedicated Google Sheet for ONE client (never share across clients).
 * 2. Extensions -> Apps Script -> paste this code -> Save.
 * 3. Project Settings -> Script Properties -> Add property: ADMIN_PIN = <strong client PIN>.
 * 4. Deploy -> New deployment -> Web app -> Execute as: Me | Who has access: Anyone.
 */

const SHEET_NAME = "Leads";
const ALLOWED_STATUS = { NEW: true, CONFIRMED: true, DONE: true };
const MAX_PIN_FAILS = 5;
const PIN_LOCK_SEC = 600;
const MAX_LEADS_PER_MIN = 12;

function getPin() {
  return String(PropertiesService.getScriptProperties().getProperty("ADMIN_PIN") || "").trim();
}

function safeEqual(a, b) {
  const sa = String(a || ""), sb = String(b || "");
  if (!sa || !sb || sa.length !== sb.length) return false;
  let diff = 0;
  for (let i = 0; i < sa.length; i++) diff |= sa.charCodeAt(i) ^ sb.charCodeAt(i);
  return diff === 0;
}

function safeCell(val, maxLen) {
  let s = String(val == null ? "" : val).trim().slice(0, maxLen || 160);
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return s;
}

function getSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(SHEET_NAME);
    sh.appendRow(["Timestamp", "LeadID", "Brand", "Buyer", "Phone", "City", "Item", "Qty", "TotalINR", "Mode", "Note", "Status"]);
  }
  return sh;
}

function jsonOut(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function doGet() {
  return jsonOut({ ok: true, service: "StudioForge CRM 2.0", pinConfigured: Boolean(getPin()) });
}

function verifyPin(pinInput) {
  const expected = getPin();
  if (!expected) return { ok: false, error: "ADMIN_PIN not configured in Script Properties." };
  const cache = CacheService.getScriptCache();
  const fails = Number(cache.get("pin_fails") || "0");
  if (fails >= MAX_PIN_FAILS) return { ok: false, error: "Too many failed attempts. Retry in 10 minutes." };
  if (!safeEqual(String(pinInput || "").trim(), expected)) {
    cache.put("pin_fails", String(fails + 1), PIN_LOCK_SEC);
    return { ok: false, error: "Invalid Admin PIN." };
  }
  cache.remove("pin_fails");
  return { ok: true };
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    const raw = (e && e.postData && e.postData.contents) ? e.postData.contents : "{}";
    if (raw.length > 16000) return jsonOut({ ok: false, error: "Payload too large." });
    const body = JSON.parse(raw);
    const action = String(body.action || "");
    const p = (body.payload && typeof body.payload === "object") ? body.payload : {};

    if (action === "logLead") {
      if (String(p.hp || "").trim()) return jsonOut({ ok: true, id: "ignored" });
      const cache = CacheService.getScriptCache();
      const bucket = "lead_min_" + Math.floor(Date.now() / 60000);
      const count = Number(cache.get(bucket) || "0");
      if (count >= MAX_LEADS_PER_MIN) return jsonOut({ ok: false, error: "Rate limit exceeded. Please retry shortly." });
      cache.put(bucket, String(count + 1), 90);

      lock.waitLock(10000);
      const sh = getSheet();
      const id = "LD-" + Date.now().toString().slice(-6);
      sh.appendRow([
        new Date().toISOString(), id,
        safeCell(p.brand, 80), safeCell(p.buyer || "Direct Buyer", 80),
        safeCell(p.phone || "NA", 24), safeCell(p.city, 80),
        safeCell(p.item, 100), Math.max(1, Math.min(100000, Number(p.qty) || 1)),
        Math.max(0, Number(p.total) || 0), safeCell(p.mode || "Quote", 40),
        safeCell(p.note, 260), "NEW"
      ]);
      return jsonOut({ ok: true, id: id });
    }

    const auth = verifyPin(p.pin);
    if (!auth.ok) return jsonOut(auth);

    if (action === "getLeads") {
      const rows = getSheet().getDataRange().getValues();
      const leads = rows.slice(1).reverse().slice(0, 100).map(function (r) {
        return { time: r[0], id: r[1], brand: r[2], buyer: r[3], phone: r[4], city: r[5], item: r[6], qty: r[7], total: r[8], mode: r[9], note: r[10], status: r[11] || "NEW" };
      });
      return jsonOut({ ok: true, leads: leads });
    }

    if (action === "updateStatus") {
      const next = String(p.status || "").toUpperCase();
      if (!ALLOWED_STATUS[next]) return jsonOut({ ok: false, error: "Invalid status." });
      lock.waitLock(10000);
      const sh = getSheet();
      const rows = sh.getDataRange().getValues();
      for (let i = 1; i < rows.length; i++) {
        if (String(rows[i][1]) === String(p.id || "")) {
          sh.getRange(i + 1, 12).setValue(next);
          return jsonOut({ ok: true });
        }
      }
      return jsonOut({ ok: false, error: "Lead not found." });
    }

    return jsonOut({ ok: false, error: "Unknown action." });
  } catch (err) {
    return jsonOut({ ok: false, error: "Server error: " + String(err && err.message ? err.message : err) });
  } finally {
    try { lock.releaseLock(); } catch (ignore) {}
  }
}
