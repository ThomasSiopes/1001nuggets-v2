// Shown for unknown URLs and whenever a page calls notFound().
// Replaces frontend/src/pages/DNE.js and 404error.js.
import Link from "next/link";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main className="container pt-5 mainBody text-center">
      <div className="card p-5 rounded">
        <h1 className="h3">Sorry, we couldn&apos;t find that page.</h1>
        <p className="mt-3">
          Try the <Link className="link-theme" href="/topics">topics</Link> or{" "}
          <Link className="link-theme" href="/authors">authors</Link> lists, or go back{" "}
          <Link className="link-theme" href="/">home</Link>.
        </p>
      </div>
    </main>
  );
}
