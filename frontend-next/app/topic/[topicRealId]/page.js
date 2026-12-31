// Route: /topic/:topicRealId   (and /topic/:topicRealId?page=2, ?page=3, …)
//
// Port of frontend/src/pages/Topic.js. Built the same way as the quote page:
// the server fetches the topic, so the HTML already holds the quotes.
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { getTopic, PLACEHOLDER_ID } from "@/lib/data";
import { SITE_URL } from "@/lib/site";
import { seededShuffle, paginate, parsePage, topTopics, truncate, QUOTES_PER_PAGE } from "@/lib/paging";
import QuoteBrowser from "@/components/QuoteBrowser";
import PageLinks from "@/components/PageLinks";
import TopicButton from "@/components/TopicButton";
import JsonLd from "@/components/JsonLd";

export async function generateStaticParams() {
  return [{ topicRealId: PLACEHOLDER_ID }];
}

// Loads the topic and works out which quotes belong on the requested page.
// Shared by the metadata and the page so both agree. Returns null for a
// topic or page number that doesn't exist.
async function loadPage(props) {
  const { topicRealId } = await props.params;
  const { page: rawPage } = await props.searchParams;

  const topic = await getTopic(topicRealId);
  if (!topic) return null;

  const ordered = seededShuffle(topic.quotes ?? [], topic.realID);
  const { totalPages } = paginate(ordered, 1);
  const page = parsePage(rawPage, totalPages);
  if (page === null) return null;

  const { pageItems } = paginate(ordered, page);
  const path = `/topic/${topic.realID}`;
  return { topic, page, totalPages, pageItems, path, count: ordered.length };
}

export async function generateMetadata(props) {
  const data = await loadPage(props);
  if (!data) return { title: "Topic not found" };

  const { topic, page, totalPages, pageItems, path, count } = data;
  const pageSuffix = page > 1 ? ` (page ${page} of ${totalPages})` : "";
  const title = `${topic.name}`;
  const sample = pageItems[0] ? ` "${truncate(pageItems[0].quoteText, 90)}" – ${pageItems[0].author}` : "";
  const description = `${count} quotes about ${topic.name.toLowerCase()} from authors, philosophers and leaders.${sample}`;
  const url = page > 1 ? `${path}?page=${page}` : path;

  return {
    title,
    description,
    alternates: { canonical: url },
    // An empty topic has nothing to index (it's also left out of the sitemap).
    ...(count === 0 && { robots: { index: false, follow: true } }),
    openGraph: { title, description, url },
    twitter: { title, description },
  };
}

export default function TopicPage(props) {
  return (
    <Suspense fallback={<ListSkeleton />}>
      <TopicContent {...props} />
    </Suspense>
  );
}

async function TopicContent(props) {
  const data = await loadPage(props);
  if (!data) notFound();

  const { topic, page, totalPages, pageItems, path, count } = data;
  const related = topTopics(topic.quotes ?? [], { exclude: topic.realID, includeRelated: true });
  const unrelated = topTopics(topic.quotes ?? [], { exclude: topic.realID, includeUnrelated: true });

  return (
    <main className="container py-3 mainBody">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: `${topic.name} Quotes`,
          url: `${SITE_URL}${page > 1 ? `${path}?page=${page}` : path}`,
          about: topic.name,
          isPartOf: { "@type": "WebSite", name: "1001 Nuggets", url: SITE_URL },
          mainEntity: {
            "@type": "ItemList",
            numberOfItems: count,
            itemListElement: pageItems.map((q, i) => ({
              "@type": "ListItem",
              position: (page - 1) * QUOTES_PER_PAGE + i + 1,
              url: `${SITE_URL}/quote/${q.realID}`,
              name: truncate(q.quoteText, 110),
            })),
          },
        }}
      />

      <div className="card bg-transparent border-0">
        <nav className="card-header bg-light rounded" aria-label="Breadcrumb">
          <Link className="link-theme" href="/">Home</Link> {">"}{" "}
          <Link className="link-theme" href="/topics">Topics</Link> {">"} {topic.name}
        </nav>

        <div className="card-body">
          <header className="card mb-3 p-3 text-center">
            <h1 className="h3 mb-1">{topic.name}</h1>
            <p className="mb-0 text-muted">
              {/* {count} {count === 1 ? "quote" : "quotes"} */}
              {totalPages > 1 && ` · page ${page} of ${totalPages}`}
            </p>
            {topic.description && (
              <p className="mb-0 mt-2 text-muted">Quotes about {topic.description}</p>
            )}
            {related.length > 0 && (
              <p className="mb-0 mt-2">
                <span className="me-1">See also:</span>
                {related.map((t, i) => (
                  <span key={t.realID}>
                    {i > 0 && ", "}
                    <TopicButton type="link" name={t.name} realID={t.realID} theme="related" />
                  </span>
                ))}
                {unrelated.length > 0 && 
                  <span>{"; "}
                    {unrelated.map((t, i) => (
                      <span key={t.realID}>
                        {i > 0 && ", "}
                        <TopicButton type="link" name={t.name} realID={t.realID} theme="unrelated" />
                      </span>
                    ))}
                  </span>
                }
              </p>
            )}
          </header>

          <PageLinks basePath={path} page={page} totalPages={totalPages} className="mb-4" />
          <QuoteBrowser quotes={pageItems} />
          <PageLinks basePath={path} page={page} totalPages={totalPages} className="mt-4" />
        </div>
      </div>
    </main>
  );
}

function ListSkeleton() {
  return (
    <main className="container py-3 mainBody" aria-busy="true">
      <div className="card bg-transparent border-0">
        <div className="card-header bg-light rounded">&nbsp;</div>
        <div className="card-body"><div className="card mb-3" style={{ minHeight: "24rem" }} /></div>
      </div>
    </main>
  );
}
