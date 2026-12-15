// Route: /   — TEMPORARY placeholder until frontend/src/pages/Home.js is migrated.
import Link from "next/link";

export default function Home() {
  return (
    <main className="container pt-5 mainBody">
      <div className="card p-5 rounded">
        <h1 className="h3">1001 Nuggets (Next.js migration in progress)</h1>
        <p className="mt-3 mb-0">
          Only the quote page is migrated so far. Open any <code>/quote/&lt;id&gt;</code> URL, or browse{" "}
          <Link className="link-theme" href="/topics">topics</Link>.
        </p>
      </div>
    </main>
  );
}
