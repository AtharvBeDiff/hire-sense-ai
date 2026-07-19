import { NextRequest, NextResponse } from "next/server";
import { getModel, ANALYSIS_PROMPT } from "@/lib/gemini";
import { v4 } from "crypto";

function generateId(): string {
  return Math.random().toString(36).substring(2, 15) + Date.now().toString(36);
}

export async function POST(req: NextRequest) {
  try {
    const { jobTitle, jobDescription, fileBase64, mimeType, fileName } =
      await req.json();

    if (!jobTitle || !jobDescription || !fileBase64) {
      return NextResponse.json(
        { error: "Missing required fields: jobTitle, jobDescription, fileBase64" },
        { status: 400 }
      );
    }

    if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === "your_gemini_api_key_here") {
      return NextResponse.json(
        { error: "Gemini API key not configured. Set GEMINI_API_KEY in .env.local" },
        { status: 500 }
      );
    }

    const model = getModel();

    // Build the prompt
    const prompt = ANALYSIS_PROMPT
      .replace("{jobTitle}", jobTitle)
      .replace("{jobDescription}", jobDescription)
      .replace("{resumeContent}", "[Attached as file]");

    // Send resume as inline data to Gemini
    const result = await model.generateContent([
      {
        inlineData: {
          mimeType: mimeType || "application/pdf",
          data: fileBase64,
        },
      },
      { text: prompt },
    ]);

    const response = result.response;
    const text = response.text();

    // Extract JSON from response (handle potential markdown fences)
    let jsonStr = text;
    const jsonMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (jsonMatch) {
      jsonStr = jsonMatch[1].trim();
    }

    const analysis = JSON.parse(jsonStr);

    // Return structured candidate analysis
    return NextResponse.json({
      id: generateId(),
      fileName: fileName || "unknown.pdf",
      name: analysis.name || "Unknown Candidate",
      email: analysis.email || "",
      phone: analysis.phone || "",
      skills: analysis.skills || [],
      education: analysis.education || [],
      experience: analysis.experience || "Unknown",
      projects: analysis.projects || [],
      overallScore: Math.min(100, Math.max(0, analysis.overallScore || 0)),
      skillMatch: Math.min(100, Math.max(0, analysis.skillMatch || 0)),
      experienceMatch: Math.min(100, Math.max(0, analysis.experienceMatch || 0)),
      projectMatch: Math.min(100, Math.max(0, analysis.projectMatch || 0)),
      missingSkills: analysis.missingSkills || [],
      summary: analysis.summary || "",
      strengths: analysis.strengths || [],
      weaknesses: analysis.weaknesses || [],
    });
  } catch (err: unknown) {
    console.error("Analysis error:", err);
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: `Analysis failed: ${message}` }, { status: 500 });
  }
}
