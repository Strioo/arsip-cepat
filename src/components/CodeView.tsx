import styles from "./CodeView.module.css";

/** Numbered code listing; `activeLine` (1-based) is highlighted. */
export function CodeView({ lines, activeLine }: { lines: readonly string[]; activeLine: number | null }) {
  return (
    <pre className={styles.code} aria-label="Kode yang sedang berjalan">
      {lines.map((line, i) => (
        <span
          key={i}
          className={i + 1 === activeLine ? `${styles.line} ${styles.active}` : styles.line}
          data-n={i + 1}
        >
          {line}
        </span>
      ))}
    </pre>
  );
}
