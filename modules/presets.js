export const PRESETS = {
  "aft-wire": {
    id: "aft-wire",
    name: "AFT WIRE",
    tagline: "Precision Industrial & Building Wire Supply",
    niche: "industrial",
    theme: "industrial",
    accent: "#d4af6a",
    phone: "918910684070",
    address: "36, Ganga Ram Bairagi Ln, Tikiapara, Howrah 711101",
    hours: "Mon–Sat • 10:00 AM – 8:00 PM IST",
    openH: 10,
    closeH: 20,
    domain: "aftwire.in",
    delivery: "Same-day Howrah/Kolkata • 24–48 hr West Bengal Dispatch",
    badges: ["Pure Electrolytic Copper", "FR-PVC High-Temp Jacket", "Bulk Coil & Drum Ready", "Verified Howrah Supplier"],
    crmUrl: "",
    dealTotal: 150000,
    dealAdvance: 50000,
    items: [
      { name: "FR PVC House & Building Wire", spec: "1.0–4.0 sq.mm", unit: "90m Coil", price: 1450, moq: 10, desc: "Flame-retardant low-smoke copper wire for homes & commercial sites." },
      { name: "3-Core Submersible Pump Cable", spec: "1.5–6.0 sq.mm", unit: "100m Roll", price: 3400, moq: 5, desc: "Water-resistant flat sheath engineered for continuous pump loads." },
      { name: "Armoured Industrial Power Cable", spec: "4.0–25 sq.mm", unit: "100m Drum", price: 6800, moq: 2, desc: "Heavy mechanical protection for factories, panels & feeders." },
      { name: "Flexible Control & Panel Wire", spec: "0.75–2.5 sq.mm", unit: "100m Coil", price: 2150, moq: 10, desc: "High-flex multi-strand copper for switchgear & machinery." }
    ],
    faqs: [
      { q: "How do I get today's live bulk copper rate?", a: "Select your wire line and quantity below to send a structured WhatsApp quote or call 089106 84070 directly." },
      { q: "Can contractors book a sample kit or Tikiapara godown visit?", a: "Yes. Switch action mode to Sample Kit or Godown Visit and lock a slot in 10 seconds." }
    ],
    media: { logo: "", hero: "", gallery: [] }
  },
  "drive-shine": {
    id: "drive-shine",
    name: "Drive & Shine",
    tagline: "Liquid Mirror Car & Bike Detailing Studio",
    niche: "automotive",
    theme: "obsidian",
    accent: "#d4af6a",
    phone: "916292070697",
    address: "Balitikuri, Bankra, Howrah, West Bengal",
    hours: "Mon–Sun • 9:00 AM – 8:00 PM IST",
    openH: 9,
    closeH: 20,
    domain: "driveandshine.studio",
    delivery: "Express 60–180 Min Studio Turnaround in Balitikuri",
    badges: ["3-Step Machine Polishing", "RHD Cabin Deep Spa", "9H Ceramic Shield", "Bike Chrome Revival"],
    crmUrl: "",
    dealTotal: 75000,
    dealAdvance: 25000,
    items: [
      { name: "3-Step Paint Correction & Polish", spec: "Hatchback / Sedan / SUV", unit: "Full Car", price: 1499, moq: 1, desc: "Removes swirl marks & oxidation for deep mirror gloss." },
      { name: "RHD Cabin Deep Extraction Spa", spec: "Seats, Roof & AC Vents", unit: "Full Interior", price: 799, moq: 1, desc: "Non-greasy matte cabin restoration & sanitization." },
      { name: "9H Ceramic & Graphene Shield", spec: "115° Hydrophobic Coat", unit: "Full Vehicle", price: 4999, moq: 1, desc: "Multi-year UV, dust & water-beading protection." },
      { name: "Bike Full Detailing & Chrome", spec: "Tank, Panels & Exhaust", unit: "Full Bike", price: 499, moq: 1, desc: "Showroom tank gloss and matte trim conditioning." }
    ],
    faqs: [
      { q: "How long does car polishing or interior spa take?", a: "Most packages finish in 90 to 180 minutes by appointment at our Balitikuri studio." },
      { q: "Do you handle both cars and bikes?", a: "Yes, we detail hatchbacks, sedans, SUVs, scooters, and motorcycles." }
    ],
    media: { logo: "", hero: "", gallery: [] }
  },
  "packnova": {
    id: "packnova",
    name: "Packnova",
    tagline: "B2B Jewellery Packaging Engineering & Manufacturing",
    niche: "jewellery",
    theme: "editorial",
    accent: "#b58b43",
    phone: "910000000000",
    address: "Kolkata, West Bengal, India",
    hours: "Mon–Sat • 10:00 AM – 7:00 PM IST",
    openH: 10,
    closeH: 19,
    domain: "packnovapackaging.com",
    delivery: "Pan-India & Export Dispatch • Custom Sample Prototyping",
    badges: ["Custom Foil & Emboss", "Precision Velvet Inserts", "Low B2B MOQ", "Kolkata Manufacturing"],
    crmUrl: "",
    dealTotal: 120000,
    dealAdvance: 40000,
    items: [
      { name: "Rigid Hinged & Drawer Boxes", spec: "Suede / Velvet / Foil", unit: "Unit", price: 145, moq: 250, desc: "Custom-engineered rigid jewellery boxes with branded inserts." },
      { name: "Microfiber & Velvet Pouches", spec: "Custom Drawstring", unit: "Unit", price: 38, moq: 500, desc: "Anti-tarnish soft pouches with crisp debossed logo." },
      { name: "Bridal & Export Display Trays", spec: "Modular Slots", unit: "Tray", price: 420, moq: 100, desc: "Showroom-grade velvet trays built for high-value sets." }
    ],
    faqs: [
      { q: "Can we order physical samples before bulk production?", a: "Yes, select your packaging line and MOQ to request a sample kit directly on WhatsApp." }
    ],
    media: { logo: "", hero: "", gallery: [] }
  }
};

export function createClientProject(name = "New Client") {
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || `client-${Date.now()}`;
  return {
    ...JSON.parse(JSON.stringify(PRESETS["aft-wire"])),
    id: slug,
    name,
    tagline: "Flagship Local & B2B Digital Presence",
    domain: `${slug}.in`,
    media: { logo: "", hero: "", gallery: [] }
  };
}
