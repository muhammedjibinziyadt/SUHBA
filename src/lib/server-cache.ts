type CacheEntry<T> = {
    value: T;
    expiresAt: number;
};

type CacheStore = {
    data: Map<string, CacheEntry<unknown>>;
    inflight: Map<string, Promise<unknown>>;
};

const globalWithCache = globalThis as typeof globalThis & {
    __suhbaServerCache?: CacheStore;
};

const store: CacheStore = globalWithCache.__suhbaServerCache ?? {
    data: new Map<string, CacheEntry<unknown>>(),
    inflight: new Map<string, Promise<unknown>>(),
};

globalWithCache.__suhbaServerCache = store;

/**
 * Lightweight in-process TTL cache with in-flight promise deduplication.
 * Works identically in Next.js dev and standalone Node production builds.
 */
export async function cachedQuery<T>(
    key: string,
    ttlSeconds: number,
    loader: () => Promise<T>,
    shouldCache: (result: T) => boolean = () => true
): Promise<T> {
    const now = Date.now();
    const existing = store.data.get(key);
    if (existing && existing.expiresAt > now) {
        return existing.value as T;
    }

    const pending = store.inflight.get(key);
    if (pending) {
        return pending as Promise<T>;
    }

    const promise = (async () => {
        try {
            const result = await loader();
            if (shouldCache(result)) {
                store.data.set(key, {
                    value: result,
                    expiresAt: Date.now() + ttlSeconds * 1000,
                });
            }
            return result;
        } finally {
            store.inflight.delete(key);
        }
    })();

    store.inflight.set(key, promise);
    return promise;
}

export function invalidateCachePrefixes(prefixes: string[]): void {
    if (!prefixes.length) return;
    for (const key of Array.from(store.data.keys())) {
        if (prefixes.some((prefix) => key.startsWith(prefix))) {
            store.data.delete(key);
        }
    }
}

export function invalidateAllPublicCache(): void {
    store.data.clear();
}
