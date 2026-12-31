// Helpers shared by the author and topic pages.

export const QUOTES_PER_PAGE = 30;

// Mixes the quotes up like the old shuffle(), but the same way every time for
// a given seed (the author's or topic's id). Math.random() would give the
// server and the browser different orders, and page 2 would change on reload.
export function seededShuffle(items, seed) {
  let h = 2166136261;
  for (const ch of String(seed)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  const rand = () => {
    h += 0x6d2b79f5;
    let t = h;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// Reads ?page=N. Returns null when N is not a page that exists.
export function parsePage(raw, totalPages) {
  if (raw === undefined) return 1;
  const n = Number(Array.isArray(raw) ? raw[0] : raw);
  if (!Number.isInteger(n) || n < 1 || n > totalPages) return null;
  return n;
}

export function paginate(items, page) {
  const totalPages = Math.max(1, Math.ceil(items.length / QUOTES_PER_PAGE));
  const start = (page - 1) * QUOTES_PER_PAGE;
  return { totalPages, pageItems: items.slice(start, start + QUOTES_PER_PAGE) };
}

// The most common topics across a list of quotes, as [{ name, realID, count }].
// Used for the "related topics" boxes, which add unique links to each page.
// Counts each quote's own topics, plus its related and/or unrelated topics
// when includeRelated / includeUnrelated are set.
export function topTopics(quotes, { exclude, limit = 12, includeRelated = false, includeUnrelated = false } = {}) {
  const counts = new Map();
  for (const q of quotes) {
    const lists = [q.topicDetails];
    if (includeRelated) lists.push(q.relatedTopicDetails);
    if (includeUnrelated) lists.push(q.unrelatedTopicDetails);
    for (const t of lists.flat()) {
      if (!t?.realID || t.realID === exclude) continue;
      const entry = counts.get(t.realID) || { ...t, count: 0 };
      entry.count++;
      counts.set(t.realID, entry);
    }
  }
  return [...counts.values()]
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
    .slice(0, limit);
}

export function truncate(text = "", max) {
  return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;
}

// URL parameters such as /search/hello%20world or /glossary/Author%20Catalogue.
// Decodes them if they still contain %-escapes; leaves them alone otherwise.
export function decodeParam(value = "") {
  if (!/%[0-9A-Fa-f]{2}/.test(value)) return value;
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}
