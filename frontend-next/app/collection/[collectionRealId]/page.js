// Route: /collection/:collectionRealId   (port of frontend/src/pages/Collection.js)
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { getCollection, getTopicCounts, PLACEHOLDER_ID } from "@/lib/data";
import { SITE_URL } from "@/lib/site";
import JsonLd from "@/components/JsonLd";

export async function generateStaticParams() {
  return [{ collectionRealId: PLACEHOLDER_ID }];
}

// The collection's topics with their quote counts, in the collection's order.
async function loadCollection(params) {
  const { collectionRealId } = await params;
  const collection = await getCollection(collectionRealId);
  if (!collection) return null;

  const counts = await getTopicCounts();
  const topics = (collection.topicDetails ?? [])
    .filter((t) => t?.realID)
    .map((t) => ({ ...t, quoteCount: counts[t.realID] ?? 0 }));
  const totalQuotes = topics.reduce((sum, t) => sum + t.quoteCount, 0);
  return { collection, topics, totalQuotes };
}

export async function generateMetadata({ params }) {
  const data = await loadCollection(params);
  if (!data) return { title: "Collection not found" };

  const { collection, topics, totalQuotes } = data;
  const names = topics.slice(0, 6).map((t) => t.name).join(", ");
  const title = `${collection.name} Quotes`;
  const description = `${totalQuotes} quotes across ${topics.length} topics in the ${collection.name} collection${names ? `: ${names}${topics.length > 6 ? " and more" : ""}` : ""}.`;
  const url = `/collection/${collection.realID}`;

  return {
    title,
    description,
    alternates: { canonical: url },
    // A collection with no topics has nothing to index.
    ...(topics.length === 0 && { robots: { index: false, follow: true } }),
    openGraph: { title, description, url },
    twitter: { title, description },
  };
}

export default function CollectionPage({ params }) {
  return (
    <Suspense fallback={<main className="container pt-3 mainBody" aria-busy="true"><div className="card" style={{ minHeight: "20rem" }} /></main>}>
      <CollectionContent params={params} />
    </Suspense>
  );
}

async function CollectionContent({ params }) {
  const data = await loadCollection(params);
  if (!data) notFound();

  const { collection, topics, totalQuotes } = data;
  const path = `/collection/${collection.realID}`;

  return (
    <main className="container pt-3 mainBody">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: `${collection.name} Quotes`,
          url: `${SITE_URL}${path}`,
          isPartOf: { "@type": "WebSite", name: "1001 Nuggets", url: SITE_URL },
          mainEntity: {
            "@type": "ItemList",
            numberOfItems: topics.length,
            itemListElement: topics.map((t, i) => ({
              "@type": "ListItem",
              position: i + 1,
              url: `${SITE_URL}/topic/${t.realID}`,
              name: t.name,
            })),
          },
        }}
      />

      <div className="card bg-transparent border-0">
        <nav className="card-header bg-light rounded" aria-label="Breadcrumb">
          <Link className="link-theme" href="/">Home</Link> {">"}{" "}
          <Link className="link-theme" href="/collections">Collections</Link> {">"} {collection.name}
        </nav>
        <div className="card-body">
          <header className="card mb-3 p-3 text-center">
            <h1 className="h3 mb-1">{collection.name}</h1>
            <p className="mb-0 text-muted">
              {topics.length} {topics.length === 1 ? "topic" : "topics"} · {totalQuotes} quotes
            </p>
          </header>
          <div className="row">
            {topics.map((t) => (
              <div key={t.realID} className="col-12 col-sm-6 col-md-4 mb-3">
                <Link href={`/topic/${t.realID}`} className="btn btn-weak btn-block">
                  {t.name} <small className="opacity-75">({t.quoteCount})</small>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
