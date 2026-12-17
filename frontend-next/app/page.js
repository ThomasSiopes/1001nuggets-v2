// Route: /   (port of frontend/src/pages/Home.js, LargeHome, HomeSmall,
// QuoteOfTheDay, HomePagePopularWidget and HomePagePopularAuthorWidget)
//
// Changes from the old homepage:
// - One page for all screen sizes. The old one put a phone version and a
//   desktop version in the HTML and hid one with CSS, and listed the 256
//   "popular authors" three times (phone/tablet/desktop layouts).
// - Phones see only the title, search box and "Find Nuggets" button, as
//   before. The quote of the day and the lists below are hidden on phones
//   with CSS (d-none d-sm-block) but stay in the HTML, so Google, which
//   indexes the phone version, still sees the text and follows the links.
// - Links use lowercase paths (/author/..., /topic/...). The old widget linked
//   to /Author/... and /Topic/..., which Google treats as separate URLs.
import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";

import { getQuoteOfTheDay } from "@/lib/data";
import { SITE_URL } from "@/lib/site";
import { POPULAR_AUTHORS, POPULAR_TOPICS, PROVERBS, MORE_AUTHORS } from "@/lib/home-lists";
import HomeSearch from "@/components/HomeSearch";
import FindNuggets from "@/components/FindNuggets";
import SectionLinks from "@/components/SectionLinks";
import ShareButtons from "@/components/ShareButtons";
import AuthorButton from "@/components/AuthorButton";
import TopicButton from "@/components/TopicButton";
import JsonLd from "@/components/JsonLd";

const DESCRIPTION = "Read over 20,000 organized quotes and proverbs, sorted by author and topic, all at the push of a button.";

export const metadata = {
  title: { absolute: "1001 Nuggets: Quotes and Proverbs by Author and Topic" },
  description: DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: { title: "1001 Nuggets", description: DESCRIPTION, url: "/" },
};

export default function Home() {
  return (
    <main className="text-center bg-main">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: "1001 Nuggets",
          url: SITE_URL,
          description: DESCRIPTION,
          potentialAction: {
            "@type": "SearchAction",
            target: { "@type": "EntryPoint", urlTemplate: `${SITE_URL}/search/{search_term_string}` },
            "query-input": "required name=search_term_string",
          },
        }}
      />

      <div className="container text-white home-hero">
        <h1 className="pt-sm-5 mb-1">1001 NUGGETS</h1>
        <span id="homeSubtext">EVERYTHING • EVERYONE • EVERYWHERE</span>
        <HomeSearch />
        <FindNuggets />
      </div>

      {/* Hidden on phones (below 576px wide); see the note at the top. */}
      <div className="container d-none d-sm-block">
        <div className="row mb-3">
          <div className="d-none d-sm-block col-sm-4 col-lg-3">
            <SectionLinks />
          </div>
          <div className="col-12 col-sm-8 col-lg-9">
            <Suspense fallback={<div className="card my-4" style={{ minHeight: "20rem" }} aria-busy="true" />}>
              <QuoteOfTheDay />
            </Suspense>
          </div>
          <div className="col-12">
            <PopularLists />
          </div>
          <div className="col-12">
            <MoreAuthors />
          </div>
        </div>
      </div>
    </main>
  );
}

async function QuoteOfTheDay() {
  // Fetch on request (cached for an hour), not at build time.
  await connection();
  const quote = await getQuoteOfTheDay();

  if (!quote) {
    return <div className="card my-4"><div className="card-body"><h2 className="h4">No current quote of the day</h2></div></div>;
  }

  return (
    <section className="card my-4" aria-labelledby="qotd-heading">
      <div id="quote-page">
        <div className="card-title bg-light text-black py-2 mb-0">
          <h2 id="qotd-heading" className="h4 mb-0">Quote of the Day</h2>
        </div>
        <div className="card-body">
          <p className="display-6 text-center">
            <Link href={`/quote/${quote.realID}`} className="quote-card-link">
              <span className="quote-body font-poppins" id="main-quote">{quote.quoteText}</span>
            </Link>
          </p>
          <p className="text-end pe-2">
            <strong><AuthorButton type="link" name={quote.author} realID={quote.authorRealID} /></strong>
          </p>
        </div>
        <div className="card-body text-center">
          <ShareButtons url={`${SITE_URL}/quote/${quote.realID}`} text={quote.quoteText} author={quote.author} />
        </div>
      </div>
      {quote.topicDetails?.length > 0 && (
        <div className="card-footer text-center py-3">
          {quote.topicDetails.map((t) => (
            <TopicButton key={t.realID} type="button" name={t.name} realID={t.realID} theme="weak" />
          ))}
        </div>
      )}
    </section>
  );
}

function LinkList({ title, items, hrefPrefix, more }) {
  return (
    <div className="col-12 col-md-4 mb-3 mb-md-0">
      <h2 className="h6 fw-normal">{title}</h2>
      <ul className="list-unstyled mb-0">
        {items.map((item) => (
          <li key={item.realID}><Link href={`${hrefPrefix}/${item.realID}`}>{item.name}</Link></li>
        ))}
      </ul>
      {more && <Link href={more.href} className="btn btn-theme my-2">{more.label}</Link>}
    </div>
  );
}

function PopularLists() {
  return (
    <section className="card" aria-label="Popular authors, topics and proverbs">
      <div className="card-body">
        <div className="row">
          <LinkList title="Popular Authors" items={POPULAR_AUTHORS} hrefPrefix="/author" more={{ href: "/authors", label: "More Authors" }} />
          <LinkList title="Popular Topics" items={POPULAR_TOPICS} hrefPrefix="/topic" more={{ href: "/topics", label: "More Topics" }} />
          <LinkList title="1001 Proverbs" items={PROVERBS} hrefPrefix="/author" />
        </div>
      </div>
    </section>
  );
}

function MoreAuthors() {
  return (
    <section className="card my-4" aria-labelledby="more-authors">
      <div className="card-body">
        <h2 id="more-authors" className="h6 fw-normal">
          For more inspirational and motivational quotes, explore our collection of popular authors:
        </h2>
        <ul className="list-unstyled home-author-columns mb-0">
          {MORE_AUTHORS.map((a) => (
            <li key={a.realID} className="mb-1"><Link href={`/author/${a.realID}`}>{a.name}</Link></li>
          ))}
        </ul>
      </div>
    </section>
  );
}
