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
