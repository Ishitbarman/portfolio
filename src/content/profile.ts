/**
 * Everything about Ishit that isn't a project, taken from resume.pdf.
 * Edit text here; components read from this file.
 * Never add a phone number to this file or anywhere on the site.
 */
import type { Achievement, Certification, Education, Role, SkillGroup } from "./types";

export const profile = {
  name: "Ishit Barman",
  firstName: "Ishit",
  lastName: "Barman",
  monogram: "IB",
  pitch: "Student engineer who builds, trains and breaks (then secures) things.",
  role: "Information Science & Engineering student",
  location: "Mysuru, Karnataka, India",
  timezone: "Asia/Kolkata",
  seeking: "Open to SDE, AI/ML and Cybersecurity internships.",
  summary:
    "Information Science and Engineering student with hands-on experience in machine learning, deep learning, MERN-stack web development and cybersecurity. Cybersecurity Lead and Technical Lead of student technical chapters, and an open-source contributor.",
  email: "ishitbarman2006@gmail.com",
  resume: "/resume.pdf",
  links: [
    { label: "GitHub", handle: "Ishitbarman", href: "https://github.com/Ishitbarman" },
    { label: "LinkedIn", handle: "ishit-barman", href: "https://linkedin.com/in/ishit-barman" },
    { label: "LeetCode", handle: "ishit_barman", href: "https://leetcode.com/u/ishit_barman" },
  ],
} as const;

export const education: Education[] = [
  {
    degree: "B.E. in Information Science and Engineering",
    school: "JSS Science and Technology University, Mysuru",
    period: "Expected 2028",
    detail: "CGPA 9.16/10 (through 4 semesters)",
  },
  {
    degree: "Pre-University (12th), Karnataka State Board (KSEAB)",
    school: "Chaitra PU College",
    period: "2024",
    detail: "90.4%",
  },
  {
    degree: "10th, CBSE",
    school: "S.V.E.I Public School",
    period: "2022",
    detail: "93.4%",
  },
];

export const leadership: Role[] = [
  {
    role: "Technical Lead",
    org: "IEEE Computer Society JSSSTU Student Chapter",
    start: "Aug 2026",
    end: "Present",
    points: [
      "Planning events across tech domains: CTFs, hackathons, tech debates and tech talks.",
      "Guiding students as they choose their domains and interests.",
    ],
  },
  {
    role: "Cybersecurity Lead",
    org: "DSC-JSSSTU",
    start: "Oct 2025",
    end: "Present",
    points: [
      "Leading the club's cybersecurity activities; completed one term and continuing in the role.",
      "Organized technical events including Capture the Flag (CTF) competitions and cybersecurity sessions.",
      "Spoke at multiple technical events of the club.",
      "Contributed to the club's exclusive open-source projects.",
    ],
  },
];

export const achievements: Achievement[] = [
  {
    title: "Top 3 team + special mention",
    event: "TCS Hackathon",
    year: 2026,
    detail: "Built a bank transaction explainer with LLMs and MCP server integration; special mention from the TCS team.",
    projectSlug: "fraudexplain",
  },
  {
    title: "Top 50 of 1000 teams",
    event: "Code Red 3.0",
    year: 2025,
    detail: "Built an LLM safety gateway during the hackathon.",
    projectSlug: "sentinel-ai",
  },
];

export const certifications: Certification[] = [
  { name: "Web Development", issuer: "Apna College", year: 2026 },
  { name: "Data Structures and Algorithms", issuer: "Apna College", year: 2026 },
];

/** Full skill list from the resume (used on /profile). */
export const allSkills: SkillGroup[] = [
  { group: "Languages", items: ["Java", "Python", "C++", "C", "JavaScript", "HTML", "CSS"] },
  { group: "Web development", items: ["MongoDB", "Express.js", "React", "Node.js"] },
  {
    group: "Machine & deep learning",
    items: ["NumPy", "Pandas", "scikit-learn", "Seaborn", "Matplotlib", "LSTM", "Joblib"],
  },
  { group: "Generative & agentic AI", items: ["LangChain", "Hugging Face"] },
  { group: "Cybersecurity", items: ["Capture the Flag (CTF)", "Kali Linux and its tools"] },
  { group: "Tools", items: ["Git", "GitHub", "Docker"] },
  {
    group: "Core concepts",
    items: ["Data Structures & Algorithms", "Operating Systems", "OOP", "Computer Networks", "DBMS"],
  },
];

export function achievementFor(slug: string): Achievement | undefined {
  return achievements.find((a) => a.projectSlug === slug);
}
