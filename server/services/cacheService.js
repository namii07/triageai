const { isReady, getClient } = require('../config/redis');
const logger = require('../utils/logger');

// TTL constants (seconds)
const TTL = {
  STATISTICS:  300,  // 5 min
  COMPLAINTS:  60,   // 1 min
  USER:        600,  // 10 min
};

/**
 * Get a value from cache.
 * Returns null if Redis is down or key doesn't exist.
 */
const get = async (key) => {
  if (!isReady()) return null;
  try {
    const val = await getClient().get(key);
    if (val) {
      logger.info(`Cache HIT: ${key}`);
      return JSON.parse(val);
    }
    logger.info(`Cache MISS: ${key}`);
    return null;
  } catch (err) {
    logger.warn(`Cache get error [${key}]: ${err.message}`);
    return null;
  }
};

/**
 * Set a value in cache with TTL.
 * Silently skips if Redis is down.
 */
const set = async (key, value, ttl = TTL.COMPLAINTS) => {
  if (!isReady()) return;
  try {
    await getClient().setex(key, ttl, JSON.stringify(value));
    logger.info(`Cache SET: ${key} [TTL: ${ttl}s]`);
  } catch (err) {
    logger.warn(`Cache set error [${key}]: ${err.message}`);
  }
};

/**
 * Delete a specific key.
 */
const del = async (key) => {
  if (!isReady()) return;
  try {
    await getClient().del(key);
    logger.info(`Cache DEL: ${key}`);
  } catch (err) {
    logger.warn(`Cache del error [${key}]: ${err.message}`);
  }
};

/**
 * Delete all keys matching a pattern.
 * e.g. invalidatePattern('stats:*') clears all stats keys
 */
const invalidatePattern = async (pattern) => {
  if (!isReady()) return;
  try {
    const keys = await getClient().keys(pattern);
    if (keys.length > 0) {
      await getClient().del(...keys);
      logger.info(`Cache invalidated ${keys.length} key(s) matching: ${pattern}`);
    }
  } catch (err) {
    logger.warn(`Cache invalidate error [${pattern}]: ${err.message}`);
  }
};

/**
 * Cache-aside pattern:
 * Try cache first → on miss, call fn() → store result → return.
 * Falls through to fn() if Redis is down.
 */
const wrap = async (key, ttl, fn) => {
  const cached = await get(key);
  if (cached !== null) return cached;

  const fresh = await fn();
  await set(key, fresh, ttl);
  return fresh;
};

// ── Cache key builders ────────────────────────────────────────────────────────
const keys = {
  statistics:       (dept)   => `stats:${dept || 'all'}`,
  userComplaints:   (userId) => `complaints:user:${userId}`,
  complaint:        (id)     => `complaint:${id}`,
  allComplaints:    (params) => `complaints:all:${JSON.stringify(params)}`
};

module.exports = { get, set, del, invalidatePattern, wrap, keys, TTL };
