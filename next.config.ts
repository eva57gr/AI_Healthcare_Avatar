import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  webpack: (config, { dev }) => {
    // Windows dev can hit EBUSY renames under `.next/cache/webpack` (AV/file-locking).
    // Using in-memory cache avoids locked pack files and reduces dev latency/glitches.
    if (dev && process.platform === "win32") {
      config.cache = { type: "memory" };
    }
    return config;
  },
};

export default nextConfig;
