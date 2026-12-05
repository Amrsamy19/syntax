import { withPayload } from "@payloadcms/next/withPayload";

/** @type {import('next').NextConfig} */
const nextConfig = {
  serverExternalPackages: ["prettier", "drizzle-kit"],
  experimental: {
    reactCompiler: false,
  },
  webpack: (config) => {
    config.ignoreWarnings = [
      ...(config.ignoreWarnings || []),
      { module: /prettier[\\/]index\.mjs/ },
    ];
    return config;
  },
};

const payloadConfig = withPayload(nextConfig);

if (payloadConfig.experimental?.turbo) {
  payloadConfig.turbopack = {
    ...payloadConfig.turbopack,
    ...payloadConfig.experimental.turbo,
  };
  delete payloadConfig.experimental.turbo;
}

export default payloadConfig;
