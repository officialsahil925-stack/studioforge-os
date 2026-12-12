import json, os, re, sys, time, urllib.request
from pathlib import Path

T0 = time.time()
def log(msg): print(f"[+{int(time.time()-T0):03d}s] {msg}", flush=True)

def req_json(url, payload=None, timeout=25):
    data = json.dumps(payload).encode("utf-8") if payload is not None else None
    headers = {"Content-Type": "application/json"} if data else {}
    req = urllib.request.Request(url, data=data, headers=headers)
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return json.loads(r.read().decode("utf-8"))

def pick_gemini_text_model(key):
    url = f"https://generativelanguage.googleapis.com/v1beta/models?key={key}"
    models = req_json(url, timeout=15).get("models", [])
    cands = []
    for m in models:
        name = m.get("name", "").replace("models/", "")
        methods = m.get("supportedGenerationMethods", [])
        if "generateContent" in methods and "flash" in name and not any(x in name for x in ("image", "tts", "audio", "live", "embedding")):
            cands.append(name)
    for pref in ("gemini-2.5-flash", "gemini-2.0-flash"):
        if pref in cands: return pref
    return cands[0] if cands else "gemini-2.0-flash"

def fallback_blueprint(brand, niche, loc, phone):
    n = niche.lower()
    if any(k in n for k in ("car", "bike", "detail", "wash", "auto", "ceramic")):
        return {
            "accent": "#d4af6a", "kicker": f"{loc} • Luxury Detailing Bay",
            "h1": ["BRING IT DIRTY.", "SCROLL TO WASH IT.", "MIRROR CLEAN."],
            "h2": ["LOOK CLOSER.", "SWIRLS OUT. GLASS ON.", "9H CERAMIC SHIELD."],
            "finale_title": "KEYS BACK. JAW DROPS.",
            "finale_sub": "Lock your detailing bay slot in 15 seconds with instant WhatsApp confirmation.",
            "categories": ["Hatchback", "Sedan", "SUV / 4x4", "Superbike"],
            "packages": [
                {"n": "3-Step Paint Correction", "p": 2499, "s": "Swirl & haze removal + mirror polish"},
                {"n": "9H Ceramic Glass Shield", "p": 4999, "s": "Hydrophobic 3-yr gloss protection"},
                {"n": "Full Cabin + Exterior Spa", "p": 1499, "s": "Deep vacuum, steam & foam detail"}
            ],
            "prompts": {
                "s2_clean": "Three-quarter front-left DSLR studio photo of a modern obsidian jet-black luxury SUV centered in a dark matte car detailing bay, flawless mirror-black 9H ceramic paint reflecting linear white overhead LED light bars, spotless black alloy wheels, clean dark concrete floor, blank matte black license plate, no text, no watermark",
                "s1_dirty_edit": "Keep the exact same SUV, exact camera angle, bay walls, and overhead LED lights: cover the entire SUV body, hood, doors, windshield edges, and wheels heavily in dried brown mud splatters, road grime, dust haze, and muddy concrete floor around tires, no text",
                "s4_macro_clean": "Extreme 85mm macro close-up of a glossy jet-black car hood curve reflecting a sharp curved white LED tube light, flawless liquid-mirror ceramic clearcoat with tiny crisp spherical water droplets beading on the dark paint, luxury detailing studio, no text",
                "s3_macro_dirty_edit": "Keep the exact same macro black car hood angle and curved white LED reflection: remove water droplets and cover the dark paint around the reflection in dense circular spiderweb swirl marks, fine scratches, and dull oxidized haze, no text",
                "s5_finale_edit": "Keep the exact same mirror-glossy jet-black SUV inside the dark detailing bay: open the wide industrial roller garage door behind the car revealing warm golden hour amber sunset sky pouring volumetric golden rays across the ceramic paint and wet dark concrete floor, darker space on right side for UI, no text"
            }
        }
    if any(k in n for k in ("wire", "cable", "steel", "factory", "industrial", "hardware", "pipe")):
        return {
            "accent": "#d4af6a", "kicker": f"{loc} • Industrial B2B Supply",
            "h1": ["RAW POWER.", "PRECISION ENGINEERED.", "BUILT FOR LOAD."],
            "h2": ["PURE CORE.", "ZERO COMPROMISE.", "TESTED TO LAST."],
            "finale_title": "DIRECT FROM FLOOR. READY TO DISPATCH.",
            "finale_sub": "Lock live bulk copper rates, coil quantities, or sample dispatch slots in 15 seconds.",
            "categories": ["Contractor", "Dealer / Wholesale", "Factory Project", "Builder"],
            "packages": [
                {"n": "FR-PVC House Wire (10 Coils)", "p": 14500, "s": "1.0–4.0 sq.mm flame-retardant copper"},
                {"n": "3-Core Submersible (5 Rolls)", "p": 17000, "s": "Heavy waterproof pump duty cable"},
                {"n": "Armoured Power Drum (2 Drums)", "p": 13600, "s": "Industrial grade 4.0–25 sq.mm"}
            ],
            "prompts": {
                "s2_clean": "Commercial architectural studio photo of neatly stacked brand-new industrial armoured power cable drums and gleaming copper wire coils centered inside a dark luxury industrial warehouse under crisp linear overhead LED lights, clean concrete floor, dramatic rim lighting, no text, no logos",
                "s1_dirty_edit": "Keep the exact same camera angle and dark warehouse setting: show raw dusty unorganized weathered cable spools, rough raw copper ingots, and dusty industrial workshop floor before refinement, moody high-contrast lighting, no text",
                "s4_macro_clean": "Extreme macro DSLR close-up of freshly stripped multi-strand pure gleaming electrolytic copper wire core with precision matte black and gold flame-retardant insulation under dramatic studio rim light, razor-sharp metallic texture, no text",
                "s3_macro_dirty_edit": "Keep the exact same macro cable angle and lighting: show tarnished oxidized dull weathered copper strands and rough frayed insulation before precision processing, dark industrial macro photography, no text",
                "s5_finale_edit": "Keep the exact same gleaming neatly stacked industrial cable drums inside the dark warehouse: open the wide loading bay shutter behind them revealing warm golden sunrise rays pouring across the polished dispatch floor, dark space on right side for UI, no text"
            }
        }
    return {
        "accent": "#d4af6a", "kicker": f"{loc} • Flagship Experience",
        "h1": ["BEFORE CRAFT.", "SCROLL TO REVEAL.", "PURE PERFECTION."],
        "h2": ["EVERY DETAIL.", "ENGINEERED CLEAN.", "SIGNATURE FINISH."],
        "finale_title": "BUILT TO IMPRESS. READY TODAY.",
        "finale_sub": f"Book your consultation or custom order directly with {brand} in 15 seconds.",
        "categories": ["Standard", "Premium", "Custom Bulk", "VIP Priority"],
        "packages": [
            {"n": "Signature Flagship Package", "p": 4999, "s": "Complete premium finish & priority delivery"},
            {"n": "Executive Custom Tier", "p": 9999, "s": "Tailored high-specification studio order"},
            {"n": "Starter Express Package", "p": 1999, "s": "Fast turnaround essential service"}
        ],
        "prompts": {
            "s2_clean": f"Luxury commercial editorial studio photograph showcasing the flagship finished product/space of a high-end {niche} brand centered in a dark obsidian minimalist architectural studio with dramatic linear overhead lighting and warm gold rim accents, ultra-photorealistic 50mm DSLR, no text, no watermark",
            "s1_dirty_edit": f"Keep the exact same camera angle and dark studio setting: show the raw unfinished rough dusty before-state of the {niche} subject prior to luxury craftsmanship, moody contrast, no text",
            "s4_macro_clean": f"Extreme 85mm macro close-up of the finest perfected surface texture and luxury material finish of a high-end {niche} craft under crisp linear studio light, razor sharp detail, no text",
            "s3_macro_dirty_edit": f"Keep the exact same macro angle and studio light: show visible rough raw imperfections, dust, and unpolished surface texture before expert refinement, no text",
            "s5_finale_edit": f"Keep the exact same perfected flagship {niche} showcase inside the dark architectural space: warm golden hour sunlight streaming through a wide open architectural doorway behind it casting golden highlights, darker right side for UI overlay, no text"
        }
    }

def plan_with_gemini(brand, niche, loc, phone, notes, key):
    model = pick_gemini_text_model(key)
    log(f"AI Creative Director using model: {model}")
    prompt = f"""You are a World-Class Creative Director designing a ₹1.5 Lakh scroll-scrubbed cinema website for an Indian business.
Brand: {brand} | Niche: {niche} | Location: {loc} | Extra Notes: {notes or 'Auto-decide best luxury aesthetic'}
Independently decide the most dramatic visual subject, color (black/white/metallic/warm depending on highest contrast for this niche), before-state vs after-state transformation, macro detail before vs after, and golden-hour finale.
Return ONLY valid JSON with keys: accent (hex), kicker (short string), h1 (3 short uppercase punchy headlines), h2 (3 short uppercase macro headlines), finale_title (short uppercase), finale_sub (1 sentence), categories (4 short labels), packages (3 objects with n, p (INR integer), s (short desc)), prompts (object with s2_clean, s1_dirty_edit, s4_macro_clean, s3_macro_dirty_edit, s5_finale_edit - all photorealistic DSLR English prompts with ZERO text/watermarks and exact camera-lock phrasing on *_edit prompts)."""
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={key}"
    res = req_json(url, {"contents": [{"parts": [{"text": prompt}]}], "generationConfig": {"responseMimeType": "application/json"}}, timeout=30)
    txt = res["candidates"][0]["content"]["parts"][0]["text"]
    txt = re.sub(r"^```(?:json)?|```$", "", txt.strip(), flags=re.M).strip()
    return json.loads(txt)

def main():
    brand = os.environ.get("BRAND", "Drive & Shine").strip()
    niche = os.environ.get("NICHE", "Luxury Car & Bike Detailing Studio").strip()
    loc = os.environ.get("LOCATION", "Balitikuri, Howrah").strip()
    phone = re.sub(r"\D+", "", os.environ.get("PHONE", "916292070697"))
    phone = phone if phone.startswith("91") and len(phone) >= 12 else "91" + phone[-10:]
    notes = os.environ.get("NOTES", "").strip()
    pin = os.environ.get("ADMIN_PIN", "2026").strip() or "2026"
    slug = re.sub(r"[^a-z0-9]+", "-", brand.lower()).strip("-") or "client-site"

    bp = fallback_blueprint(brand, niche, loc, phone)
    key = os.environ.get("GEMINI_API_KEY", "").strip()
    if key:
        try:
            ai_bp = plan_with_gemini(brand, niche, loc, phone, notes, key)
            if isinstance(ai_bp, dict) and isinstance(ai_bp.get("prompts"), dict) and len(ai_bp["prompts"]) >= 5:
                bp.update(ai_bp)
                log("AI Creative Director locked custom niche blueprint!")
        except Exception as e:
            log(f"Gemini Director fallback used ({e})")
    else:
        log("No GEMINI_API_KEY set -> using smart built-in Niche Director")

    bp.update({"brand": brand, "slug": slug, "niche": niche, "location": loc, "phone": phone, "admin_pin": pin})
    out = Path("sites") / slug / "blueprint.json"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(bp, indent=2, ensure_ascii=False), encoding="utf-8")
    log(f"Saved blueprint -> {out}")

if __name__ == "__main__":
    main()
