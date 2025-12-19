
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const getCharacterLore = async (charName: string) => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Write a short, cryptic, poetic lore snippet (max 30 words) for a character named "${charName}" in the style of the game Reverse: 1999. Use themes of time, mysticism, and the 20th century.`,
    });
    return response.text;
  } catch (error) {
    console.error("Gemini Error:", error);
    return "The threads of time remain tangled...";
  }
};
