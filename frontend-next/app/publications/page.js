// Route: /publications   (port of frontend/src/pages/Publications.js)
// Fully static: built once at `next build`.
import Image from "next/image";
import Link from "next/link";

const AMAZON_URL = "https://www.amazon.com/dp/B0H4GKDCGB";

const BOOKS = [
  { title: "1001 Nuggets: Book 1", image: "book1" },
  { title: "1001 Nuggets: Book 2", image: "book2" },
  { title: "1001 Nuggets: Book 3", image: "book3" },
  { title: "1001 Nuggets: Book 4", image: "book4" },
  { title: "1001 Nuggets: Book 5", image: "book5" },
  { title: "1001 Nuggets: Book 6", image: "book6" },
  { title: "1001 Nuggets: Lite", image: "bookLite" },
  { title: "1001 Nuggets: Scrapbook", image: "bookSB" },
];

export const metadata = {
  title: "Publications",
  description: "The 1001 Nuggets books: six volumes of quotations, plus 1001 Nuggets Lite and the 1001 Nuggets Scrapbook.",
  alternates: { canonical: "/publications" },
};

export default function PublicationsPage() {
  return (
    <main className="container pt-3 mainBody">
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
                  <a href={AMAZON_URL} className="btn btn-theme" target="_blank" rel="noopener">{b.title}</a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
