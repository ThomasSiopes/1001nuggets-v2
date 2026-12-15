# frontend-next

The Next.js version of the 1001 Nuggets frontend. It is being migrated one page
at a time from `../frontend` (Create React App). The backend (`../backend`) is
unchanged: this app reads from the same `/graphql` endpoint.

**Migrated so far:** `/quote/:quoteRealId`, the shared NavBar/Footer, and the 404 page.
The homepage is a placeholder.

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
| `app/page.js` | The `/` route. |
| `app/quote/[quoteRealId]/page.js` | The `/quote/:quoteRealId` route. A folder in `[brackets]` is a URL parameter. |
| `app/not-found.js` | The 404 page. |
| `app/globals.css` | Copy of `frontend/src/style.css`. |
| `components/` | Shared components. Files starting with `"use client"` run in the browser too; the rest run only on the server. |
| `lib/graphql.js` | Server-side `fetch` to the backend's `/graphql`. |
| `lib/queries.js` | GraphQL query strings (copied from `frontend/src/utils/queries.js`). |
| `lib/data.js` | Cached data functions the pages call (`getQuote`, …). |
| `public/` | Static files served as-is (`/assets/images/...`, `ads.txt`). |

## Migrating the next page (recipe)

Use `app/quote/[quoteRealId]/page.js` as the template.

1. Create the folder matching the URL, e.g. `app/author/[authorRealId]/page.js`.
2. Copy the query from `frontend/src/utils/queries.js` into `lib/queries.js` as a plain string.
3. Add a `getAuthor(id)` function to `lib/data.js` with `"use cache"`, like `getQuote`.
4. In the page: export `generateStaticParams` (placeholder), `generateMetadata`
   (replaces `<Helmet>`), and a default component that renders the content inside
   `<Suspense>`.
5. Replace `useParams()` → `await params`, `useQuery()` → `await getAuthor()`,
   `<Navigate to="/404error">` → `notFound()`, `react-router` `Link to=` → `next/link` `Link href=`.
6. Anything using `useState`, `useEffect`, `onClick` or `window` goes into a small
   separate component file with `"use client"` at the top (see `components/ShareButtons.js`).
7. Don't shuffle with `Math.random()` while rendering (Topic.js and Author.js do
   this today). Sort in a fixed order, or shuffle in a client component.

## Production

```bash
npm run build && npm start
```

Set `API_ORIGIN` to where Express is listening (default `http://127.0.0.1:3001`).
Browser requests to `/graphql` are forwarded there (see `next.config.mjs`).

## Notes

- This is Next.js 16 with Cache Components turned on. Its docs ship in
  `node_modules/next/dist/docs/` and are more current than most tutorials online.
- Missing quotes show the 404 page with a `noindex` tag. The HTTP status is 200
  because the page has already started streaming; Google honors `noindex`, so
  these pages stay out of search results.
