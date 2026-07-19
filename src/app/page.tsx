import Link from "next/link";
import styles from "./page.module.css";

const features = [
  {
    icon: "🔍",
    title: "Smart Resume Parsing",
    desc: "Gemini AI extracts skills, experience, education, and projects from any resume format automatically.",
  },
  {
    icon: "📊",
    title: "Intelligent Scoring",
    desc: "Get precise match scores based on skill alignment, experience level, and project relevance.",
  },
  {
    icon: "🏆",
    title: "Instant Ranking",
    desc: "Upload multiple resumes and get candidates ranked from best to least fit in seconds.",
  },
  {
    icon: "🎯",
    title: "Gap Analysis",
    desc: "Identify missing skills and qualifications so you know exactly what each candidate lacks.",
  },
  {
    icon: "💡",
    title: "Resume Suggestions",
    desc: "Help candidates improve with AI-generated feedback on formatting, content, and keywords.",
  },
  {
    icon: "🎤",
    title: "Interview Questions",
    desc: "Auto-generate tailored interview questions based on each candidate's unique background.",
  },
];

const steps = [
  { num: "1", title: "Describe the Role", desc: "Enter job title and requirements" },
  { num: "2", title: "Upload Resumes", desc: "Drag & drop PDF or DOCX files" },
  { num: "3", title: "AI Analysis", desc: "Gemini evaluates each candidate" },
  { num: "4", title: "View Rankings", desc: "See scored & ranked results" },
];

export default function HomePage() {
  return (
    <>
      {/* Hero */}
      <section className={styles.hero}>
        <div className={`${styles.heroGlow} ${styles.heroGlow1}`} />
        <div className={`${styles.heroGlow} ${styles.heroGlow2}`} />
        <div className={styles.heroContent}>
          <div className={styles.badge}>
            <span className={styles.badgeDot} />
            Powered by Gemini AI
          </div>
          <h1 className={styles.heroTitle}>
            Upload Resumes.
            <br />
            <span className={styles.heroTitleGradient}>
              Find the Best Candidate Instantly.
            </span>
          </h1>
          <p className={styles.heroSubtitle}>
            Stop spending hours on manual resume screening. HireSense AI
            analyzes, scores, and ranks candidates against your job description
            in seconds — not days.
          </p>
          <div className={styles.heroCtas}>
            <Link href="/analyze" className="btn-primary">
              <span>Start Screening →</span>
            </Link>
            <Link href="#how-it-works" className="btn-secondary">
              How It Works
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className={styles.features}>
        <p className={styles.sectionLabel}>Features</p>
        <h2 className={styles.sectionTitle}>
          Everything You Need to Hire Smarter
        </h2>
        <div className={styles.featureGrid}>
          {features.map((f) => (
            <div key={f.title} className={`glass-card ${styles.featureCard}`}>
              <div className={styles.featureIcon}>{f.icon}</div>
              <h3 className={styles.featureTitle}>{f.title}</h3>
              <p className={styles.featureDesc}>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className={styles.howItWorks}>
        <p className={styles.sectionLabel}>Process</p>
        <h2 className={styles.sectionTitle}>How It Works</h2>
        <div className={styles.stepsGrid}>
          {steps.map((s) => (
            <div key={s.num} className={`glass-card ${styles.stepCard}`}>
              <div className={styles.stepNumber}>{s.num}</div>
              <h3 className={styles.stepTitle}>{s.title}</h3>
              <p className={styles.stepDesc}>{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className={styles.footer}>
        <p className={styles.footerText}>
          Built with ❤️ by{" "}
          <span className={styles.footerBrand}>HireSense AI</span> · Powered by
          Gemini
        </p>
      </footer>
    </>
  );
}
