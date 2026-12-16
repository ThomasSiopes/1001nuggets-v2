// Route: /topics   (port of frontend/src/pages/TopicNav.js)
import { Suspense } from "react";
import { connection } from "next/server";

import { getTopicIndex } from "@/lib/data";
import AlphaIndex from "@/components/AlphaIndex";

export const metadata = {
  title: "1001 Nuggets - All Topics A–Z",
  description: "Browse quotes by topic, A to Z, on 1001 Nuggets.",
  alternates: { canonical: "/topics" },
};

export default function TopicsPage() {
  return (
    <main className="container pt-3 mb-4">
      <h1 className="visually-hidden">All topics</h1>
      <Suspense fallback={<div className="card p-5" style={{ minHeight: "60vh" }} aria-busy="true" />}>
        <TopicList />
      </Suspense>
    </main>
  );
}

async function TopicList() {
  // Render on request rather than at build time, so `next build` doesn't need
  // the backend. The list itself is still cached for a day by getTopicIndex.
  await connection();
  const topics = await getTopicIndex();
  return <AlphaIndex items={topics} hrefPrefix="/topic" />;
}
