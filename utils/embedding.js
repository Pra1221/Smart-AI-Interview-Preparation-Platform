import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

export const generateEmbedding = async (text) => {
  if (!text || typeof text !== "string") {
    throw new Error("Valid text is required to generate embedding");
  }

  const response = await ai.models.embedContent({
    model: "gemini-embedding-001",
    contents: text,
  });

  return response.embeddings[0].values;
};

export const generateEmbeddings = async (chunks) => {
  const embeddings = [];

  for (const chunk of chunks) {
    const embedding = await generateEmbedding(chunk);

    embeddings.push({
      content: chunk,
      embedding,
    });
  }

  return embeddings;
};