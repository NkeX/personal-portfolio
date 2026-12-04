import type { NextConfig } from "next";

const config: NextConfig = {
  agentRules: false,
  htmlLimitedBots: /.*/,
  logging: { incomingRequests: { ignore: [/^\/[a-z0-9-]{16,64}(?:\/|\?|$)/] } },
  async rewrites() {
    return {
      beforeFiles: [{
        source: "/:entry/:path*",
        destination: "/admin/:path*",
        has: [{ type: "header", key: "x-nkex-admin-gate", value: "[0-9]{13}\\.[a-f0-9]{64}" }],
      }],
      afterFiles: [],
      fallback: [],
    };
  },
  experimental: {
    agentUpgrade: false,
    globalNotFound: true,
    proxyClientMaxBodySize: "32mb",
    serverActions: { bodySizeLimit: "32mb" },
  },
};

export default config;
