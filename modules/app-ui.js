import { PRESETS, createClientProject } from "./presets.js";
import { saveVault, loadVault, bulkImportMedia, promoteGalleryImage } from "./media-vault.js";
import { runCommercialQA, buildProposalText, exportSiteHtml } from "./qa-pitch.js";
import { renderClientSite } from "./site-renderer.js";
import { loadGitHubCfg, saveGitHubCfg, publishClientToGitHub } from "./github-publisher.js";

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
let vault = { activeId: "drive-shine", projects: JSON.parse(JSON.stringify(PRESETS)) };
let tab = "vault", viewMode = "mobile", saveTimer = null, toastTimer = null;

const cur = () => {
  const p = vault.projects[vault.activeId] || Object.values(vault.projects)[0];
  if (!p.fx) p.fx = { cinemaWipe: true, magicUi: true, threeBg: true };
  if (!p.adminPin) p.adminPin = "2026";
  return p;
};
function toast(msg) {
  const t = $("toast"); t.textContent = msg; t.classList.add("on");
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove("on"), 2600);
}
function updateHeader() {
  const p = cur(), qa = runCommercialQA(p);
  $("hdrBrand").textContent = p.name || "StudioForge";
  $("qaBadge").textContent = `${qa.score}/100`;
  $("qaBadge").className = `pill ${qa.ready ? "ok" : "warn"}`;
}
function persist(now = false) {
  updateHeader(); clearTimeout(saveTimer);
  saveTimer = setTimeout(() => saveVault(vault), now ? 0 : 250);
}
async function copyText(txt, label) {
  try { await navigator.clipboard.writeText(txt); toast(`${label} copied`); }
  catch { toast("Copy blocked — use Download/Share"); }
}

function viewVault(p) {
  const chips = Object.values(vault.projects).map((x) =>
    `<button class="chip ${x.id === p.id ? "on" : ""}" data-proj="${esc(x.id)}">${esc(x.name)}</button>`).join("");
  return `<div class="card"><div class="eyebrow">Client Vault</div><div class="chips">${chips}</div>
    <div class="row mt"><input id="newCliName" placeholder="New client brand name..."/><button id="addCliBtn" class="btn btn-p">+ Add</button></div></div>
    <div class="card"><div class="eyebrow">5-Question Client Intake</div>
    <label>1. Brand Name<input data-field="name" value="${esc(p.name)}"/></label>
    <label>Tagline / Main Promise<input data-field="tagline" value="${esc(p.tagline)}"/></label>
    <div class="g2"><label>WhatsApp / Call (91...)<input data-field="phone" value="${esc(p.phone)}"/></label>
    <label>Target Domain<input data-field="domain" value="${esc(p.domain)}"/></label></div>
    <label>2. Full Address<input data-field="address" value="${esc(p.address)}"/></label>
    <div class="g2"><label>Business Hours<input data-field="hours" value="${esc(p.hours)}"/></label>
    <label>Admin CRM PIN<input data-field="adminPin" value="${esc(p.adminPin)}"/></label></div>
    <div class="g2"><label>5. Deal Total (INR)<input type="number" data-field="dealTotal" data-num="1" value="${esc(p.dealTotal)}"/></label>
    <label>Advance (INR)<input type="number" data-field="dealAdvance" data-num="1" value="${esc(p.dealAdvance)}"/></label></div>
    <label>Google Sheet CRM Web App URL (from crm/Code.gs)<input data-field="crmUrl" placeholder="https://script.google.com/macros/s/.../exec" value="${esc(p.crmUrl)}"/></label></div>`;
}

function viewMedia(p) {
  const m = p.media || { logo: "", hero: "", gallery: [] };
  const gal = (m.gallery || []).map((src, i) => `<div class="gcard"><img src="${src}" alt="work"/>
    <div class="gact"><button data-prom="hero:${i}">After</button><button data-prom="logo:${i}">Logo</button><button data-delg="${i}">×</button></div></div>`).join("");
  return `<div class="card"><div class="eyebrow">1-Tap Bulk Photo Importer (Cinema Wipe Ready)</div>
    <p class="muted">Hero = After/Clean photo, Gallery #1 = Before/Dirty photo -> Scroll-to-Wash Wipe auto chalega!</p>
    <label class="btn btn-p full mt">Bulk Import Client Photos (Up to 12)<input id="bulkFiles" type="file" accept="image/*" multiple hidden/></label></div>
    <div class="g2"><div class="card"><div class="row"><span class="eyebrow">Logo</span>${m.logo ? `<button class="mini" data-clear="logo">Clear</button>` : ""}</div>
    ${m.logo ? `<img class="prev-img contain" src="${m.logo}" alt="logo"/>` : `<div class="empty">No Logo Yet</div>`}</div>
    <div class="card"><div class="row"><span class="eyebrow">Hero (After / Clean)</span>${m.hero ? `<button class="mini" data-clear="hero">Clear</button>` : ""}</div>
    ${m.hero ? `<img class="prev-img" src="${m.hero}" alt="hero"/>` : `<div class="empty">No Hero Yet</div>`}</div></div>
    <div class="card"><div class="eyebrow">Gallery (Photo #1 = Before / Dirty) (${(m.gallery || []).length}/8)</div>
    ${gal ? `<div class="ggrid">${gal}</div>` : `<div class="empty">Bulk import se gallery photos yahan aayengi</div>`}</div>`;
}

function viewStudio(p) {
  const themes = [["obsidian", "Obsidian Cinema"], ["industrial", "Industrial Precision"], ["editorial", "Swiss Ivory"]];
  const colors = ["#d4af6a", "#38bdf8", "#22c55e", "#f97316", "#e11d48"];
  const fxList = [["cinemaWipe", "Scroll-Wipe Cinema"], ["magicUi", "Magic UI Shimmer"], ["threeBg", "3D WebGL Particles"]];
  const items = (p.items || []).map((it, i) => `<div class="subcard"><div class="row"><strong class="gold">#${i + 1}</strong><button class="mini" data-deli="${i}">Remove</button></div>
    <input data-item="${i}:name" value="${esc(it.name)}"/>
    <div class="g2"><input data-item="${i}:spec" value="${esc(it.spec)}"/><input data-item="${i}:unit" value="${esc(it.unit)}"/></div>
    <div class="g2"><input type="number" data-item="${i}:price" value="${esc(it.price)}"/><input type="number" data-item="${i}:moq" value="${esc(it.moq)}"/></div>
    <input data-item="${i}:desc" value="${esc(it.desc)}"/></div>`).join("");
  return `<div class="card"><div class="eyebrow">Architecture, 3D &amp; Cinema FX</div><div class="chips">${themes.map(([k, l]) =>
    `<button class="chip ${p.theme === k ? "on" : ""}" data-theme="${k}">${l}</button>`).join("")}</div>
    <div class="chips mt">${fxList.map(([k, l]) => `<button class="chip ${p.fx[k] ? "on" : ""}" data-fx="${k}">${p.fx[k] ? "✓ " : ""}${l}</button>`).join("")}</div>
    <div class="chips mt">${colors.map((c) => `<button class="swatch ${p.accent === c ? "on" : ""}" style="background:${c}" data-acc="${c}"></button>`).join("")}</div></div>
    <div class="card"><div class="row"><span class="eyebrow">Packages &amp; Rates (${(p.items || []).length})</span><button id="addItemBtn" class="mini">+ Add</button></div>${items}</div>`;
}

function viewPreview(p) {
  const qa = runCommercialQA(p);
  const rows = qa.checks.map((c) => `<div class="qrow"><span class="${c.ok ? "okc" : "badc"}">${c.ok ? "✓" : "✕"} ${esc(c.label)}</span><span class="muted">${c.ok ? `+${c.pts}` : esc(c.fix)}</span></div>`).join("");
  return `<div class="card"><div class="row"><span class="eyebrow">Live Preview (Scroll Inside Frame)</span><div class="chips">
    <button class="chip ${viewMode === "mobile" ? "on" : ""}" data-vm="mobile">Mobile</button>
    <button class="chip ${viewMode === "full" ? "on" : ""}" data-vm="full">Wide</button></div></div>
    <div class="frame-wrap"><iframe id="liveFrame" class="frame ${viewMode}" sandbox="allow-scripts allow-popups allow-modals allow-same-origin"></iframe></div></div>
    <div class="card"><div class="row"><span class="eyebrow">₹1.5L Commercial QA Gate</span><span class="pill ${qa.ready ? "ok" : "warn"}">${qa.score}/100</span></div>${rows}</div>`;
}

function viewShip(p) {
  const gh = loadGitHubCfg(), prop = buildProposalText(p);
  return `<div class="card"><div class="eyebrow">Client Demo &amp; 1-Tap GitHub Live Publish</div>
    <div class="stack"><button id="demoBtn" class="btn btn-p full">Launch Fullscreen Client Demo Mode</button>
    <div class="g2"><button id="dlHtmlBtn" class="btn full">Download HTML</button><button id="shHtmlBtn" class="btn full">Share HTML</button></div></div>
    <div class="subcard mt"><span class="eyebrow" style="margin:0">Direct GitHub Pages Publisher</span>
    <div class="g2"><input id="ghOwner" placeholder="Owner" value="${esc(gh.owner)}"/><input id="ghRepo" placeholder="Repo" value="${esc(gh.repo)}"/></div>
    <div class="g2"><input id="ghBranch" placeholder="main" value="${esc(gh.branch)}"/><input id="ghToken" type="password" placeholder="GitHub PAT Token" value="${esc(gh.token)}"/></div>
    <button id="pubGhBtn" class="btn btn-p full">Publish Live Client Site →</button><div id="pubStatus" class="muted"></div></div></div>
    <div class="card"><div class="eyebrow">Milestone Proposal &amp; Scope Guard</div><pre class="prop">${esc(prop)}</pre>
    <div class="g2 mt"><button id="copyPropBtn" class="btn full">Copy Proposal</button><button id="waPropBtn" class="btn btn-p full">WhatsApp Proposal</button></div></div>`;
}

function draw() {
  const p = cur(); updateHeader();
  document.querySelectorAll("[data-tab]").forEach((b) => b.classList.toggle("on", b.dataset.tab === tab));
  $("view").innerHTML = ({ vault: viewVault, media: viewMedia, studio: viewStudio, preview: viewPreview, ship: viewShip }[tab] || viewVault)(p);
  if (tab === "preview") $("liveFrame").srcdoc = renderClientSite(p);
}

$("view").addEventListener("input", (e) => {
  const p = cur(), el = e.target;
  if (el.dataset.field) { p[el.dataset.field] = el.dataset.num ? Number(el.value) || 0 : el.value; persist(); }
  else if (el.dataset.item) { const [i, k] = el.dataset.item.split(":"); p.items[Number(i)][k] = k === "price" || k === "moq" ? Number(el.value) || 0 : el.value; persist(); }
});
$("view").addEventListener("change", async (e) => {
  if (e.target.id !== "bulkFiles" || !e.target.files?.length) return;
  toast("Compressing & auto-slotting...");
  const { media, added } = await bulkImportMedia(e.target.files, cur().media);
  cur().media = media; persist(true); draw(); toast(`${added} photo(s) slotted!`);
});
$("view").addEventListener("click", async (e) => {
  const b = e.target.closest("button"); if (!b) return;
  const p = cur();
  if (b.dataset.proj) { vault.activeId = b.dataset.proj; persist(true); draw(); }
  else if (b.id === "addCliBtn") { const n = ($("newCliName")?.value || "").trim(); if (!n) return toast("Enter client name"); const np = createClientProject(n); vault.projects[np.id] = np; vault.activeId = np.id; persist(true); draw(); }
  else if (b.dataset.clear) { p.media[b.dataset.clear] = ""; persist(true); draw(); }
  else if (b.dataset.prom) { const [t, i] = b.dataset.prom.split(":"); p.media = promoteGalleryImage(p.media, Number(i), t); persist(true); draw(); }
  else if (b.dataset.delg !== undefined) { p.media.gallery.splice(Number(b.dataset.delg), 1); persist(true); draw(); }
  else if (b.dataset.theme) { p.theme = b.dataset.theme; persist(true); draw(); }
  else if (b.dataset.fx) { p.fx[b.dataset.fx] = !p.fx[b.dataset.fx]; persist(true); draw(); }
  else if (b.dataset.acc) { p.accent = b.dataset.acc; persist(true); draw(); }
  else if (b.id === "addItemBtn") { p.items.push({ name: "New Package", spec: "Standard", unit: "Unit", price: 1500, moq: 1, desc: "Key benefit" }); persist(true); draw(); }
  else if (b.dataset.deli !== undefined) { p.items.splice(Number(b.dataset.deli), 1); persist(true); draw(); }
  else if (b.dataset.vm) { viewMode = b.dataset.vm; draw(); }
  else if (b.id === "demoBtn") { $("demoFrame").srcdoc = renderClientSite(p); $("demoModal").classList.add("on"); }
  else if (b.id === "dlHtmlBtn") { await exportSiteHtml(p, renderClientSite(p), "download"); toast("HTML downloaded"); }
  else if (b.id === "shHtmlBtn") { await exportSiteHtml(p, renderClientSite(p), "share"); toast("HTML shared"); }
  else if (b.id === "copyPropBtn") { await copyText(buildProposalText(p), "Proposal"); }
  else if (b.id === "waPropBtn") { window.open(`https://wa.me/?text=${encodeURIComponent(buildProposalText(p))}`, "_blank"); }
  else if (b.id === "pubGhBtn") {
    const cfg = saveGitHubCfg({ owner: $("ghOwner").value, repo: $("ghRepo").value, branch: $("ghBranch").value, token: $("ghToken").value });
    $("pubStatus").textContent = "Publishing to GitHub Pages...";
    try {
      const res = await publishClientToGitHub(p, renderClientSite(p), cfg);
      $("pubStatus").innerHTML = `Live in ~45s: <a href="${res.liveUrl}" target="_blank" style="color:#4ade80;text-decoration:underline">${res.liveUrl}</a>`;
      toast("Published to GitHub!");
    } catch (err) { $("pubStatus").textContent = `Error: ${err.message}`; toast("Publish failed"); }
  }
});

document.querySelectorAll("[data-tab]").forEach((b) => b.addEventListener("click", () => { tab = b.dataset.tab; draw(); }));
$("closeDemo").addEventListener("click", () => { $("demoModal").classList.remove("on"); $("demoFrame").srcdoc = ""; });
(async () => { const s = await loadVault(); if (s?.projects && Object.keys(s.projects).length) vault = s; draw(); })();
