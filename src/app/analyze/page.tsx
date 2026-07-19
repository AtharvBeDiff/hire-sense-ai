"use client";

import { useState, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { useAnalysis } from "@/context/AnalysisContext";
import type { CandidateAnalysis } from "@/lib/types";
import styles from "./analyze.module.css";

export default function AnalyzePage() {
  const router = useRouter();
  const {
    setJobDescription,
    addCandidate,
    setCandidates,
    setAnalyzing,
    setProgress,
    isAnalyzing,
    progress,
    totalFiles,
    clearAll,
  } = useAnalysis();

  const [currentStep, setCurrentStep] = useState(1);
  const [jobTitle, setJobTitle] = useState("");
  const [jobDesc, setJobDesc] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [error, setError] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // -- File handling --
  const handleFiles = useCallback((newFiles: FileList | File[]) => {
    const accepted = Array.from(newFiles).filter((f) => {
      const ext = f.name.toLowerCase();
      return ext.endsWith(".pdf") || ext.endsWith(".docx") || ext.endsWith(".doc");
    });
    if (accepted.length === 0) {
      setError("Please upload PDF or DOCX files only.");
      return;
    }
    setError("");
    setFiles((prev) => [...prev, ...accepted]);
  }, []);

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  };

  // -- Drag and drop --
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => setIsDragging(false);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files) handleFiles(e.dataTransfer.files);
  };

  // -- Step navigation --
  const goToStep2 = () => {
    if (!jobTitle.trim() || !jobDesc.trim()) {
      setError("Please fill in both the job title and description.");
      return;
    }
    setError("");
    setJobDescription({ title: jobTitle.trim(), description: jobDesc.trim() });
    setCurrentStep(2);
  };

  // -- File to base64 --
  const fileToBase64 = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result as string;
        resolve(result.split(",")[1]); // strip data:...;base64,
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });

  // -- Analysis --
  const startAnalysis = async () => {
    if (files.length === 0) {
      setError("Please upload at least one resume.");
      return;
    }
    setError("");
    clearAll();
    setJobDescription({ title: jobTitle.trim(), description: jobDesc.trim() });
    setAnalyzing(true);
    setProgress(0, files.length);
    setCurrentStep(3);

    const results: CandidateAnalysis[] = [];

    for (let i = 0; i < files.length; i++) {
      setProgress(i + 1, files.length);
      try {
        const base64 = await fileToBase64(files[i]);
        const mimeType = files[i].name.toLowerCase().endsWith(".pdf")
          ? "application/pdf"
          : "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

        const res = await fetch("/api/analyze", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            jobTitle: jobTitle.trim(),
            jobDescription: jobDesc.trim(),
            fileBase64: base64,
            mimeType,
            fileName: files[i].name,
          }),
        });

        if (!res.ok) {
          const err = await res.json();
          throw new Error(err.error || "Analysis failed");
        }

        const analysis: CandidateAnalysis = await res.json();
        results.push(analysis);
        addCandidate(analysis);
      } catch (err) {
        console.error(`Failed to analyze ${files[i].name}:`, err);
        setError(`Failed to analyze ${files[i].name}. Continuing with others...`);
      }
    }

    setCandidates(results);
    setAnalyzing(false);

    if (results.length > 0) {
      router.push("/results");
    } else {
      setError("No resumes could be analyzed. Please check the files and try again.");
      setCurrentStep(2);
    }
  };

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Analyze Candidates</h1>
      <p className={styles.subtitle}>
        Describe the role and upload resumes to get AI-powered candidate rankings.
      </p>

      {/* Step indicator */}
      <div className={styles.steps}>
        <div className={`${styles.step} ${currentStep === 1 ? styles.stepActive : ""} ${currentStep > 1 ? styles.stepDone : ""}`}>
          {currentStep > 1 ? "✓" : "1"} Job Description
        </div>
        <div className={styles.stepDivider} />
        <div className={`${styles.step} ${currentStep === 2 ? styles.stepActive : ""} ${currentStep > 2 ? styles.stepDone : ""}`}>
          {currentStep > 2 ? "✓" : "2"} Upload Resumes
        </div>
        <div className={styles.stepDivider} />
        <div className={`${styles.step} ${currentStep === 3 ? styles.stepActive : ""}`}>
          3 Analysis
        </div>
      </div>

      {error && <div className={styles.error}>{error}</div>}

      {/* Step 1: Job Description */}
      {currentStep === 1 && (
        <div className={`glass-card ${styles.section}`}>
          <h2 className={styles.sectionTitle}>
            <span className={styles.sectionIcon}>📋</span>
            Job Description
          </h2>
          <div className={styles.formGroup}>
            <label className={styles.label}>Job Title</label>
            <input
              type="text"
              className={styles.input}
              placeholder="e.g., Data Science Intern"
              value={jobTitle}
              onChange={(e) => setJobTitle(e.target.value)}
            />
          </div>
          <div className={styles.formGroup}>
            <label className={styles.label}>
              Job Description & Required Skills
            </label>
            <textarea
              className={styles.textarea}
              placeholder="Paste the full job description including required skills, qualifications, and responsibilities..."
              value={jobDesc}
              onChange={(e) => setJobDesc(e.target.value)}
            />
          </div>
          <div className={styles.actions}>
            <button className="btn-primary" onClick={goToStep2}>
              <span>Continue →</span>
            </button>
          </div>
        </div>
      )}

      {/* Step 2: Upload */}
      {currentStep === 2 && (
        <div className={`glass-card ${styles.section}`}>
          <h2 className={styles.sectionTitle}>
            <span className={styles.sectionIcon}>📄</span>
            Upload Resumes
          </h2>
          <div
            className={`${styles.dropzone} ${isDragging ? styles.dropzoneActive : ""}`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
          >
            <span className={styles.dropzoneIcon}>📁</span>
            <p className={styles.dropzoneText}>
              Drag & drop resumes here or click to browse
            </p>
            <p className={styles.dropzoneHint}>PDF or DOCX · Max 4 MB each</p>
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.docx,.doc"
              multiple
              hidden
              onChange={(e) => e.target.files && handleFiles(e.target.files)}
            />
          </div>

          {files.length > 0 && (
            <div className={styles.fileList}>
              {files.map((f, i) => (
                <div key={`${f.name}-${i}`} className={styles.fileItem}>
                  <span className={styles.fileName}>
                    📄 {f.name}
                    <span className={styles.fileSize}>
                      ({formatSize(f.size)})
                    </span>
                  </span>
                  <button
                    className={styles.removeBtn}
                    onClick={() => removeFile(i)}
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className={styles.actions}>
            <button
              className="btn-secondary"
              onClick={() => setCurrentStep(1)}
            >
              ← Back
            </button>
            <button className="btn-primary" onClick={startAnalysis}>
              <span>Analyze {files.length} Resume{files.length !== 1 ? "s" : ""} →</span>
            </button>
          </div>
        </div>
      )}

      {/* Step 3: Progress */}
      {currentStep === 3 && isAnalyzing && (
        <div className={`glass-card ${styles.progressSection}`}>
          <h2 className={styles.progressTitle}>
            ⚡ Analyzing Resumes...
          </h2>
          <div className={styles.progressBarOuter}>
            <div
              className={styles.progressBarInner}
              style={{
                width: `${totalFiles > 0 ? (progress / totalFiles) * 100 : 0}%`,
              }}
            />
          </div>
          <p className={styles.progressText}>
            Processing resume {progress} of {totalFiles}
          </p>
        </div>
      )}
    </div>
  );
}
