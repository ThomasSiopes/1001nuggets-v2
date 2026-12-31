// Same queries as frontend/src/utils/queries.js, as plain strings.
// (Apollo's gql`` tag isn't needed for server-side fetches.)

export const QUERY_QUOTE_REALID = `
  query getQuoteR($quoteRealId: String!) {
    quoteR(quoteRealId: $quoteRealId) {
      _id
      quoteText
      author
      topics
      realID
      authorRealID
      topicDetails { name realID }
      relatedTopicDetails { name realID }
      unrelatedTopicDetails { name realID }
    }
  }
`;

// Fields every quote card needs.
const QUOTE_FIELDS = `
  quoteText
  author
  realID
  authorRealID
  topicDetails { name realID }
  relatedTopicDetails { name realID }
  unrelatedTopicDetails { name realID }
`;

export const QUERY_AUTHOR_REALID = `
  query getAuthorR($authorRealId: String!) {
    authorR(authorRealId: $authorRealId) {
      name
      realID
      biography
      relatedAuthorDetails { name realID }
      quotes { ${QUOTE_FIELDS} }
    }
  }
`;

export const QUERY_TOPIC_REALID = `
  query topicR($topicRealId: String!) {
    topicR(topicRealId: $topicRealId) {
      name
      realID
      description
      quotes { ${QUOTE_FIELDS} }
    }
  }
`;

// A–Z index pages: names and counts only (see authorIndex/topicIndex in the backend).
export const QUERY_AUTHOR_INDEX = `
  query { authorIndex { name realID sortName quoteCount } }
`;

export const QUERY_TOPIC_INDEX = `
  query { topicIndex { name realID sortName quoteCount } }
`;

export const QUERY_QOTD = `
  query { dailyQuote { index } }
`;

export const QUERY_COLLECTION_ALL = `
  query { collections { name realID sortedName topics } }
`;

export const QUERY_COLLECTION_REALID = `
  query collectionR($collectionRealId: String!) {
    collectionR(collectionRealId: $collectionRealId) {
      name
      realID
      topicDetails { name realID }
    }
  }
`;

export const QUERY_QUOTE_RESULT = `
  query getQuoteResult($input: String!) {
    quoteResult(input: $input) { ${QUOTE_FIELDS} }
  }
`;

export const QUERY_AUTHORCAT_ALL = `
  query { authorCats { name realID sortedName authors } }
`;

export const QUERY_AUTHORCAT_REALID = `
  query getAuthorCatByRealId($authorCatRealId: String!) {
    authorCatR(authorCatRealId: $authorCatRealId) {
      name
      realID
      authorDetails { name realID }
    }
  }
`;

export const QUERY_QUOTECAT_INDEX = `
  query { quoteCatIndex { name realID sortName quoteCount } }
`;

export const QUERY_QUOTECAT_REALID = `
  query quoteCatR($quoteCatRealId: String!) {
    quoteCatR(quoteCatRealId: $quoteCatRealId) {
      name
      realID
      quotes { ${QUOTE_FIELDS} }
    }
  }
`;

export const QUERY_GLOSSARY_ALL = `
  query { glossaryAll { typing sortedName } }
`;

export const QUERY_GLOSSARY_TYPING = `
  query getGlossaryByType($typing: String!) {
    glossaryType(typing: $typing) {
      typing
      content { index definition sortedName realID }
    }
  }
`;
