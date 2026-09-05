export interface Plan {
  name: string;
  priceNgn: number;
  similarity: number;
  ai: number;
  maxWords: number;
  audience: string;
  features: string[];
  popular?: boolean;
}

export const PLANS: Plan[] = [
  {
    name: "Free",
    priceNgn: 0,
    similarity: 3,
    ai: 3,
    maxWords: 2000,
    audience: "Try the platform",
    features: ["3 similarity checks", "3 AI checks", "Up to 2,000 words per document", "PDF reports"],
  },
  {
    name: "Starter",
    priceNgn: 3500,
    similarity: 10,
    ai: 10,
    maxWords: 6000,
    audience: "Occasional assignments",
    features: ["10 similarity checks", "10 AI checks", "Up to 6,000 words", "Saved document history"],
  },
  {
    name: "Standard",
    priceNgn: 7500,
    similarity: 25,
    ai: 25,
    maxWords: 12000,
    audience: "Regular coursework",
    features: ["25 similarity checks", "25 AI checks", "Up to 12,000 words", "Sentence-level highlighting"],
    popular: true,
  },
  {
    name: "Professional",
    priceNgn: 15000,
    similarity: 60,
    ai: 60,
    maxWords: 25000,
    audience: "Researchers and writers",
    features: ["60 similarity checks", "60 AI checks", "Up to 25,000 words", "Priority processing"],
  },
  {
    name: "Professional Plus",
    priceNgn: 27500,
    similarity: 120,
    ai: 120,
    maxWords: 40000,
    audience: "Heavy individual use",
    features: ["120 similarity checks", "120 AI checks", "Up to 40,000 words", "Extended report retention"],
  },
  {
    name: "Mega Plus",
    priceNgn: 50000,
    similarity: 300,
    ai: 300,
    maxWords: 60000,
    audience: "Thesis and book-length work",
    features: ["300 similarity checks", "300 AI checks", "Up to 60,000 words", "Bulk document handling"],
  },
  {
    name: "Team",
    priceNgn: 90000,
    similarity: 600,
    ai: 600,
    maxWords: 60000,
    audience: "Small departments",
    features: ["600 similarity checks", "600 AI checks", "Shared credit pool", "Team member accounts"],
  },
  {
    name: "Team Plus",
    priceNgn: 165000,
    similarity: 1500,
    ai: 1500,
    maxWords: 100000,
    audience: "Large teams and faculties",
    features: ["1,500 similarity checks", "1,500 AI checks", "Up to 100,000 words", "Administrator dashboard"],
  },
];

export const naira = (n: number) =>
  n === 0 ? "Free" : `₦${n.toLocaleString("en-NG")}`;
