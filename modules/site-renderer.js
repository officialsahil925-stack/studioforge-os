import { buildFxStyles, buildCinemaStage, buildFxScript } from "./fx-3d-magic.js";

const esc = (s) => String(s || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const THEMES = {
  industrial: { bg: "#07090d", panel: "#10141f", ink: "#f4f6fa", muted: "#9aa5b8", line: "rgba(255,255,255,.11)", headFont: "'Space Grotesk',sans-serif" },
  obsidian: { bg: "#050608", panel: "#0e1015", ink: "#f7f5f0", muted: "#a19e96", line: "rgba(212,175,106,.2)", headFont: "'Cormorant Garamond',Georgia,serif" },
  editorial: { bg: "#faf9f6", panel: "#ffffff", ink: "#121316", muted: "#585c66", line: "rgba(18,19,22,.12)", headFont: "'Cormorant Garamond',Georgia,serif" }
};

export function renderClientSite(p) {
  const t = THEMES[p.theme] || THEMES.industrial;
  const fx = { cinemaWipe: true, magicUi: true, threeBg: true, ...(p.fx || {}) };
  const acc = p.accent || "#d4af6a", isLight = p.theme === "editorial";
  const digits = String(p.phone || "").replace(/\D+/g, "");
  const phone = digits.startsWith("91") ? digits : "91" + digits.slice(-10), dispPhone = digits.slice(-10);
  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${p.name} ${p.address}`)}`;
  const schema = JSON.stringify({
    "@context": "https://schema.org", "@type": "LocalBusiness", name: p.name, description: p.tagline,
    telephone: `+${phone}`, address: { "@type": "PostalAddress", streetAddress: p.address, addressCountry: "IN" },
    url: p.domain ? `https://${p.domain.replace(/^https?:\/\//, "")}` : ""
  }).replace(/</g, "\\u003c");
  const safeItems = JSON.stringify(p.items || []).replace(/</g, "\\u003c");
  const logoHtml = p.media?.logo
    ? `<img src="${p.media.logo}" alt="${esc(p.name)}" style="height:36px;max-width:150px;object-fit:contain;border-radius:6px"/>`
    : `<span class="mark">${esc((p.name || "S").slice(0, 2).toUpperCase())}</span>`;
  const stdHero = `<header class="wrap hero"><div><div class="status"><span class="dot" id="istDot"></span><span id="istTxt">${esc(p.hours)}</span></div>
<h1>${esc(p.tagline)}</h1><p class="sub">${esc(p.delivery)} • ${esc(p.address)}</p>
<div style="display:flex;flex-wrap:wrap;gap:10px"><a href="#quote" class="btn btn-p">Build Instant Quote</a><a href="${mapUrl}" target="_blank" rel="noreferrer" class="btn">Google Maps</a></div>
<div class="chips">${(p.badges || []).map((b) => `<span class="chip">${esc(b)}</span>`).join("")}</div></div>
<div>${p.media?.hero ? `<img src="${p.media.hero}" alt="${esc(p.name)}" class="hero-img"/>` : `<div class="hero-empty">Upload Hero Photo in Media Tab</div>`}</div></header>`;
  const heroBlock = fx.cinemaWipe ? buildCinemaStage(p, fx, esc, mapUrl) : stdHero;
  const galleryHtml = (p.media?.gallery || []).length
    ? `<section class="wrap"><div class="eyebrow">02 / Verified Visual Proof</div><div class="gal">${p.media.gallery.map((g, i) => `<img src="${g}" alt="${esc(p.name)} ${i + 1}" loading="lazy"/>`).join("")}</div></section>`
    : "";
  const faqHtml = (p.faqs || []).map((f) => `<details class="faq"><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join("");

  return `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(p.name)} — ${esc(p.tagline)}</title>
<meta name="description" content="${esc(p.tagline)} | ${esc(p.address)}">
<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600;700&family=Inter:wght@400;500;600;700&family=Space+Grotesk:wght@600;700;800&display=swap" rel="stylesheet">
<script type="application/ld+json">${schema}<\/script>
<style>
:root{--bg:${t.bg};--panel:${t.panel};--ink:${t.ink};--muted:${t.muted};--line:${t.line};--acc:${acc}}
*{box-sizing:border-box;margin:0;padding:0}body{background:var(--bg);color:var(--ink);font-family:'Inter',system-ui,sans-serif;line-height:1.5;padding-bottom:84px}
a{color:inherit;text-decoration:none}.wrap{max-width:1120px;margin:0 auto;padding:28px 18px}
.nav{position:fixed;top:0;left:0;right:0;z-index:25;background:${isLight ? "rgba(250,249,246,.88)" : "rgba(6,7,10,.76)"};backdrop-filter:blur(16px);border-bottom:1px solid var(--line)}
.nav-in{max-width:1120px;margin:0 auto;padding:10px 18px;display:flex;align-items:center;justify-content:space-between;gap:10px}
.brand{display:flex;align-items:center;gap:9px}.mark{width:34px;height:34px;border-radius:9px;border:1px solid var(--acc);color:var(--acc);display:grid;place-items:center;font-weight:800;font-size:12px}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;padding:10px 16px;border-radius:999px;font-size:11px;font-weight:800;letter-spacing:.1em;text-transform:uppercase;border:1px solid var(--line);cursor:pointer;background:transparent;color:var(--ink)}
.btn-p{background:var(--acc);color:#06070a;border-color:var(--acc)}.hero{display:grid;gap:24px;align-items:center;padding-top:86px}
@media(min-width:860px){.hero{grid-template-columns:1.1fr .9fr}.grid2{grid-template-columns:1.15fr .85fr}}
.status{display:inline-flex;align-items:center;gap:8px;padding:6px 12px;border-radius:999px;border:1px solid var(--line);font-size:11px;font-weight:600;color:var(--muted);margin-bottom:12px}
.dot{width:8px;height:8px;border-radius:50%;background:#22c55e}h1{font-family:${t.headFont};font-size:clamp(2.1rem,5vw,3.8rem);line-height:1.04}
.sub{color:var(--muted);margin:12px 0 18px;font-size:14px}.hero-img{width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:20px;border:1px solid var(--line)}
.hero-empty{aspect-ratio:4/3;border-radius:20px;border:1px dashed var(--acc);display:grid;place-items:center;color:var(--muted);background:var(--panel)}
.chips{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}.chip{padding:6px 12px;border-radius:999px;border:1px solid var(--line);background:var(--panel);font-size:11px;font-weight:600}
.eyebrow{font-size:11px;font-weight:800;letter-spacing:.22em;text-transform:uppercase;color:var(--acc);margin-bottom:12px}
.grid2{display:grid;gap:20px;align-items:start}.card{background:var(--panel);border:1px solid var(--line);border-radius:18px;padding:16px}
.glass{background:${isLight ? "rgba(255,255,255,.9)" : "rgba(14,17,26,.82)"};backdrop-filter:blur(18px)}
.item{width:100%;text-align:left;cursor:pointer;color:var(--ink);margin-bottom:10px}.item.on{border-color:var(--acc)}
.row{display:flex;justify-content:space-between;gap:10px;align-items:center}.price{font-family:ui-monospace,monospace;font-weight:700;color:var(--acc);font-size:16px}
.muted{color:var(--muted);font-size:12px;margin-top:4px}.tabs{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px}
.tab{padding:7px 11px;border-radius:999px;border:1px solid var(--line);background:transparent;color:var(--muted);font-size:11px;font-weight:700;cursor:pointer}.tab.on{background:var(--acc);color:#06070a;border-color:var(--acc)}
label{display:block;font-size:11px;color:var(--muted);margin-bottom:10px}input,textarea{width:100%;margin-top:4px;padding:10px 12px;border-radius:12px;border:1px solid var(--line);background:${isLight ? "#f4f3ef" : "rgba(0,0,0,.4)"};color:var(--ink);font:inherit;font-size:14px}
.gal{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}.gal img{width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:14px;border:1px solid var(--line)}
.faq{background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:14px;margin-bottom:8px}.faq summary{cursor:pointer;font-weight:600;font-size:14px}.faq p{color:var(--muted);font-size:13px;margin-top:8px}
.dock{position:fixed;bottom:0;left:0;right:0;z-index:30;background:${isLight ? "rgba(250,249,246,.96)" : "rgba(6,7,10,.94)"};border-top:1px solid var(--line);padding:10px 14px;display:flex;gap:10px;justify-content:center}
.adm{position:fixed;inset:0;z-index:60;background:rgba(3,4,7,.92);backdrop-filter:blur(16px);display:none;align-items:center;justify-content:center;padding:16px}.adm.on{display:flex}
.adm-box{width:100%;max-width:760px;max-height:86vh;overflow:auto;background:#0b0e16;color:#f4f6fa;border:1px solid rgba(255,255,255,.14);border-radius:20px;padding:18px}
.ltbl{width:100%;border-collapse:collapse;font-size:12px;margin-top:12px}.ltbl th,.ltbl td{padding:9px 8px;border-bottom:1px solid rgba(255,255,255,.08);text-align:left}
.st-btn{padding:4px 9px;border-radius:999px;border:0;font-size:10px;font-weight:800;cursor:pointer;background:#22c55e;color:#050608}
${buildFxStyles(fx)}
@media print{body{background:#fff;color:#000;padding:0}.nav,.dock,.no-print,.adm{display:none!important}.cine-track{height:auto}.cine-stage{position:relative;height:280px}}
</style></head><body>
<nav class="nav"><div class="nav-in"><div class="brand">${logoHtml}<strong style="font-size:13px;letter-spacing:.1em">${esc(p.name)}</strong></div>
<div style="display:flex;gap:7px"><button class="btn no-print" onclick="window.print()">PDF</button><a class="btn btn-p" href="tel:+${phone}">Call ${esc(dispPhone)}</a></div></div></nav>
${heroBlock}
<main id="quote" class="wrap"><div class="eyebrow">01 / Interactive Specification &amp; Booking Studio</div><div class="grid2"><div id="itemList"></div>
<div class="card glass"><div class="eyebrow" style="margin-bottom:8px">Book Your Slot / Direct Quote</div><div class="tabs" id="modeTabs"></div>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px"><label>Quantity <input id="qQty" type="number" min="1" value="1"/></label><label>City / Zone <input id="qCity" value="Howrah / Kolkata"/></label></div>
<label>Your Name / Company <input id="qName" placeholder="Buyer / Vehicle Owner Name"/></label>
<label>Spec / Date / Timing Note <textarea id="qNote" rows="2" placeholder="Preferred date, slot, or specs..."></textarea></label>
<div class="row" style="border-top:1px solid var(--line);padding:12px 0;margin-top:6px"><span class="muted" style="margin:0">Estimated Total</span><span class="price" style="font-size:22px" id="qTotal">₹0</span></div>
<button id="waBtn" class="btn btn-p" style="width:100%;padding:13px">Confirm Booking &amp; WhatsApp →</button>
<div id="crmMsg" class="muted" style="text-align:center;color:#4ade80;font-weight:600"></div></div></div></main>
${galleryHtml}
<section class="wrap"><div class="eyebrow">03 / Questions, Location &amp; Owner CRM</div>${faqHtml}
<div class="card" style="margin-top:14px"><div class="row"><div><strong>${esc(p.name)}</strong><div class="muted">${esc(p.address)} • ${esc(p.hours)}</div></div>
<div style="display:flex;gap:8px"><button id="openAdmin" class="btn no-print">Admin CRM</button><a class="btn" href="${mapUrl}" target="_blank" rel="noreferrer">Maps →</a></div></div></div></section>
<div class="dock"><a class="btn" style="flex:1;max-width:210px" href="tel:+${phone}">Call Now</a><a class="btn btn-p" style="flex:1;max-width:250px" href="#quote">Book / Quote</a></div>
<div id="admMod" class="adm"><div class="adm-box"><div class="row"><strong style="letter-spacing:.14em;color:#d4af6a">LEADS ADMIN DASHBOARD</strong><button id="closeAdm" class="btn" style="color:#fff">✕ Close</button></div>
<div id="admGate" style="margin-top:16px"><label style="color:#9aa5b8">Enter Owner PIN (Default: ${esc(p.adminPin || "2026")})<input id="pinIn" type="password" placeholder="PIN" style="color:#fff;background:#050608"/></label>
<button id="unlockAdm" class="btn btn-p" style="width:100%">Unlock Leads Panel</button><div id="pinErr" class="muted" style="color:#f87171"></div></div>
<div id="admBody" style="display:none"><div id="admSrc" class="muted" style="margin-top:8px"></div><div style="overflow:auto"><table class="ltbl"><thead><tr><th>Buyer</th><th>Item</th><th>INR</th><th>Status</th></tr></thead><tbody id="leadRows"></tbody></table></div></div></div></div>
<script>
const ITEMS=${safeItems},PHONE="${phone}",BRAND=${JSON.stringify(p.name || "")},CRM=${JSON.stringify(p.crmUrl || "")},PIN=${JSON.stringify(String(p.adminPin || "2026"))},LS_KEY="sf_leads_"+${JSON.stringify(p.id || "client")};
const MODES=["Bulk Quote","Sample / Visit","Slot Booking","Urgent Order"];let idx=0,mode=MODES[0],leads=[];const $=id=>document.getElementById(id);
const istH=new Date(new Date().toLocaleString("en-US",{timeZone:"Asia/Kolkata"})).getHours();
if($("istDot")&&(istH<${Number(p.openH) || 9}||istH>=${Number(p.closeH) || 20})){$("istDot").style.background="#f59e0b";$("istTxt").textContent="Closed Now • ${esc(p.hours)}";}
function draw(){
  $("itemList").innerHTML=ITEMS.map(function(it,i){return '<button class="card item '+(i===idx?'on':'')+'" onclick="pick('+i+')"><div class="row"><strong>'+it.name+'</strong><span class="price">₹'+Number(it.price||0).toLocaleString("en-IN")+'</span></div><div class="muted">'+(it.spec||"")+' • '+(it.unit||"Unit")+'</div><div class="muted">'+(it.desc||"")+'</div></button>';}).join("");
  $("modeTabs").innerHTML=MODES.map(function(m){return '<button class="tab '+(m===mode?'on':'')+'" onclick="setMode(\\''+m+'\\')">'+m+'</button>';}).join("");
  const it=ITEMS[idx]||{price:0},q=Math.max(1,Number($("qQty").value)||1);$("qTotal").textContent="₹"+(q*(Number(it.price)||0)).toLocaleString("en-IN");
}
window.pick=function(i){idx=i;$("qQty").value=ITEMS[i]?.moq||1;draw();};window.setMode=function(m){mode=m;draw();};$("qQty").addEventListener("input",draw);
$("waBtn").addEventListener("click",function(){
  const it=ITEMS[idx]||{name:"Inquiry",price:0,spec:"",unit:"Unit"},q=Math.max(1,Number($("qQty").value)||1),tot=q*(Number(it.price)||0);
  const lead={id:"LD-"+Date.now().toString().slice(-5),brand:BRAND,mode:mode,item:it.name,spec:it.spec,qty:q,total:tot,buyer:$("qName").value||"Direct Buyer",city:$("qCity").value||"",note:$("qNote").value||"",status:"NEW"};
  const loc=JSON.parse(localStorage.getItem(LS_KEY)||"[]");loc.unshift(lead);localStorage.setItem(LS_KEY,JSON.stringify(loc.slice(0,50)));
  if(CRM){fetch(CRM,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify({action:"logLead",payload:lead}),redirect:"follow"}).catch(function(){});}
  $("crmMsg").textContent="✓ Booking Confirmed & Logged to Admin CRM!";
  const txt="*"+BRAND+" — "+mode+"*\\nItem: "+it.name+" ("+it.spec+")\\nQty: "+q+" "+it.unit+" | Est: ₹"+tot.toLocaleString("en-IN")+"\\nBuyer: "+lead.buyer+" ("+lead.city+")\\nNote: "+(lead.note||"Confirm slot & rate");
  window.open("https://wa.me/"+PHONE+"?text="+encodeURIComponent(txt),"_blank");
});
function renderLeads(){
  $("leadRows").innerHTML=leads.length?leads.map(function(l,i){return '<tr><td><strong>'+l.buyer+'</strong><div class="muted">'+(l.city||"")+'</div></td><td>'+l.item+' ×'+l.qty+'</td><td style="color:#d4af6a;font-weight:700">₹'+Number(l.total||0).toLocaleString("en-IN")+'</td><td><button class="st-btn" onclick="cycleSt('+i+')">'+(l.status||"NEW")+'</button></td></tr>';}).join(""):'<tr><td colspan="4" class="muted">No leads yet — submit a test booking above!</td></tr>';
}
window.cycleSt=function(i){
  const order=["NEW","CONFIRMED","DONE"],curSt=leads[i].status||"NEW",nxt=order[(order.indexOf(curSt)+1)%3];leads[i].status=nxt;
  localStorage.setItem(LS_KEY,JSON.stringify(leads));renderLeads();
  if(CRM){fetch(CRM,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify({action:"updateStatus",payload:{pin:$("pinIn").value,id:leads[i].id,status:nxt}}),redirect:"follow"}).catch(function(){});}
};
$("openAdmin").addEventListener("click",function(){$("admMod").classList.add("on");});
$("closeAdm").addEventListener("click",function(){$("admMod").classList.remove("on");});
$("unlockAdm").addEventListener("click",async function(){
  const pin=$("pinIn").value.trim();if(pin!==PIN){$("pinErr").textContent="Wrong PIN";return;}
  $("admGate").style.display="none";$("admBody").style.display="block";
  leads=JSON.parse(localStorage.getItem(LS_KEY)||"[]");$("admSrc").textContent=CRM?"Syncing Google Sheet CRM...":"Local Demo CRM Active (Connect Apps Script URL for Cloud Sync)";renderLeads();
  if(CRM){try{const r=await fetch(CRM,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify({action:"getLeads",payload:{pin:pin}}),redirect:"follow"});const j=await r.json();if(j.ok&&j.leads){leads=j.leads;$("admSrc").textContent="Live Google Sheet CRM Synced ("+leads.length+" leads)";renderLeads();}}catch(e){}}
});
if(ITEMS[0])$("qQty").value=ITEMS[0].moq||1;draw();
<\/script>${buildFxScript(fx, p.name || "STUDIO")}</body></html>`;
}
