// A plain centred list of links with an optional count, used by the
// collections and catalogue index pages. Server component.
import Link from "next/link";

export default function NameList({ items, hrefPrefix, countLabel }) {
  return (
    <div className="card">
      <div className="card-body text-center">
        {items.length === 0 && <p className="mb-0">Nothing here yet.</p>}
        {items.map((item) => (
          <div key={item.realID}>
            <p>
              <strong><Link href={`${hrefPrefix}/${item.realID}`} className="link-theme">{item.name}</Link></strong>
              {countLabel && item.count !== undefined && (
                <>{" "}<small className="text-muted">({item.count} {countLabel})</small></>
              )}
            </p>
            <hr />
          </div>
        ))}
      </div>
    </div>
  );
}
