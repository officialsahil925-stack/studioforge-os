import base64, json, os, re, time, urllib.parse, urllib.request
from pathlib import Path

T0 = time.time()
DEADLINE = T0 + 300
def log(m): print(f"[+{int(time.time()-T0):03d}s] {m}", flush=True)

def req_json(url, payload=None, timeout=45):
    data = json.dumps(payload).encode("utf-8") if payload is not None else None
    headers = {"Content-Type": "application/json"} if data else {}
    req = urllib.request.Request(url, data=data, headers=headers)
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return json.loads(r.read().decode("utf-8"))

def pick_image_model(key):
    models = req_json(f"https://generativelanguage.googleapis.com/v1beta/models?key={key}", timeout=15).get("models", [])
    cands = []
    for m in models:
        name = m.get("name", "").replace("models/", "")
        if "generateContent" in m.get("supportedGenerationMethods", []) and "image" in name:
            cands.append(name)
    for pref in ("gemini-2.5-flash-image", "gemini-2.0-flash-preview-image-generation", "gemini-2.0-flash-exp-image-generation"):
        if pref in cands: return pref
    return cands[0] if cands else ""

def gemini_gen(key, model, prompt, ref_path=None):
    parts = []
    if ref_path and ref_path.exists():
        ext = ref_path.suffix.lower().lstrip(".")
        mime = "image/png" if ext == "png" else ("image/webp" if ext == "webp" else "image/jpeg")
        parts.append({"inlineData": {"mimeType": mime, "data": base64.b64encode(ref_path.read_bytes()).decode("ascii")}})
    parts.append({"text": prompt + ". 16:9 widescreen cinematic frame, centered subject with clean dark margins for mobile crop, zero text, zero watermark."})
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={key}"
    res = req_json(url, {"contents": [{"parts": parts}], "generationConfig": {"responseModalities": ["TEXT", "IMAGE"]}}, timeout=55)
    for c in res.get("candidates", []):
        for p in c.get("content", {}).get("parts", []):
            inl = p.get("inlineData") or p.get("inline_data")
            if inl and inl.get("data"):
                mime = inl.get("mimeType") or inl.get("mime_type") or "image/png"
                ext = "jpg" if "jpeg" in mime else ("webp" if "webp" in mime else "png")
                return base64.b64decode(inl["data"]), ext
    raise RuntimeError("No image bytes in Gemini response")

def pollinations_gen(prompt, seed):
    q = urllib.parse.quote(f"{prompt}, 16:9 cinematic dark studio photography, centered subject, photorealistic, no text"[:420], safe="")
    url = f"https://image.pollinations.ai/prompt/{q}?width=1280&height=720&nologo=true&model=flux&seed={seed}"
    for attempt in range(2):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "StudioForgeOS/2.0"})
            with urllib.request.urlopen(req, timeout=45) as r:
                raw = r.read()
                if len(raw) > 8000:
                    ct = (r.headers.get("Content-Type") or "").lower()
                    return raw, ("png" if "png" in ct else ("webp" if "webp" in ct else "jpg"))
        except Exception as e:
            log(f"Pollinations retry {attempt+1}: {e}")
            time.sleep(2)
    return None, None

def svg_fallback(title, accent="#d4af6a"):
    return f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720">
<defs><radialGradient id="g" cx="50%" cy="45%" r="65%"><stop offset="0%" stop-color="{accent}" stop-opacity=".28"/><stop offset="100%" stop-color="#050608"/></radialGradient></defs>
<rect width="1280" height="720" fill="#050608"/><rect width="1280" height="720" fill="url(#g)"/>
<text x="50%" y="52%" text-anchor="middle" fill="#fff" opacity=".22" font-family="sans-serif" font-size="44" letter-spacing="12">{title}</text></svg>""".encode("utf-8")

def main():
    brand = os.environ.get("BRAND", "Drive & Shine").strip()
    slug = re.sub(r"[^a-z0-9]+", "-", brand.lower()).strip("-") or "client-site"
    sdir = Path("sites") / slug
    bp = json.loads((sdir / "blueprint.json").read_text(encoding="utf-8"))
    pr = bp.get("prompts", {})
    key = os.environ.get("GEMINI_API_KEY", "").strip()
    g_model = ""
    if key:
        try:
            g_model = pick_image_model(key)
            log(f"Gemini image model discovered: {g_model or 'NONE'}")
        except Exception as e:
            log(f"Model discovery skipped: {e}")

    base_seed = abs(hash(slug)) % 90000 + 1000
    jobs = [
        ("s2", pr.get("s2_clean", ""), None, base_seed, ""),
        ("s1", pr.get("s1_dirty_edit", ""), "s2", base_seed, pr.get("s2_clean", "")),
        ("s4", pr.get("s4_macro_clean", ""), None, base_seed + 7, ""),
        ("s3", pr.get("s3_macro_dirty_edit", ""), "s4", base_seed + 7, pr.get("s4_macro_clean", "")),
        ("s5", pr.get("s5_finale_edit", ""), "s2", base_seed + 13, pr.get("s2_clean", ""))
    ]

    assets, gem_alive, locked = {}, bool(key and g_model), False
    for slot, prompt, ref_slot, seed, base_desc in jobs:
        if time.time() > DEADLINE:
            log("Time guard hit -> SVG fallback for remaining slots")
            gem_alive = False
        raw, ext = None, None
        ref_path = (sdir / assets[ref_slot]) if (ref_slot and ref_slot in assets and not assets[ref_slot].endswith(".svg")) else None
        if gem_alive:
            try:
                log(f"Generating {slot} via Gemini ({g_model})...")
                raw, ext = gemini_gen(key, g_model, prompt, ref_path=ref_path)
                if ref_path: locked = True
            except Exception as e:
                log(f"Gemini image failover on {slot}: {e}")
                gem_alive = False
        if not raw:
            combo = f"{base_desc}. {prompt}" if base_desc else prompt
            log(f"Generating {slot} via Pollinations Flux (seed {seed})...")
            raw, ext = pollinations_gen(combo, seed)
        if not raw:
            log(f"Using clean SVG fallback for {slot}")
            raw, ext = svg_fallback(bp.get("brand", "STUDIO").upper(), bp.get("accent", "#d4af6a")), "svg"
        fname = f"{slot}.{ext}"
        (sdir / fname).write_bytes(raw)
        assets[slot] = fname
        log(f"Saved {sdir / fname} ({len(raw)//1024} KB)")

    assets["camera_locked"] = locked
    (sdir / "assets.json").write_text(json.dumps(assets, indent=2), encoding="utf-8")
    log(f"All 5 visuals ready (camera_locked={locked})")

if __name__ == "__main__":
    main()
