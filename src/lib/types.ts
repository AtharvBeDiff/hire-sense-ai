export interface CandidateAnalysis {
  id: string;
  fileName: string;
  name: string;
  email: string;
  phone: string;
  skills: string[];
  education: string[];
  experience: string;
  projects: ProjectDetail[];
  overallScore: number;
  skillMatch: number;
  experienceMatch: number;
  projectMatch: number;
  missingSkills: string[];
  summary: string;
  strengths: string[];
  weaknesses: string[];
}

export interface ProjectDetail {
  name: string;
  description: string;
  technologies: string[];
}

export interface SuggestionsResponse {
  resumeImprovements: string[];
  interviewQuestions: InterviewQuestion[];
  atsScore: number;
  atsImprovements: string[];
}

export interface InterviewQuestion {
  question: string;
  category: string;
}

export interface JobDescription {
  title: string;
  description: string;
}

export interface AnalysisState {
  jobDescription: JobDescription | null;
  candidates: CandidateAnalysis[];
  isAnalyzing: boolean;
  progress: number;
  totalFiles: number;
}
