import { cacheLife, cacheTag } from "next/cache";
import { graphql } from "./graphql";
import {
  QUERY_QUOTE_REALID, QUERY_AUTHOR_REALID, QUERY_TOPIC_REALID,
  QUERY_AUTHOR_INDEX, QUERY_TOPIC_INDEX,
  QUERY_QOTD, QUERY_COLLECTION_ALL, QUERY_COLLECTION_REALID,
} from "./queries";

// Authors with fewer quotes than this are hidden from /authors, left out of the
// sitemap (backend/sitemap.js) and marked noindex: a one-quote page is the kind
// of thin page that gets a site flagged as "low value content".
export const MIN_AUTHOR_QUOTES = 2;

// Placeholder id handed to generateStaticParams. Next.js needs at least one
// value at build time; we don't want the build to depend on the backend.
export const PLACEHOLDER_ID = "__placeholder__";

// "use cache" stores each result on the server, so a page hits the database
// at most once a day instead of once per visitor.

export async function getQuote(quoteRealId) {
  "use cache";
  cacheLife("days");
  cacheTag("quotes", `quote:${quoteRealId}`);

  if (!quoteRealId || quoteRealId === PLACEHOLDER_ID) return null;
  const data = await graphql(QUERY_QUOTE_REALID, { quoteRealId });
  return data?.quoteR ?? null;
}

export async function getAuthor(authorRealId) {
  "use cache";
  cacheLife("days");
  cacheTag("authors", `author:${authorRealId}`);

  if (!authorRealId || authorRealId === PLACEHOLDER_ID) return null;
  const data = await graphql(QUERY_AUTHOR_REALID, { authorRealId });
  return data?.authorR ?? null;
}

export async function getTopic(topicRealId) {
  "use cache";
  cacheLife("days");
  cacheTag("topics", `topic:${topicRealId}`);

  if (!topicRealId || topicRealId === PLACEHOLDER_ID) return null;
  const data = await graphql(QUERY_TOPIC_REALID, { topicRealId });
  return data?.topicR ?? null;
}

// Lists for the /authors and /topics index pages.
export async function getAuthorIndex() {
  "use cache";
  cacheLife("days");
  cacheTag("authors");

  const data = await graphql(QUERY_AUTHOR_INDEX);
  return (data?.authorIndex ?? []).filter((a) => a.realID && a.quoteCount >= MIN_AUTHOR_QUOTES);
}

export async function getTopicIndex() {
  "use cache";
  cacheLife("days");
  cacheTag("topics");

  const data = await graphql(QUERY_TOPIC_INDEX);
  return (data?.topicIndex ?? []).filter((t) => t.realID && t.quoteCount > 0);
}

// The quote of the day. The backend's seedQOTD script picks a new one; this
// re-checks hourly so the homepage follows within the hour.
export async function getQuoteOfTheDay() {
  "use cache";
  cacheLife("hours");
  cacheTag("qotd");

  const data = await graphql(QUERY_QOTD);
  const realID = data?.dailyQuote?.[0]?.index;
  return realID ? getQuote(realID) : null;
}

export async function getCollections() {
  "use cache";
  cacheLife("days");
  cacheTag("collections");

  const data = await graphql(QUERY_COLLECTION_ALL);
  return (data?.collections ?? [])
    .filter((c) => c.realID)
    .sort((a, b) => (a.sortedName || a.name).localeCompare(b.sortedName || b.name));
}

export async function getCollection(collectionRealId) {
  "use cache";
  cacheLife("days");
  cacheTag("collections", `collection:${collectionRealId}`);

  if (!collectionRealId || collectionRealId === PLACEHOLDER_ID) return null;
  const data = await graphql(QUERY_COLLECTION_REALID, { collectionRealId });
  return data?.collectionR ?? null;
}

// Quote counts for every topic, keyed by realID (from the cached topic index).
export async function getTopicCounts() {
  "use cache";
  cacheLife("days");
  cacheTag("topics");

  const data = await graphql(QUERY_TOPIC_INDEX);
  return Object.fromEntries((data?.topicIndex ?? []).map((t) => [t.realID, t.quoteCount]));
}
