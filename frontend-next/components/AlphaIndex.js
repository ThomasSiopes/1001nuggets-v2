// A–Z list of links with a letter sidebar. Server component.
// Port of the layout in frontend/src/pages/TopicNav.js / AuthorNav.js and
// TopicNavInst / AuthorNavInst. The old version ran 26 separate queries in the
// browser; this one gets a single list on the server, so every link is in
// the HTML. The sidebar letters are plain #anchor links (no JavaScript).
import Link from "next/link";

const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

function groupByLetter(items) {
  const groups = new Map();
  for (const item of items) {
    const first = (item.sortName || item.name || "").trim().charAt(0).toUpperCase();
    const key = LETTERS.includes(first) ? first : "#";
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(item);
  }
  // "#" (names starting with a digit or symbol) goes last.
  return [...LETTERS, "#"].filter((l) => groups.has(l)).map((l) => [l, groups.get(l)]);
}

export default function AlphaIndex({ items, hrefPrefix }) {
  const groups = groupByLetter(items);
  const present = new Set(groups.map(([l]) => l));

  return (
    <div className="row justify-content-center navPage-body">
      <div className="col">
        <div className="card">
          <div className="card-body">
            {groups.map(([letter, list]) => (
              <section key={letter} className="text-center mb-2" aria-labelledby={`letter-${letter}`}>
                <h2 id={letter === "#" ? "other" : letter} className="h6 mb-0">
                  <strong id={`letter-${letter}`}>{letter}</strong>
                </h2>
                <hr />
                {list.map((item) => (
                  <div key={item.realID}>
                    <p>
                      <strong>
                        <Link href={`${hrefPrefix}/${item.realID}`} className="link-theme">{item.name}</Link>
                      </strong>{" "}
                      <small className="text-muted">({item.quoteCount})</small>
                    </p>
                    <hr />
                  </div>
                ))}
              </section>
            ))}
          </div>
        </div>
      </div>
      <nav className="col-05 p-0 text-center" aria-label="Jump to letter">
        <div className="row fitter px-0 py-2 ms-0 align-items-center justify-content-center">
          {LETTERS.map((l) => (
            <div className="p-0 mx-0 float-left sidebar-text" key={l}>
              {present.has(l)
                ? <a href={`#${l}`} className="text-white text-decoration-none">{l}</a>
                : <span className="text-white opacity-50">{l}</span>}
            </div>
          ))}
        </div>
      </nav>
    </div>
  );
}
