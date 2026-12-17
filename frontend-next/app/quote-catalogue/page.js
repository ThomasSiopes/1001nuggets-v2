// Route: /quote-catalogue   (port of frontend/src/pages/QuoteCatalogueNav.js)
import { Suspense } from "react";
import { connection } from "next/server";

import { getQuoteCatalogues } from "@/lib/data";
import NameList from "@/components/NameList";

export const metadata = {
  title: "Quote Catalogue",
  description: "Quotes and proverbs grouped by category, on 1001 Nuggets.",
  alternates: { canonical: "/quote-catalogue" },
};

export default function QuoteCataloguePage() {
  return (
    <main className="container pt-3 mb-4">
      <h1 className="visually-hidden">Quote Catalogue</h1>
      <Suspense fallback={<div className="card p-5" style={{ minHeight: "60vh" }} aria-busy="true" />}>
        <List />
      </Suspense>
    </main>
  );
}

async function List() {
  await connection(); // fetch on request (cached for a day), not at build time
  const catalogues = await getQuoteCatalogues(); // categories with at least one quote
  const items = catalogues.map((c) => ({ ...c, count: c.quoteCount }));
  return <NameList items={items} hrefPrefix="/quote-catalogue" countLabel="quotes" />;
}
