require('dotenv').config();
const IORedis = require('ioredis');
const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';
const connection = new IORedis(redisUrl);
connection.on('connect', ()=> console.log('Redis connected'));
connection.on('error', (e)=> console.error('Redis error', e && e.message));
module.exports = { connection };
