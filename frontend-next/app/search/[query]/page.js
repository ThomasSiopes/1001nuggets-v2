// Route: /search/:query   (and ?page=N)   Port of frontend/src/pages/SearchResult.js
//
// Search result pages are marked noindex: Google treats sites whose internal
// search pages get indexed as "thin content", since any word makes a new URL.
// Links on them are still followed.
import { Suspense } from "react";
import Link from "next/link";

import { searchQuotes, MIN_SEARCH_LENGTH, SEARCH_RESULT_LIMIT, PLACEHOLDER_ID } from "@/lib/data";
import { paginate, parsePage, decodeParam } from "@/lib/paging";
import QuoteBrowser from "@/components/QuoteBrowser";
import PageLinks from "@/components/PageLinks";

export async function generateStaticParams() {
  return [{ query: PLACEHOLDER_ID }];
}

export async function generateMetadata({ params }) {
  const { query } = await params;
  const term = decodeParam(query).trim();
  return {
    title: `Search results for "${term}"`,
    robots: { index: false, follow: true },
  };
}

export default function SearchPage(props) {
  return (
    <main className="container pt-3 mb-4">
      <div className="card">
        <div className="card-body">
          <Suspense fallback={<p aria-busy="true">Searching…</p>}>
            <Results {...props} />
          </Suspense>
        </div>
      </div>
    </main>
  );
}

async function Results({ params, searchParams }) {
  const { query } = await params;
  const { page: rawPage } = await searchParams;
  const term = query === PLACEHOLDER_ID ? "" : decodeParam(query).trim();

  if (term.length < MIN_SEARCH_LENGTH) {
    return (
      <>
        <h1 className="h5">Search</h1>
        <p className="mb-0">Please search for at least {MIN_SEARCH_LENGTH} characters, or browse by <Link className="link-theme" href="/topics">topic</Link> or <Link className="link-theme" href="/authors">author</Link>.</p>
      </>
    );
  }

  const results = await searchQuotes(term);
  const { totalPages } = paginate(results, 1);
  const page = parsePage(rawPage, totalPages) ?? 1;
  const { pageItems } = paginate(results, page);
  const basePath = `/search/${encodeURIComponent(term)}`;

  if (results.length === 0) {
    return (
      <>
        <h1 className="h5">No quotes found for &ldquo;{term}&rdquo;</h1>
        <p className="mb-0">Try a different word, or browse by <Link className="link-theme" href="/topics">topic</Link> or <Link className="link-theme" href="/authors">author</Link>.</p>
      </>
    );
  }

  return (
    <>
      <h1 className="h5">Search results for &ldquo;{term}&rdquo;</h1>
      <p className="text-muted">
        {results.length >= SEARCH_RESULT_LIMIT ? `First ${SEARCH_RESULT_LIMIT} matching quotes` : `${results.length} ${results.length === 1 ? "quote" : "quotes"}`}
        {totalPages > 1 && ` · page ${page} of ${totalPages}`}
      </p>
      {results.length >= SEARCH_RESULT_LIMIT && (
        <p className="small">
          That&apos;s a very common word. Try a longer phrase, or browse by{" "}
          <Link className="link-theme" href="/topics">topic</Link>.
        </p>
      )}
      <hr />
      <PageLinks basePath={basePath} page={page} totalPages={totalPages} className="mb-4" />
      <QuoteBrowser quotes={pageItems} />
      <PageLinks basePath={basePath} page={page} totalPages={totalPages} className="mt-4" />
    </>
  );
}
