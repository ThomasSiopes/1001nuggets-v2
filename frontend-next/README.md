# frontend-next

The Next.js version of the 1001 Nuggets frontend. It is being migrated one page
at a time from `../frontend` (Create React App). The backend (`../backend`) is
unchanged: this app reads from the same `/graphql` endpoint.

**Migrated so far:** `/quote/:quoteRealId`, `/author/:authorRealId`, `/topic/:topicRealId`,
`/authors`, `/topics`, `/` (homepage), `/collections`, `/collection/:collectionRealId`,
the shared NavBar/Footer, and the 404 page. The sitemap
is served by the backend (`backend/sitemap.js`) and forwarded through Next.js.

## Running it locally

You need two terminals.

1. Start the backend (MongoDB must be running), from the repo root:

   ```bash
   cd backend && npm run watch
   ```

2. Start Next.js:

   ```bash
   cd frontend-next && npm install && npm run dev
   ```

Open http://localhost:3000/quote/<some realID from your database>.

To check what Google sees, right-click → **View Page Source**: the quote text,
author and topic links should be in the raw HTML.

## How the folders work

| Path | What it is |
|---|---|
| `app/layout.js` | Wraps every page: `<head>` defaults, fonts, Bootstrap, NavBar, Footer, AdSense script. Replaces `public/index.html` + `App.js`. |
| `app/page.js` | The homepage: search, quote of the day, popular lists. |
| `app/collections/page.js`, `app/collection/[collectionRealId]/page.js` | Collections list and one collection's topics. |
| `app/quote/[quoteRealId]/page.js` | The `/quote/:quoteRealId` route. A folder in `[brackets]` is a URL parameter. |
| `app/author/[authorRealId]/page.js` | The `/author/:id` route, with `?page=N` paging. |
| `app/topic/[topicRealId]/page.js` | The `/topic/:id` route, with `?page=N` paging. |
| `app/authors/page.js`, `app/topics/page.js` | The A–Z index pages. |
| `app/search/[query]/page.js` | Search results, with `?page=N`. Always `noindex`. |
| `app/author-catalogue/…`, `app/quote-catalogue/…` | Catalogue lists and single catalogues. |
| `app/glossary/page.js`, `app/glossary/[typing]/page.js` | Glossary sections and their definitions. |
| `app/publications/page.js`, `app/about/page.js` | Static pages, built once by `next build`. |
| `app/not-found.js` | The 404 page. |
| `app/globals.css` | Copy of `frontend/src/style.css`. |
| `components/` | Shared components. Files starting with `"use client"` run in the browser too; the rest run only on the server. |
| `lib/graphql.js` | Server-side `fetch` to the backend's `/graphql`. |
| `lib/queries.js` | GraphQL query strings (copied from `frontend/src/utils/queries.js`). |
| `lib/data.js` | Cached data functions the pages call (`getQuote`, `getAuthor`, `getTopic`). |
| `lib/paging.js` | Fixed-order shuffle, `?page=N` handling, "related topics" counting. |
| `components/QuoteBrowser.js` | Quote card grid + pop-up carousel (client component). |
| `components/PageLinks.js` | Page-number links. |
| `components/AlphaIndex.js` | A–Z list with letter sidebar (index pages). |
| `components/NameList.js` | Simple list of links with counts (collections, catalogues). |
| `public/robots.txt` | Points crawlers at `/sitemap.xml`. |
| `lib/home-lists.js` | The hand-picked authors, topics and proverbs on the homepage. Edit here. |
| `public/` | Static files served as-is (`/assets/images/...`, `ads.txt`). |

## Adding a new page (recipe)

Every page from the old app has now been migrated.

Use `app/quote/[quoteRealId]/page.js` as the template for single items, and
`app/topic/[topicRealId]/page.js` for lists of quotes (collections, catalogues).

1. Create the folder matching the URL, e.g. `app/collection/[collectionRealId]/page.js`.
2. Copy the query from `frontend/src/utils/queries.js` into `lib/queries.js` as a plain string.
3. Add a `getCollection(id)` function to `lib/data.js` with `"use cache"`, like `getQuote`.
4. In the page: export `generateStaticParams` (placeholder), `generateMetadata`
   (replaces `<Helmet>`), and a default component that renders the content inside
   `<Suspense>`.
5. Replace `useParams()` → `await params`, `useQuery()` → `await getCollection()`,
   `<Navigate to="/404error">` → `notFound()`, `react-router` `Link to=` → `next/link` `Link href=`.
6. Anything using `useState`, `useEffect`, `onClick` or `window` goes into a small
   separate component file with `"use client"` at the top (see `components/ShareButtons.js`).
7. Don't shuffle with `Math.random()` while rendering: the server and the browser
   would disagree. Use `seededShuffle(items, id)` from `lib/paging.js`.
8. Lists of quotes: use `<QuoteBrowser quotes={...} />` and `<PageLinks />`.

## What gets indexed

- Authors with fewer than 2 quotes (`MIN_AUTHOR_QUOTES` in `lib/data.js`) and
  topics with no quotes are hidden from the index pages, left out of the
  sitemap, and marked `noindex` (links on them are still followed). Change the
  number in both `lib/data.js` and `backend/sitemap.js` together.
- Collections with no topics, quote catalogues with no quotes, author
  catalogues with no authors and empty glossary sections are also noindex and
  left out of the sitemap.
- Search result pages are always noindex: Google treats indexed internal
  search pages as thin content. Search needs at least 4 characters
  (`MIN_SEARCH_LENGTH` in `lib/data.js`).
- `/sitemap.xml` is an index of `/sitemaps/pages.xml` and `/sitemaps/quotes-N.xml`
  (45,000 URLs per file). It only lists routes that exist.

## Testing tips

- To restart the production server, stop the process named `next-server`
  (it renames itself, so stopping "next start" misses it). A stale server keeps
  serving pages that point at CSS files a newer build has replaced.
- `npm run build` doesn't need the backend running; pages that list things
  fetch their data when visited.

## Production

See [`../DEPLOY.md`](../DEPLOY.md). In short: Heroku runs `start.js` at the
repo root, which starts the Express API on port 3001 and `next start` on
`$PORT`. To try the same thing locally:

```bash
npm run build && cd .. && PORT=3000 node start.js
```

`API_ORIGIN` (default `http://127.0.0.1:3001`) is where Next.js finds Express.
Browser requests to `/graphql` are forwarded there (see `next.config.mjs`).

## Notes

- This is Next.js 16 with Cache Components turned on. Its docs ship in
  `node_modules/next/dist/docs/` and are more current than most tutorials online.
- Pages are real URLs (`?page=2`), each with its own title and canonical tag,
  so Google can reach every quote. A page number that doesn't exist is a 404.
- Missing quotes, authors and topics show the 404 page with a `noindex` tag. The HTTP status is 200
  because the page has already started streaming; Google honors `noindex`, so
  these pages stay out of search results.
