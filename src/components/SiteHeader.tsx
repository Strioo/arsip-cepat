"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "./SiteHeader.module.css";

const LINKS = [
  { href: "/", label: "Beranda" },
  { href: "/cara-kerja", label: "Cara kerja" },
  { href: "/ukur", label: "Ukur kecepatan" },
  { href: "/cari-pasien", label: "Cari pasien" },
] as const;

export function SiteHeader() {
  const pathname = usePathname();
  return (
    <header className={styles.header}>
      <span className={styles.wordmark}>Arsip Cepat</span>
      <nav aria-label="Halaman" className={styles.nav}>
        {LINKS.map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            className={styles.link}
            aria-current={pathname === href ? "page" : undefined}
          >
            {label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
