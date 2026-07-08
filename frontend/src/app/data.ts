export type Tier = "likely" | "fair" | "reach";

export type College = {
  id: string;
  name: string;
  branch: string;
  city: string;
  state: string;
  type: "IIT" | "NIT" | "IIIT" | "GFTI";
  probability: number;
  tier: Tier;
  closingRank: number;
  why: string;
  cutoffs: { year: number; rank: number | null }[];
  placement?: { avg: string; median: string; highest: string; placed: string };
};

export const sampleStudent = {
  exam: "JEE Main 2026",
  refNo: "CC-2026-JEE-012480",
  rank: 12480,
  rankType: "CRL" as const,
  category: "General",
  gender: "Male",
  pwd: false,
  homeState: "Delhi",
  branches: ["Computer Science", "Electronics and Communication", "Information Technology"],
  collegeTypes: ["NIT", "IIIT", "GFTI"],
};

export const colleges: College[] = [
  {
    id: "nit-delhi-ece",
    name: "NIT Delhi",
    branch: "Electronics and Communication",
    city: "Delhi",
    state: "Delhi",
    type: "NIT",
    probability: 90,
    tier: "likely",
    closingRank: 15200,
    why: "Home-state quota in Delhi widens the seat pool for your rank and category.",
    cutoffs: [
      { year: 2021, rank: 14800 },
      { year: 2022, rank: 15050 },
      { year: 2023, rank: 15100 },
      { year: 2024, rank: 15200 },
      { year: 2025, rank: 15400 },
    ],
    placement: { avg: "₹14.2 L", median: "₹12.0 L", highest: "₹42 L", placed: "82%" },
  },
  {
    id: "nit-ktr-cse",
    name: "NIT Kurukshetra",
    branch: "Computer Engineering",
    city: "Kurukshetra",
    state: "Haryana",
    type: "NIT",
    probability: 88,
    tier: "likely",
    closingRank: 14100,
    why: "Students with your rank and General category from Delhi commonly land this seat.",
    cutoffs: [
      { year: 2021, rank: 13500 },
      { year: 2022, rank: 13820 },
      { year: 2023, rank: 14000 },
      { year: 2024, rank: 14100 },
      { year: 2025, rank: 14250 },
    ],
    placement: { avg: "₹15.6 L", median: "₹13.5 L", highest: "₹52 L", placed: "88%" },
  },
  {
    id: "nit-jal-it",
    name: "NIT Jalandhar",
    branch: "Information Technology",
    city: "Jalandhar",
    state: "Punjab",
    type: "NIT",
    probability: 85,
    tier: "likely",
    closingRank: 13800,
    why: "Recent closing ranks for IT sit comfortably above your rank.",
    cutoffs: [
      { year: 2021, rank: 13100 },
      { year: 2022, rank: 13400 },
      { year: 2023, rank: 13700 },
      { year: 2024, rank: 13800 },
      { year: 2025, rank: 13950 },
    ],
    placement: { avg: "₹13.4 L", median: "₹11.5 L", highest: "₹38 L", placed: "79%" },
  },
  {
    id: "nit-wgl-ee",
    name: "NIT Warangal",
    branch: "Electrical Engineering",
    city: "Warangal",
    state: "Telangana",
    type: "NIT",
    probability: 60,
    tier: "fair",
    closingRank: 12200,
    why: "Your rank is close to last year's closing rank for this branch.",
    cutoffs: [
      { year: 2021, rank: 11900 },
      { year: 2022, rank: 12000 },
      { year: 2023, rank: 12100 },
      { year: 2024, rank: 12200 },
      { year: 2025, rank: 12350 },
    ],
    placement: { avg: "₹16.8 L", median: "₹14.0 L", highest: "₹58 L", placed: "91%" },
  },
  {
    id: "nit-srk-it",
    name: "NIT Surathkal",
    branch: "Information Technology",
    city: "Surathkal",
    state: "Karnataka",
    type: "NIT",
    probability: 55,
    tier: "fair",
    closingRank: 11800,
    why: "Closing ranks have drifted around your rank across recent years.",
    cutoffs: [
      { year: 2021, rank: 11400 },
      { year: 2022, rank: 11600 },
      { year: 2023, rank: 11750 },
      { year: 2024, rank: 11800 },
      { year: 2025, rank: 11900 },
    ],
    placement: { avg: "₹18.2 L", median: "₹15.5 L", highest: "₹62 L", placed: "93%" },
  },
  {
    id: "nit-delhi-cse",
    name: "NIT Delhi",
    branch: "Computer Science",
    city: "Delhi",
    state: "Delhi",
    type: "NIT",
    probability: 58,
    tier: "fair",
    closingRank: 12000,
    why: "Home-state advantage pushes this from a Reach into a Fair chance.",
    cutoffs: [
      { year: 2021, rank: 11500 },
      { year: 2022, rank: 11700 },
      { year: 2023, rank: 11900 },
      { year: 2024, rank: 12000 },
      { year: 2025, rank: 12150 },
    ],
    placement: { avg: "₹16.4 L", median: "₹14.0 L", highest: "₹48 L", placed: "86%" },
  },
  {
    id: "nit-tri-cse",
    name: "NIT Trichy",
    branch: "Computer Science",
    city: "Tiruchirappalli",
    state: "Tamil Nadu",
    type: "NIT",
    probability: 25,
    tier: "reach",
    closingRank: 9800,
    why: "Closing ranks sit well ahead of yours, but round movement can help.",
    cutoffs: [
      { year: 2021, rank: 9500 },
      { year: 2022, rank: 9650 },
      { year: 2023, rank: 9700 },
      { year: 2024, rank: 9800 },
      { year: 2025, rank: 9900 },
    ],
    placement: { avg: "₹19.5 L", median: "₹16.8 L", highest: "₹72 L", placed: "95%" },
  },
  {
    id: "nit-wgl-cse",
    name: "NIT Warangal",
    branch: "Computer Science",
    city: "Warangal",
    state: "Telangana",
    type: "NIT",
    probability: 28,
    tier: "reach",
    closingRank: 10100,
    why: "A stretch, but movement in later JoSAA rounds sometimes opens this seat.",
    cutoffs: [
      { year: 2021, rank: 9800 },
      { year: 2022, rank: 10000 },
      { year: 2023, rank: 10050 },
      { year: 2024, rank: 10100 },
      { year: 2025, rank: 10250 },
    ],
    placement: { avg: "₹19.0 L", median: "₹16.2 L", highest: "₹64 L", placed: "94%" },
  },
];

export const counts = {
  likely: colleges.filter((c) => c.tier === "likely").length,
  fair: colleges.filter((c) => c.tier === "fair").length,
  reach: colleges.filter((c) => c.tier === "reach").length,
};

export const branchOptions = [
  "Computer Science",
  "Electronics and Communication",
  "Information Technology",
  "Mechanical",
  "Electrical",
  "Civil",
  "Chemical",
];

export const stateOptions = [
  "Andhra Pradesh", "Assam", "Bihar", "Chhattisgarh", "Delhi", "Goa", "Gujarat",
  "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh",
  "Maharashtra", "Odisha", "Punjab", "Rajasthan", "Tamil Nadu", "Telangana",
  "Uttar Pradesh", "Uttarakhand", "West Bengal",
];
