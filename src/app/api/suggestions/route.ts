import { NextRequest, NextResponse } from "next/server";
import { getModel, SUGGESTIONS_PROMPT } from "@/lib/gemini";

export async function POST(req: NextRequest) {
  try {
    const { analysis, jobTitle } = await req.json();

    if (!analysis || !jobTitle) {
      return NextResponse.json(
        { error: "Missing required fields: analysis, jobTitle" },
        { status: 400 }
      );
    }

    if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === "your_gemini_api_key_here") {
      return NextResponse.json(
        { error: "Gemini API key not configured." },
        { status: 500 }
      );
    }

    const model = getModel();

    const prompt = SUGGESTIONS_PROMPT
      .replace("{analysisJson}", JSON.stringify(analysis, null, 2))
      .replace("{jobTitle}", jobTitle);

    const result = await model.generateContent(prompt);
    const text = result.response.text();

    let jsonStr = text;
    const jsonMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (jsonMatch) {
      jsonStr = jsonMatch[1].trim();
    }

    const suggestions = JSON.parse(jsonStr);

    return NextResponse.json({
      resumeImprovements: suggestions.resumeImprovements || [],
      interviewQuestions: suggestions.interviewQuestions || [],
      atsScore: Math.min(100, Math.max(0, suggestions.atsScore || 0)),
      atsImprovements: suggestions.atsImprovements || [],
    });
  } catch (err: unknown) {
    console.error("Suggestions error:", err);
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json(
      { error: `Suggestions failed: ${message}` },
      { status: 500 }
    );
  }
}
