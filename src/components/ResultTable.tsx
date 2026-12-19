import type { BenchRow } from "@/lib/bench/runBenchmark";

const integer = new Intl.NumberFormat("id-ID");
const oneDecimal = new Intl.NumberFormat("id-ID", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const ns = (v: number | null) => (v === null ? "" : oneDecimal.format(v));

export function ResultTable({ rows }: { rows: readonly BenchRow[] }) {
  return (
    <div className="scroll">
      <table>
        <thead>
          <tr>
            <th scope="col">Jumlah data (n)</th>
            <th scope="col">log₂ n</th>
            <th scope="col">Langkah</th>
            <th scope="col">Iteratif (ns)</th>
            <th scope="col">Rekursif (ns)</th>
            <th scope="col">Selisih</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.n}>
              <td>{integer.format(r.n)}</td>
              <td>{oneDecimal.format(r.log2n)}</td>
              <td>{r.steps}</td>
              <td style={{ color: "var(--accent)", fontWeight: 700 }}>{ns(r.iterativeNs)}</td>
              <td>{ns(r.recursiveNs)}</td>
              <td>
                {r.iterativeNs !== null && r.recursiveNs !== null
                  ? `${oneDecimal.format(r.recursiveNs / r.iterativeNs)}×`
                  : ""}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
