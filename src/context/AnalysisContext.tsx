"use client";

import React, { createContext, useContext, useState, useCallback } from "react";
import type { AnalysisState, CandidateAnalysis, JobDescription } from "@/lib/types";

interface AnalysisContextType extends AnalysisState {
  setJobDescription: (jd: JobDescription) => void;
  addCandidate: (candidate: CandidateAnalysis) => void;
  setCandidates: (candidates: CandidateAnalysis[]) => void;
  setAnalyzing: (analyzing: boolean) => void;
  setProgress: (progress: number, total: number) => void;
  clearAll: () => void;
}

const AnalysisContext = createContext<AnalysisContextType | null>(null);

export function AnalysisProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AnalysisState>({
    jobDescription: null,
    candidates: [],
    isAnalyzing: false,
    progress: 0,
    totalFiles: 0,
  });

  const setJobDescription = useCallback((jd: JobDescription) => {
    setState((prev) => ({ ...prev, jobDescription: jd }));
  }, []);

  const addCandidate = useCallback((candidate: CandidateAnalysis) => {
    setState((prev) => ({
      ...prev,
      candidates: [...prev.candidates, candidate].sort(
        (a, b) => b.overallScore - a.overallScore
      ),
    }));
  }, []);

  const setCandidates = useCallback((candidates: CandidateAnalysis[]) => {
    setState((prev) => ({
      ...prev,
      candidates: [...candidates].sort((a, b) => b.overallScore - a.overallScore),
    }));
  }, []);

  const setAnalyzing = useCallback((analyzing: boolean) => {
    setState((prev) => ({ ...prev, isAnalyzing: analyzing }));
  }, []);

  const setProgress = useCallback((progress: number, total: number) => {
    setState((prev) => ({ ...prev, progress, totalFiles: total }));
  }, []);

  const clearAll = useCallback(() => {
    setState({
      jobDescription: null,
      candidates: [],
      isAnalyzing: false,
      progress: 0,
      totalFiles: 0,
    });
  }, []);

  return (
    <AnalysisContext.Provider
      value={{
        ...state,
        setJobDescription,
        addCandidate,
        setCandidates,
        setAnalyzing,
        setProgress,
        clearAll,
      }}
    >
      {children}
    </AnalysisContext.Provider>
  );
}

export function useAnalysis() {
  const context = useContext(AnalysisContext);
  if (!context) {
    throw new Error("useAnalysis must be used within an AnalysisProvider");
  }
  return context;
}
