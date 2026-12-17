// Route: /author-catalogue/:authorCatRealId   (port of frontend/src/pages/AuthorCataloguePage.js)
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { getAuthorCatalogue, getAuthorCounts, PLACEHOLDER_ID, MIN_AUTHOR_QUOTES } from "@/lib/data";
import { SITE_URL } from "@/lib/site";
import JsonLd from "@/components/JsonLd";

export async function generateStaticParams() {
  return [{ authorCatRealId: PLACEHOLDER_ID }];
}

async function load(params) {
  const { authorCatRealId } = await params;
  const cat = await getAuthorCatalogue(authorCatRealId);
  if (!cat) return null;

  const counts = await getAuthorCounts();
  const authors = (cat.authorDetails ?? []).map((a) => ({ ...a, quoteCount: a.realID ? counts[a.realID] ?? 0 : 0 }));
  return { cat, authors };
}

export async function generateMetadata({ params }) {
  const data = await load(params);
  if (!data) return { title: "Catalogue not found" };

  const { cat, authors } = data;
  const names = authors.slice(0, 6).map((a) => a.name).join(", ");
  const title = `${cat.name}: Quotes by Author`;
  const description = `Quotes from ${authors.length} ${cat.name.toLowerCase()}${names ? `, including ${names}` : ""}.`;
  const url = `/author-catalogue/${cat.realID}`;

  return {
    title,
    description,
    alternates: { canonical: url },
    ...(authors.length === 0 && { robots: { index: false, follow: true } }),
    openGraph: { title, description, url },
    twitter: { title, description },
  };
}

export default function Page({ params }) {
  return (
    <Suspense fallback={<main className="container pt-3 mainBody" aria-busy="true"><div className="card" style={{ minHeight: "20rem" }} /></main>}>
      <Content params={params} />
    </Suspense>
  );
}

async function Content({ params }) {
  const data = await load(params);
  if (!data) notFound();
  const { cat, authors } = data;
  const path = `/author-catalogue/${cat.realID}`;

  return (
    <main className="container pt-3 mainBody">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: cat.name,
          url: `${SITE_URL}${path}`,
          isPartOf: { "@type": "WebSite", name: "1001 Nuggets", url: SITE_URL },
          mainEntity: {
            "@type": "ItemList",
            numberOfItems: authors.length,
            itemListElement: authors.filter((a) => a.realID).map((a, i) => ({
              "@type": "ListItem", position: i + 1, url: `${SITE_URL}/author/${a.realID}`, name: a.name,
            })),
          },
        }}
      />
      <div className="card bg-transparent border-0">
        <nav className="card-header bg-light rounded" aria-label="Breadcrumb">
          <Link className="link-theme" href="/">Home</Link> {">"}{" "}
          <Link className="link-theme" href="/author-catalogue">Author Catalogue</Link> {">"} {cat.name}
        </nav>
        <div className="card-body">
          <header className="card mb-3 p-3 text-center">
            <h1 className="h3 mb-1">{cat.name}</h1>
            <p className="mb-0 text-muted">{authors.length} {authors.length === 1 ? "author" : "authors"}</p>
          </header>
          <div className="row">
            {authors.map((a, i) => (
              <div key={a.realID ?? `missing-${i}`} className="col-12 col-sm-6 col-md-4 mb-3">
                {a.realID ? (
                  <Link href={`/author/${a.realID}`} className="btn btn-weak btn-block">
                    {a.name} {a.quoteCount >= MIN_AUTHOR_QUOTES && <small className="opacity-75">({a.quoteCount})</small>}
                  </Link>
                ) : (
                  // The catalogue names an author who has no page (old app showed plain text too).
                  <span className="btn btn-weak btn-block disabled">{a.name}</span>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
