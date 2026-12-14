import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

export const createChatSession = () => ({
  async sendMessage(prompt) {
    const response = await ai.models.generateContent({
      model: "gemini-3.1-flash-lite",
      contents: prompt,
    });

    return {
      response: {
        text: () => response.text,
      },
    };
  },
});