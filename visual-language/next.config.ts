import type { NextConfig } from "next";

// Static export: the site is plain files, hostable anywhere (Vercel picks it
// up with no settings).
const config: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
};

export default config;
