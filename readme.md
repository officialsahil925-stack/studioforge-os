# StudioForge OS — Obsidian Pro Studio

Zero-cost, mobile-first installable PWA for building, auditing, presenting, and publishing high-ticket local and B2B client websites from Android Chrome + GitHub Pages.

## Directory Structure
- `index.html` — Complete Obsidian Pro Studio PWA (Vault, IndexedDB Media Vault, Prompt Director, Studio Config, Preview + QA Gate, Ship + GitHub Publisher, 3 Website Architectures).
- `manifest.json` — Standalone WebAPK manifest.
- `sw.js` — Hardened Network-First same-origin Service Worker (`v2`).
- `icon.svg` — Adaptive vector icon.
- `crm/Code.gs` — Client-isolated Google Sheets Apps Script CRM backend.

## GitHub Pages Deployment (Zero Build Step)
1. Ensure repository visibility is **Public** (required for free GitHub Pages).
2. Commit `index.html`, `manifest.json`, `sw.js`, `icon.svg`, `crm/Code.gs`, `.gitignore`, and `README.md` to `main`.
3. Go to **Settings → Pages → Build and deployment**:
   - Source: `Deploy from a branch`
   - Branch: `main` / `/ (root)` → **Save**.
4. Wait ~45 seconds for `pages-build-deployment` green tick, then open `https://<owner>.github.io/<repo>/`.
5. In Android Chrome, tap `⋮` → **Install app**.

## Environment & Secrets Configuration (Zero Secrets in Repo)
- **GitHub Publisher PAT (Optional):** Generate a Fine-Grained Personal Access Token scoped ONLY to your target deployment repo with `Contents: Read and write`. Paste inside the `Ship` tab on your device (`sessionStorage` by default; never committed to Git).
- **Client CRM PIN (`crm/Code.gs`):** Create one separate Google Sheet per client → Extensions → Apps Script → paste `crm/Code.gs` → open **Project Settings → Script Properties** → add key `ADMIN_PIN` with a strong client-specific PIN → Deploy as Web App (`Execute as: Me`, `Who has access: Anyone`) → paste the `/exec` URL into the client's `Vault` tab.

## Rollback & Recovery
1. Before replacing files, use **Vault → Backup JSON** to export each active client project.
2. To roll back a bad GitHub commit from mobile web: open the commit history on `main`, open the previous working `index.html` raw file, copy it, and commit over `main` (or revert via PR).
3. If an old Service Worker cache persists on Android Chrome: open Site Settings → Clear & reset, or reload twice after bumping `CACHE_NAME` in `sw.js`.
