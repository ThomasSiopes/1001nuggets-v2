const express = require("express");
const { ApolloServer } = require("apollo-server-express");
const cors = require("cors");

const { typeDefs, resolvers } = require("./mongo/schemas");
const { createLoaders } = require("./mongo/schemas/loaders");
const { registerSitemap } = require("./sitemap");

const db = require("./config/connection");

// API_PORT when run by ../start.js (where PORT is the public site's port).
const PORT = process.env.API_PORT || process.env.PORT || 3001;
const app = express();

const server = new ApolloServer({
    typeDefs,
    resolvers,
    context: () => ({
        loaders: createLoaders(),
    }), 
    cache: "bounded"
});

app.use(cors({
    origin: [
        "http://localhost:3000", //web
        "capacitor://localhost", //IOS cap
        "http://localhost", //Android cap
    ],
    credentials: true
}));

app.use(express.urlencoded({ extended: false }));
app.use(express.json());
app.use(express.static("public"));

async function middleWare() {
    await server.start();
    server.applyMiddleware({ app });
}

middleWare();

// /sitemap.xml and /sitemaps/*.xml (see sitemap.js). Registered for every
// environment so the Next.js frontend can forward these URLs here.
registerSitemap(app);

// Pages are served by Next.js (frontend-next), which runs alongside this
// server and forwards /graphql and the sitemap URLs here (see start.js).

db.once("open", () => {
    app.listen(PORT, ()=> {
        console.log(`API server running on port ${PORT}...`);
        console.log(`Playground at http://127.0.0.1:${PORT}${server.graphqlPath}`);
    })
})