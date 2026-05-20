import NodeCache from 'node-cache';
import Redis from 'ioredis';

// ──────────────────────────────────────────────────────────────
//  Centralized Cache Module (Redis with Memory Fallback)
//  Auto-detects REDIS_URL from environment. If connected,
//  uses Redis. Otherwise, falls back to local memory cache.
// ──────────────────────────────────────────────────────────────

const redisUrl = process.env.REDIS_URL;
let redisClient = null;
let isRedisConnected = false;
let loggedFailure = false;

// Default memory cache fallback
export const memoryCache = new NodeCache({
    stdTTL: 300,
    checkperiod: 60,
    useClones: false,   // Saves RAM
    deleteOnExpire: true,
});

if (redisUrl) {
    console.log(`[Cache] Attempting to connect to Redis...`);
    redisClient = new Redis(redisUrl, {
        maxRetriesPerRequest: 1,
        connectTimeout: 5000,
        retryStrategy: (times) => {
            // Only retry once. If it fails, fall back to memory cache
            if (times > 1) {
                return null; // Stop retrying
            }
            return 2000; // Retry after 2 seconds once
        }
    });

    redisClient.on('connect', () => {
        isRedisConnected = true;
        console.log(`✅ [Cache] Connected to Redis successfully!`);
    });

    redisClient.on('error', (err) => {
        if (isRedisConnected) {
            isRedisConnected = false;
            console.warn(`⚠️ [Cache] Redis connection lost. Falling back to local In-Memory Cache.`);
        } else if (!loggedFailure) {
            console.warn(`⚠️ [Cache] Redis connection failed: ${err.message}. Falling back to local In-Memory Cache.`);
            loggedFailure = true;
        }
    });
} else {
    console.log(`ℹ️ [Cache] REDIS_URL not configured. Using local In-Memory Cache (node-cache).`);
}

// Log cache stats every 5 minutes (development only)
if (process.env.NODE_ENV !== 'production') {
    setInterval(async () => {
        if (isRedisConnected && redisClient) {
            try {
                const info = await redisClient.info('stats');
                const hitsMatch = info.match(/keyspace_hits:(\d+)/);
                const missesMatch = info.match(/keyspace_misses:(\d+)/);
                const hits = hitsMatch ? parseInt(hitsMatch[1]) : 0;
                const misses = missesMatch ? parseInt(missesMatch[1]) : 0;
                if (hits > 0 || misses > 0) {
                    const hitRate = ((hits / (hits + misses)) * 100).toFixed(1);
                    console.log(`[Cache-Redis] Hits: ${hits} | Misses: ${misses} | Hit Rate: ${hitRate}%`);
                }
            } catch (err) {
                // Ignore stats errors
            }
        } else {
            const stats = memoryCache.getStats();
            if (stats.hits > 0 || stats.misses > 0) {
                const hitRate = ((stats.hits / (stats.hits + stats.misses)) * 100).toFixed(1);
                console.log(`[Cache-Memory] Keys: ${stats.keys} | Hits: ${stats.hits} | Misses: ${stats.misses} | Hit Rate: ${hitRate}%`);
            }
        }
    }, 5 * 60 * 1000);
}

// ──────────────────────────────────────────────────────────────
//  withCache(key, fetchFn, ttl?)
//  Wrapper to retrieve from cache, fetch if missing, and store.
// ──────────────────────────────────────────────────────────────
export const withCache = async (key, fetchFn, ttl = 300) => {
    if (isRedisConnected && redisClient) {
        try {
            const cached = await redisClient.get(key);
            if (cached !== null) {
                return JSON.parse(cached);
            }
            const data = await fetchFn();
            if (data !== undefined && data !== null) {
                await redisClient.setex(key, ttl, JSON.stringify(data));
            }
            return data;
        } catch (error) {
            console.error(`[Cache] Redis error for key "${key}":`, error.message);
            return await fetchFn();
        }
    } else {
        const cached = memoryCache.get(key);
        if (cached !== undefined) {
            return cached;
        }
        const data = await fetchFn();
        if (data !== undefined && data !== null) {
            memoryCache.set(key, data, ttl);
        }
        return data;
    }
};

// ──────────────────────────────────────────────────────────────
//  invalidateCache(pattern?)
//  Invalidates cache by key or wildcard prefix.
// ──────────────────────────────────────────────────────────────
export const invalidateCache = async (pattern) => {
    if (!pattern) {
        if (isRedisConnected && redisClient) {
            try {
                await redisClient.flushall();
                console.log(`[Cache] Flushed all Redis keys.`);
            } catch (err) {
                console.error(`[Cache] Redis flush error:`, err.message);
            }
        } else {
            memoryCache.flushAll();
        }
        return;
    }

    if (isRedisConnected && redisClient) {
        try {
            let cursor = '0';
            const keysToDelete = [];
            const searchPattern = pattern.includes('*') ? pattern : `${pattern}*`;
            do {
                const res = await redisClient.scan(cursor, 'MATCH', searchPattern, 'COUNT', 100);
                cursor = res[0];
                keysToDelete.push(...res[1]);
            } while (cursor !== '0');

            if (keysToDelete.length > 0) {
                await redisClient.del(...keysToDelete);
                if (process.env.NODE_ENV !== 'production') {
                    console.log(`[Cache] Invalidated ${keysToDelete.length} key(s) in Redis matching "${pattern}"`);
                }
            }
        } catch (err) {
            console.error(`[Cache] Redis invalidation error for pattern "${pattern}":`, err.message);
        }
    } else {
        const keys = memoryCache.keys();
        const toDelete = keys.filter(k => k === pattern || k.startsWith(pattern));
        toDelete.forEach(k => memoryCache.del(k));
        if (process.env.NODE_ENV !== 'production') {
            console.log(`[Cache] Invalidated ${toDelete.length} key(s) in memory matching "${pattern}"`);
        }
    }
};

// ──────────────────────────────────────────────────────────────
//  Cache TTL Constants (seconds)
// ──────────────────────────────────────────────────────────────
export const TTL = {
    SETTINGS: 300,      // 5 minutes
    SEATS: 30,          // 30 seconds
    TICKETS: 60,        // 1 minute
    NOTIFICATIONS: 60,  // 1 minute
    GOWN_INFO: 300,     // 5 minutes
    STATS: 120,         // 2 minutes
};

export default {
    withCache,
    invalidateCache,
    TTL,
};
