// The site's main sections, as a column of buttons (homepage left card).
import Link from "next/link";

export const SECTION_LINKS = [
  { href: "/authors", label: "Authors" },
  { href: "/topics", label: "Topics" },
  { href: "/collections", label: "Collections" },
  { href: "/author-catalogue", label: "Author Catalogue" },
  { href: "/quote-catalogue", label: "Quote Catalogue" },
  { href: "/glossary", label: "Glossary" },
  { href: "/publications", label: "Publications" },
];

export default function SectionLinks() {
  return (
    <nav className="card my-4" aria-label="Sections">
      <div className="card-body">
        {SECTION_LINKS.map((l) => (
          <div key={l.href}>
            <Link href={l.href} className="btn btn-theme btn-block py-2 my-2">{l.label}</Link>
          </div>
        ))}
      </div>
    </nav>
  );
}
