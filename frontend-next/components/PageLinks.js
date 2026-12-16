// Page-number links (1 … 4 5 [6] 7 8 … 20). Server component.
// The old version kept the page in React state, so every page past the first
// was invisible to Google. These are real links to ?page=N.
import Link from "next/link";

function getPageNumbers(current, total, siblings) {
  if (total <= siblings * 2 + 5) return Array.from({ length: total }, (_, i) => i + 1);

  const left = Math.max(current - siblings, 1);
  const right = Math.min(current + siblings, total);
  const showLeftGap = left > 2;
  const showRightGap = right < total - 1;

  if (!showLeftGap && showRightGap) {
    return [...Array.from({ length: 3 + siblings * 2 }, (_, i) => i + 1), "gap", total];
  }
  if (showLeftGap && !showRightGap) {
    const count = 3 + siblings * 2;
    return [1, "gap", ...Array.from({ length: count }, (_, i) => total - count + i + 1)];
  }
  return [1, "gap", ...Array.from({ length: right - left + 1 }, (_, i) => left + i), "gap", total];
}

export default function PageLinks({ basePath, page, totalPages, className = "" }) {
  if (totalPages <= 1) return null;
  const href = (p) => (p === 1 ? basePath : `${basePath}?page=${p}`);

  return (
    <nav aria-label="Pages">
      <ul className={`pagination pagination-md justify-content-center flex-wrap ${className}`}>
        {getPageNumbers(page, totalPages, 2).map((p, i) =>
          p === "gap" ? (
            <li key={`gap-${i}`} className="page-item disabled"><span className="page-link">…</span></li>
          ) : (
            <li key={p} className={`page-item${p === page ? " active" : ""}`}>
              <Link className="page-link" href={href(p)} aria-current={p === page ? "page" : undefined}>{p}</Link>
            </li>
          )
        )}
      </ul>
    </nav>
  );
}
