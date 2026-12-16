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
