import type { NextConfig } from "next";

const config: NextConfig = {
  agentRules: false,
  htmlLimitedBots: /.*/,
  experimental: {
    agentUpgrade: false,
  },
};

export default config;
