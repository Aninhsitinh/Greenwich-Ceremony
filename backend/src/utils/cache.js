import NodeCache from 'node-cache';

// ──────────────────────────────────────────────────────────────
//  Centralized In-Memory Cache
//  Dùng cho các API ít thay đổi (settings, seats list, gown info)
//  để giảm số lần query DB khi có nhiều users cùng lúc.
// ──────────────────────────────────────────────────────────────

// stdTTL: 300s = 5 phút mặc định
// checkperiod: 60s = kiểm tra và dọn expired keys mỗi phút
export const cache = new NodeCache({
    stdTTL: 300,
    checkperiod: 60,
    useClones: false,   // Tiết kiệm RAM — trả về reference thay vì clone
    deleteOnExpire: true,
});

// Log cache stats mỗi 5 phút (development only)
if (process.env.NODE_ENV !== 'production') {
    setInterval(() => {
        const stats = cache.getStats();
        if (stats.hits > 0 || stats.misses > 0) {
            const hitRate = ((stats.hits / (stats.hits + stats.misses)) * 100).toFixed(1);
            console.log(`[Cache] Keys: ${stats.keys} | Hits: ${stats.hits} | Misses: ${stats.misses} | Hit Rate: ${hitRate}%`);
        }
    }, 5 * 60 * 1000);
}

// ──────────────────────────────────────────────────────────────
//  withCache(key, fetchFn, ttl?)
//  Wrapper tiện lợi: nếu có trong cache → trả về ngay.
//  Nếu không → gọi fetchFn, lưu vào cache, rồi trả về.
//
//  Ví dụ dùng:
//    const settings = await withCache('settings', () => prisma.systemSettings.findFirst());
// ──────────────────────────────────────────────────────────────
export const withCache = async (key, fetchFn, ttl = 300) => {
    const cached = cache.get(key);
    if (cached !== undefined) {
        return cached;
    }

    const data = await fetchFn();
    if (data !== undefined && data !== null) {
        cache.set(key, data, ttl);
    }
    return data;
};

// ──────────────────────────────────────────────────────────────
//  invalidateCache(pattern?)
//  Xóa cache theo key cụ thể hoặc theo pattern prefix.
//
//  Ví dụ:
//    invalidateCache('settings')              → xóa 1 key
//    invalidateCache('seats:')               → xóa tất cả key bắt đầu bằng 'seats:'
//    invalidateCache()                        → xóa toàn bộ cache
// ──────────────────────────────────────────────────────────────
export const invalidateCache = (pattern) => {
    if (!pattern) {
        cache.flushAll();
        return;
    }

    const keys = cache.keys();
    const toDelete = keys.filter(k => k === pattern || k.startsWith(pattern));
    toDelete.forEach(k => cache.del(k));

    if (process.env.NODE_ENV !== 'production') {
        console.log(`[Cache] Invalidated ${toDelete.length} key(s) matching "${pattern}"`);
    }
};

// ──────────────────────────────────────────────────────────────
//  Cache TTL Constants (seconds)
// ──────────────────────────────────────────────────────────────
export const TTL = {
    SETTINGS: 300,      // 5 phút — settings ít thay đổi
    SEATS: 30,          // 30 giây — seats thay đổi nhanh khi booking
    TICKETS: 60,        // 1 phút
    NOTIFICATIONS: 60,  // 1 phút
    GOWN_INFO: 300,     // 5 phút
    STATS: 120,         // 2 phút — dashboard stats
};

export default cache;
