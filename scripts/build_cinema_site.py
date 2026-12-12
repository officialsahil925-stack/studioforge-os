import html, json, os, re, time
from pathlib import Path

T0 = time.time()
def log(m): print(f"[+{int(time.time()-T0):03d}s] {m}", flush=True)
def jdump(obj): return json.dumps(obj, ensure_ascii=False).replace("</", "<\\/")

def clean_int(val, default=1999):
    m = re.sub(r"[^\d]", "", str(val or ""))
    return int(m) if m else default

def normalize_bp(bp):
    def triple(arr, fb):
        out = [str(x).strip() for x in (arr if isinstance(arr, list) else []) if str(x).strip()]
        while len(out) < 3: out.append(fb[len(out)])
        return out[:3]
    bp["h1"] = triple(bp.get("h1"), ["BEFORE CRAFT.", "SCROLL TO TRANSFORM.", "SHOWROOM FINISH."])
    bp["h2"] = triple(bp.get("h2"), ["LOOK CLOSER.", "EVERY FLAW GONE.", "PURE PERFECTION."])
    cats = [str(x).strip() for x in (bp.get("categories") if isinstance(bp.get("categories"), list) else []) if str(x).strip()]
    bp["categories"] = cats[:4] if cats else ["Standard", "Premium", "Flagship", "Custom"]
    pkgs = [{"n": str(x.get("n") or "Signature"), "p": clean_int(x.get("p"), 2499), "s": str(x.get("s") or "Premium studio service")}
            for x in (bp.get("packages") if isinstance(bp.get("packages"), list) else []) if isinstance(x, dict)]
    bp["packages"] = pkgs[:4] if pkgs else [{"n": "Signature Package", "p": 2499, "s": "Complete flagship transformation"}]
    bp["accent"] = bp.get("accent") if re.match(r"^#[0-9a-fA-F]{6}$", str(bp.get("accent", ""))) else "#d4af6a"
    return bp

def resolve_visuals(assets):
    real = [assets.get(k) for k in ("s2", "s5", "s4", "s1", "s3") if assets.get(k) and not str(assets.get(k)).endswith(".svg")]
    best = real[0] if real else assets.get("s2", "s2.svg")
    def pick(slot, fallback):
        f = assets.get(slot, "")
        return (f, False) if (f and not f.endswith(".svg")) else (fallback, True)
    s2, _ = pick("s2", best)
    s1, s1_fx = pick("s1", s2)
    s4, _ = pick("s4", s2)
    s3, s3_fx = pick("s3", s4)
    s5, s5_fx = pick("s5", s2)
    return {"s1": s1, "s2": s2, "s3": s3, "s4": s4, "s5": s5,
            "s1_cls": "raw-fx" if s1_fx else "", "s3_cls": "raw-fx" if s3_fx else "", "s5_cls": "sun-fx" if s5_fx else ""}

TEMPLATE = r"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
  <title>__BRAND__ — __KICKER__</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
  <style>
    :root{--acc:__ACCENT__;--bg:#040507;--ink:#f5f6f8;--muted:#9ea6b5}
    *{box-sizing:border-box;margin:0;padding:0}
    html,body{background:var(--bg);color:var(--ink);font-family:'Inter',system-ui,sans-serif;overflow-x:clip}
    .nav{position:fixed;top:0;left:0;right:0;z-index:40;padding:14px 18px;display:flex;justify-content:space-between;align-items:center;background:linear-gradient(180deg,rgba(4,5,7,.88),transparent)}
    .brand{font-family:'Bebas Neue',sans-serif;font-size:24px;letter-spacing:.14em;color:#fff}
    .nbtns{display:flex;gap:8px}.pill{padding:8px 14px;border-radius:999px;font-size:11px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;border:1px solid rgba(255,255,255,.22);background:rgba(4,5,7,.58);backdrop-filter:blur(10px);color:#fff;text-decoration:none;cursor:pointer}
    .pill.g{background:var(--acc);color:#050608;border-color:var(--acc)}
    .track{position:relative;height:220vh}.stage{position:sticky;top:0;height:100vh;height:100svh;width:100%;overflow:hidden;background:#040507}
    .layer{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center;pointer-events:none;user-select:none}
    .raw-fx{filter:grayscale(.72) sepia(.32) brightness(.52) contrast(1.18)}
    .sun-fx{filter:sepia(.28) saturate(1.35) brightness(.85)}
    .after{clip-path:inset(0 calc((1 - var(--p,0)) * 100%) 0 0);will-change:clip-path}
    .beam{position:absolute;top:0;bottom:0;left:calc(var(--p,0) * 100%);width:3px;background:#fff;box-shadow:0 0 24px 6px rgba(255,255,255,.85),0 0 55px 12px var(--acc);z-index:4;pointer-events:none}
    .vig{position:absolute;inset:0;background:radial-gradient(circle at 50% 45%,transparent 35%,rgba(4,5,7,.7) 100%),linear-gradient(180deg,rgba(4,5,7,.45) 0%,transparent 35%,rgba(4,5,7,.9) 100%);z-index:5;pointer-events:none}
    .hud{position:absolute;left:0;right:0;bottom:8vh;z-index:6;padding:0 20px;max-width:1200px;margin:0 auto;pointer-events:none}
    .kicker{font-size:11px;font-weight:700;letter-spacing:.26em;text-transform:uppercase;color:var(--acc);margin-bottom:6px}
    .big{font-family:'Bebas Neue',sans-serif;font-size:clamp(3.1rem,11vw,7.2rem);line-height:.9;letter-spacing:.02em;color:#fff;text-shadow:0 12px 40px rgba(0,0,0,.78)}
    .cue{display:inline-flex;align-items:center;gap:8px;margin-top:14px;padding:7px 14px;border-radius:999px;background:rgba(255,255,255,.1);backdrop-filter:blur(10px);border:1px solid rgba(255,255,255,.2);font-size:11px;font-weight:700;letter-spacing:.18em;text-transform:uppercase}
    .finale{position:relative;min-height:100svh;display:grid;align-items:center;overflow:hidden;padding:88px 18px 46px}
    .fwrap{position:relative;z-index:6;width:100%;max-width:1180px;margin:0 auto;display:grid;gap:26px;align-items:end}
    @media(min-width:860px){.fwrap{grid-template-columns:1.1fr .9fr;align-items:center}}
    .glass{background:rgba(9,11,16,.76);backdrop-filter:blur(22px);-webkit-backdrop-filter:blur(22px);border:1px solid rgba(255,255,255,.16);border-radius:24px;padding:20px;box-shadow:0 24px 70px rgba(0,0,0,.68)}
    .chips{display:flex;flex-wrap:wrap;gap:7px;margin:10px 0 14px}
    .ch{padding:8px 12px;border-radius:999px;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.06);color:#d7dce6;font-size:11px;font-weight:700;cursor:pointer}.ch.on{background:var(--acc);color:#050608;border-color:var(--acc)}
    .pkg{width:100%;text-align:left;padding:12px 14px;border-radius:14px;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.04);color:#fff;margin-bottom:8px;cursor:pointer;display:flex;justify-content:space-between;align-items:center;gap:10px}
    .pkg.on{border-color:var(--acc);background:rgba(212,175,106,.14)}.g2{display:grid;grid-template-columns:1fr 1fr;gap:8px}
    input{width:100%;padding:11px 12px;border-radius:12px;border:1px solid rgba(255,255,255,.16);background:rgba(0,0,0,.48);color:#fff;font:inherit;font-size:13px;margin-bottom:8px}
    .cta{width:100%;padding:14px;border-radius:14px;border:0;background:var(--acc);color:#050608;font-weight:800;font-size:12px;letter-spacing:.16em;text-transform:uppercase;cursor:pointer;margin-top:4px}
    .okbox{display:none;text-align:center;padding:22px 10px}.okbox.on{display:block}.check{width:54px;height:54px;border-radius:50%;background:#22c55e;color:#040507;font-size:26px;font-weight:900;display:grid;place-items:center;margin:0 auto 12px}
    .adm{position:fixed;inset:0;z-index:80;background:rgba(3,4,7,.92);backdrop-filter:blur(18px);display:none;align-items:center;justify-content:center;padding:16px}.adm.on{display:flex}
    .abox{width:100%;max-width:740px;max-height:86vh;overflow:auto;background:#0a0d14;border:1px solid rgba(255,255,255,.16);border-radius:22px;padding:20px}
    table{width:100%;border-collapse:collapse;font-size:12px;margin-top:12px}th,td{padding:10px 8px;border-bottom:1px solid rgba(255,255,255,.08);text-align:left}
    .st{padding:4px 10px;border-radius:999px;border:0;font-size:10px;font-weight:800;cursor:pointer;background:#22c55e;color:#040507}.st.c{background:#38bdf8}.st.d{background:var(--acc)}
  </style>
</head>
<body>
  <nav class="nav"><div class="brand">__BRAND__</div><div class="nbtns"><button id="admBtn" class="pill">Admin</button><a href="#book" class="pill g">Book Now</a></div></nav>
  <section class="track" id="t1" style="--p:0.08"><div class="stage"><img class="layer __S1C__" src="./__S1__" alt="Before"><img class="layer after" src="./__S2__" alt="After"><div class="beam"></div><div class="vig"></div><div class="hud"><div class="kicker">__KICKER__</div><h1 class="big" id="h1">__H1A__</h1><div class="cue" id="c1">↓ Scroll To Reveal</div></div></div></section>
  <section class="track" id="t2" style="--p:0.08"><div class="stage"><img class="layer __S3C__" src="./__S3__" alt="Macro Before"><img class="layer after" src="./__S4__" alt="Macro After"><div class="beam"></div><div class="vig"></div><div class="hud"><div class="kicker">Precision Craft • Close-Up</div><h2 class="big" id="h2">__H2A__</h2><div class="cue" id="c2">↓ Scroll To Inspect</div></div></div></section>
  <section class="finale" id="book"><img class="layer __S5C__" src="./__S5__" alt="Finale"><div class="vig" style="background:linear-gradient(90deg,rgba(4,5,7,.58) 0%,rgba(4,5,7,.28) 45%,rgba(4,5,7,.9) 100%)"></div>
    <div class="fwrap"><div><div class="kicker">__LOCATION__</div><h2 class="big">__FINALE_TITLE__</h2><p style="color:#d6dce8;font-size:14px;max-width:440px;margin-top:10px">__FINALE_SUB__</p><div style="margin-top:14px"><a href="tel:+__PHONE__" class="pill">Call Directly</a></div></div>
    <div class="glass"><div id="bForm"><div class="kicker" style="margin-bottom:4px">Instant Booking &amp; Quote</div><div class="chips" id="catChips"></div><div id="pkgList"></div>
    <div class="g2"><input id="bName" placeholder="Your Name"><input id="bPhone" placeholder="Phone / WhatsApp"></div>
    <div class="g2"><input id="bSpec" placeholder="Model / Qty / Requirement"><input id="bDate" type="date"></div>
    <button id="subBtn" class="cta">Confirm Now →</button></div>
    <div id="bDone" class="okbox"><div class="check">✓</div><h3 class="big" style="font-size:2.3rem">CONFIRMED.</h3><p style="color:var(--muted);font-size:13px;margin:8px 0 16px">Logged in Admin CRM. Tap below for instant WhatsApp priority alert.</p><a id="waLink" target="_blank" class="pill g" style="display:inline-block;padding:12px 22px">Open WhatsApp Confirmation →</a></div></div></div></section>
  <div id="admMod" class="adm"><div class="abox"><div style="display:flex;justify-content:space-between;align-items:center"><strong style="font-family:'Bebas Neue',sans-serif;font-size:24px;letter-spacing:.14em;color:var(--acc)">LEADS ADMIN CRM</strong><button id="admClose" class="pill">✕ Close</button></div>
    <div id="pinBox" style="margin-top:16px"><input id="pinIn" type="password" placeholder="Enter Owner PIN"><button id="pinGo" class="cta">Unlock Leads Dashboard</button><div id="pinErr" style="color:#f87171;font-size:12px;margin-top:8px"></div></div>
    <div id="admData" style="display:none;overflow:auto"><div id="admNote" style="color:#9ea6b5;font-size:11px;margin-top:6px"></div><table><thead><tr><th>Buyer</th><th>Details</th><th>Package</th><th>INR</th><th>Status</th></tr></thead><tbody id="lRows"></tbody></table></div></div></div>
  <script>
    const CFG=__CFG__, $=id=>document.getElementById(id), KEY="sf_auto_leads_"+CFG.slug;
    const tracks=[{el:$("t1"),h:$("h1"),c:$("c1"),t3:CFG.h1,cur:.08,t:.08},{el:$("t2"),h:$("h2"),c:$("c2"),t3:CFG.h2,cur:.08,t:.08}];
    function onScroll(){tracks.forEach(x=>{const r=x.el.getBoundingClientRect(),sp=Math.max(1,r.height-innerHeight);x.t=Math.max(.04,Math.min(1,(-r.top)/sp));});}
    addEventListener("scroll",onScroll,{passive:true}); onScroll();
    (function loop(){tracks.forEach(x=>{x.cur+=(x.t-x.cur)*.14;x.el.style.setProperty("--p",x.cur.toFixed(4));if(x.cur<.28){x.h.textContent=x.t3[0];x.c.textContent="↓ Keep Scrolling";}else if(x.cur<.82){x.h.textContent=x.t3[1];x.c.textContent=Math.round(x.cur*100)+"% Transformed";}else{x.h.textContent=x.t3[2];x.c.textContent="Next Stage ↓";}});requestAnimationFrame(loop);})();
    let cat=CFG.categories[0], pi=0, leads=[];
    function drawForm(){
      $("catChips").innerHTML=CFG.categories.map(v=>`<button class="ch ${v===cat?"on":""}" onclick="setC(${JSON.stringify(v).replace(/"/g,'&quot;')})">${v}</button>`).join("");
      $("pkgList").innerHTML=CFG.packages.map((k,i)=>`<button class="pkg ${i===pi?"on":""}" onclick="setP(${i})"><div><strong>${k.n}</strong><div style="font-size:11px;color:#9ea6b5">${k.s}</div></div><strong style="color:var(--acc)">₹${Number(k.p).toLocaleString("en-IN")}</strong></button>`).join("");
      $("subBtn").textContent=`Confirm Booking — ₹${Number(CFG.packages[pi].p).toLocaleString("en-IN")} →`;
    }
    window.setC=v=>{cat=v;drawForm();}; window.setP=i=>{pi=i;drawForm();}; drawForm();
    $("subBtn").onclick=()=>{
      const k=CFG.packages[pi], lead={id:"LD-"+Date.now().toString().slice(-5),brand:CFG.brand,buyer:$("bName").value||"Walk-in Client",phone:$("bPhone").value||"NA",city:cat,item:k.n,qty:1,total:k.p,mode:cat,note:`${$("bSpec").value||cat} | ${$("bDate").value||"Next Slot"}`,status:"NEW"};
      const arr=JSON.parse(localStorage.getItem(KEY)||"[]"); arr.unshift(lead); localStorage.setItem(KEY,JSON.stringify(arr.slice(0,50)));
      if(CFG.crm){fetch(CFG.crm,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify({action:"logLead",payload:lead}),redirect:"follow"}).catch(()=>{});}
      const txt=`*${CFG.brand} Booking*\nName: ${lead.buyer}\nCategory: ${cat}\nPackage: ${k.n} (₹${k.p})\nDetails: ${lead.note}`;
      $("waLink").href="https://wa.me/"+CFG.phone+"?text="+encodeURIComponent(txt); $("bForm").style.display="none"; $("bDone").classList.add("on");
    };
    function drawLeads(){$("lRows").innerHTML=leads.length?leads.map((l,i)=>`<tr><td><strong>${l.buyer}</strong><div style="color:#9ea6b5;font-size:11px">${l.phone||l.city||""}</div></td><td>${l.note||""}</td><td>${l.item}</td><td style="color:var(--acc);font-weight:700">₹${Number(l.total||0).toLocaleString("en-IN")}</td><td><button class="st ${l.status==="CONFIRMED"?"c":l.status==="DONE"?"d":""}" onclick="nxtSt(${i})">${l.status||"NEW"}</button></td></tr>`).join(""):'<tr><td colspan="5" style="color:#9ea6b5">Submit a test booking to see live leads here.</td></tr>';}
    window.nxtSt=i=>{const o=["NEW","CONFIRMED","DONE"],n=o[(o.indexOf(leads[i].status||"NEW")+1)%3];leads[i].status=n;localStorage.setItem(KEY,JSON.stringify(leads));drawLeads();if(CFG.crm){fetch(CFG.crm,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify({action:"updateStatus",payload:{pin:$("pinIn").value.trim(),id:leads[i].id,status:n}}),redirect:"follow"}).catch(()=>{});}};
    $("admBtn").onclick=()=>$("admMod").classList.add("on"); $("admClose").onclick=()=>$("admMod").classList.remove("on");
    $("pinGo").onclick=async()=>{
      const pin=$("pinIn").value.trim(); if(pin!==CFG.pin){$("pinErr").textContent="Wrong PIN";return;}
      $("pinBox").style.display="none"; $("admData").style.display="block"; leads=JSON.parse(localStorage.getItem(KEY)||"[]");
      $("admNote").textContent=CFG.crm?"Syncing Google Sheet CRM...":"Local CRM Active"; drawLeads();
      if(CFG.crm){try{const r=await fetch(CFG.crm,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify({action:"getLeads",payload:{pin}}),redirect:"follow"});const j=await r.json();if(j.ok&&j.leads){leads=j.leads;$("admNote").textContent=`Google Sheet Synced (${leads.length} leads)`;drawLeads();}}catch{}}
    };
  </script>
</body></html>"""

def rebuild_hub():
    root = Path("sites")
    cards = []
    for d in sorted(root.iterdir()):
        bp_f = d / "blueprint.json"
        if d.is_dir() and bp_f.exists() and (d / "index.html").exists():
            b = json.loads(bp_f.read_text(encoding="utf-8"))
            cards.append(f'<a href="./{d.name}/" style="display:block;padding:18px;border-radius:16px;background:#10141f;border:1px solid rgba(255,255,255,.12);color:#fff;text-decoration:none;margin-bottom:12px"><div style="color:{b.get("accent","#d4af6a")};font-size:11px;font-weight:800;letter-spacing:.2em;text-transform:uppercase">{html.escape(b.get("niche",""))}</div><div style="font-size:20px;font-weight:800;margin-top:4px">{html.escape(b.get("brand",d.name))}</div><div style="color:#9ea6b5;font-size:12px;margin-top:4px">{html.escape(b.get("location",""))} • Tap to Open Cinema Demo →</div></a>')
    (root / "index.html").write_text(f'<!DOCTYPE html><html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>StudioForge Cinema Showcase</title></head><body style="background:#050608;color:#fff;font-family:system-ui,sans-serif;max-width:680px;margin:0 auto;padding:24px 16px"><h1 style="letter-spacing:.06em;margin-bottom:16px">STUDIOFORGE CINEMA DEMOS</h1>{"".join(cards)}</body></html>', encoding="utf-8")

def main():
    brand = os.environ.get("BRAND", "Drive & Shine").strip()
    slug = re.sub(r"[^a-z0-9]+", "-", brand.lower()).strip("-") or "client-site"
    sdir = Path("sites") / slug
    bp = normalize_bp(json.loads((sdir / "blueprint.json").read_text(encoding="utf-8")))
    v = resolve_visuals(json.loads((sdir / "assets.json").read_text(encoding="utf-8")))
    crm = os.environ.get("CRM_URL", "").strip() or bp.get("crm_url", "")
    cfg = {"brand": bp["brand"], "slug": slug, "phone": bp["phone"], "pin": str(bp.get("admin_pin", "2026")), "crm": crm, "h1": bp["h1"], "h2": bp["h2"], "categories": bp["categories"], "packages": bp["packages"]}
    rep = {
        "__BRAND__": html.escape(bp["brand"]), "__KICKER__": html.escape(bp.get("kicker", "")), "__ACCENT__": bp["accent"],
        "__LOCATION__": html.escape(bp.get("location", "")), "__PHONE__": html.escape(bp["phone"]),
        "__H1A__": html.escape(bp["h1"][0]), "__H2A__": html.escape(bp["h2"][0]),
        "__FINALE_TITLE__": html.escape(bp.get("finale_title", "READY TODAY.")), "__FINALE_SUB__": html.escape(bp.get("finale_sub", "")),
        "__S1__": v["s1"], "__S2__": v["s2"], "__S3__": v["s3"], "__S4__": v["s4"], "__S5__": v["s5"],
        "__S1C__": v["s1_cls"], "__S3C__": v["s3_cls"], "__S5C__": v["s5_cls"], "__CFG__": jdump(cfg)
    }
    out = TEMPLATE
    for k, val in rep.items(): out = out.replace(k, val)
    (sdir / "index.html").write_text(out, encoding="utf-8")
    rebuild_hub()
    log(f"Built live cinema site -> {sdir / 'index.html'} ({len(out)//1024} KB)")

if __name__ == "__main__":
    main()
