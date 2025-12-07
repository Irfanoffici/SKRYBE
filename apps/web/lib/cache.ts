import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Simple in-memory cache for API responses
const cache = new Map<string, { data: any; timestamp: number }>();
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

export function cacheMiddleware(handler: Function) {
    return async (req: NextRequest, ...args: any[]) => {
        const cacheKey = `${req.method}:${req.url}`;

        // Only cache GET requests
        if (req.method !== 'GET') {
            return handler(req, ...args);
        }

        // Check cache
        const cached = cache.get(cacheKey);
        if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
            return NextResponse.json(cached.data, {
                headers: { 'X-Cache': 'HIT' }
            });
        }

        // Execute handler
        const response = await handler(req, ...args);

        // Cache successful responses
        if (response.ok) {
            const data = await response.clone().json();
            cache.set(cacheKey, { data, timestamp: Date.now() });
        }

        return response;
    };
}

// Cleanup old cache entries periodically
setInterval(() => {
    const now = Date.now();
    for (const [key, value] of cache.entries()) {
        if (now - value.timestamp > CACHE_TTL) {
            cache.delete(key);
        }
    }
}, 60 * 1000); // Every minute
