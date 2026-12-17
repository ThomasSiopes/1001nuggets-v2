const { Author, Topic, Quote, Collection, QOTD, AuthorCat, People, QuoteCat, Everywhere, Glossary } = require("../models");

// Most quotes a search returns. Keep in step with SEARCH_RESULT_LIMIT in
// frontend-next/lib/data.js.
const MAX_SEARCH_RESULTS = 300;

// For the A-Z index pages: name, id and quote count only. Counting the array
// in MongoDB avoids loading every quote of every author/topic (.populate).
const indexPipeline = (sortField) => [
    { $project: {
        _id: 0,
        name: 1,
        realID: 1,
        sortName: { $ifNull: [`$${sortField}`, "$name"] },
        quoteCount: { $size: { $ifNull: ["$quotes", []] } },
    } },
    { $sort: { sortName: 1, name: 1 } },
];

const resolvers = {
    Query: {
        authorIndex: async () => Author.aggregate(indexPipeline("lastName")),
        topicIndex: async () => Topic.aggregate(indexPipeline("sortedName")),
        quoteCatIndex: async () => QuoteCat.aggregate(indexPipeline("sortedName")),
        
        // authors
        authors: async() => {
            return Author.find().populate('quotes');
        },
        authorName: async (parent, { name }) => {
            return Author.findOne({ name }).populate('quotes');
        },
        authorID: async (parent, { authorId }) => {
            return Author.findOne({ _id: authorId }).populate('quotes');
        },
        authorR: async (parent, { authorRealId }) => {
            return Author.findOne({ realID: authorRealId }).populate('quotes');
        },
        authorLetter: async (parent, { letter }) => {
            return Author.find({lastName: {$regex: '^' + letter, $options: 'i'}}).populate('quotes');
        },
        
        // topics
        topics: async () => {
            return Topic.find().populate('quotes');
        },
        topicName: async (parent, { name }) => {
            return Topic.findOne({ name }).populate('quotes');
        },
        topicID: async (parent, { topicId }) => {
            return Topic.findOne({ _id: topicId }).populate('quotes');
        },
        topicR: async (parent, { topicRealId }) => {
            return Topic.findOne({ realID: topicRealId }).populate('quotes');;
        },
        topicLetter: async (parent, { letter }) => {
            return Topic.find({sortedName: {$regex: '^' + letter, $options: 'i'}}).populate('quotes');
        },
        
        // collections
        collections: async () => {
            return Collection.find();
        },
        collectionName: async (parent, { name }) => {
            return Collection.findOne({ name });
        },
        collectionID: async (parent, { collectionId }) => {
            return Collection.findOne({ _id: collectionId });
        },
        collectionR: async (parent, { collectionRealId }) => {
            return Collection.findOne({ realID: collectionRealId });
        },
        collectionLetter: async (parent, { letter }) => {
            return Collection.find({sortedName: {$regex: '^' + letter, $options: 'i'}});
        },
        
        // quotes
        quotes: async () => {
            return Quote.find();
        },
        quoteSP: async (parent, { somePeople }) => {
            return Quote.find({somePeople: true})
        },
        quote: async (parent, { quoteId }) => {
            return Quote.findOne({ _id: quoteId })
        },
        quoteR: async (parent, { quoteRealId }) => {
            return Quote.findOne({ realID: quoteRealId })
        },
        quoteResult: async (parent, { input }) => {
            const sanitized = input.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            // Capped: a common word can match thousands of quotes, and loading
            // them all at once can run the server out of memory.
            return Quote.find({quoteText: {$regex: sanitized, $options: 'i'}}).limit(MAX_SEARCH_RESULTS);
        },
        quoteResultP: async (parent, { input, limit }) => {
            const sanitized = input.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            return Quote.find({quoteText: {$regex: sanitized, $options: 'i'}}).limit(Math.min(limit || MAX_SEARCH_RESULTS, MAX_SEARCH_RESULTS));
        },

        // author catalogue
        authorCats: async () => {
            return AuthorCat.find();
        },
        authorCatLetter: async (parent, { letter }) => {
            return AuthorCat.find({sortedName: {$regex: '^' + letter, $options: 'i'}})
        },
        authorCatID: async (parent, { authorCatId }) => {
            return AuthorCat.findOne({ _id: authorCatId });
        },
        authorCatR: async (parent, { authorCatRealId }) => {
            return AuthorCat.findOne({ realID: authorCatRealId });
        },

        // people
        peopleAll: async () => {
            return People.find().populate('quotes');
        },
        peopleByLetter: async (parent, { letter }) => {
            return People.find({sortedName: {$regex: '^' + letter, $options: 'i'}})
        },
        peopleID: async (parent, { peopleId }) => {
            return People.findOne({ _id: peopleId });
        },
        peopleR: async (parent, { peopleRealId }) => {
            return People.findOne({ realID: peopleRealId }).populate('quotes');
        },

        // quoteCats
        quoteCatAll: async () => {
            return QuoteCat.find().populate('quotes');
        },
        quoteCatByLetter: async (parent, { letter }) => {
            return QuoteCat.find({sortedName: {$regex: '^' + letter, $options: 'i'}})
        },
        quoteCatID: async (parent, { quoteCatId }) => {
            return QuoteCat.findOne({ _id: quoteCatId });
        },
        quoteCatR: async (parent, { quoteCatRealId }) => {
            return QuoteCat.findOne({ realID: quoteCatRealId }).populate('quotes');
        },

        // places
        everywhereAll: async () => {
            return Everywhere.find().populate('quotes');
        },
        everywhereByLetter: async (parent, { letter }) => {
            return Everywhere.find({sortedName: {$regex: '^' + letter, $options: 'i'}})
        },
        everywhereID: async (parent, { everywhereId }) => {
            return Everywhere.findOne({ _id: everywhereId });
        },
        everywhereR: async (parent, { everywhereRealId }) => {
            return Everywhere.findOne({ realID: everywhereRealId }).populate('quotes');
        },

        // glossary
        glossaryAll: async () => {
            return Glossary.find();
        },

        glossaryType: async (parent, {typing}) => {
            return Glossary.findOne({typing: typing});
        },

        // QOTD
        dailyQuote: async () => {
            return QOTD.find();
        }
    },

    Author: {
        relatedAuthorDetails: async (parent, _args, context) => {
            if (!parent.relatedAuthors || parent.relatedAuthors.length === 0) return [];
            const found = await Author.find(
                { name: { $in: parent.relatedAuthors } },
                { name: 1, realID: 1 }
            );
            return parent.relatedAuthors.map(name => {
                const a = found.find(a => a.name === name);
                return { name, realID: a ? a.realID : null };
            });
        }
    },

    Quote: {
        authorRealID: async(parent, _args, context) => {
            if(!parent.author) return null;
            const author = await context.loaders.authorByName.load(parent.author);
            return author ? author.realID : null;
        },

        topicDetails: async (parent, _args, context) => {
            const topics = (parent.topics || []).filter(Boolean);
            if (topics.length === 0) return [];
            const results = await Promise.all(
                topics.map(name => context.loaders.topicByName.load(name))
            );
            return topics.map((name, i) => ({
                name,
                realID: results[i] ? results[i].realID : null,
            }));
        },

        relatedTopicDetails: async (parent, _args, context) => {
            const topics = (parent.relatedTopics || []).filter(Boolean);
            if (topics.length === 0) return [];
            const results = await Promise.all(
                topics.map(name => context.loaders.topicByName.load(name))
            );
            return topics.map((name, i) => ({
                name,
                realID: results[i] ? results[i].realID : null,
            }));
        },

        unrelatedTopicDetails: async (parent, _args, context) => {
            const topics = (parent.unrelatedTopics || []).filter(Boolean);
            if (topics.length === 0) return [];
            const results = await Promise.all(
                topics.map(name => context.loaders.topicByName.load(name))
            );
            return topics.map((name, i) => ({
                name,
                realID: results[i] ? results[i].realID : null,
            }));
        },
    },

    AuthorCat: {
        authorDetails: async(parent) => {
            if(!parent.authors || parent.authors.length === 0) return [];
            const found = await Author.find(
                {name: {$in: parent.authors}},
                {name: 1, realID: 1}
            );
            return parent.authors.map(name => {
                const a = found.find(a => a.name === name);
                return { name, realID: a ? a.realID : null};
            });
        }  
    },

    Collection: {
        topicDetails: async(parent) => {
            if(!parent.topics || parent.topics.length === 0) return [];
            const found = await Topic.find(
                { name: { $in: parent.topics }},
                { name: 1, realID: 1 }
            );
            return parent.topics.map(name => {
                const t = found.find(t => t.name === name);
                return { name, realID: t ? t.realID : null };
            });
        },
    },

    // Glossary: {
    //     content: (parent) => {
    //         return parent.content.map(item => ({
    //         ...item.toObject ? item.toObject() : item,
    //         typing: parent.typing
    //         }));
    //     }
    // },

    GlossaryIndex: {
        realID: async(parent) => {
            if(!parent.index) return "";
            
            let found;
            switch(parent.typing){
                case "Topics": {
                    found = await Topic.findOne(
                        { name: parent.index },
                        { realID: 1 }
                    );
                    return (found ? found.realID : parent.index);
                }
                case "Collections": {
                    found = await Collection.findOne(
                        { name: parent.index },
                        { realID: 1 }
                    );
                    return (found ? found.realID : parent.index);
                }
                case "Author Catalogue": {
                    found = await AuthorCat.findOne(
                        { name: parent.index },
                        { realID: 1 }
                    );
                    return (found ? found.realID : parent.index);
                }
                case "Quote Catalogue": {
                    found = await QuoteCat.findOne(
                        { name: parent.index },
                        { realID: 1 }
                    );
                    return (found ? found.realID : parent.index);
                }
                default: {
                    return (parent.index);
                }
            }
        },
    },
}

module.exports = resolvers;