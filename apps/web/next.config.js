/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "standalone",
  ...(process.env.NODE_ENV === "production" ? {
    // Keep CRM session cookies on the storefront while the API runs on migrated hosting.
    env: { NEXT_PUBLIC_API_URL: "https://evasheet.webgramitsolution.com" },
    async rewrites() {
      return {
        fallback: [{
          source: "/api/:path*",
          destination: "https://apt-steelblue-dolphin-59.hostingersite.com/api/:path*",
        }],
      };
    },
  } : {}),
};
module.exports = nextConfig;
