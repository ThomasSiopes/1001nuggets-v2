// Where the existing Express + Apollo backend (backend/server.js) is listening.
// In development that's the default below; in production set API_ORIGIN.
const API_ORIGIN = process.env.API_ORIGIN || "http://127.0.0.1:3001";

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Next.js 16 defaults. Both become mandatory in the next major version.
  cacheComponents: true,
  partialPrefetching: true,

  poweredByHeader: false,

  // Memory for cached pages and data ("use cache"), per cache. The default is
  // 50 MB; 20 MB keeps the site inside a 512 MB Heroku dyno with the API
  // alongside it, at the cost of slightly more refetching. Raise it on a
  // bigger dyno.
  cacheMaxMemorySize: 20 * 1024 * 1024,

  // This folder is the whole Next.js project. Saying so stops Next.js from
  // guessing the repo root because of the other package-lock.json files there.
  outputFileTracingRoot: import.meta.dirname,
  turbopack: { root: import.meta.dirname },

  // One address per page: send the bare domain to https://www.1001nuggets.com
  // with a permanent (308) redirect, so Google doesn't see two copies.
  async redirects() {
    return [{
      source: "/:path*",
      has: [{ type: "host", value: "1001nuggets.com" }],
      destination: "https://www.1001nuggets.com/:path*",
      permanent: true,
    }];
  },

  // Heroku's own addresses (the production app's and a staging app's) stay
  // usable for testing but tell search engines not to index them.
  async headers() {
    return [{
      source: "/:path*",
      has: [{ type: "host", value: "(?:.+)\\.herokuapp\\.com" }],
      headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
    }];
  },

  // Forward these URLs to Express: /graphql for the browser (search box) and
  // the sitemap files.
  async rewrites() {
    return [
      { source: "/graphql", destination: `${API_ORIGIN}/graphql` },
      // The sitemap is built by Express straight from MongoDB (backend/sitemap.js).
      { source: "/sitemap.xml", destination: `${API_ORIGIN}/sitemap.xml` },
      { source: "/sitemaps/:file", destination: `${API_ORIGIN}/sitemaps/:file` },
    ];
  },
};

export default nextConfig;
