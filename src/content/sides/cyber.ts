import type { SideContent } from "../types";

export const cyberContent: SideContent = {
  tagline: "I think like the attacker, so I can build the defence.",
  about: {
    eyebrow: "About / The Threat Actor",
    headline: "I break things to learn how to secure them.",
    body: [
      "I play and organize Capture the Flag competitions and work with Kali Linux and its tools. As Cybersecurity Lead at DSC-JSSSTU, I run the club's security activities: CTFs, security sessions and talks.",
      "Lately I've focused on AI security: real-time firewalls for LLM prompts and policy gates that stop manipulated agents before their actions run.",
    ],
  },
  skills: [
    { group: "Offense & practice", items: ["Capture the Flag (CTF)", "Kali Linux and its tools"] },
    {
      group: "AI security",
      items: ["Prompt-injection detection", "Jailbreak filtering", "Agent action gating", "Audit logging"],
    },
    { group: "Foundations", items: ["Computer Networks", "Operating Systems", "Linux", "Docker"] },
    { group: "Build", items: ["Python", "TypeScript", "NestJS", "FastAPI", "React"] },
  ],
  highlights: [
    { value: "Lead", label: "Cybersecurity, DSC-JSSSTU" },
    { value: "CTFs", label: "Organized for the club" },
    { value: "Top 50", label: "of 1000 teams, Code Red 3.0 (Sentinel AI)" },
  ],
  featuredOrder: ["sentinel-ai", "agentshield", "llm-safety-gateway"],
  projectsTitle: "Case files",
  projectsIntro: "Security builds, newest first.",
};
