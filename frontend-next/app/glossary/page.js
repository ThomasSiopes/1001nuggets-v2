// Route: /glossary   (port of frontend/src/pages/GlossaryNav.js)
import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";

import { getGlossarySections } from "@/lib/data";
import { capitalize } from "@/lib/glossary";

export const metadata = {
  title: "Glossary",
  description: "Definitions of the topics, collections and catalogues used to organise quotes on 1001 Nuggets.",
  alternates: { canonical: "/glossary" },
};

export default function GlossaryPage() {
  return (
    <main className="container pt-3 mb-4">
      <div className="card">
        <div className="card-header text-center"><h1 className="mb-0">GLOSSARY</h1></div>
        <div className="card-body">
          <Suspense fallback={<div style={{ minHeight: "40vh" }} aria-busy="true" />}>
            <Sections />
          </Suspense>
        </div>
      </div>
    </main>
  );
}

async function Sections() {
  await connection(); // fetch on request (cached for a day), not at build time
  const sections = await getGlossarySections();
  return sections.map((s) => (
    <Link key={s.typing} href={`/glossary/${encodeURIComponent(s.typing)}`} className="btn btn-weak btn-block py-3 mb-2">
      {capitalize(s.typing)}
    </Link>
  ));
}
