// Where the existing Express + Apollo backend (backend/server.js) is listening.
// In development that's the default below; in production set API_ORIGIN.
const API_ORIGIN = process.env.API_ORIGIN || "http://127.0.0.1:3001";

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Next.js 16 defaults. Both become mandatory in the next major version.
  cacheComponents: true,
  partialPrefetching: true,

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
