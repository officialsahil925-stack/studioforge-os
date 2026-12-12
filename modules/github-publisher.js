const GH_KEY = "studioforge_gh_cfg_v1";

export function loadGitHubCfg() {
  try {
    return JSON.parse(localStorage.getItem(GH_KEY) || "null") || {
      owner: "officialsahil925-stack",
      repo: "live-biz-demos",
      branch: "main",
      token: ""
    };
  } catch {
    return { owner: "officialsahil925-stack", repo: "live-biz-demos", branch: "main", token: "" };
  }
}

export function saveGitHubCfg(cfg) {
  const clean = {
    owner: (cfg.owner || "").trim(),
    repo: (cfg.repo || "").trim(),
    branch: (cfg.branch || "main").trim(),
    token: (cfg.token || "").trim()
  };
  localStorage.setItem(GH_KEY, JSON.stringify(clean));
  return clean;
}

function toBase64Utf8(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = "";
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin);
}

export async function publishClientToGitHub(project, html, cfgInput) {
  const cfg = saveGitHubCfg(cfgInput || loadGitHubCfg());
  if (!cfg.owner || !cfg.repo || !cfg.token) {
    throw new Error("GitHub Owner, Repo, aur Personal Access Token required hai.");
  }
  const slug = (project.id || "client").toLowerCase().replace(/[^a-z0-9-]+/g, "-") || "client";
  const path = `clients/${slug}/index.html`;
  const api = `https://api.github.com/repos/${cfg.owner}/${cfg.repo}/contents/${path}`;
  const headers = {
    Authorization: `Bearer ${cfg.token}`,
    Accept: "application/vnd.github+json",
    "Content-Type": "application/json"
  };

  let sha = undefined;
  const check = await fetch(`${api}?ref=${encodeURIComponent(cfg.branch)}`, { headers });
  if (check.ok) {
    const existing = await check.json();
    sha = existing.sha;
  } else if (check.status !== 404) {
    throw new Error(`Repo check failed (HTTP ${check.status})`);
  }

  const body = {
    message: `feat(studioforge): publish ${project.name || slug}`,
    content: toBase64Utf8(html),
    branch: cfg.branch
  };
  if (sha) body.sha = sha;

  const put = await fetch(api, { method: "PUT", headers, body: JSON.stringify(body) });
  if (!put.ok) {
    const err = await put.json().catch(() => ({}));
    throw new Error(err.message || `Publish failed (HTTP ${put.status})`);
  }

  return {
    path,
    liveUrl: `https://${cfg.owner}.github.io/${cfg.repo}/clients/${slug}/`
  };
}
