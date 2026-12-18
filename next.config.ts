import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Fully static site: every page is prerendered to `out/` and deployed as plain files.
  output: "export",
};

export default nextConfig;
