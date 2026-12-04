/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Allow HMR / dev resources from this external IP when developing remotely
  allowedDevOrigins: ['163.192.214.36'],
  // swcMinify removed — enabled by default and no longer a valid option in Next.js 16
  turbopack: {
    // topLevelAwait is supported natively by Turbopack; no extra config needed.
    // Empty config silences the webpack/turbopack mismatch error.
  },
};
 
export default nextConfig;
