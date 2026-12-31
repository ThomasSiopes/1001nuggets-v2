// Route: /publications   (port of frontend/src/pages/Publications.js)
// Fully static: built once at `next build`.
import Image from "next/image";
import Link from "next/link";

const BOOKS = [
  { title: "1001 Nuggets: Book 1", image: "book1", link: "https://a.co/d/00fAPs08", description: "An installation into the 1001 Nuggets series." },
  { title: "1001 Nuggets: Book 2", image: "book2", link: "https://a.co/d/03uvShpM", description: "An installation into the 1001 Nuggets series." },
  { title: "1001 Nuggets: Book 3", image: "book3", link: "https://a.co/d/00FMG9jw", description: "An installation into the 1001 Nuggets series." },
  { title: "1001 Nuggets: Book 4", image: "book4", link: "https://a.co/d/00ia3NKI", description: "An installation into the 1001 Nuggets series." },
  { title: "1001 Nuggets: Book 5", image: "book5", link: "https://a.co/d/02DbT8IG", description: "An installation into the 1001 Nuggets series." },
  { title: "1001 Nuggets: Book 6", image: "book6", link: "https://a.co/d/0fUwyAOI", description: "An installation into the 1001 Nuggets series." },
  { title: "Nuggets Lite", image: "bookLite", link: "https://a.co/d/09Y2ydgq", description: "An installation into the 1001 Nuggets series." },
  { title: "The Nuggets Scrapbook", image: "bookSB", link: "https://a.co/d/06j7r5GK", description: "An installation into the 1001 Nuggets series." },
];

export const metadata = {
  title: "Publications",
  description: "The 1001 Nuggets books: six volumes of quotations, plus 1001 Nuggets Lite and the 1001 Nuggets Scrapbook.",
  alternates: { canonical: "/publications" },
};

export default function PublicationsPage() {
  return (
    <main className="container py-3 mainBody">
      <div className="card">
        <nav className="card-header" aria-label="Breadcrumb">
          <Link className="link-theme" href="/">Home</Link> {">"} Publications
        </nav>
        <div className="card-body">
          <h1 className="text-center h3 mb-3">Publications</h1>
          <div className="row">
            {BOOKS.map((b) => (
              <div key={b.image} className="col-12 col-sm-6 my-2">
                <div className="card h-100 text-center p-3">
                  <Image
                    src={`/assets/images/bookpics/${b.image}.webp`}
                    alt={`Cover of ${b.title}`}
                    width={300}
                    height={450}
                    className="mx-auto mb-3"
                    style={{ width: "auto", height: "auto", maxWidth: "100%", maxHeight: "20rem" }}
                  />
                  <a href={b.link} className="btn btn-theme" target="_blank" rel="noopener">{b.title}</a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
