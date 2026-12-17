# Deploying the Next.js site to Heroku

This replaces the old setup (Express serving the React build) with Next.js in
front of the same Express API, still in **one Heroku app and one web dyno**.
The database, the API code and its `MONGODB_URI` stay as they are.

```
visitor ──► Heroku router ──► Next.js  (port $PORT)  ──► Express + Apollo (port 3001, internal) ──► MongoDB
                               pages, HTML              /graphql, sitemap
```

- `Procfile` starts `start.js`, which runs the API in its own process and
  starts Next.js beside it. If either stops, the dyno stops and Heroku restarts it.
- Heroku's build runs the root `package.json` scripts: `install` installs
  `backend/` and `frontend-next/`; `build` builds `frontend-next/`.
- Node 22.14.0 (`engines` in `package.json`). Next.js needs at least Node 20.9; the
  old pin, Node 18, is no longer supported by Node.js.
- `frontend/` (the old React app) is no longer built or served. Delete it once
  the new site has been live for a while.

## 1. Before you deploy

Install the [Heroku CLI](https://devcenter.heroku.com/articles/heroku-cli) and
log in (`heroku login`). The commands below assume the app is called
`w1001nuggets`; check with `heroku apps`.

1. **Dyno size.** Check what the app runs on:

   ```bash
   heroku ps -a w1001nuggets
   ```

   The defaults are tuned for a **512 MB** dyno (Basic or Standard-1X). In
   testing with 20,000 quotes, a fast crawl (3 pages at a time, about 12,000
   pages) peaked at 440 MB. A much heavier burst (8 at a time, nonstop) went
   over, and Next.js restarted. See "Memory" below.

2. **Config vars.** `MONGODB_URI` must already be set (the API uses it today):

   ```bash
   heroku config -a w1001nuggets
   ```

   Nothing new is required. Optional: `API_HEAP_MB` and `WEB_HEAP_MB` (memory
   limits, see below).

3. **Domains.** Both addresses must point at the app, with automatic
   certificates on:

   ```bash
   heroku domains -a w1001nuggets
   ```

   ```bash
   heroku certs:auto -a w1001nuggets
   ```

   `www.1001nuggets.com` is the main address. `1001nuggets.com` redirects to it
   (permanent redirect, set in `frontend-next/next.config.mjs`).

4. **AdSense consent message.** Turn on the European regulations message in
   AdSense under *Privacy & messaging* (the privacy policy says it exists).

## 2. Test on a staging app first (recommended)

A second app that reads the same database lets you check everything on a real
Heroku dyno before the public sees it. The site only reads from MongoDB, so
sharing the database is safe. Pages on `*.herokuapp.com` addresses send a
`noindex` header, so Google won't index the staging copy.

```bash
heroku create 1001nuggets-staging
```

```bash
heroku config:set -a 1001nuggets-staging MONGODB_URI="$(heroku config:get MONGODB_URI -a w1001nuggets)"
```

```bash
git push https://git.heroku.com/1001nuggets-staging.git claude/nifty-mendel-3tm1h3:main
```

Then open `https://1001nuggets-staging-<id>.herokuapp.com` (the URL is printed
by `heroku create`) and go through the checklist in step 4. If your MongoDB
host only accepts listed IP addresses, it must already allow Heroku (dynos have
no fixed IP), so staging will connect the same way production does.

Delete it afterwards with `heroku apps:destroy 1001nuggets-staging`, or keep it
for testing future changes.

## 3. Deploy to production

Merge the branch into the branch Heroku deploys from (usually `main`):

- **If the app auto-deploys from GitHub** (Heroku dashboard → Deploy tab), merging
  the pull request into `main` starts the deploy.
- **If you deploy with git**, push `main` to Heroku:

  ```bash
  git push heroku main
  ```

Watch the build and start-up:

```bash
heroku logs --tail -a w1001nuggets
```

A good start ends with `API server running on port 3001...` followed by
`✓ Ready`.

**Rollback.** If something is wrong, go back to the previous release (the old
React site) in one command:

```bash
heroku rollback -a w1001nuggets
```

## 4. After deploying: checklist

1. Open a few pages: home, a topic, an author, a quote, search, `/privacy`.
2. Check what Google gets: right-click → **View Page Source** on a topic page.
   The quotes should be in the HTML.
3. `https://1001nuggets.com/topics` should redirect to `https://www.1001nuggets.com/topics`.
4. `https://www.1001nuggets.com/sitemap.xml` should list `sitemaps/pages.xml` and
   `sitemaps/quotes-1.xml`.
5. In [Google Search Console](https://search.google.com/search-console):
   - **Sitemaps**: submit `https://www.1001nuggets.com/sitemap.xml`.
   - **URL Inspection**: test a quote and a topic page, then *View crawled
     page* → the HTML should contain the quotes. Click *Request indexing* for
     the homepage and a few main pages.
   - Over the next 2 to 4 weeks, watch **Pages** (indexing). The number of
     indexed pages should rise, and "Crawled – currently not indexed" should
     fall.
6. Apply to AdSense again once Search Console shows the new pages being
   indexed, not on day one.

## Memory

Each process gets a memory limit because Node otherwise sizes itself as if it
had the whole dyno:

| Setting | Default | What |
|---|---|---|
| `API_HEAP_MB` | 160 | Express + Apollo (in `Procfile`) |
| `WEB_HEAP_MB` | 256 | Next.js (in `start.js`) |
| `cacheMaxMemorySize` | 20 MB | Next.js page/data cache (in `frontend-next/next.config.mjs`) |

If Heroku shows **R14 (memory quota exceeded)** errors or Next.js restarts in
the logs (`heap out of memory`), move to a 1 GB dyno and raise the limits:

```bash
heroku ps:type web=standard-2x -a w1001nuggets
```

```bash
heroku config:set API_HEAP_MB=256 WEB_HEAP_MB=512 -a w1001nuggets
```

Then set `cacheMaxMemorySize` back to the 50 MB default in
`frontend-next/next.config.mjs` and redeploy.

## Updating content

Pages and data are cached in memory for up to a day, and the sitemap for an
hour. Heroku restarts every dyno about once a day, which clears the cache.
After changing the database (seeders, new quotes), restart to show the changes
straight away:

```bash
heroku restart -a w1001nuggets
```
