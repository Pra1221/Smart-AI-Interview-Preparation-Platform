import { NextResponse } from "next/server";
import { auth, currentUser } from "@clerk/nextjs/server";
import { db } from "@/utils/db";
import { MockInterview } from "@/utils/schema";
import { createChatSession } from "@/utils/GeminiAIModal";
import { rateLimit } from "@/utils/rateLimit";
import { v4 as uuidv4 } from "uuid";
import { retrieveResumeContext } from "@/utils/resumeRetriever";

// POST /api/interviews — generate questions via Gemini and save interview
export async function POST(request) {
  try {
    const { userId } = await auth();
    const user = await currentUser();
    if (!userId || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Rate limit: 5 new interviews per minute per user
    const rl = rateLimit(`create-interview:${userId}`, { limit: 5, windowMs: 60_000 });
    if (!rl.success) {
      return NextResponse.json(
        { error: "Too many requests. Please wait before creating another interview." },
        { status: 429, headers: { "Retry-After": String(Math.ceil((rl.resetAt - Date.now()) / 1000)) } }
      );
    }

    const body = await request.json();

    const {
      jobPosition,
      jobDesc,
      jobExperience,
      resumeText,
      candidateProfile,
    } = body;

    // Validate
    if (!jobPosition?.trim() || !jobDesc?.trim() || !jobExperience?.trim()) {
      return NextResponse.json({ error: "All fields are required" }, { status: 400 });
    }
    const expNum = parseInt(jobExperience);
    if (isNaN(expNum) || expNum < 0 || expNum > 50) {
      return NextResponse.json(
        { error: "Years of experience must be between 0 and 50" },
        { status: 400 }
      );
    }

    // Sanitize
    const sanitize = (str) =>
      str.replace(/[<>{}]/g, "").trim().substring(0, 500);
    const position = sanitize(jobPosition);
    const description = sanitize(jobDesc);
    const experience = sanitize(jobExperience);

    const ragQuery = `
    Job Position: ${position}
    Job Description: ${description}
    Required interview skills, technical knowledge, projects, and relevant candidate experience
    `;

    const retrievedResumeContext = await retrieveResumeContext(
      user.primaryEmailAddress?.emailAddress ?? "",
      ragQuery,
      4
    );

    console.log("========== RAG RETRIEVED CONTEXT ==========");
    console.log(retrievedResumeContext);
    console.log("===========================================");

    // Generate questions with Gemini
    const prompt = `
    You are an expert interviewer conducting a structured professional interview.

    Candidate Information:
    Job Position: ${position}
    Job Description / Required Skills: ${description}
    Years of Experience: ${experience}

    Candidate Resume Profile:
    ${JSON.stringify(candidateProfile || {})}

    Retrieved Resume Context from RAG:
    ${retrievedResumeContext || "No relevant resume context available"}

    Generate exactly 10 interview questions with detailed reference answers.

    First, internally analyze the job position and job description and determine the interview domain.

    If the role is related to Software Engineering, Software Development, Computer Science,
    Backend Development, Frontend Development, Full Stack Development, or a general technical SDE role,
    generate a structured technical interview covering:

    1. Data Structures and Algorithms
    2. SQL
    3. Database Management Systems (DBMS)
    4. Computer Networks
    5. Object-Oriented Programming (OOP)
    6. Operating Systems
    7. System Design
    8. Candidate Project
    9. Candidate Project
    10. Resume-based technical or problem-solving question

    For candidate project questions:
    - Analyze only projects actually present in the candidate's resume.
    - Ask technical questions about technologies, algorithms, architecture, models, or design decisions used in those projects.
    - If a Deep Learning or Machine Learning project exists, ask a relevant technical question about it.
    - If a Web Development, distributed system, networking, or software project exists, ask a relevant technical question about it.

    Otherwise, if the job role belongs to another domain:
    - Determine the most important skills, concepts, responsibilities, and knowledge areas for that specific job.
    - Generate 10 interview questions relevant to that role and job description.
    - Use the candidate's resume to personalize appropriate questions.
    - Include project, experience, education, or skill-based questions only when supported by the resume.
    - Choose the interview topics dynamically based on the actual role.
    - Do not force Data Structures, SQL, DBMS, Computer Networks, OOP, Operating Systems, or System Design unless they are relevant to the role.

    General rules:
    - Do not invent projects, technologies, programming languages, internships, work experience, or achievements.
    - Do not assume a resume contains a particular section or detail.
    - If resume information is missing, generate a role-relevant general question instead.
    - Questions should resemble realistic placement or professional interview questions.
    - Match the difficulty to the candidate's years of experience.
    - Avoid repeating the same concept in multiple questions.

    Return ONLY a valid JSON array in this exact format:

    [
      {
        "Question": "Interview question here?",
        "Answer": "Detailed reference answer here."
      }
    ]

    Do not include markdown.
    Do not include code fences.
    Do not include notes.
    Do not include explanations outside the JSON array.
    `;
    const session = createChatSession();
    const aiResult = await session.sendMessage(prompt);
    let responseText = aiResult.response.text();

    // Clean and validate JSON
    const cleanedResponse = responseText
      .replace(/```json/gi, "")
      .replace(/```/g, "")
      .replace(/^\s*[\r\n]/gm, "")
      .trim();

    let parsedQuestions;
    try {
      parsedQuestions = JSON.parse(cleanedResponse);
    } catch {
      return NextResponse.json(
        { error: "Failed to parse AI response. Please try again." },
        { status: 502 }
      );
    }

    if (!Array.isArray(parsedQuestions) || parsedQuestions.length === 0) {
      return NextResponse.json(
        { error: "Invalid AI response format. Please try again." },
        { status: 502 }
      );
    }

    for (const item of parsedQuestions) {
      if (!item.Question || !item.Answer) {
        return NextResponse.json(
          { error: "Invalid question format from AI. Please try again." },
          { status: 502 }
        );
      }
    }

    // Save to DB
    const userEmail = user.primaryEmailAddress?.emailAddress ?? "";
    const mockId = uuidv4();
    const createdAt = new Date().toISOString().split("T")[0];

    await db.insert(MockInterview).values({
      mockId,
      jsonMockResp: cleanedResponse,

      jobPosition: position,
      jobDesc: description,
      jobExperience: experience,

      resumeText,
      candidateProfile,

      createdBy: userEmail,
      createdAt,
    });

    return NextResponse.json({ mockId }, { status: 201 });
  } catch (error) {
    console.error("[POST /api/interviews]", error);
    return NextResponse.json(
      { error: "Failed to create interview. Please try again." },
      { status: 500 }
    );
  }
}
