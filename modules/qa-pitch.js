export function runCommercialQA(p) {
  const digits = String(p.phone || "").replace(/\D+/g, "");
  const validPhone = digits.length >= 10 && !/^91?0+$/.test(digits);
  const checks = [
    { label: "Real Brand Logo Uploaded", pts: 15, ok: Boolean(p.media?.logo), fix: "Upload logo in Media tab" },
    { label: "Real Hero Photo Uploaded", pts: 15, ok: Boolean(p.media?.hero), fix: "Upload hero shot in Media tab" },
    { label: "2+ Real Work / Product Photos", pts: 15, ok: (p.media?.gallery?.length || 0) >= 2, fix: "Bulk import 2+ gallery photos" },
    { label: "Verified WhatsApp & Call Number", pts: 15, ok: validPhone, fix: "Enter valid 10-digit WhatsApp number" },
    { label: "Address & Live IST Hours Set", pts: 10, ok: (p.address || "").length > 10 && Boolean(p.hours), fix: "Add full address & timings" },
    { label: "3+ Products / Service Specs", pts: 10, ok: (p.items?.length || 0) >= 3, fix: "Add at least 3 catalog items" },
    { label: "Trust Badges & Buyer FAQs", pts: 10, ok: (p.badges?.length || 0) >= 2 && (p.faqs?.length || 0) >= 1, fix: "Keep trust badges & FAQ filled" },
    { label: "Custom Domain Ready", pts: 5, ok: Boolean(p.domain && p.domain.includes(".")), fix: "Set target domain (e.g. aftwire.in)" },
    { label: "Google Sheet CRM Backup URL", pts: 5, ok: /^https:\/\/script\.google\.com\//.test(p.crmUrl || ""), fix: "Optional: paste Apps Script URL" }
  ];
  const score = checks.reduce((sum, c) => sum + (c.ok ? c.pts : 0), 0);
  return { score, checks, ready: score >= 85 };
}

export function buildProposalText(p) {
  const total = Number(p.dealTotal) || 150000;
  const adv = Number(p.dealAdvance) || 50000;
  const rem = Math.max(0, total - adv);
  const m2 = Math.round(rem / 2);
  const m3 = rem - m2;
  const fmt = (n) => "₹" + n.toLocaleString("en-IN");
  return [
    `*${p.name} — Flagship Website & Lead Conversion Proposal*`,
    `Domain Target: ${p.domain || "Custom Domain"} | Location: ${p.address}`,
    "",
    "*Included Deliverables:*",
    "• Bespoke mobile-first flagship site with real brand/product photography",
    "• Interactive spec & bulk quantity estimator + Printable PDF Spec Sheet",
    "• 1-Tap Direct Call + Pre-filled WhatsApp Lead & Slot Booking Engine",
    "• LocalBusiness SEO JSON-LD Schema, Google Maps routing & FAQ trust layer",
    "",
    `*Commercials & Scope Boundary (${fmt(total)} Total):*`,
    `1. Milestone 1 (Advance / Kickoff): ${fmt(adv)}`,
    `2. Milestone 2 (Full Build & Staging): ${fmt(m2)}`,
    `3. Milestone 3 (Live Launch & Handover): ${fmt(m3)}`,
    "• Includes 2 revision rounds per milestone. Extra pages or ongoing monthly AMC are billed separately."
  ].join("\n");
}

export async function exportSiteHtml(p, html, mode = "download") {
  const fname = `${p.id || "client"}-index.html`;
  const blob = new Blob([html], { type: "text/html;charset=utf-8" });
  if (mode === "share" && navigator.canShare) {
    const file = new File([blob], fname, { type: "text/html" });
    if (navigator.canShare({ files: [file] })) {
      await navigator.share({ title: `${p.name} Website`, text: `${p.name} production index.html`, files: [file] });
      return "shared";
    }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fname;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
  return "downloaded";
}
