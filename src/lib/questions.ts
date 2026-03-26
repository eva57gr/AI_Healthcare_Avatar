export interface Treatment {
  id: string;
  name: string;
  description: string;
  icon: string;
}

export interface QuestionItem {
  id: string;
  text: string;
  category: "general" | "treatment-specific";
  treatmentIds: string[];
}

export const TREATMENTS: Treatment[] = [
  {
    id: "dysport",
    name: "Dysport",
    description: "Neurotoxin injection for wrinkle reduction",
    icon: "💉",
  },
  {
    id: "ablative-laser",
    name: "Ablative Laser",
    description: "Laser skin resurfacing treatment",
    icon: "✨",
  },
  {
    id: "cryofacial",
    name: "CryoFacial",
    description: "Cold therapy facial treatment",
    icon: "❄️",
  },
  {
    id: "stem-cell",
    name: "Stem Cell Therapy",
    description: "Regenerative stem cell treatment",
    icon: "🧬",
  },
];

const GENERAL_QUESTIONS: QuestionItem[] = [
  {
    id: "g1",
    text: "What's your first and last name?",
    category: "general",
    treatmentIds: [],
  },
  {
    id: "g2",
    text: "What's your date of birth?",
    category: "general",
    treatmentIds: [],
  },
  {
    id: "g3",
    text: "Have you had this treatment before?",
    category: "general",
    treatmentIds: [],
  },
  {
    id: "g4",
    text: "Do you have any allergies or bad reactions to medications or treatments?",
    category: "general",
    treatmentIds: [],
  },
  {
    id: "g5",
    text: "Are you taking any medications right now?",
    category: "general",
    treatmentIds: [],
  },
  {
    id: "g6",
    text: "Do you have any medical conditions or past surgeries?",
    category: "general",
    treatmentIds: [],
  },
  {
    id: "g7",
    text: "Are you pregnant or breastfeeding?",
    category: "general",
    treatmentIds: [],
  },
  {
    id: "g8",
    text: "Do you have any new or serious health concerns you haven't talked to a doctor about yet?",
    category: "general",
    treatmentIds: [],
  },
];

const DYSPORT_QUESTIONS: QuestionItem[] = [
  {
    id: "d1",
    text: "Do you have any skin issues right now, like infections, cold sores, cuts, rashes, sunburn, or irritation?",
    category: "treatment-specific",
    treatmentIds: ["dysport"],
  },
  {
    id: "d2",
    text: "Do you have any suspicious moles, lesions, or skin cancer in the area being treated, or anywhere on your body?",
    category: "treatment-specific",
    treatmentIds: ["dysport"],
  },
  {
    id: "d3",
    text: "Do you have any neuromuscular conditions, like Guillain-Barré, Myasthenia Gravis, Bell's Palsy, or ALS?",
    category: "treatment-specific",
    treatmentIds: ["dysport"],
  },
  {
    id: "d4",
    text: "Are you allergic to casein, which is milk protein?",
    category: "treatment-specific",
    treatmentIds: ["dysport"],
  },
  {
    id: "d5",
    text: "Do you have any uncontrolled heart conditions, like high blood pressure?",
    category: "treatment-specific",
    treatmentIds: ["dysport"],
  },
  {
    id: "d6",
    text: "Are you currently going through chemotherapy or radiation?",
    category: "treatment-specific",
    treatmentIds: ["dysport"],
  },
];

const ABLATIVE_LASER_QUESTIONS: QuestionItem[] = [
  {
    id: "al1",
    text: "Have you taken Accutane, also known as isotretinoin, in the past 6 months?",
    category: "treatment-specific",
    treatmentIds: ["ablative-laser"],
  },
  {
    id: "al2",
    text: "Do you have any skin issues right now, like infections, cold sores, cuts, rashes, sunburn, irritation, psoriasis, or eczema in the treatment area?",
    category: "treatment-specific",
    treatmentIds: ["ablative-laser"],
  },
  {
    id: "al3",
    text: "Do you have any suspicious moles, lesions, or skin cancer anywhere on your body?",
    category: "treatment-specific",
    treatmentIds: ["ablative-laser"],
  },
  {
    id: "al4",
    text: "Do you tend to get keloid scars from minor skin injuries, or have any conditions that affect healing?",
    category: "treatment-specific",
    treatmentIds: ["ablative-laser"],
  },
  {
    id: "al5",
    text: "Have you used self-tanner or had sun exposure in the treatment area in the past 4 weeks?",
    category: "treatment-specific",
    treatmentIds: ["ablative-laser"],
  },
  {
    id: "al6",
    text: "Have you taken any medications recently that make your skin sensitive to light, such as antibiotics or steroids?",
    category: "treatment-specific",
    treatmentIds: ["ablative-laser"],
  },
  {
    id: "al7",
    text: "Are you taking any medications that suppress your immune system, or do you have a weakened immune system?",
    category: "treatment-specific",
    treatmentIds: ["ablative-laser"],
  },
  {
    id: "al8",
    text: "Have you had Botox or similar injections in the area in the past week, or fillers in the past 2 weeks?",
    category: "treatment-specific",
    treatmentIds: ["ablative-laser"],
  },
  {
    id: "al9",
    text: "Do you have any bleeding or blood clotting disorders, or taken blood thinners in the past week?",
    category: "treatment-specific",
    treatmentIds: ["ablative-laser"],
  },
  {
    id: "al10",
    text: "Are you currently going through chemotherapy or radiation?",
    category: "treatment-specific",
    treatmentIds: ["ablative-laser"],
  },
  {
    id: "al11",
    text: "Do you have vitiligo?",
    category: "treatment-specific",
    treatmentIds: ["ablative-laser"],
  },
  {
    id: "al12",
    text: "Do you have any tattoos or permanent makeup in the treatment area?",
    category: "treatment-specific",
    treatmentIds: ["ablative-laser"],
  },
  {
    id: "al13",
    text: "How would you describe your skin tone? For example, olive, brown, or dark?",
    category: "treatment-specific",
    treatmentIds: ["ablative-laser"],
  },
];

const CRYOFACIAL_QUESTIONS: QuestionItem[] = [
  {
    id: "cf1",
    text: "Do you have any conditions that make you sensitive to cold, such as cold urticaria, Raynaud's, chilblains, or bad reactions to cold?",
    category: "treatment-specific",
    treatmentIds: ["cryofacial"],
  },
  {
    id: "cf2",
    text: "Do you have poor circulation or any blood disorders related to cold?",
    category: "treatment-specific",
    treatmentIds: ["cryofacial"],
  },
  {
    id: "cf3",
    text: "Have you had Botox in the past 30 days, or fillers, PDO threads, or similar treatments in the area in the past 90 days?",
    category: "treatment-specific",
    treatmentIds: ["cryofacial"],
  },
  {
    id: "cf4",
    text: "Do you have any skin issues in the treatment area, like infections, cold sores, cuts, rashes, sunburn, irritation, psoriasis, or eczema?",
    category: "treatment-specific",
    treatmentIds: ["cryofacial"],
  },
  {
    id: "cf5",
    text: "Do you have any metal, silicone, or piercings in the treatment area, not including deep implants in bone?",
    category: "treatment-specific",
    treatmentIds: ["cryofacial"],
  },
  {
    id: "cf6",
    text: "Do you have nerve-related issues in the area, like numbness or diabetic neuropathy?",
    category: "treatment-specific",
    treatmentIds: ["cryofacial"],
  },
  {
    id: "cf7",
    text: "Do you have uncontrolled diabetes or any endocrine disorders?",
    category: "treatment-specific",
    treatmentIds: ["cryofacial"],
  },
  {
    id: "cf8",
    text: "Are you allergic or sensitive to propylene glycol?",
    category: "treatment-specific",
    treatmentIds: ["cryofacial"],
  },
  {
    id: "cf9",
    text: "Do you have vitiligo?",
    category: "treatment-specific",
    treatmentIds: ["cryofacial"],
  },
];

const STEM_CELL_QUESTIONS: QuestionItem[] = [
  {
    id: "sc1",
    text: "Do you currently have kidney stones or any kidney or urinary issues?",
    category: "treatment-specific",
    treatmentIds: ["stem-cell"],
  },
  {
    id: "sc2",
    text: "Are you currently going through chemotherapy or radiation, or have a history of cancer?",
    category: "treatment-specific",
    treatmentIds: ["stem-cell"],
  },
  {
    id: "sc3",
    text: "Do you have any uncontrolled heart conditions, like high blood pressure?",
    category: "treatment-specific",
    treatmentIds: ["stem-cell"],
  },
  {
    id: "sc4",
    text: "Do you have any serious liver problems?",
    category: "treatment-specific",
    treatmentIds: ["stem-cell"],
  },
  {
    id: "sc5",
    text: "Do you currently have fluid in your lungs, like pulmonary edema?",
    category: "treatment-specific",
    treatmentIds: ["stem-cell"],
  },
  {
    id: "sc6",
    text: "Do you have a weakened immune system?",
    category: "treatment-specific",
    treatmentIds: ["stem-cell"],
  },
];

const ALL_TREATMENT_QUESTIONS = [
  ...DYSPORT_QUESTIONS,
  ...ABLATIVE_LASER_QUESTIONS,
  ...CRYOFACIAL_QUESTIONS,
  ...STEM_CELL_QUESTIONS,
];

function normalizeQuestion(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function buildQuestionSet(selectedTreatmentIds: string[]): QuestionItem[] {
  const questions: QuestionItem[] = [...GENERAL_QUESTIONS];
  const seenNormalized = new Set(questions.map((q) => normalizeQuestion(q.text)));

  const relevantTreatmentQuestions = ALL_TREATMENT_QUESTIONS.filter((q) =>
    q.treatmentIds.some((tid) => selectedTreatmentIds.includes(tid))
  );

  for (const q of relevantTreatmentQuestions) {
    const normalized = normalizeQuestion(q.text);
    if (!seenNormalized.has(normalized)) {
      seenNormalized.add(normalized);
      questions.push(q);
    }
  }

  return questions;
}

export const INITIAL_GREETING = `Good afternoon! Thank you so much for being here today. My name is Laura, and I'll be helping you with your intake process. I'm going to ask you a series of questions to help gather important health information. These questions are part of a routine screening process and are not intended to diagnose or treat any condition. Your answers will be securely collected and shared with a licensed healthcare provider, who will review your information and determine whether you are safe and eligible for treatment. Please answer each question as accurately and honestly as possible. If you're unsure about any question, do your best to answer or let us know. This process is simply to ensure your safety and provide the best possible care. Let's get started!`;

export const CLOSING_MESSAGE = `Thank you so much for answering all of those questions. Your responses have been collected and recorded. Please wait while we connect you with a provider who will go over your information and determine your eligibility for treatment. Thank you for your patience, and have a wonderful day!`;
