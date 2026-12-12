const ADMIN_PIN = "2026"; // Change per client before handover
const SHEET_NAME = "Leads";

function getSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(SHEET_NAME);
    sh.appendRow(["Timestamp", "LeadID", "Brand", "Buyer", "City", "Item", "Qty", "TotalINR", "Mode", "Note", "Status"]);
  }
  return sh;
}

function jsonOut(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function doGet() {
  return jsonOut({ ok: true, service: "StudioForge CRM v2 Ready" });
}

function doPost(e) {
  try {
    const body = JSON.parse((e && e.postData && e.postData.contents) || "{}");
    const action = body.action || "";
    const p = body.payload || {};
    const sh = getSheet();

    if (action === "logLead") {
      const id = "LD-" + Date.now().toString().slice(-6);
      sh.appendRow([new Date().toISOString(), id, p.brand || "", p.buyer || "Direct Buyer", p.city || "", p.item || "", Number(p.qty) || 1, Number(p.total) || 0, p.mode || "Quote", p.note || "", "NEW"]);
      return jsonOut({ ok: true, id: id });
    }

    if (String(p.pin || "") !== ADMIN_PIN) {
      return jsonOut({ ok: false, error: "Invalid Admin PIN" });
    }

    if (action === "getLeads") {
      const rows = sh.getDataRange().getValues();
      const leads = rows.slice(1).reverse().slice(0, 60).map(function (r) {
        return { time: r[0], id: r[1], brand: r[2], buyer: r[3], city: r[4], item: r[5], qty: r[6], total: r[7], mode: r[8], note: r[9], status: r[10] || "NEW" };
      });
      return jsonOut({ ok: true, leads: leads });
    }

    if (action === "updateStatus") {
      const rows = sh.getDataRange().getValues();
      for (let i = 1; i < rows.length; i++) {
        if (String(rows[i][1]) === String(p.id)) {
          sh.getRange(i + 1, 11).setValue(p.status || "CONFIRMED");
          return jsonOut({ ok: true });
        }
      }
      return jsonOut({ ok: false, error: "Lead not found" });
    }

    return jsonOut({ ok: false, error: "Unknown action" });
  } catch (err) {
    return jsonOut({ ok: false, error: String(err) });
  }
}
