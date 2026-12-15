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
