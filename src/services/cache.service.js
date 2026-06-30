const config = require('../config');

class CacheService {
  constructor(ttlSeconds = config.cache.ttlSeconds) {
    this.ttlMs = ttlSeconds * 1000;
    this.store = new Map();
  }

  _key(namespace, identifier) {
    return `${namespace}:${identifier.toLowerCase().trim()}`;
  }

  get(namespace, identifier) {
    const key = this._key(namespace, identifier);
    const entry = this.store.get(key);

    if (!entry) return null;
    if (Date.now() > entry.expiresAt) {
      this.store.delete(key);
      return null;
    }

    return { data: entry.data, cachedAt: entry.cachedAt, expiresAt: entry.expiresAt };
  }

  set(namespace, identifier, data) {
    const key = this._key(namespace, identifier);
    const now = Date.now();
    const entry = {
      data,
      cachedAt: new Date(now).toISOString(),
      expiresAt: now + this.ttlMs,
    };
    this.store.set(key, entry);
    return entry;
  }

  getStats() {
    const now = Date.now();
    let active = 0;
    for (const [, entry] of this.store) {
      if (now <= entry.expiresAt) active++;
    }
    return { totalEntries: this.store.size, activeEntries: active, ttlSeconds: this.ttlMs / 1000 };
  }
}

module.exports = new CacheService();
