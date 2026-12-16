// Route: /author/:authorRealId   (and ?page=2, ?page=3, …)
//
// Port of frontend/src/pages/Author.js. Same pattern as the topic page.
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { getAuthor, PLACEHOLDER_ID, MIN_AUTHOR_QUOTES } from "@/lib/data";
import { SITE_URL } from "@/lib/site";
import { seededShuffle, paginate, parsePage, topTopics, truncate } from "@/lib/paging";
import QuoteBrowser from "@/components/QuoteBrowser";
import PageLinks from "@/components/PageLinks";
import TopicButton from "@/components/TopicButton";
import AuthorButton from "@/components/AuthorButton";
import JsonLd from "@/components/JsonLd";

export async function generateStaticParams() {
  return [{ authorRealId: PLACEHOLDER_ID }];
}

// Loads the author and the quotes for the requested page.
// Returns null for an author or page number that doesn't exist.
async function loadPage(props) {
  const { authorRealId } = await props.params;
  const { page: rawPage } = await props.searchParams;

  const author = await getAuthor(authorRealId);
  if (!author) return null;

  const ordered = seededShuffle(author.quotes ?? [], author.realID);
  const { totalPages } = paginate(ordered, 1);
  const page = parsePage(rawPage, totalPages);
  if (page === null) return null;

  const { pageItems } = paginate(ordered, page);
  const path = `/author/${author.realID}`;
  return { author, page, totalPages, pageItems, path, count: ordered.length };
}

export async function generateMetadata(props) {
  const data = await loadPage(props);
  if (!data) return { title: "Author not found" };

  const { author, page, totalPages, pageItems, path, count } = data;
  const pageSuffix = page > 1 ? ` (page ${page} of ${totalPages})` : "";
  const title = `1001 Nuggets - ${author.name} Quotes${pageSuffix}`;
  const intro = author.biography
    ? truncate(author.biography, 110)
    : pageItems[0] ? `"${truncate(pageItems[0].quoteText, 100)}"` : "";
  const description = `${count} quotes by ${author.name}. ${intro}`.trim();
  const url = page > 1 ? `${path}?page=${page}` : path;

  return {
    title,
    description,
    alternates: { canonical: url },
    // One-quote authors stay reachable but out of search results (see MIN_AUTHOR_QUOTES).
    ...(count < MIN_AUTHOR_QUOTES && { robots: { index: false, follow: true } }),
    openGraph: { type: "profile", title, description, url },
    twitter: { title, description },
  };
}

export default function AuthorPage(props) {
  return (
    <Suspense fallback={<ListSkeleton />}>
      <AuthorContent {...props} />
    </Suspense>
  );
}

async function AuthorContent(props) {
  const data = await loadPage(props);
  if (!data) notFound();

  const { author, page, totalPages, pageItems, path, count } = data;
  const related = author.relatedAuthorDetails ?? [];
  const topics = topTopics(author.quotes ?? [], { limit: 10 });

  return (
    <main className="container pt-3 mainBody">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ProfilePage",
          url: `${SITE_URL}${page > 1 ? `${path}?page=${page}` : path}`,
          isPartOf: { "@type": "WebSite", name: "1001 Nuggets", url: SITE_URL },
          mainEntity: {
            "@type": "Person",
            name: author.name,
            url: `${SITE_URL}${path}`,
            ...(author.biography && { description: author.biography }),
          },
        }}
      />

      <div className="card bg-transparent border-0">
        <nav className="card-header bg-light rounded" aria-label="Breadcrumb">
          <Link className="link-theme" href="/">Home</Link> {">"}{" "}
          <Link className="link-theme" href="/authors">Authors</Link> {">"} {author.name}
        </nav>

        <div className="card-body">
          <div className="row">
            <aside className="col-12 col-md-4 col-xl-3 mb-3">
              <div className="card">
                <div className="card-header text-center">
                  <h1 className="h5 mb-0">{author.name}</h1>
                  <small className="text-muted">{count} {count === 1 ? "quote" : "quotes"}</small>
                </div>
                {author.biography && <div className="card-body">{author.biography}</div>}
                {topics.length > 0 && (
                  <div className="card-body border-top">
                    <p className="mb-1 text-center"><strong>Topics</strong></p>
                    {topics.map((t, i) => (
                      <span key={t.realID}>
                        {i > 0 && ", "}
                        <TopicButton type="link" name={t.name} realID={t.realID} theme="theme" />
                      </span>
                    ))}
                  </div>
                )}
                {related.length > 0 && (
                  <div className="card-footer text-center">
                    <span>See also: </span>
                    {related.map((a, i) => (
                      <span key={a.realID ?? i}>
                        {i > 0 && ", "}
                        <AuthorButton type="link" name={a.name} realID={a.realID} />
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </aside>

            <div className="col">
              <PageLinks basePath={path} page={page} totalPages={totalPages} className="mb-4" />
              <QuoteBrowser quotes={pageItems} />
              <PageLinks basePath={path} page={page} totalPages={totalPages} className="mt-4" />
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

function ListSkeleton() {
  return (
    <main className="container pt-3 mainBody" aria-busy="true">
      <div className="card bg-transparent border-0">
        <div className="card-header bg-light rounded">&nbsp;</div>
        <div className="card-body"><div className="card mb-3" style={{ minHeight: "24rem" }} /></div>
      </div>
    </main>
  );
}
