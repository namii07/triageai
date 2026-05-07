const Redis  = require('ioredis');
const logger = require('../utils/logger');

let client = null;
let isConnected = false;

const createClient = () => {
  const redis = new Redis({
    host:            process.env.REDIS_HOST     || 'localhost',
    port:            parseInt(process.env.REDIS_PORT) || 6379,
    password:        process.env.REDIS_PASSWORD || undefined,
    db:              parseInt(process.env.REDIS_DB) || 0,
    retryStrategy:   (times) => {
      if (times > 3) {
        logger.warn('Redis unavailable — caching disabled, app continues without cache');
        return null; // stop retrying
      }
      return Math.min(times * 200, 1000);
    },
    lazyConnect:     true,
    enableOfflineQueue: false
  });

  redis.on('connect',  () => { isConnected = true;  logger.info('Redis connected'); });
  redis.on('close',    () => { isConnected = false; logger.warn('Redis disconnected'); });
  redis.on('error',    (err) => {
    isConnected = false;
    // Only log once, not on every retry
    if (err.code === 'ECONNREFUSED' && !client._loggedUnavailable) {
      logger.warn('Redis not available — running without cache');
      client._loggedUnavailable = true;
    }
  });

  return redis;
};

const connectRedis = async () => {
  try {
    client = createClient();
    await client.connect();
  } catch {
    logger.warn('Redis connection failed — caching disabled');
  }
};

const isReady = () => isConnected && client;

module.exports = { connectRedis, isReady, getClient: () => client };
