import { LRUCache } from 'lru-cache';

const options = {
  max: 500,
  // how long to live in ms
  ttl: 1000 * 60 * 60, // 1 hour
};

export const cache = new LRUCache(options);

export const CACHE_TTL = {
  FRAMEWORKS: 1000 * 60 * 60 * 24, // 24 hours
  SYMBOLS: 1000 * 60 * 60, // 1 hour
  DOCUMENTATION: 1000 * 60 * 60, // 1 hour
};
