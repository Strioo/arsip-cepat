import type { BenchRequest, BenchResponse } from "@/lib/bench/messages";
import { runBenchmark } from "@/lib/bench/runBenchmark";

// The project compiles against the DOM lib, so describe the two worker-scope members we use.
const scope = self as unknown as {
  postMessage(message: BenchResponse): void;
  addEventListener(type: "message", listener: (event: MessageEvent<BenchRequest>) => void): void;
};

scope.addEventListener("message", (event) => {
  const { config, datasetKeys } = event.data;
  try {
    runBenchmark(config, datasetKeys, (row, done, total) => {
      scope.postMessage({ type: "row", row, done, total });
    });
    scope.postMessage({ type: "done" });
  } catch (error) {
    scope.postMessage({
      type: "error",
      message: error instanceof Error ? error.message : String(error),
    });
  }
});
