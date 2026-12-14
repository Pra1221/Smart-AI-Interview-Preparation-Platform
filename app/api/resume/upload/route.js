import { NextResponse } from "next/server";
import { extractResumeText } from "@/utils/pdfParser";
import { createChatSession } from "@/utils/GeminiAIModal";
import { RESUME_PROFILE_PROMPT } from "@/utils/resumeProfilePrompt";
import { chunkResumeText } from "@/utils/resumeChunker";
import { generateEmbeddings } from "@/utils/embedding";
import { db } from "@/utils/db";
import { ResumeChunk } from "@/utils/schema";
import { currentUser } from "@clerk/nextjs/server";
import { eq } from "drizzle-orm";

export async function POST(request) {
  try {
    const formData = await request.formData();

    const file = formData.get("resume");

    if (!file) {
      return NextResponse.json(
        { error: "No file uploaded" },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const pdfData = await extractResumeText(buffer);

    const user = await currentUser();

    if (!user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const userEmail = user.primaryEmailAddress?.emailAddress;

    if (!userEmail) {
      return NextResponse.json(
        { error: "User email not found" },
        { status: 400 }
      );
    }

    await db
      .delete(ResumeChunk)
      .where(eq(ResumeChunk.userEmail, userEmail));

    const resumeChunks = chunkResumeText(pdfData);

    const embeddedChunks = await generateEmbeddings(resumeChunks);

    for (const chunk of embeddedChunks) {
      await db.insert(ResumeChunk).values({
        userEmail,
        content: chunk.content,
        embedding: JSON.stringify(chunk.embedding),
        createdAt: new Date().toISOString(),
      });
    }

    console.log("RAG CHUNKS STORED:", embeddedChunks.length);

    const chatSession = createChatSession();

    const result = await chatSession.sendMessage(
    RESUME_PROFILE_PROMPT + pdfData
    );

    const candidateProfile = result.response.text();

    console.log("========== CANDIDATE PROFILE ==========");
    console.log(candidateProfile);
    console.log("=======================================");

    console.log("========== RESUME TEXT ==========");
    console.log(pdfData);
    console.log("=================================");

    return NextResponse.json({
      message: "PDF parsed successfully",
      resumeText: pdfData,
      candidateProfile: candidateProfile,
    });

  } catch (error) {
        console.error("UPLOAD ERROR:");
        console.error(error);

        return NextResponse.json(
            {
            error: error.message,
            stack: error.stack,
            },
            { status: 500 }
        );
    }
}