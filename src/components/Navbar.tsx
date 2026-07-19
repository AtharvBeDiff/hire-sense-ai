"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "./Navbar.module.css";

export default function Navbar() {
  const pathname = usePathname();

  return (
    <nav className={styles.nav}>
      <div className={styles.navInner}>
        <Link href="/" className={styles.logo}>
          <span className={styles.logoIcon}>⚡</span>
          <span className={styles.logoText}>HireSense AI</span>
        </Link>
        <ul className={styles.navLinks}>
          <li>
            <Link
              href="/"
              className={`${styles.navLink} ${pathname === "/" ? styles.navLinkActive : ""}`}
            >
              Home
            </Link>
          </li>
          <li>
            <Link
              href="/analyze"
              className={`${styles.navLink} ${pathname === "/analyze" ? styles.navLinkActive : ""}`}
            >
              Analyze
            </Link>
          </li>
          <li>
            <Link
              href="/results"
              className={`${styles.navLink} ${pathname === "/results" ? styles.navLinkActive : ""}`}
            >
              Results
            </Link>
          </li>
          <li>
            <Link href="/analyze" className={styles.navCta}>
              Get Started
            </Link>
          </li>
        </ul>
      </div>
    </nav>
  );
}
