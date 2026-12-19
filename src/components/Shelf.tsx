import type { TraceFrame } from "@/lib/search/trace";
import styles from "./Shelf.module.css";

/** A shelf of patient folders; the opened folder is the only accented element. */
export function Shelf({ values, frame }: { values: readonly number[]; frame: TraceFrame | null }) {
  const columns = { gridTemplateColumns: `repeat(${values.length}, minmax(0, 1fr))` };

  return (
    <div className={styles.wrap} aria-hidden="true">
      <div className={styles.shelf} style={columns}>
        {values.map((value, i) => {
          const classes = [styles.folder];
          if (frame && (i < frame.low || i > frame.high)) classes.push(styles.out);
          if (frame?.mid === i) classes.push(frame.found ? styles.found : styles.mid);
          return (
            <div key={i} className={classes.join(" ")}>
              {value}
            </div>
          );
        })}
      </div>
      <div className={styles.marks} style={columns}>
        {values.map((_, i) => {
          const pointers: string[] = [];
          if (frame && frame.mid !== null) {
            if (i === frame.low) pointers.push("low");
            if (i === frame.mid) pointers.push("mid");
            if (i === frame.high) pointers.push("high");
          }
          return (
            <span key={i} className={frame?.mid === i ? styles.current : undefined}>
              {i}
              <b>{pointers.join(" ")}</b>
            </span>
          );
        })}
      </div>
    </div>
  );
}
