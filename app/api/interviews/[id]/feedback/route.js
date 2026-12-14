import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/utils/db";
import { UserAnswer } from "@/utils/schema";
import { eq, asc } from "drizzle-orm";
import { createChatSession } from "@/utils/GeminiAIModal";

// GET /api/interviews/[id]/feedback — fetch all answers+feedback for an interview
export async function GET(request, { params }) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = params;
    if (!id) {
      return NextResponse.json({ error: "Interview ID is required" }, { status: 400 });
    }

    const result = await db
      .select()
      .from(UserAnswer)
      .where(eq(UserAnswer.mockIdRef, id))
      .orderBy(asc(UserAnswer.id));

    if (result.length === 0) {
      return NextResponse.json({
        answers: [],
        overallFeedback: null,
      });
    }

    const interviewData = result.map((answer, index) => ({
      questionNumber: index + 1,
      question: answer.question,
      referenceAnswer: answer.correctAns,
      candidateAnswer: answer.userAns,
      rating: answer.rating,
      questionFeedback: answer.feedback,
    }));

    const overallFeedbackPrompt = `
    You are a senior technical interviewer evaluating a candidate's complete interview performance.

    Below is the candidate's complete interview data:

    ${JSON.stringify(interviewData, null, 2)}

    Analyze the interview as a whole.

    Evaluate:
    1. Overall technical performance
    2. Technical accuracy
    3. Depth of knowledge
    4. Problem-solving ability
    5. Clarity of explanation
    6. Consistency across answers
    7. Strong technical areas
    8. Weak technical areas
    9. Interview readiness

    Create a topic-wise performance analysis based only on topics actually present in the interview questions.

    Provide a practical improvement roadmap for the candidate.

    Return ONLY valid JSON in this exact format:

    {
      "overallScore": 7.5,
      "technicalAccuracy": 7,
      "depthOfKnowledge": 6,
      "problemSolving": 8,
      "clarity": 7,
      "strengths": [
        "Specific strength"
      ],
      "weaknesses": [
        "Specific weakness"
      ],
      "topicWisePerformance": [
        {
          "topic": "Data Structures and Algorithms",
          "score": 8,
          "feedback": "Specific topic feedback"
        }
      ],
      "interviewReadiness": "Moderately Ready",
      "overallFeedback": "Detailed overall interview assessment.",
      "improvementRoadmap": [
        "Specific improvement step 1",
        "Specific improvement step 2",
        "Specific improvement step 3"
      ]
    }

    Use scores from 0 to 10.

    Do not invent topics that were not tested.
    Do not give generic feedback.
    Base the analysis on the candidate's actual answers, question-level ratings, and feedback.
    Be strict and technically accurate.

    Do not include markdown.
    Do not include code fences.
    Do not include any text outside the JSON object.
    `;

    const session = createChatSession();
    const aiResult = await session.sendMessage(overallFeedbackPrompt);

    const responseText = aiResult.response.text();

    const cleanedFeedback = responseText
      .replace(/```json/gi, "")
      .replace(/```/g, "")
      .trim();

    const overallFeedback = JSON.parse(cleanedFeedback);
    
    return NextResponse.json({
      answers: result,
      overallFeedback,
    });
  } catch (error) {
    console.error("[GET /api/interviews/[id]/feedback]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
