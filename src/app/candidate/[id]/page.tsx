"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAnalysis } from "@/context/AnalysisContext";
import type { SuggestionsResponse } from "@/lib/types";
import styles from "./candidate.module.css";

export default function CandidatePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { candidates, jobDescription } = useAnalysis();
  
  const [suggestions, setSuggestions] = useState<SuggestionsResponse | null>(null);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  const [suggestionsError, setSuggestionsError] = useState("");

  const candidate = candidates.find((c) => c.id === id);

  useEffect(() => {
    if (!candidate) {
      router.push("/results");
      return;
    }
  }, [candidate, router]);

  const loadSuggestions = async () => {
    if (!candidate || !jobDescription) return;
    setLoadingSuggestions(true);
    setSuggestionsError("");
    try {
      const res = await fetch("/api/suggestions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          analysis: candidate,
          jobTitle: jobDescription.title,
        }),
      });
      if (!res.ok) throw new Error("Failed to load AI suggestions");
      const data = await res.json();
      setSuggestions(data);
    } catch (err: any) {
      setSuggestionsError(err.message);
    } finally {
      setLoadingSuggestions(false);
    }
  };

  if (!candidate) {
    return (
      <div className={styles.errorState}>
        <h2>Candidate not found</h2>
        <Link href="/results" className="btn-secondary" style={{ marginTop: "1rem" }}>
          Return to Results
        </Link>
      </div>
    );
  }

  const getScoreColor = (score: number) => {
    if (score >= 85) return "var(--score-excellent)";
    if (score >= 70) return "var(--score-good)";
    if (score >= 50) return "var(--score-average)";
    return "var(--score-poor)";
  };

  return (
    <div className={styles.page}>
      <Link href="/results" className={styles.backLink}>
        ← Back to Rankings
      </Link>

      <div className={styles.header}>
        <div>
          <h1 className={styles.candidateName}>{candidate.name}</h1>
          <div className={styles.contactInfo}>
            {candidate.email && (
              <span className={styles.contactItem}>✉️ {candidate.email}</span>
            )}
            {candidate.phone && (
              <span className={styles.contactItem}>📞 {candidate.phone}</span>
            )}
            <span className={styles.contactItem}>📄 {candidate.fileName}</span>
          </div>
        </div>

        <div className={styles.overallScoreBox}>
          <span className={styles.scoreLabel}>Overall Match</span>
          <div
            className={styles.scoreValue}
            style={{ color: getScoreColor(candidate.overallScore) }}
          >
            {candidate.overallScore}%
          </div>
        </div>
      </div>

      <div className={styles.grid}>
        {/* Main Column */}
        <div className={styles.mainCol}>
          <div className={`glass-card ${styles.section} ${styles.summaryBox}`}>
            {candidate.summary}
          </div>

          <div className={styles.section}>
            <h2 className={styles.sectionTitle}>💪 Extracted Skills</h2>
            <div className={styles.skillsList}>
              {candidate.skills.map((s) => (
                <span key={s} className={styles.skillPill}>
                  {s}
                </span>
              ))}
              {candidate.skills.length === 0 && (
                <span className={styles.skillPill}>No specific technical skills extracted</span>
              )}
            </div>
          </div>

          <div className={styles.section}>
            <h2 className={styles.sectionTitle}>⚠️ Missing Required Skills</h2>
            <div className={styles.skillsList}>
              {candidate.missingSkills.length > 0 ? (
                candidate.missingSkills.map((s) => (
                  <span key={s} className={styles.missingSkillPill}>
                    {s}
                  </span>
                ))
              ) : (
                <span className={styles.skillPill} style={{ color: "var(--score-excellent)", borderColor: "var(--score-excellent)" }}>
                  None! Candidate matches all major required skills.
                </span>
              )}
            </div>
          </div>

          <div className={styles.section}>
            <h2 className={styles.sectionTitle}>🚀 Projects</h2>
            {candidate.projects.length > 0 ? (
              <div className={styles.projectList}>
                {candidate.projects.map((p, i) => (
                  <div key={i} className={styles.projectCard}>
                    <h3 className={styles.projectName}>{p.name}</h3>
                    <p className={styles.projectDesc}>{p.description}</p>
                    <div className={styles.techList}>
                      {p.technologies.map((t) => (
                        <span key={t} className={styles.techItem}>
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className={styles.contactInfo}>No significant projects listed.</p>
            )}
          </div>
          
          <div className={styles.section}>
             <h2 className={styles.sectionTitle}>🎓 Education</h2>
             <ul className={styles.ulList}>
               {candidate.education.map((edu, i) => (
                 <li key={i}><span className={styles.proIcon}>•</span> {edu}</li>
               ))}
               {candidate.education.length === 0 && <li>No education listed</li>}
             </ul>
          </div>

        </div>

        {/* Sidebar */}
        <div className={styles.sideCol}>
          <div className={`glass-card ${styles.section}`} style={{ padding: "var(--spacing-lg)" }}>
            <h2 className={styles.sectionTitle}>📊 Score Breakdown</h2>
            <div className={styles.breakdownList}>
              <div className={styles.breakdownItem}>
                <div className={styles.bdHeader}>
                  <span>Skills</span>
                  <span style={{ color: getScoreColor(candidate.skillMatch) }}>
                    {candidate.skillMatch}%
                  </span>
                </div>
                <div className={styles.bdBar}>
                  <div
                    className={styles.bdFill}
                    style={{
                      width: `${candidate.skillMatch}%`,
                      backgroundColor: getScoreColor(candidate.skillMatch),
                    }}
                  />
                </div>
              </div>
              <div className={styles.breakdownItem}>
                <div className={styles.bdHeader}>
                  <span>Experience ({candidate.experience})</span>
                  <span style={{ color: getScoreColor(candidate.experienceMatch) }}>
                    {candidate.experienceMatch}%
                  </span>
                </div>
                <div className={styles.bdBar}>
                  <div
                    className={styles.bdFill}
                    style={{
                      width: `${candidate.experienceMatch}%`,
                      backgroundColor: getScoreColor(candidate.experienceMatch),
                    }}
                  />
                </div>
              </div>
              <div className={styles.breakdownItem}>
                <div className={styles.bdHeader}>
                  <span>Projects</span>
                  <span style={{ color: getScoreColor(candidate.projectMatch) }}>
                    {candidate.projectMatch}%
                  </span>
                </div>
                <div className={styles.bdBar}>
                  <div
                    className={styles.bdFill}
                    style={{
                      width: `${candidate.projectMatch}%`,
                      backgroundColor: getScoreColor(candidate.projectMatch),
                    }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className={`glass-card ${styles.section}`} style={{ padding: "var(--spacing-lg)" }}>
            <h2 className={styles.sectionTitle}>✅ Key Strengths</h2>
            <ul className={styles.ulList}>
              {candidate.strengths.map((s, i) => (
                <li key={i}>
                  <span className={styles.proIcon}>+</span>
                  {s}
                </li>
              ))}
              {candidate.strengths.length === 0 && <li>None identified</li>}
            </ul>
          </div>

          <div className={`glass-card ${styles.section}`} style={{ padding: "var(--spacing-lg)" }}>
            <h2 className={styles.sectionTitle}>❌ Weaknesses / Risks</h2>
            <ul className={styles.ulList}>
              {candidate.weaknesses.map((w, i) => (
                <li key={i}>
                  <span className={styles.conIcon}>-</span>
                  {w}
                </li>
              ))}
              {candidate.weaknesses.length === 0 && <li>None identified</li>}
            </ul>
          </div>

          <div className={`glass-card ${styles.section}`} style={{ padding: "var(--spacing-lg)", border: "1px solid var(--accent-subtle)" }}>
            <h2 className={styles.sectionTitle}>🤖 AI Interview & Feedback</h2>
            
            {!suggestions && !loadingSuggestions && (
              <div style={{ textAlign: "center", marginTop: "1rem" }}>
                <p style={{ fontSize: "var(--font-size-sm)", color: "var(--text-secondary)", marginBottom: "1rem" }}>
                  Generate tailored interview questions and resume improvement feedback for this candidate.
                </p>
                <button className="btn-secondary" onClick={loadSuggestions} style={{ width: "100%" }}>
                  Generate AI Insights
                </button>
                {suggestionsError && <p className={styles.errorState} style={{padding: 0, marginTop: "10px", color: "var(--score-poor)"}}>{suggestionsError}</p>}
              </div>
            )}

            {loadingSuggestions && (
              <div className={styles.suggestionsLoader}>
                <div className={styles.badgeDot} style={{ margin: "0 auto 10px" }} />
                Generating AI Insights...
              </div>
            )}

            {suggestions && (
              <div style={{ marginTop: "1rem" }}>
                <h3 style={{ fontSize: "var(--font-size-sm)", marginBottom: "var(--spacing-sm)" }}>Suggested Interview Questions:</h3>
                <div className={styles.qaList}>
                  {suggestions.interviewQuestions.map((q, i) => (
                    <div key={i} className={styles.qaItem}>
                      <span className={styles.qaCategory}>{q.category}</span>
                      <p className={styles.qaQuestion}>{q.question}</p>
                    </div>
                  ))}
                </div>

                <h3 style={{ fontSize: "var(--font-size-sm)", marginTop: "var(--spacing-lg)", marginBottom: "var(--spacing-sm)" }}>Resume Improvements:</h3>
                <ul className={styles.ulList}>
                  {suggestions.resumeImprovements.map((imp, i) => (
                    <li key={i}><span className={styles.proIcon}>›</span> {imp}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
