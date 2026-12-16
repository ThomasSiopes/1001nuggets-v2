// Route: /quote/:quoteRealId   (the folder name [quoteRealId] is the URL param)
//
// Port of frontend/src/pages/Quote.js. The big difference: the quote is fetched
// on the server, so the HTML Google downloads already contains the quote text,
// the author link and the topic links. No "Loading...", no empty <div id="root">.
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { getQuote, PLACEHOLDER_ID } from "@/lib/data";
import { SITE_URL } from "@/lib/site";
import AuthorButton from "@/components/AuthorButton";
import TopicButton from "@/components/TopicButton";
import ShareButtons from "@/components/ShareButtons";

// Next.js needs at least one value here at build time. We give it a placeholder
// (which renders as a 404) so the build doesn't need the database. Every real
// quote is rendered on its first visit and then cached.
export async function generateStaticParams() {
  return [{ quoteRealId: PLACEHOLDER_ID }];
}

// Replaces <Helmet>: title, description, canonical URL and social tags.
export async function generateMetadata({ params }) {
  const { quoteRealId } = await params;
  const quote = await getQuote(quoteRealId);
  if (!quote) return { title: "Quote not found" };

  const title = `1001 Nuggets - "${truncate(quote.quoteText, 60)}" – ${quote.author}`;
  const description = `"${truncate(quote.quoteText, 150)}" — ${quote.author}. Explore related quotes and topics on 1001 Nuggets.`;
  const url = `/quote/${quoteRealId}`;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { type: "article", title, description, url },
    twitter: { title, description },
  };
}

// The page itself. With Next.js 16's defaults, URL params are read inside a
// <Suspense> boundary. Visitors and Google still get the quote in the same
// HTML response; the fallback only shows for a split second on the first visit.
export default function QuotePage({ params }) {
  return (
    <Suspense fallback={<QuoteSkeleton />}>
      <QuoteContent params={params} />
    </Suspense>
  );
}

async function QuoteContent({ params }) {
  const { quoteRealId } = await params;
  const quote = await getQuote(quoteRealId);

  // Old app: <Navigate to="/404error"/> (an HTTP 200 "soft 404").
  // Now: shows app/not-found.js and tells search engines not to index it.
  if (!quote) notFound();

  const url = `${SITE_URL}/quote/${quote.realID}`;
  const topics = quote.topicDetails ?? [];
  const relatedTopics = [...(quote.relatedTopicDetails ?? []), ...(quote.unrelatedTopicDetails ?? [])];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Quotation",
    text: quote.quoteText,
    url,
    spokenByCharacter: {
      "@type": "Person",
      name: quote.author,
      url: `${SITE_URL}/author/${quote.authorRealID}`,
    },
    about: topics.map((t) => t.name),
    isPartOf: { "@type": "WebSite", name: "1001 Nuggets", url: SITE_URL },
  };

  return (
    <main className="container pt-5 mainBody">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      <div className="card bg-transparent border-0">
        <nav className="card-header bg-light rounded" aria-label="Breadcrumb">
          <Link className="link-theme" href="/">Home</Link> {">"}{" "}
          <Link className="link-theme" href="/authors">Authors</Link> {">"}{" "}
          <AuthorButton type="link" name={quote.author} realID={quote.authorRealID} />
        </nav>

        <div className="card-body">
          <article className="card mb-3 rounded">
            <div id="quote-page">
              <div className="card-body pt-5">
                <blockquote className="display-6 text-center mb-3">
                  <h1 className="quote-body font-poppins display-6 m-0" id="main-quote">{quote.quoteText}</h1>
                </blockquote>
                <p className="text-end pe-2">
                  <strong>
                    <AuthorButton type="link" whitened name={quote.author} realID={quote.authorRealID} />
                  </strong>
                </p>
              </div>
              <div className="card-body text-center">
                <ShareButtons url={url} text={quote.quoteText} author={quote.author} />
              </div>
            </div>

            {/* Old code used `topics.length && ...`, which printed "0" when empty. */}
            {topics.length > 0 && (
              <footer className="card-footer text-center py-3">
                <div className="mb-2">
                  {topics.map((t) => (
                    <TopicButton key={t.realID} type="button" name={t.name} realID={t.realID} theme="weak" />
                  ))}
                </div>
                {relatedTopics.length > 0 && (
                  <div className="text-start text-theme mx-2">
                    {quote.relatedTopicDetails?.map((t, i) => (
                      <span key={`r-${t.realID}`}>
                        {i > 0 && "; "}
                        <u><TopicButton type="link" name={t.name} realID={t.realID} theme="related" /></u>
                      </span>
                    ))}
                    {quote.unrelatedTopicDetails?.map((t) => (
                      <span key={`u-${t.realID}`}>
                        {"; "}
                        <u><TopicButton type="link" name={t.name} realID={t.realID} theme="unrelated" /></u>
                      </span>
                    ))}
                  </div>
                )}
              </footer>
            )}
          </article>
        </div>
      </div>
    </main>
  );
}

function QuoteSkeleton() {
  return (
    <main className="container pt-5 mainBody" aria-busy="true">
      <div className="card bg-transparent border-0">
        <div className="card-header bg-light rounded">&nbsp;</div>
        <div className="card-body">
          <div className="card mb-3 rounded" style={{ minHeight: "16rem" }} />
        </div>
      </div>
    </main>
  );
}

function truncate(text = "", max) {
  return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;
}
