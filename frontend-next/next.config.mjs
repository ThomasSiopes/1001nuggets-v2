// Where the existing Express + Apollo backend (backend/server.js) is listening.
// In development that's the default below; in production set API_ORIGIN.
const API_ORIGIN = process.env.API_ORIGIN || "http://127.0.0.1:3001";

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Next.js 16 defaults. Both become mandatory in the next major version.
  cacheComponents: true,
  partialPrefetching: true,

  // The browser still needs /graphql for interactive features (the search box).
  // This forwards those requests to Express, so nothing in the backend changes.
  async rewrites() {
    return [{ source: "/graphql", destination: `${API_ORIGIN}/graphql` }];
  },
};

export default nextConfig;
