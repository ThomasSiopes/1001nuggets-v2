// Route: /quote-catalogue/:quoteCatRealId   (and ?page=N)
// Port of frontend/src/pages/QuoteCataloguePage.js. Same pattern as the topic page.
//
// The old page's canonical tag pointed at /quoteCat/<id>, a URL that doesn't
// exist. This one points at itself.
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { getQuoteCatalogue, PLACEHOLDER_ID } from "@/lib/data";
import { SITE_URL } from "@/lib/site";
import { seededShuffle, paginate, parsePage, topTopics, truncate, QUOTES_PER_PAGE } from "@/lib/paging";
import QuoteBrowser from "@/components/QuoteBrowser";
import PageLinks from "@/components/PageLinks";
import TopicButton from "@/components/TopicButton";
import JsonLd from "@/components/JsonLd";

export async function generateStaticParams() {
  return [{ quoteCatRealId: PLACEHOLDER_ID }];
}

async function loadPage(props) {
  const { quoteCatRealId } = await props.params;
  const { page: rawPage } = await props.searchParams;

  const cat = await getQuoteCatalogue(quoteCatRealId);
  if (!cat) return null;

  const ordered = seededShuffle(cat.quotes ?? [], cat.realID);
  const { totalPages } = paginate(ordered, 1);
  const page = parsePage(rawPage, totalPages);
  if (page === null) return null;

  const { pageItems } = paginate(ordered, page);
  const path = `/quote-catalogue/${cat.realID}`;
  return { cat, page, totalPages, pageItems, path, count: ordered.length };
}

export async function generateMetadata(props) {
  const data = await loadPage(props);
  if (!data) return { title: "Catalogue not found" };

  const { cat, page, totalPages, pageItems, path, count } = data;
  const title = `${cat.name}${page > 1 ? ` (page ${page} of ${totalPages})` : ""}`;
  const sample = pageItems[0] ? ` "${truncate(pageItems[0].quoteText, 100)}"` : "";
  const description = `${count} ${cat.name.toLowerCase()} on 1001 Nuggets.${sample}`;
  const url = page > 1 ? `${path}?page=${page}` : path;

  return {
    title,
    description,
    alternates: { canonical: url },
    ...(count === 0 && { robots: { index: false, follow: true } }),
    openGraph: { title, description, url },
    twitter: { title, description },
  };
}

export default function Page(props) {
  return (
    <Suspense fallback={<main className="container pt-3 mainBody" aria-busy="true"><div className="card" style={{ minHeight: "24rem" }} /></main>}>
      <Content {...props} />
    </Suspense>
  );
}

async function Content(props) {
  const data = await loadPage(props);
  if (!data) notFound();

  const { cat, page, totalPages, pageItems, path, count } = data;
  const related = topTopics(cat.quotes ?? [], { limit: 12 });

  return (
    <main className="container pt-3 mainBody">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: cat.name,
          url: `${SITE_URL}${page > 1 ? `${path}?page=${page}` : path}`,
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
          <Link className="link-theme" href="/quote-catalogue">Quote Catalogue</Link> {">"} {cat.name}
        </nav>
        <div className="card-body">
          <header className="card mb-3 p-3 text-center">
            <h1 className="h3 mb-1">{cat.name}</h1>
            <p className="mb-0 text-muted">
              {count} {count === 1 ? "quote" : "quotes"}
              {totalPages > 1 && ` · page ${page} of ${totalPages}`}
            </p>
            {related.length > 0 && (
              <p className="mb-0 mt-2">
                <span className="me-1">Topics:</span>
                {related.map((t, i) => (
                  <span key={t.realID}>
                    {i > 0 && ", "}
                    <TopicButton type="link" name={t.name} realID={t.realID} theme="related" />
                  </span>
                ))}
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
