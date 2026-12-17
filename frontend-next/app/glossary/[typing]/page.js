// Route: /glossary/:typing   (port of frontend/src/pages/GlossaryIndex.js)
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { getGlossarySection, PLACEHOLDER_ID } from "@/lib/data";
import { decodeParam, truncate } from "@/lib/paging";
import { capitalize, glossaryPrefix } from "@/lib/glossary";

export async function generateStaticParams() {
  return [{ typing: PLACEHOLDER_ID }];
}

async function load(params) {
  const { typing } = await params;
  const section = await getGlossarySection(decodeParam(typing));
  if (!section) return null;
  const entries = [...(section.content ?? [])].sort((a, b) =>
    (a.sortedName || a.index || "").localeCompare(b.sortedName || b.index || ""));
  return { section, entries };
}

export async function generateMetadata({ params }) {
  const data = await load(params);
  if (!data) return { title: "Glossary section not found" };

  const { section, entries } = data;
  const name = capitalize(section.typing);
  const title = `Glossary: ${name}`;
  const first = entries[0];
  const description = first
    ? `${entries.length} definitions. ${first.index}: ${truncate(first.definition ?? "", 120)}`
    : `Glossary of ${name.toLowerCase()} on 1001 Nuggets.`;
  const url = `/glossary/${encodeURIComponent(section.typing)}`;

  return {
    title,
    description,
    alternates: { canonical: url },
    ...(entries.length === 0 && { robots: { index: false, follow: true } }),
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
  const { section, entries } = data;
  const name = capitalize(section.typing);
  const prefix = glossaryPrefix(section.typing);

  return (
    <main className="container pt-3 mainBody">
      <div className="card">
        <nav className="card-header" aria-label="Breadcrumb">
          <Link className="link-theme" href="/">Home</Link> {">"}{" "}
          <Link className="link-theme" href="/glossary">Glossary</Link> {">"} {name}
        </nav>
        <div className="card-body">
          <h1 className="text-center">{name}</h1>
          <hr />
          {entries.length === 0 && <p>No definitions yet.</p>}
          {entries.map((e, i) => (
            <div key={e.realID ?? `${e.index}-${i}`}>
              <p>
                <strong>
                  {e.realID ? <Link className="link-theme" href={`${prefix}/${e.realID}`}>{e.index}</Link> : e.index}
                </strong>
                {e.definition && <> - {e.definition}</>}
              </p>
              <hr />
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
