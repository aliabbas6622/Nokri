/**
 * Simple in-memory cache for client-side data
 */

type CacheKey = 'jobs' | 'profile' | 'dashboardStats';

interface CacheEntry<T> {
  data: T;
  timestamp: number;
  ttl: number; // Time to live in ms
}

const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

class Cache {
  private store: Map<string, CacheEntry<unknown>> = new Map();

  get<T>(key: CacheKey): T | null {
    const entry = this.store.get(key);
    if (!entry) return null;

    if (Date.now() > entry.timestamp + entry.ttl) {
      this.store.delete(key);
      return null;
    }

    return entry.data as T;
  }

  set<T>(key: CacheKey, data: T, dependencies: CacheKey[], ttl: number = CACHE_TTL) {
    this.store.set(key, {
      data,
      timestamp: Date.now(),
      ttl,
    });
  }

  invalidate(key: CacheKey) {
    this.store.delete(key);
  }

  invalidateAll() {
    this.store.clear();
  }
}

export const cache = new Cache();

export const cacheKeys: Record<string, CacheKey> = {
  jobs: 'jobs',
  profile: 'profile',
  dashboardStats: 'dashboardStats',
};

export function invalidateJobsCache() {
  cache.invalidate('jobs');
  cache.invalidate('dashboardStats');
}
