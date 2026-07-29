import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // @lovely/shared ships raw TypeScript source, so Next must transpile it.
  transpilePackages: ["@lovely/shared"],
};

export default nextConfig;
