import { cacheLife, cacheTag } from "next/cache";
import { graphql } from "./graphql";
import { QUERY_QUOTE_REALID } from "./queries";

// Placeholder id handed to generateStaticParams. Next.js needs at least one
// value at build time; we don't want the build to depend on the backend.
export const PLACEHOLDER_ID = "__placeholder__";

// "use cache" stores the result on the server, so each quote hits the database
// once a day at most instead of once per visitor.
export async function getQuote(quoteRealId) {
  "use cache";
  cacheLife("days");
  cacheTag("quotes", `quote:${quoteRealId}`);

  if (!quoteRealId || quoteRealId === PLACEHOLDER_ID) return null;

  const data = await graphql(QUERY_QUOTE_REALID, { quoteRealId });
  return data?.quoteR ?? null;
}
