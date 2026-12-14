import { db } from "@/utils/db";
import { ResumeChunk } from "@/utils/schema";
import { generateEmbedding } from "@/utils/embedding";
import { eq } from "drizzle-orm";

const cosineSimilarity = (vectorA, vectorB) => {
  if (
    !Array.isArray(vectorA) ||
    !Array.isArray(vectorB) ||
    vectorA.length !== vectorB.length
  ) {
    return 0;
  }

  let dotProduct = 0;
  let magnitudeA = 0;
  let magnitudeB = 0;

  for (let i = 0; i < vectorA.length; i++) {
    dotProduct += vectorA[i] * vectorB[i];
    magnitudeA += vectorA[i] * vectorA[i];
    magnitudeB += vectorB[i] * vectorB[i];
  }

  if (magnitudeA === 0 || magnitudeB === 0) {
    return 0;
  }

  return (
    dotProduct /
    (Math.sqrt(magnitudeA) * Math.sqrt(magnitudeB))
  );
};

export const retrieveResumeContext = async (
  userEmail,
  query,
  topK = 4
) => {
  const queryEmbedding = await generateEmbedding(query);

  const resumeChunks = await db
    .select()
    .from(ResumeChunk)
    .where(eq(ResumeChunk.userEmail, userEmail));

  const rankedChunks = resumeChunks
    .map((chunk) => {
      const chunkEmbedding = JSON.parse(chunk.embedding);

      return {
        content: chunk.content,
        similarity: cosineSimilarity(
          queryEmbedding,
          chunkEmbedding
        ),
      };
    })
    .sort((a, b) => b.similarity - a.similarity)
    .slice(0, topK);

  return rankedChunks
    .map((chunk) => chunk.content)
    .join("\n\n");
};