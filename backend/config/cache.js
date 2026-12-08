const NodeCache = require('node-cache');

/**
 * Shared in-memory cache instance with a 60-second TTL.
 * Used by doctorController to cache GET /api/v1/doctors under key 'doctors:all'.
 */
const cache = new NodeCache({ stdTTL: 60 });

module.exports = cache;
