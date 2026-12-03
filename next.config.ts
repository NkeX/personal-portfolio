import type { NextConfig } from "next";

const config: NextConfig = {
  agentRules: false,
  htmlLimitedBots: /.*/,
  experimental: {
    agentUpgrade: false,
    proxyClientMaxBodySize: "32mb",
    serverActions: { bodySizeLimit: "32mb" },
  },
};

export default config;
