const DB_NAME = "StudioForgeVaultDB";
const STORE = "projects";

function openDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function saveVault(data) {
  try {
    const db = await openDB();
    return await new Promise((res, rej) => {
      const tx = db.transaction(STORE, "readwrite");
      tx.objectStore(STORE).put(data, "vault_v1");
      tx.oncomplete = () => res(true);
      tx.onerror = () => rej(tx.error);
    });
  } catch {
    localStorage.setItem("studioforge_vault_v1", JSON.stringify(data));
    return true;
  }
}

export async function loadVault() {
  try {
    const db = await openDB();
    const val = await new Promise((res, rej) => {
      const tx = db.transaction(STORE, "readonly");
      const req = tx.objectStore(STORE).get("vault_v1");
      req.onsuccess = () => res(req.result || null);
      req.onerror = () => rej(req.error);
    });
    if (val) return val;
  } catch {}
  try {
    return JSON.parse(localStorage.getItem("studioforge_vault_v1") || "null");
  } catch {
    return null;
  }
}

export function compressImage(file, maxW = 1080, isLogo = false) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      const scale = Math.min(1, maxW / (img.width || maxW));
      const w = Math.max(1, Math.round(img.width * scale));
      const h = Math.max(1, Math.round(img.height * scale));
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      const ctx = c.getContext("2d");
      ctx.drawImage(img, 0, 0, w, h);
      let out = c.toDataURL("image/webp", isLogo ? 0.9 : 0.78);
      if (!out.startsWith("data:image/webp")) {
        out = c.toDataURL(isLogo ? "image/png" : "image/jpeg", 0.8);
      }
      resolve({ src: out, name: file.name, w, h });
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("Image load failed")); };
    img.src = url;
  });
}

export async function bulkImportMedia(fileList, currentMedia) {
  const media = {
    logo: currentMedia?.logo || "",
    hero: currentMedia?.hero || "",
    gallery: [...(currentMedia?.gallery || [])]
  };
  let added = 0;
  for (const file of Array.from(fileList || []).slice(0, 12)) {
    if (!file.type.startsWith("image/")) continue;
    const fname = file.name.toLowerCase();
    const isLogoHint = /logo|brand|mark|icon|emblem/.test(fname);
    const isHeroHint = /hero|banner|front|shop|godown|wide/.test(fname);
    const maxW = isLogoHint ? 520 : isHeroHint || !media.hero ? 1280 : 900;
    const { src } = await compressImage(file, maxW, isLogoHint);
    if (isLogoHint || (!media.logo && /png|svg/.test(file.type))) {
      if (media.logo) media.gallery.push(media.logo);
      media.logo = src;
    } else if (isHeroHint || !media.hero) {
      if (media.hero) media.gallery.push(media.hero);
      media.hero = src;
    } else {
      media.gallery.push(src);
    }
    added++;
  }
  media.gallery = media.gallery.slice(0, 8);
  return { media, added };
}

export function promoteGalleryImage(media, idx, target) {
  const next = { logo: media.logo || "", hero: media.hero || "", gallery: [...(media.gallery || [])] };
  const picked = next.gallery[idx];
  if (!picked) return next;
  next.gallery.splice(idx, 1);
  if (target === "hero") {
    if (next.hero) next.gallery.unshift(next.hero);
    next.hero = picked;
  } else if (target === "logo") {
    if (next.logo) next.gallery.unshift(next.logo);
    next.logo = picked;
  }
  return next;
}
