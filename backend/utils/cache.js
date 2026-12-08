const NodeCache = require('node-cache');

// One shared, process-local cache instance. Default TTL = 60 seconds.
const cache = new NodeCache({ stdTTL: 60 });

const DOCTORS_KEY = 'doctors:all'; // single key => invalidation is one cache.del()

module.exports = { cache, DOCTORS_KEY };
