const esc = (s) => String(s || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const THEMES = {
  industrial: { bg: "#080a0f", panel: "#111621", ink: "#f4f6fa", muted: "#9aa5b8", line: "rgba(255,255,255,.11)", headFont: "'Space Grotesk',sans-serif" },
  obsidian: { bg: "#050608", panel: "#0e1015", ink: "#f7f5f0", muted: "#a19e96", line: "rgba(212,175,106,.2)", headFont: "'Cormorant Garamond',Georgia,serif" },
  editorial: { bg: "#faf9f6", panel: "#ffffff", ink: "#121316", muted: "#585c66", line: "rgba(18,19,22,.12)", headFont: "'Cormorant Garamond',Georgia,serif" }
};

export function renderClientSite(p) {
  const t = THEMES[p.theme] || THEMES.industrial;
  const acc = p.accent || "#d4af6a";
  const isLight = p.theme === "editorial";
  const digits = String(p.phone || "").replace(/\D+/g, "");
  const phone = digits.startsWith("91") ? digits : "91" + digits.slice(-10);
  const dispPhone = digits.slice(-10);
  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${p.name} ${p.address}`)}`;
  const schema = JSON.stringify({
    "@context": "https://schema.org", "@type": "LocalBusiness", name: p.name, description: p.tagline,
    telephone: `+${phone}`, address: { "@type": "PostalAddress", streetAddress: p.address, addressCountry: "IN" },
    url: p.domain ? `https://${p.domain.replace(/^https?:\/\//, "")}` : ""
  }).replace(/</g, "\\u003c");
  const safeItems = JSON.stringify(p.items || []).replace(/</g, "\\u003c");
  const logoHtml = p.media?.logo
    ? `<img src="${p.media.logo}" alt="${esc(p.name)}" style="height:38px;max-width:160px;object-fit:contain;border-radius:6px"/>`
    : `<span class="mark">${esc((p.name || "S").slice(0, 2).toUpperCase())}</span>`;
  const heroVisual = p.media?.hero
    ? `<img src="${p.media.hero}" alt="${esc(p.name)}" class="hero-img"/>`
    : `<div class="hero-empty"><span>Add Real Hero Photo in StudioForge Media Tab</span><strong>${esc(p.name)}</strong></div>`;
  const galleryHtml = (p.media?.gallery || []).length
    ? `<section class="wrap"><div class="eyebrow">02 / Verified Visual Proof</div><div class="gal">${p.media.gallery.map((g, i) => `<img src="${g}" alt="${esc(p.name)} ${i + 1}" loading="lazy"/>`).join("")}</div></section>`
    : "";
  const badgesHtml = (p.badges || []).map((b) => `<span class="chip">${esc(b)}</span>`).join("");
  const faqHtml = (p.faqs || []).map((f) => `<details class="faq"><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join("");

  return `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(p.name)} — ${esc(p.tagline)}</title>
<meta name="description" content="${esc(p.tagline)} | ${esc(p.address)}">
<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600;700&family=Inter:wght@400;500;600;700&family=Space+Grotesk:wght@600;700&display=swap" rel="stylesheet">
<script type="application/ld+json">${schema}<\/script>
<style>
:root{--bg:${t.bg};--panel:${t.panel};--ink:${t.ink};--muted:${t.muted};--line:${t.line};--acc:${acc}}
*{box-sizing:border-box;margin:0;padding:0}body{background:var(--bg);color:var(--ink);font-family:'Inter',system-ui,sans-serif;line-height:1.5;padding-bottom:84px}
a{color:inherit;text-decoration:none}.wrap{max-width:1120px;margin:0 auto;padding:28px 18px}
.nav{position:sticky;top:0;z-index:20;background:${isLight ? "rgba(250,249,246,.92)" : "rgba(8,10,15,.9)"};backdrop-filter:blur(14px);border-bottom:1px solid var(--line)}
.nav-in{max-width:1120px;margin:0 auto;padding:12px 18px;display:flex;align-items:center;justify-content:space-between;gap:12px}
.brand{display:flex;align-items:center;gap:10px}.mark{width:36px;height:36px;border-radius:10px;border:1px solid var(--acc);color:var(--acc);display:grid;place-items:center;font-weight:700;font-size:13px}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;padding:11px 18px;border-radius:999px;font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;border:1px solid var(--line);cursor:pointer;background:transparent;color:var(--ink)}
.btn-p{background:var(--acc);color:#080a0f;border-color:var(--acc)}.hero{display:grid;gap:24px;align-items:center;padding-top:24px}
@media(min-width:860px){.hero{grid-template-columns:1.1fr .9fr}.grid2{grid-template-columns:1.15fr .85fr}}
.status{display:inline-flex;align-items:center;gap:8px;padding:6px 12px;border-radius:999px;border:1px solid var(--line);font-size:11px;font-weight:600;color:var(--muted);margin-bottom:14px}
.dot{width:8px;height:8px;border-radius:50%;background:#22c55e}h1{font-family:${t.headFont};font-size:clamp(2.1rem,5vw,3.8rem);line-height:1.04;letter-spacing:-.02em}
.sub{color:var(--muted);margin:14px 0 20px;font-size:15px}.hero-img{width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:20px;border:1px solid var(--line)}
.hero-empty{aspect-ratio:4/3;border-radius:20px;border:1px dashed var(--acc);display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:24px;gap:8px;color:var(--muted);background:var(--panel)}
.chips{display:flex;flex-wrap:wrap;gap:8px;margin-top:18px}.chip{padding:6px 12px;border-radius:999px;border:1px solid var(--line);background:var(--panel);font-size:11px;font-weight:600}
.eyebrow{font-size:11px;font-weight:700;letter-spacing:.22em;text-transform:uppercase;color:var(--acc);margin-bottom:12px}
.grid2{display:grid;gap:20px;align-items:start}.card{background:var(--panel);border:1px solid var(--line);border-radius:18px;padding:16px;transition:.2s}
.item{width:100%;text-align:left;cursor:pointer;color:var(--ink);margin-bottom:10px}.item.on{border-color:var(--acc);box-shadow:0 0 0 1px var(--acc)}
.row{display:flex;justify-content:space-between;gap:12px;align-items:baseline}.price{font-family:ui-monospace,monospace;font-weight:700;color:var(--acc);font-size:16px}
.muted{color:var(--muted);font-size:12px;margin-top:4px}.tabs{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px}
.tab{padding:7px 11px;border-radius:999px;border:1px solid var(--line);background:transparent;color:var(--muted);font-size:11px;font-weight:600;cursor:pointer}.tab.on{background:var(--acc);color:#080a0f;border-color:var(--acc)}
label{display:block;font-size:11px;color:var(--muted);margin-bottom:10px}input,textarea{width:100%;margin-top:4px;padding:10px 12px;border-radius:12px;border:1px solid var(--line);background:${isLight ? "#f4f3ef" : "rgba(0,0,0,.35)"};color:var(--ink);font:inherit;font-size:14px}
.gal{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}.gal img{width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:14px;border:1px solid var(--line)}
.faq{background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:14px;margin-bottom:8px}.faq summary{cursor:pointer;font-weight:600;font-size:14px}.faq p{color:var(--muted);font-size:13px;margin-top:8px}
.dock{position:fixed;bottom:0;left:0;right:0;z-index:30;background:${isLight ? "rgba(250,249,246,.96)" : "rgba(8,10,15,.95)"};border-top:1px solid var(--line);padding:10px 16px;display:flex;gap:10px;justify-content:center}
@media print{body{background:#fff;color:#000;padding:0}.nav,.dock,.no-print{display:none!important}.card,.faq{border:1px solid #ccc;background:#fff;color:#000}}
</style></head><body>
<nav class="nav"><div class="nav-in"><div class="brand">${logoHtml}<div><div style="font-weight:800;font-size:14px;letter-spacing:.08em">${esc(p.name)}</div><div class="muted" style="margin:0;font-size:11px">${esc(p.hours)}</div></div></div>
<div style="display:flex;gap:8px"><button class="btn no-print" onclick="window.print()">Spec PDF</button><a class="btn btn-p" href="tel:+${phone}">Call ${esc(dispPhone)}</a></div></div></nav>
<header class="wrap hero"><div><div class="status"><span class="dot" id="istDot"></span><span id="istTxt">${esc(p.hours)}</span></div>
<h1>${esc(p.tagline)}</h1><p class="sub">${esc(p.delivery)} • ${esc(p.address)}</p>
<div style="display:flex;flex-wrap:wrap;gap:10px"><a href="#quote" class="btn btn-p">Build Instant Quote</a><a href="${mapUrl}" target="_blank" rel="noreferrer" class="btn">Google Maps</a></div>
<div class="chips">${badgesHtml}</div></div><div>${heroVisual}</div></header>
<main id="quote" class="wrap"><div class="eyebrow">01 / Interactive Specification &amp; Inquiry Engine</div><div class="grid2"><div id="itemList"></div>
<div class="card"><div class="eyebrow" style="margin-bottom:8px">Direct Quote, Sample &amp; Booking</div><div class="tabs" id="modeTabs"></div>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px"><label>Quantity <input id="qQty" type="number" min="1" value="10"/></label><label>City / Zone <input id="qCity" value="Howrah / Kolkata"/></label></div>
<label>Your Name / Company <input id="qName" placeholder="Contractor / Dealer / Buyer Name"/></label>
<label>Size / Spec / Timing Note <textarea id="qNote" rows="2" placeholder="Mention gauge, color, or visit slot..."></textarea></label>
<div class="row" style="border-top:1px solid var(--line);padding:12px 0;margin-top:6px"><span class="muted" style="margin:0">Reference Estimate</span><span class="price" style="font-size:22px" id="qTotal">₹0</span></div>
<button id="waBtn" class="btn btn-p" style="width:100%;padding:13px">Send Structured WhatsApp Lead →</button>
<div id="crmMsg" class="muted" style="text-align:center"></div></div></div></main>
${galleryHtml}
<section class="wrap"><div class="eyebrow">03 / Buyer Questions &amp; Studio Location</div>${faqHtml}
<div class="card" style="margin-top:14px"><div class="row"><div><strong>${esc(p.name)}</strong><div class="muted">${esc(p.address)} • ${esc(p.hours)}</div></div><a class="btn" href="${mapUrl}" target="_blank" rel="noreferrer">Directions →</a></div></div></section>
<div class="dock"><a class="btn" style="flex:1;max-width:220px" href="tel:+${phone}">Call Now</a><a class="btn btn-p" style="flex:1;max-width:260px" href="#quote">WhatsApp Quote</a></div>
<script>
const ITEMS=${safeItems},PHONE="${phone}",BRAND=${JSON.stringify(p.name || "")},CRM=${JSON.stringify(p.crmUrl || "")},MODES=["Bulk Quote","Sample Kit","Visit / Slot","Urgent Order"];
let idx=0,mode=MODES[0];const $=id=>document.getElementById(id);
const istH=new Date(new Date().toLocaleString("en-US",{timeZone:"Asia/Kolkata"})).getHours();
if(istH<${Number(p.openH) || 9}||istH>=${Number(p.closeH) || 20}){$("istDot").style.background="#f59e0b";$("istTxt").textContent="Closed Now • ${esc(p.hours)}";}
function draw(){
  $("itemList").innerHTML=ITEMS.map((it,i)=>\`<button class="card item \${i===idx?"on":""}" onclick="pick(\${i})"><div class="row"><strong>\${it.name}</strong><span class="price">₹\${Number(it.price||0).toLocaleString("en-IN")}</span></div><div class="muted">\${it.spec||""} • \${it.unit||"Unit"} (MOQ \${it.moq||1})</div><div class="muted">\${it.desc||""}</div></button>\`).join("");
  $("modeTabs").innerHTML=MODES.map(m=>\`<button class="tab \${m===mode?"on":""}" onclick="setMode('\${m}')">\${m}</button>\`).join("");
  const it=ITEMS[idx]||{name:"Inquiry",price:0,unit:"Unit",moq:1},q=Math.max(1,Number($("qQty").value)||1);
  $("qTotal").textContent="₹"+(q*(Number(it.price)||0)).toLocaleString("en-IN");
}
window.pick=i=>{idx=i;$("qQty").value=ITEMS[i]?.moq||1;draw();};window.setMode=m=>{mode=m;draw();};
$("qQty").addEventListener("input",draw);
$("waBtn").addEventListener("click",()=>{
  const it=ITEMS[idx]||{name:"Inquiry",price:0,spec:"",unit:"Unit"},q=Math.max(1,Number($("qQty").value)||1),tot=q*(Number(it.price)||0);
  const lead={brand:BRAND,mode,item:it.name,spec:it.spec,qty:q,total:tot,buyer:$("qName").value||"Direct Buyer",city:$("qCity").value||"",note:$("qNote").value||""};
  if(CRM){fetch(CRM,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify({action:"logLead",payload:lead}),redirect:"follow"}).catch(()=>{});$("crmMsg").textContent="Lead logged + opening WhatsApp...";}
  const txt=\`*\${BRAND} — \${mode}*\\nItem: \${it.name} (\${it.spec})\\nQty: \${q} \${it.unit} | Est: ₹\${tot.toLocaleString("en-IN")}\\nBuyer: \${lead.buyer} (\${lead.city})\\nNote: \${lead.note||"Share best rate & slot"}\`;
  window.open("https://wa.me/"+PHONE+"?text="+encodeURIComponent(txt),"_blank");
});
if(ITEMS[0])$("qQty").value=ITEMS[0].moq||1;draw();
<\/script></body></html>`;
}
