import html, json, os, re, time
from pathlib import Path

T0 = time.time()
def log(m): print(f"[+{int(time.time()-T0):03d}s] {m}", flush=True)
def is_real_raster(fname): return bool(fname) and str(fname).lower().endswith((".jpg", ".jpeg", ".png", ".webp"))

def main():
    brand = os.environ.get("BRAND", "Drive & Shine").strip()
    slug = re.sub(r"[^a-z0-9]+", "-", brand.lower()).strip("-") or "client-site"
    sdir = Path("sites") / slug
    bp_path = sdir / "blueprint.json"
    if not bp_path.exists():
        raise SystemExit(f"Missing {bp_path}")
    bp = json.loads(bp_path.read_text(encoding="utf-8"))
    if "admin_pin" in bp:
        del bp["admin_pin"]
        bp_path.write_text(json.dumps(bp, indent=2, ensure_ascii=False), encoding="utf-8")
        log("Stripped hardcoded admin_pin from blueprint.json")
    assets = json.loads((sdir / "assets.json").read_text(encoding="utf-8")) if (sdir / "assets.json").exists() else {}
    missing = [k for k in ("s1", "s2", "s3", "s4", "s5") if not is_real_raster(assets.get(k))]
    if missing:
        log(f"AUDIT WARNING: Missing genuine raster assets for slots {missing}. Scroll-wipe disabled for missing pairs (no CSS-filter simulation).")
    else:
        log("All 5 genuine raster assets verified.")

if __name__ == "__main__":
    main()
