import path from "node:path";
import type { NextConfig } from "next";

const root = path.join(__dirname);

const nextConfig: NextConfig = {
  outputFileTracingRoot: root,
  turbopack: { root },
};

export default nextConfig;
