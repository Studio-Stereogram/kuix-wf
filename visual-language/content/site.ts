// Sample content for the example pages, taken from the KUIX feed. Replace it
// with the new site's content; the example pages only show how the language
// carries a non-feed layout. Lines marked DRAFT hold invented facts.
//
// In any string, [brackets] mark the lead: set in full ink and a heavier
// weight; the rest of the sentence stays lighter (see T in
// components/motion/reveal.tsx).

export const nav = [
  { href: "/#services", label: "Services" },
  { href: "/#work", label: "Work" },
  { href: "/#studio", label: "Studio" },
  { href: "/specimen/", label: "Specimen" },
];

export const hero = {
  label: "KUIX / Design and development studio",
  title: "[We are a design and development studio] creating digital platforms and systems.",
  text: "Eight of us in the studio, and specialists we bring in when a project needs them. Three of us lead it.",
  cta: "Start a project",
  more: "See the work",
};

export const services = [
  { title: "Discovery", icon: "discovery", body: "We ask questions and challenge assumptions until the real problem is clear.", deliverables: ["Workshops", "User research", "AI opportunity map"] },
  { title: "Planning", icon: "planning", body: "Personas, journeys and scope come together into one clear, buildable plan.", deliverables: ["Journeys", "Scope", "Roadmap"] },
  { title: "Implementation", icon: "implementation", body: "We design, develop and test side by side, in short cycles.", deliverables: ["Design", "Frontend & backend", "QA & launch"] },
  { title: "Maintenance", icon: "maintenance", body: "After launch we keep improving the product as your business changes.", deliverables: ["Monitoring", "Model updates", "New features"] },
];

// DRAFT: sample projects.
export const work: { client: string; platform: string; sector: string; status: "active" | "done"; year: string }[] = [
  { client: "Halcyon", platform: "Web platform", sector: "Fintech", status: "active", year: "2025–2026" },
  { client: "Arcadia Health", platform: "Patient app", sector: "Healthtech", status: "active", year: "2026" },
  { client: "Northwind", platform: "Agent workflows", sector: "Operations", status: "active", year: "2024–2026" },
  { client: "Meridian", platform: "Headless commerce", sector: "Retail", status: "done", year: "2025" },
  { client: "Oakline", platform: "Dashboard", sector: "Logistics", status: "done", year: "2025" },
  { client: "Vertex Labs", platform: "Internal tool", sector: "SaaS", status: "done", year: "2024–2025" },
  { client: "Parallel", platform: "SaaS onboarding", sector: "B2B data", status: "done", year: "2024" },
];
export const workStatus = { active: "Active project", done: "Delivered" };

// DRAFT
export const impact = [
  { value: 60, suffix: "+", label: "Products shipped", note: "Since 2017" },
  { value: 9, suffix: " yrs", label: "Designing and building", note: "Same core team" },
  { value: 94, suffix: "%", label: "Clients who come back", note: "Repeat work" },
];

export const people = [
  { name: "Barnabás", role: "Strategy and method", img: "/people/barnabas.jpg", bg: "var(--sage)" },
  { name: "Péter", role: "Technology", img: "/people/peter.jpg", bg: "var(--apricot)" },
  { name: "Lejla", role: "Operations and partnerships", img: "/people/lejla.jpg", bg: "var(--lilac)" },
];

export const closing = {
  label: "KUIX / Start a project",
  title: "[Talk to the studio leads.]",
  text: "A brief sent here reaches Barnabás, Péter and Lejla, who lead the studio, together. A new product, a stalled AI pilot or a platform that needs rethinking: start with a few lines.",
  small: "We reply within one working day.",
  email: "kuix@kuix.hu",
};
