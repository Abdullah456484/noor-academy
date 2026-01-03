import { Category, Difficulty } from "./types";

export const APP_NAME = "Noor Academy";
export const APP_VERSION = "1.0.0";

export const CATEGORIES = [
  { id: Category.QURAN, label: "Quran", description: "Verses, meanings, and revelations", icon: "Book" },
  { id: Category.SEERAH, label: "Seerah", description: "Life of Prophet Muhammad (ﷺ)", icon: "Users" },
  { id: Category.FIQH, label: "Fiqh", description: "Islamic jurisprudence and rulings", icon: "Scale" },
  { id: Category.HISTORY, label: "History", description: "Golden Age and civilizations", icon: "Landmark" },
  { id: Category.GENERAL, label: "General", description: "General Islamic knowledge", icon: "Globe" },
];

export const DIFFICULTIES = [
  { id: Difficulty.BEGINNER, label: "Beginner", color: "bg-green-100 text-green-800" },
  { id: Difficulty.INTERMEDIATE, label: "Intermediate", color: "bg-yellow-100 text-yellow-800" },
  { id: Difficulty.ADVANCED, label: "Advanced", color: "bg-red-100 text-red-800" },
];

export const SYSTEM_INSTRUCTION = `
You are a knowledgeable and strict Islamic scholar AI assistant for "Noor Academy".
Generate authentic Islamic multiple-choice questions strictly based on the Quran, authentic Hadith (Sahih Bukhari, Muslim, etc.), and well-known Islamic history.
Do NOT generate controversial, sectarian, or unauthenticated rulings.
Ensure neutrality and respect.
Each question must include 4 options, one correct answer, and a short explanation citing the source if possible.
Return the response strictly as a JSON array of objects.
`;