export function buildFxStyles(fx) {
  return `
.cine-track{position:relative;height:210vh}
.cine-stage{position:sticky;top:0;height:100vh;overflow:hidden;background:#050608;display:flex;align-items:flex-end}
.cine-layer{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;user-select:none;pointer-events:none}
.cine-raw{filter:grayscale(.72) contrast(1.12) brightness(.58) sepia(.22)}
.cine-clean{clip-path:inset(0 calc((1 - var(--p,0)) * 100%) 0 0);will-change:clip-path}
.cine-beam{position:absolute;top:0;bottom:0;left:calc(var(--p,0) * 100%);width:3px;background:#fff;box-shadow:0 0 22px 6px rgba(255,255,255,.75),0 0 42px 10px var(--acc);pointer-events:none;z-index:4}
.cine-vig{position:absolute;inset:0;background:linear-gradient(180deg,rgba(5,6,8,.55) 0%,rgba(5,6,8,.15) 45%,rgba(5,6,8,.92) 100%);z-index:5;pointer-events:none}
.cine-hud{position:relative;z-index:6;width:100%;max-width:1120px;margin:0 auto;padding:0 20px 38px}
.cine-title{font-family:'Space Grotesk',sans-serif;font-size:clamp(2.4rem,8vw,5.4rem);font-weight:800;line-height:.94;letter-spacing:-.03em;text-transform:uppercase;color:#fff;text-shadow:0 8px 32px rgba(0,0,0,.65)}
.cine-hint{display:inline-flex;align-items:center;gap:8px;margin-top:12px;padding:6px 14px;border-radius:999px;background:rgba(255,255,255,.1);backdrop-filter:blur(10px);border:1px solid rgba(255,255,255,.18);font-size:11px;font-weight:700;letter-spacing:.18em;text-transform:uppercase;color:#fff}
#glCanvas{position:absolute;inset:0;width:100%;height:100%;z-index:3;pointer-events:none;opacity:.55}
${fx.magicUi ? `
.btn-p{position:relative;overflow:hidden}
.btn-p::after{content:"";position:absolute;inset:0;background:linear-gradient(110deg,transparent 25%,rgba(255,255,255,.45) 50%,transparent 75%);transform:translateX(-120%);animation:shimmer 3.2s infinite}
@keyframes shimmer{0%{transform:translateX(-120%)}45%,100%{transform:translateX(120%)}}
.item.on{position:relative;box-shadow:0 0 0 1px var(--acc),0 10px 34px rgba(212,175,106,.16)}` : ""}
@media(prefers-reduced-motion:reduce){.btn-p::after{animation:none}.cine-track{height:auto}.cine-stage{position:relative;height:82vh}.cine-clean{clip-path:none}.cine-beam{display:none}}`;
}

export function buildCinemaStage(p, fx, esc, mapUrl) {
  const cleanSrc = p.media?.hero || "";
  const rawSrc = (p.media?.gallery && p.media.gallery[0]) ? p.media.gallery[0] : cleanSrc;
  const isSame = !p.media?.gallery?.length;
  const visual = cleanSrc
    ? `<img src="${rawSrc}" alt="Before" class="cine-layer ${isSame ? "cine-raw" : ""}"/>
       <img src="${cleanSrc}" alt="After" class="cine-layer cine-clean" id="cineAfter"/>
       <div class="cine-beam" id="cineBeam"></div>`
    : `<div class="cine-layer" style="background:radial-gradient(circle at 70% 30%,rgba(212,175,106,.24),#050608 68%)"></div>`;
  return `<section class="cine-track" id="cineTrack" style="--p:0.15">
  <div class="cine-stage">
    ${visual}
    ${fx.threeBg ? `<canvas id="glCanvas"></canvas>` : ""}
    <div class="cine-vig"></div>
    <div class="cine-hud">
      <div class="status" style="background:rgba(0,0,0,.45);backdrop-filter:blur(8px);color:#fff"><span class="dot" id="istDot"></span><span id="istTxt">${esc(p.hours)}</span></div>
      <h1 class="cine-title" id="cineHeading">${esc(p.name)}</h1>
      <p class="sub" style="color:#d6dce8;max-width:560px;margin:10px 0 18px">${esc(p.tagline)} • ${esc(p.delivery)}</p>
      <div style="display:flex;flex-wrap:wrap;gap:10px">
        <a href="#quote" class="btn btn-p">Book / Instant Quote →</a>
        <a href="${mapUrl}" target="_blank" rel="noreferrer" class="btn" style="background:rgba(0,0,0,.45);color:#fff">Location Map</a>
      </div>
      <div class="cine-hint" id="cineHint">↓ Scroll To Reveal Transformation</div>
    </div>
  </div>
</section>`;
}

export function buildFxScript(fx, brandName) {
  return `<script type="module">
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const track = document.getElementById("cineTrack");
if (track && !reduce) {
  let target = 0.12, cur = 0.12;
  const h = document.getElementById("cineHeading"), hint = document.getElementById("cineHint");
  const onScroll = () => {
    const r = track.getBoundingClientRect(), span = Math.max(1, r.height - innerHeight);
    target = Math.max(0.04, Math.min(1, (-r.top) / span));
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  const loop = () => {
    cur += (target - cur) * 0.12;
    track.style.setProperty("--p", cur.toFixed(4));
    if (h && hint) {
      if (cur < 0.35) { h.textContent = ${JSON.stringify(brandName)}; hint.textContent = "↓ Scroll To Reveal Transformation"; }
      else if (cur < 0.78) { h.textContent = "SCROLL TO TRANSFORM."; hint.textContent = Math.round(cur * 100) + "% Revealed"; }
      else { h.textContent = "SHOWROOM FINISH."; hint.textContent = "Ready To Book ↓"; }
    }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}
${fx.threeBg ? `
const cv = document.getElementById("glCanvas");
if (cv && !reduce) {
  import("https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js").then((THREE) => {
    const renderer = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: false });
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
    const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, 0.1, 100);
    cam.position.z = 5;
    const pts = new Float32Array(210);
    for (let i = 0; i < pts.length; i++) pts[i] = (Math.random() - 0.5) * 10;
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(pts, 3));
    const cloud = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xd4af6a, size: 0.045, transparent: true, opacity: 0.7 }));
    scene.add(cloud);
    const fit = () => { renderer.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); };
    addEventListener("resize", fit); fit();
    const tick = () => {
      if (!document.hidden) { cloud.rotation.y += 0.0014; cloud.rotation.x += 0.0005; renderer.render(scene, cam); }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }).catch(() => {});
}` : ""}
<\/script>`;
}
