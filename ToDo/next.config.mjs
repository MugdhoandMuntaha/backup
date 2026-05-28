/** @type {import('next').NextConfig} */
const nextConfig = {
  /**
   * Static export is only for production (`next build`). Applying it during
   * `next dev` can break the dev bundler on Windows (missing `.next/server/vendor-chunks`, 500s on `/_next/static/...`).
   */
  ...(process.env.NODE_ENV === "production" ? { output: "export" } : {}),
  images: { unoptimized: true },
};

export default nextConfig;
