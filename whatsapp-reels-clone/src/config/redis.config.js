const Redis = require('ioredis');
const { REDIS_URL } = require('./env.config');

const redisClient = new Redis(REDIS_URL, {
  maxRetriesPerRequest: null,
  lazyConnect: true,
});

redisClient.on('connect', () => console.log('✅ Redis Connected'));
redisClient.on('error', (err) => console.warn('⚠️ Redis Warning:', err.message));

module.exports = redisClient;