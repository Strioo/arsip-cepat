import { halvingSteps } from "@/lib/halving";
import styles from "./HalvingDiagram.module.css";

const formatter = new Intl.NumberFormat("id-ID");

export function HalvingDiagram({ n }: { n: number }) {
  const steps = halvingSteps(n);
  return (
    <ol className={styles.list} aria-label="Sisa map setelah tiap langkah">
      {steps.map((remaining, i) => (
        <li key={i} className={styles.row}>
          <span
            className={styles.bar}
            style={{ width: `${Math.max((remaining / n) * 100, 0.5)}%` }}
          />
          <span className={styles.count}>{formatter.format(remaining)} map</span>
        </li>
      ))}
    </ol>
  );
}
