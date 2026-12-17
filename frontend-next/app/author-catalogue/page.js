// Route: /author-catalogue   (port of frontend/src/pages/AuthorCatalogueNav.js)
import { Suspense } from "react";
import { connection } from "next/server";

import { getAuthorCatalogues } from "@/lib/data";
import NameList from "@/components/NameList";

export const metadata = {
  title: "Author Catalogue",
  description: "Authors grouped into categories such as philosophers, writers and leaders, on 1001 Nuggets.",
  alternates: { canonical: "/author-catalogue" },
};

export default function AuthorCataloguePage() {
  return (
    <main className="container pt-3 mb-4">
      <h1 className="visually-hidden">Author Catalogue</h1>
      <Suspense fallback={<div className="card p-5" style={{ minHeight: "60vh" }} aria-busy="true" />}>
        <List />
      </Suspense>
    </main>
  );
}

async function List() {
  await connection(); // fetch on request (cached for a day), not at build time
  const catalogues = await getAuthorCatalogues();
  const items = catalogues.map((c) => ({ ...c, count: c.authors?.length ?? 0 }));
  return <NameList items={items} hrefPrefix="/author-catalogue" countLabel="authors" />;
}
