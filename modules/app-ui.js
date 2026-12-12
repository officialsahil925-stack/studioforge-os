import { PRESETS, createClientProject } from "./presets.js";
import { saveVault, loadVault, bulkImportMedia, promoteGalleryImage } from "./media-vault.js";
import { runCommercialQA, buildProposalText, exportSiteHtml } from "./qa-pitch.js";
import { renderClientSite } from "./site-renderer.js";

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
let vault = { activeId: "aft-wire", projects: JSON.parse(JSON.stringify(PRESETS)) };
let tab = "vault", viewMode = "mobile", saveTimer = null, toastTimer = null;

const cur = () => vault.projects[vault.activeId] || Object.values(vault.projects)[0];
function toast(msg) {
  const t = $("toast"); t.textContent = msg; t.classList.add("on");
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove("on"), 2400);
}
function updateHeader() {
  const p = cur(), qa = runCommercialQA(p);
  $("hdrBrand").textContent = p.name || "StudioForge";
  $("qaBadge").textContent = `${qa.score}/100`;
  $("qaBadge").className = `pill ${qa.ready ? "ok" : "warn"}`;
}
function persist(now = false) {
  updateHeader();
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => saveVault(vault), now ? 0 : 250);
}
async function copyText(txt, label) {
  try { await navigator.clipboard.writeText(txt); toast(`${label} copied`); }
  catch { toast("Copy blocked — use Download/Share"); }
}

function viewVault(p) {
  const chips = Object.values(vault.projects).map((x) =>
    `<button class="chip ${x.id === p.id ? "on" : ""}" data-proj="${esc(x.id)}">${esc(x.name)}</button>`
  ).join("");
  return `<div class="card"><div class="eyebrow">Client Vault</div><div class="chips">${chips}</div>
    <div class="row mt"><input id="newCliName" placeholder="New client brand name..."/><button id="addCliBtn" class="btn btn-p">+ Add</button></div></div>
    <div class="card"><div class="eyebrow">5-Question Client Intake</div>
    <label>1. Brand Name<input data-field="name" value="${esc(p.name)}"/></label>
    <label>Tagline / Main Promise<input data-field="tagline" value="${esc(p.tagline)}"/></label>
    <div class="g2"><label>WhatsApp / Call (91...)<input data-field="phone" value="${esc(p.phone)}"/></label>
    <label>Target Domain<input data-field="domain" value="${esc(p.domain)}"/></label></div>
    <label>2. Full Address<input data-field="address" value="${esc(p.address)}"/></label>
    <div class="g2"><label>Business Hours<input data-field="hours" value="${esc(p.hours)}"/></label>
    <label>Delivery / SLA<input data-field="delivery" value="${esc(p.delivery)}"/></label></div>
    <div class="g2"><label>5. Deal Total (INR)<input type="number" data-field="dealTotal" data-num="1" value="${esc(p.dealTotal)}"/></label>
    <label>Advance (INR)<input type="number" data-field="dealAdvance" data-num="1" value="${esc(p.dealAdvance)}"/></label></div>
    <label>Google Sheet CRM Webhook URL (Optional)<input data-field="crmUrl" placeholder="https://script.google.com/macros/s/.../exec" value="${esc(p.crmUrl)}"/></label></div>`;
}

function viewMedia(p) {
  const m = p.media || { logo: "", hero: "", gallery: [] };
  const gal = (m.gallery || []).map((src, i) => `<div class="gcard"><img src="${src}" alt="work"/>
    <div class="gact"><button data-prom="hero:${i}">Hero</button><button data-prom="logo:${i}">Logo</button><button data-delg="${i}">×</button></div></div>`).join("");
  return `<div class="card"><div class="eyebrow">1-Tap Bulk Photo Importer</div>
    <p class="muted">Gallery se 1 baar mein 8–12 photos select karo — app auto-compress karke Logo, Hero &amp; Gallery mein fit kar dega.</p>
    <label class="btn btn-p full mt">Bulk Import Client Photos (Up to 12)<input id="bulkFiles" type="file" accept="image/*" multiple hidden/></label></div>
    <div class="g2"><div class="card"><div class="row"><span class="eyebrow">Logo</span>${m.logo ? `<button class="mini" data-clear="logo">Clear</button>` : ""}</div>
    ${m.logo ? `<img class="prev-img contain" src="${m.logo}" alt="logo"/>` : `<div class="empty">No Logo Yet</div>`}</div>
    <div class="card"><div class="row"><span class="eyebrow">Hero Photo</span>${m.hero ? `<button class="mini" data-clear="hero">Clear</button>` : ""}</div>
    ${m.hero ? `<img class="prev-img" src="${m.hero}" alt="hero"/>` : `<div class="empty">No Hero Yet</div>`}</div></div>
    <div class="card"><div class="eyebrow">Product &amp; Proof Gallery (${(m.gallery || []).length}/8)</div>
    ${gal ? `<div class="ggrid">${gal}</div>` : `<div class="empty">Bulk import se gallery photos yahan aayengi</div>`}</div>`;
}

function viewStudio(p) {
  const themes = [["industrial", "Industrial Precision"], ["obsidian", "Obsidian Luxury"], ["editorial", "Swiss Ivory Editorial"]];
  const colors = ["#d4af6a", "#38bdf8", "#22c55e", "#f97316", "#e11d48"];
  const items = (p.items || []).map((it, i) => `<div class="subcard"><div class="row"><strong class="gold">#${i + 1}</strong><button class="mini" data-deli="${i}">Remove</button></div>
    <input data-item="${i}:name" placeholder="Product / Service Name" value="${esc(it.name)}"/>
    <div class="g2"><input data-item="${i}:spec" placeholder="Spec / Gauge" value="${esc(it.spec)}"/><input data-item="${i}:unit" placeholder="Unit (Coil/Car)" value="${esc(it.unit)}"/></div>
    <div class="g2"><input type="number" data-item="${i}:price" placeholder="Rate INR" value="${esc(it.price)}"/><input type="number" data-item="${i}:moq" placeholder="MOQ" value="${esc(it.moq)}"/></div>
    <input data-item="${i}:desc" placeholder="1-line commercial benefit" value="${esc(it.desc)}"/></div>`).join("");
  return `<div class="card"><div class="eyebrow">Architecture &amp; Accent</div><div class="chips">${themes.map(([k, l]) =>
    `<button class="chip ${p.theme === k ? "on" : ""}" data-theme="${k}">${l}</button>`).join("")}</div>
    <div class="chips mt">${colors.map((c) => `<button class="swatch ${p.accent === c ? "on" : ""}" style="background:${c}" data-acc="${c}" aria-label="${c}"></button>`).join("")}</div>
    <label class="mt">Trust Badges (comma separated)<input id="badgesIn" value="${esc((p.badges || []).join(", "))}"/></label></div>
    <div class="card"><div class="row"><span class="eyebrow">Products &amp; Rates (${(p.items || []).length})</span><button id="addItemBtn" class="mini">+ Add Item</button></div>${items}</div>`;
}

function viewPreview(p) {
  const qa = runCommercialQA(p);
  const rows = qa.checks.map((c) => `<div class="qrow"><span class="${c.ok ? "okc" : "badc"}">${c.ok ? "✓" : "✕"} ${esc(c.label)}</span><span class="muted">${c.ok ? `+${c.pts}` : esc(c.fix)}</span></div>`).join("");
  return `<div class="card"><div class="row"><span class="eyebrow">Live Preview</span><div class="chips">
    <button class="chip ${viewMode === "mobile" ? "on" : ""}" data-vm="mobile">Mobile</button>
    <button class="chip ${viewMode === "full" ? "on" : ""}" data-vm="full">Wide</button></div></div>
    <div class="frame-wrap"><iframe id="liveFrame" class="frame ${viewMode}" sandbox="allow-scripts allow-popups allow-modals allow-same-origin"></iframe></div></div>
    <div class="card"><div class="row"><span class="eyebrow">₹1.5L Commercial QA Gate</span><span class="pill ${qa.ready ? "ok" : "warn"}">${qa.score}/100 ${qa.ready ? "READY" : "NEEDS FIX"}</span></div>${rows}</div>`;
}

function viewShip(p) {
  const qa = runCommercialQA(p), prop = buildProposalText(p);
  return `<div class="card"><div class="eyebrow">Client Presentation &amp; Export</div>
    <p class="muted">QA Score: <strong class="gold">${qa.score}/100</strong> • ${qa.ready ? "Commercial pitch ready." : "Real photos upload karke score 85+ karo."}</p>
    <div class="stack mt"><button id="demoBtn" class="btn btn-p full">Launch Fullscreen Client Demo Mode</button>
    <div class="g2"><button id="dlHtmlBtn" class="btn full">Download index.html</button><button id="shHtmlBtn" class="btn full">Share HTML File</button></div>
    <button id="cpHtmlBtn" class="btn full">Copy Standalone HTML Code</button></div></div>
    <div class="card"><div class="eyebrow">Milestone Proposal &amp; Scope Guard</div>
    <pre class="prop">${esc(prop)}</pre>
    <div class="g2 mt"><button id="copyPropBtn" class="btn full">Copy Proposal</button><button id="waPropBtn" class="btn btn-p full">Send on WhatsApp</button></div></div>`;
}

function draw() {
  const p = cur();
  updateHeader();
  document.querySelectorAll("[data-tab]").forEach((b) => b.classList.toggle("on", b.dataset.tab === tab));
  const map = { vault: viewVault, media: viewMedia, studio: viewStudio, preview: viewPreview, ship: viewShip };
  $("view").innerHTML = (map[tab] || viewVault)(p);
  if (tab === "preview") $("liveFrame").srcdoc = renderClientSite(p);
}

$("view").addEventListener("input", (e) => {
  const p = cur(), el = e.target;
  if (el.dataset.field) { p[el.dataset.field] = el.dataset.num ? Number(el.value) || 0 : el.value; persist(); }
  else if (el.dataset.item) {
    const [i, k] = el.dataset.item.split(":");
    p.items[Number(i)][k] = k === "price" || k === "moq" ? Number(el.value) || 0 : el.value; persist();
  } else if (el.id === "badgesIn") { p.badges = el.value.split(",").map((s) => s.trim()).filter(Boolean); persist(); }
});

$("view").addEventListener("change", async (e) => {
  if (e.target.id !== "bulkFiles" || !e.target.files?.length) return;
  toast("Compressing & auto-slotting photos...");
  const { media, added } = await bulkImportMedia(e.target.files, cur().media);
  cur().media = media; persist(true); draw(); toast(`${added} photo(s) auto-slotted!`);
});

$("view").addEventListener("click", async (e) => {
  const b = e.target.closest("button"); if (!b) return;
  const p = cur();
  if (b.dataset.proj) { vault.activeId = b.dataset.proj; persist(true); draw(); toast(`Switched to ${cur().name}`); }
  else if (b.id === "addCliBtn") {
    const name = ($("newCliName")?.value || "").trim(); if (!name) return toast("Enter client name first");
    const np = createClientProject(name); vault.projects[np.id] = np; vault.activeId = np.id; persist(true); draw(); toast(`${name} created`);
  } else if (b.dataset.clear) { p.media[b.dataset.clear] = ""; persist(true); draw(); toast("Slot cleared"); }
  else if (b.dataset.prom) { const [t, i] = b.dataset.prom.split(":"); p.media = promoteGalleryImage(p.media, Number(i), t); persist(true); draw(); toast(`Moved to ${t}`); }
  else if (b.dataset.delg !== undefined) { p.media.gallery.splice(Number(b.dataset.delg), 1); persist(true); draw(); }
  else if (b.dataset.theme) { p.theme = b.dataset.theme; persist(true); draw(); }
  else if (b.dataset.acc) { p.accent = b.dataset.acc; persist(true); draw(); }
  else if (b.id === "addItemBtn") { p.items.push({ name: "New Product", spec: "Standard", unit: "Unit", price: 1000, moq: 1, desc: "Key specification" }); persist(true); draw(); }
  else if (b.dataset.deli !== undefined) { p.items.splice(Number(b.dataset.deli), 1); persist(true); draw(); }
  else if (b.dataset.vm) { viewMode = b.dataset.vm; draw(); }
  else if (b.id === "demoBtn") { $("demoFrame").srcdoc = renderClientSite(p); $("demoModal").classList.add("on"); }
  else if (b.id === "dlHtmlBtn") { await exportSiteHtml(p, renderClientSite(p), "download"); toast("index.html downloaded"); }
  else if (b.id === "shHtmlBtn") { const r = await exportSiteHtml(p, renderClientSite(p), "share"); toast(`HTML ${r}`); }
  else if (b.id === "cpHtmlBtn") { await copyText(renderClientSite(p), "Standalone HTML"); }
  else if (b.id === "copyPropBtn") { await copyText(buildProposalText(p), "Proposal"); }
  else if (b.id === "waPropBtn") { window.open(`https://wa.me/?text=${encodeURIComponent(buildProposalText(p))}`, "_blank"); }
});

document.querySelectorAll("[data-tab]").forEach((b) => b.addEventListener("click", () => { tab = b.dataset.tab; draw(); }));
$("closeDemo").addEventListener("click", () => { $("demoModal").classList.remove("on"); $("demoFrame").srcdoc = ""; });

(async () => {
  const saved = await loadVault();
  if (saved?.projects && Object.keys(saved.projects).length) vault = saved;
  draw();
})();
