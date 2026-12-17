// Helpers shared by the glossary pages.

export const capitalize = (s = "") => s.charAt(0).toUpperCase() + s.slice(1);

// Which kind of page a glossary entry links to, by section ("typing").
// Same mapping as the old GlossaryIndex page; anything else is a topic.
const PREFIX = {
  Topics: "/topic",
  Collections: "/collection",
  "Author Catalogue": "/author-catalogue",
  "Quote Catalogue": "/quote-catalogue",
};

export const glossaryPrefix = (typing) => PREFIX[typing] ?? "/topic";
