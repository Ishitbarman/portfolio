import type { SideContent } from "../types";

export const aiContent: SideContent = {
  tagline: "Models that learn, agents that act, and the guardrails around them.",
  about: {
    eyebrow: "About / The Mind",
    headline: "I train models and build with LLMs.",
    body: [
      "I've worked across the ML stack, from classic pipelines with scikit-learn and pandas to deep learning with LSTMs, CNNs and RNNs, and generative and agentic AI with LangChain and Hugging Face.",
      "My hackathon work sits where AI meets real stakes: explaining flagged bank transactions with Gemini and MCP tools, and building safety gateways that stop prompt injection before it reaches a model.",
    ],
  },
  skills: [
    { group: "ML & data", items: ["NumPy", "Pandas", "scikit-learn", "Seaborn", "Matplotlib", "Joblib"] },
    { group: "Deep learning", items: ["TensorFlow", "Keras", "LSTM", "CNN", "RNN"] },
    {
      group: "GenAI & agents",
      items: ["LangChain", "Hugging Face", "sentence-transformers", "Gemini API", "Model Context Protocol"],
    },
    { group: "Serving", items: ["FastAPI", "Pydantic", "Streamlit", "Python"] },
  ],
  highlights: [
    { value: "Top 3", label: "TCS Hackathon 2026, plus special mention" },
    { value: "Top 50", label: "of 1000 teams at Code Red 3.0" },
    { value: "99.1%", label: "CNN test accuracy on MNIST" },
  ],
  featuredOrder: ["sentinel-ai", "fraudexplain", "agentshield", "mental-health-signal"],
  projectsTitle: "Trained & deployed",
  projectsIntro: "LLM systems, deep learning experiments and ML apps served behind APIs.",
};
