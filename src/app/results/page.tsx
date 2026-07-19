"use client";

import Link from "next/link";
import { useAnalysis } from "@/context/AnalysisContext";
import styles from "./results.module.css";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function ResultsPage() {
  const { candidates, jobDescription } = useAnalysis();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (candidates.length === 0) {
      // Small delay to prevent hydration mismatch before redirect
      const t = setTimeout(() => router.push("/analyze"), 100);
      return () => clearTimeout(t);
    }
  }, [candidates.length, router]);

  if (!mounted || candidates.length === 0) {
    return (
      <div className={styles.page}>
        <div className={`glass-card ${styles.emptyState}`}>
          <span className={styles.emptyIcon}>📊</span>
          <h2 className={styles.emptyTitle}>No Results Yet</h2>
          <p className={styles.emptyText}>Upload resumes and a job description to see rankings.</p>
          <Link href="/analyze" className="btn-primary">
            <span>Start Analysis →</span>
          </Link>
        </div>
      </div>
    );
  }

  const avgScore = Math.round(
    candidates.reduce((sum, c) => sum + c.overallScore, 0) / candidates.length
  );
  const topCandidate = candidates[0];

  const getScoreColor = (score: number) => {
    if (score >= 85) return "var(--score-excellent)";
    if (score >= 70) return "var(--score-good)";
    if (score >= 50) return "var(--score-average)";
    return "var(--score-poor)";
  };

  const getRankClass = (index: number) => {
    if (index === 0) return styles.rank1;
    if (index === 1) return styles.rank2;
    if (index === 2) return styles.rank3;
    return "";
  };

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Candidate Rankings</h1>
          <p className={styles.subtitle}>
            Showing results for <span className={styles.jobTitle}>{jobDescription?.title || "Unknown Role"}</span>
          </p>
        </div>
        <Link href="/analyze" className="btn-secondary">
          Analyze More Resumes
        </Link>
      </div>

      <div className={styles.statsGrid}>
        <div className={`glass-card ${styles.statCard}`}>
          <span className={styles.statLabel}>Total Candidates</span>
          <span className={styles.statValue}>{candidates.length}</span>
        </div>
        <div className={`glass-card ${styles.statCard}`}>
          <span className={styles.statLabel}>Average Match Score</span>
          <span className={`${styles.statValue} ${styles.highlight}`}>{avgScore}%</span>
        </div>
        <div className={`glass-card ${styles.statCard}`}>
          <span className={styles.statLabel}>Top Candidate</span>
          <span className={styles.statValue}>{topCandidate.name}</span>
        </div>
      </div>

      <div className={styles.tableContainer}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Rank</th>
              <th>Candidate</th>
              <th>Overall Match</th>
              <th>Skill Match</th>
              <th>Experience</th>
              <th>Top Skills</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {candidates.map((candidate, idx) => (
              <tr key={candidate.id}>
                <td>
                  <span className={`${styles.rank} ${getRankClass(idx)}`}>
                    {idx + 1}
                  </span>
                </td>
                <td>
                  <div className={styles.candidateInfo}>
                    <span className={styles.candidateName}>{candidate.name}</span>
                    <span className={styles.candidateEmail}>{candidate.email || "No email provided"}</span>
                  </div>
                </td>
                <td>
                  <div className={styles.scoreWrapper}>
                    <span
                      className={styles.scoreValue}
                      style={{ color: getScoreColor(candidate.overallScore) }}
                    >
                      {candidate.overallScore}%
                    </span>
                    <div className={styles.scoreBar}>
                      <div
                        className={styles.scoreFill}
                        style={{
                          width: `${candidate.overallScore}%`,
                          backgroundColor: getScoreColor(candidate.overallScore),
                        }}
                      />
                    </div>
                  </div>
                </td>
                <td>
                  <span style={{ color: getScoreColor(candidate.skillMatch), fontWeight: 500 }}>
                    {candidate.skillMatch}%
                  </span>
                </td>
                <td>{candidate.experience}</td>
                <td>
                  <div className={styles.skillsPreview}>
                    {candidate.skills.slice(0, 3).map((s) => (
                      <span key={s} className={styles.skillPill}>
                        {s}
                      </span>
                    ))}
                    {candidate.skills.length > 3 && (
                      <span className={styles.moreSkills}>+{candidate.skills.length - 3}</span>
                    )}
                  </div>
                </td>
                <td>
                  <Link href={`/candidate/${candidate.id}`} className={styles.viewBtn}>
                    View Details →
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
