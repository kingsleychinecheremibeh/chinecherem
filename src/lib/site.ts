// Single source of truth for portfolio content.
// Only verified information goes here. No invented employers, metrics or certifications.

export const site = {
  name: "Chinecherem",
  fullName: "Kingsley Chinecherem Ibeh",
  // No custom domain yet: on Vercel, use the project's production *.vercel.app address.
  // Once you own a domain, set SITE_URL in Vercel (e.g. https://chinecherem.dev).
  url:
    process.env.SITE_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : "http://localhost:3000"),
  role: "Software Engineer",
  tagline: "Software engineer. I build backend systems and the products on top of them.",
  description:
    "Chinecherem is a full-stack software engineer with a backend focus, building scalable, production-ready systems with Node.js, NestJS, PostgreSQL, Redis and Next.js.",
  email: "kingsleyibeh363@gmail.com",
  available: true,
  location: "Lagos (WAT)",
  links: {
    github: "https://github.com/kingsleychinecheremibeh",
    linkedin: "https://www.linkedin.com/in/kingsley-ibeh-930a073a6",
    whatsapp: "https://wa.me/2348137511883",
    cv: "/cv.pdf",
  },
};

export const about = [
  "Full-stack engineer, mostly backend. I build and run production apps for clients with Node.js, NestJS, PostgreSQL and Next.js.",
];

export type Project = {
  title: string;
  /** One short line. Keep client systems' internals off the site. */
  tagline: string;
  href?: string;
  note?: string;
  /** Single-colour mark in public/logos; drawn in the text colour, so it follows the theme. */
  logo?: string;
  /** Show a live status (and numbers, once switched on) from the running site; see src/app/api/live. */
  live?: "wivanta" | "tecbridge";
};

export const projects: Project[] = [
  { title: "Wivanta", tagline: "AI marketing platform for growing businesses: health score, competitor research, leads, creator matching and a 30-day growth plan", href: "https://wivanta.africa", note: "client", logo: "/logos/wivanta.png", live: "wivanta" },
  { title: "Tec-Bridge Academy", tagline: "online tech academy: 10 courses from software engineering to cybersecurity, cohort and private-tutoring batches, enrolment, payments and student IDs", href: "https://tecbridgeafrica.com", note: "client", logo: "/logos/tecbridge.png", live: "tecbridge" },
  { title: "Shoppe", tagline: "e-commerce store", href: "https://shoppe-flame-chi.vercel.app", logo: "/logos/shoppe.svg" },
  { title: "Eshop", tagline: "multi-vendor marketplace", note: "in progress", logo: "/logos/eshop.svg" },
  { title: "QueueFlow", tagline: "queue management app", href: "https://queue-flow-seven.vercel.app", logo: "/logos/queueflow.svg" },
];

export const education = "Full Stack Software Development, New Horizons Nigeria · 2026";
