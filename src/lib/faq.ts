/** Single source of truth for the landing-page FAQ. LANDING_COPY.md must match (a test checks it). */
export const FAQ: { question: string; answer: string }[] = [
  {
    question: "Is my data stored?",
    answer:
      "Your form lives only in your browser until you choose otherwise. The plain-English box sends your text to Google's Gemini API to fill the form, and free-tier content may be used by Google to improve its products, so never paste secrets or customer data. If you create a share link, we store the report: models, volumes and savings, with no labels. If you give an email, it is stored separately and never shown on the public page.",
  },
  {
    question: "How accurate is this?",
    answer:
      "The arithmetic is exact for published list prices, checked on the date shown on each report. Quality tiers are judgment calls backed by public benchmarks, and caching, routing and discount figures rest on stated assumptions. Real bills also include long-context surcharges and negotiated rates, so test any cheaper model on your own prompts before switching.",
  },
  {
    question: "Does AI calculate my savings?",
    answer:
      "No. AI only turns your description into form fields, which you review and edit before anything is calculated. Costs, levers and recommendations are plain deterministic code, so the same inputs always give the same answer.",
  },
  {
    question: "What is the catch? Why is it free?",
    answer:
      "TokenPilot is built by Meterline, which sells discounted committed capacity for LLM APIs. We show the savings you can capture yourself first. When your workload is large, we say Meterline could capture more. When your setup is already efficient, we say that too.",
  },
  {
    question: "Which providers and models are covered?",
    answer:
      "OpenAI, Anthropic, Google Gemini, Mistral, DeepSeek and open-weight models on Together AI, including each provider's flagship, mid-tier and smallest model where one exists. Every price links to an official page in the repository.",
  },
];
