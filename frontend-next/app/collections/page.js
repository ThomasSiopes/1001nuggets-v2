// Route: /collections   (port of frontend/src/pages/CollectionNav.js)
// The old page ran 26 browser queries (one per letter); this is one cached
// server-side list, so every link is in the HTML.
import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";

import { getCollections } from "@/lib/data";

export const metadata = {
  title: "Collections",
  description: "Quote collections on 1001 Nuggets: hand-picked groups of related topics to browse together.",
  alternates: { canonical: "/collections" },
};

export default function CollectionsPage() {
  return (
    <main className="container pt-3 mb-4">
      <h1 className="visually-hidden">Collections</h1>
      <Suspense fallback={<div className="card p-5" style={{ minHeight: "60vh" }} aria-busy="true" />}>
        <CollectionList />
      </Suspense>
    </main>
  );
}

async function CollectionList() {
  await connection(); // fetch on request (cached for a day), not at build time
  const collections = await getCollections();

  return (
    <div className="card">
      <div className="card-body text-center">
        {collections.map((c) => (
          <div key={c.realID}>
            <p>
              <strong><Link href={`/collection/${c.realID}`} className="link-theme">{c.name}</Link></strong>{" "}
              <small className="text-muted">({c.topics?.length ?? 0} topics)</small>
            </p>
            <hr />
          </div>
        ))}
      </div>
    </div>
  );
}
