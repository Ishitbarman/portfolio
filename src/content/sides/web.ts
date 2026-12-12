import type { SideContent } from "../types";

export const webContent: SideContent = {
  tagline: "Clean interfaces, solid backends, shipped end to end.",
  about: {
    eyebrow: "About / The Builder",
    headline: "I build full-stack web apps, from schema to screen.",
    body: [
      "My core stack is MERN: MongoDB, Express, React and Node. I've built a travel-stay platform with auth, reviews, image uploads and maps, React dashboards for an LLM safety gateway, and the front ends behind my hackathon projects.",
      "I also contribute to open source: the club's own projects at DSC-JSSSTU and a community AI storytelling app.",
    ],
  },
  skills: [
    { group: "Core stack", items: ["MongoDB", "Express.js", "React", "Node.js"] },
    { group: "Languages", items: ["JavaScript", "TypeScript", "HTML", "CSS", "Java"] },
    {
      group: "Shipped with",
      items: ["Next.js", "Vite", "Tailwind CSS", "Framer Motion", "Chart.js", "Passport.js", "Cloudinary", "Leaflet", "EJS"],
    },
    { group: "Tools", items: ["Git", "GitHub", "Docker"] },
  ],
  highlights: [
    { value: "MERN", label: "Core stack" },
    { value: "OSS", label: "Open-source contributor" },
    { value: "2026", label: "Web Development certificate, Apna College" },
  ],
  featuredOrder: ["wanderlust", "fraudexplain", "llm-safety-gateway", "story-spark-ai"],
  projectsTitle: "Built for the web",
  projectsIntro: "Full-stack apps, dashboards and front ends.",
};

/** Copy for the web side's scroll-driven "assembly" section. */
export const webAssembly = {
  eyebrow: "How I build",
  title: "From schema to screen.",
  body: "Interface, API and database, snapping together into one MERN stack.",
  blocks: [
    { id: "nav", label: "<Navbar />", area: "nav" },
    { id: "hero", label: "<Hero />", area: "hero" },
    { id: "media", label: "<Image />", area: "media" },
    { id: "card1", label: "<Card />", area: "c1" },
    { id: "card2", label: "<Card />", area: "c2" },
    { id: "card3", label: "<Card />", area: "c3" },
    { id: "api", label: "Express API", area: "api" },
    { id: "db", label: "MongoDB", area: "db" },
  ],
};
