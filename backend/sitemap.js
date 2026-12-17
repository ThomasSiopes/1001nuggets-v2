// Sitemap for search engines: /sitemap.xml (an index) plus /sitemaps/<name>.xml.
//
// Rules:
// - Only list URLs that exist and have real content. The old sitemap listed
//   /everyone, /person/*, /everywhere, /place/*, /everyquoteCat and /quoteCat/*,
//   none of which are routes on the site.
// - Authors with a single quote are left out (the /authors index hides them too,
//   and their pages are marked noindex).
// - Topics with no quotes and collections with no topics are left out.
// - Each file holds at most 45,000 URLs (Google's limit is 50,000), so quotes
//   are split into quotes-1.xml, quotes-2.xml, ... as the collection grows.
const { Author, Topic, Quote, Collection, AuthorCat, QuoteCat, Glossary } = require("./mongo/models");

const BASE_URL = "https://www.1001nuggets.com";
const MAX_URLS = 45000;
const CACHE_MS = 60 * 60 * 1000; // rebuild at most once an hour

const STATIC_PATHS = [
    "/", "/topics", "/authors", "/collections", "/author-catalogue",
    "/quote-catalogue", "/glossary", "/publications", "/about", "/privacy",
];

const MIN_AUTHOR_QUOTES = 2;

const escapeXml = (s) => String(s).replace(/[<>&'"]/g, (c) => (
    { "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" }[c]
));
const loc = (path) => `${BASE_URL}${path.split("/").map((p) => encodeURIComponent(p)).join("/")}`;

async function realIDs(Model, filter = {}) {
    const docs = await Model.find({ realID: { $exists: true, $ne: "" }, ...filter }, { realID: 1, _id: 0 }).lean();
    return docs.map((d) => d.realID);
}

// Builds { "pages": [...paths], "quotes-1": [...paths], ... }
async function buildFiles() {
    const nonEmpty = (n) => ({ [`quotes.${n - 1}`]: { $exists: true } }); // array has >= n items

    const [authors, topics, quotes, collections, authorCats, quoteCats, glossary] = await Promise.all([
        realIDs(Author, nonEmpty(MIN_AUTHOR_QUOTES)),
        realIDs(Topic, nonEmpty(1)),
        realIDs(Quote),
        realIDs(Collection, { "topics.0": { $exists: true } }),
        realIDs(AuthorCat, { "authors.0": { $exists: true } }),
        realIDs(QuoteCat, nonEmpty(1)),
        Glossary.find({ "content.0": { $exists: true } }, { typing: 1, _id: 0 }).lean().then((d) => d.map((g) => g.typing)),
    ]);

    const pages = [
        ...STATIC_PATHS,
        ...topics.map((id) => `/topic/${id}`),
        ...authors.map((id) => `/author/${id}`),
        ...collections.map((id) => `/collection/${id}`),
        ...authorCats.map((id) => `/author-catalogue/${id}`),
        ...quoteCats.map((id) => `/quote-catalogue/${id}`),
        ...glossary.filter(Boolean).map((t) => `/glossary/${t}`),
    ];

    const files = {};
    chunk(pages).forEach((paths, i) => { files[i === 0 ? "pages" : `pages-${i + 1}`] = paths; });
    chunk(quotes.map((id) => `/quote/${id}`)).forEach((paths, i) => { files[`quotes-${i + 1}`] = paths; });
    return files;
}

function chunk(list) {
    const out = [];
    for (let i = 0; i < list.length; i += MAX_URLS) out.push(list.slice(i, i + MAX_URLS));
    return out;
}

let cache = { at: 0, files: null };
async function getFiles() {
    if (!cache.files || Date.now() - cache.at > CACHE_MS) {
        cache = { at: Date.now(), files: await buildFiles() };
    }
    return cache.files;
}

function send(res, xml) {
    res.header("Content-Type", "application/xml; charset=utf-8");
    res.header("Cache-Control", "public, max-age=86400"); // 24h
    res.send(xml);
}

function registerSitemap(app) {
    app.get("/sitemap.xml", async (req, res) => {
        try {
            const files = await getFiles();
            const entries = Object.keys(files)
                .map((name) => `  <sitemap><loc>${BASE_URL}/sitemaps/${name}.xml</loc></sitemap>`)
                .join("\n");
            send(res, `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</sitemapindex>\n`);
        } catch (err) {
            console.error("Sitemap error:", err);
            res.status(500).end();
        }
    });

    app.get("/sitemaps/:name.xml", async (req, res) => {
        try {
            const paths = (await getFiles())[req.params.name];
            if (!paths) return res.status(404).end();
            const urls = paths.map((p) => `  <url><loc>${escapeXml(loc(p))}</loc></url>`).join("\n");
            send(res, `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
        } catch (err) {
            console.error("Sitemap error:", err);
            res.status(500).end();
        }
    });
}

module.exports = { registerSitemap, MIN_AUTHOR_QUOTES };
