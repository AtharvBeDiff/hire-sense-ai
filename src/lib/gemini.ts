import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

export function getModel() {
  return genAI.getGenerativeModel({ model: "gemini-3.5-flash" });
}

export const ANALYSIS_PROMPT = `You are an expert HR analyst and resume evaluator. Analyze the following resume against the provided job description.

**Job Title:** {jobTitle}
**Job Description:** {jobDescription}

**Resume Content:**
{resumeContent}

Return a JSON object with EXACTLY this structure (no markdown, no code fences, pure JSON only):
{
  "name": "Candidate's full name",
  "email": "Candidate's email or empty string",
  "phone": "Candidate's phone or empty string",
  "skills": ["skill1", "skill2", ...],
  "education": ["degree1 - institution", "degree2 - institution"],
  "experience": "Fresher / 1-2 years / 3-5 years / 5+ years / 10+ years",
  "projects": [
    {
      "name": "Project name",
      "description": "Brief description",
      "technologies": ["tech1", "tech2"]
    }
  ],
  "overallScore": 85,
  "skillMatch": 90,
  "experienceMatch": 80,
  "projectMatch": 75,
  "missingSkills": ["missing_skill1", "missing_skill2"],
  "summary": "2-3 sentence summary of the candidate's fit for the role",
  "strengths": ["strength1", "strength2", "strength3"],
  "weaknesses": ["weakness1", "weakness2"]
}

Scoring rules:
- overallScore: weighted average (skills 40%, experience 30%, projects 30%)
- skillMatch: percentage of required skills the candidate has
- experienceMatch: how well their experience level matches the role
- projectMatch: relevance of their projects to the job
- All scores are 0-100
- Be fair and objective in your evaluation`;

export const SUGGESTIONS_PROMPT = `You are a career coach and hiring expert. Based on the following candidate analysis, provide improvement suggestions and interview questions.

**Candidate Analysis:**
{analysisJson}

**Job Title:** {jobTitle}

Return a JSON object with EXACTLY this structure (no markdown, no code fences, pure JSON only):
{
  "resumeImprovements": [
    "Specific improvement suggestion 1",
    "Specific improvement suggestion 2",
    "Specific improvement suggestion 3",
    "Specific improvement suggestion 4",
    "Specific improvement suggestion 5"
  ],
  "interviewQuestions": [
    { "question": "Technical question based on their resume", "category": "Technical" },
    { "question": "Behavioral question", "category": "Behavioral" },
    { "question": "Project-specific question", "category": "Project" },
    { "question": "Situational question", "category": "Situational" },
    { "question": "Role-fit question", "category": "Role Fit" }
  ],
  "atsScore": 78,
  "atsImprovements": [
    "ATS-specific improvement 1",
    "ATS-specific improvement 2",
    "ATS-specific improvement 3"
  ]
}`;
