import { GoogleGenAI, Type } from "@google/genai";
import { QuizConfig, QuizQuestion } from "../types";
import { SYSTEM_INSTRUCTION } from "../constants";

// Ideally, this should be in an env variable, but for this demo environment:
// Note: In a real app, never expose API keys on the client side.
const API_KEY = process.env.API_KEY || "";

const ai = new GoogleGenAI({ apiKey: API_KEY });

export const generateQuizQuestions = async (config: QuizConfig): Promise<QuizQuestion[]> => {
  if (!API_KEY) {
    throw new Error("API Key is missing. Please set process.env.API_KEY.");
  }

  const prompt = `
    Generate ${config.questionCount} multiple-choice questions about "${config.category}" at a "${config.difficulty}" difficulty level.
    Ensure the questions are diverse and educational.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              question: { type: Type.STRING },
              options: { 
                type: Type.ARRAY,
                items: { type: Type.STRING }
              },
              correctAnswer: { type: Type.STRING },
              explanation: { type: Type.STRING }
            },
            required: ["question", "options", "correctAnswer", "explanation"]
          }
        }
      }
    });

    const text = response.text;
    if (!text) {
      throw new Error("No data returned from AI");
    }

    return JSON.parse(text) as QuizQuestion[];

  } catch (error) {
    console.error("Gemini API Error:", error);
    throw new Error("Failed to generate quiz. Please try again.");
  }
};