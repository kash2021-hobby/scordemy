import path from "node:path";
import type { NextConfig } from "next";

const root = path.join(__dirname);
const apiServer = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001").replace(/\/$/, "");

const nextConfig: NextConfig = {
  outputFileTracingRoot: root,
  turbopack: { root },
  // Next.js cuts passed-on requests at 10 MB. The API accepts files up to 20 MB.
  experimental: { middlewareClientMaxBodySize: "25mb" },
  // Browsers refuse login cookies between two different sites, so the pages call
  // /api on their own address and this passes the request on to the API server.
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${apiServer}/:path*` }];
  },
};

export default nextConfig;
