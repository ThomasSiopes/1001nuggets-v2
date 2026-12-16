// Route: /authors   (port of frontend/src/pages/AuthorNav.js)
import { Suspense } from "react";
import { connection } from "next/server";

import { getAuthorIndex } from "@/lib/data";
import AlphaIndex from "@/components/AlphaIndex";

export const metadata = {
  title: "1001 Nuggets - All Authors A–Z",
  description: "Browse quotes by author: philosophers, writers, scientists and leaders, sorted by last name, on 1001 Nuggets.",
  alternates: { canonical: "/authors" },
};

export default function AuthorsPage() {
  return (
    <main className="container pt-3 mb-4">
      <h1 className="visually-hidden">All authors</h1>
      <Suspense fallback={<div className="card p-5" style={{ minHeight: "60vh" }} aria-busy="true" />}>
        <AuthorList />
      </Suspense>
    </main>
  );
}

async function AuthorList() {
  // See app/topics/page.js for why connection() is here.
  await connection();
  const authors = await getAuthorIndex(); // only authors with 2+ quotes, as before
  return <AlphaIndex items={authors} hrefPrefix="/author" />;
}
