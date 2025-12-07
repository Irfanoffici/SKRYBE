export class PerformanceMonitor {
    private static metrics = new Map<string, number[]>();

    static measure(name: string, fn: () => any) {
        const start = performance.now();
        const result = fn();
        const duration = performance.now() - start;

        if (!this.metrics.has(name)) {
            this.metrics.set(name, []);
        }
        this.metrics.get(name)!.push(duration);

        return result;
    }

    static async measureAsync<T>(name: string, fn: () => Promise<T>): Promise<T> {
        const start = performance.now();
        const result = await fn();
        const duration = performance.now() - start;

        if (!this.metrics.has(name)) {
            this.metrics.set(name, []);
        }
        this.metrics.get(name)!.push(duration);

        return result;
    }

    static getStats(name: string) {
        const times = this.metrics.get(name) || [];
        if (times.length === 0) return null;

        const avg = times.reduce((a, b) => a + b, 0) / times.length;
        const min = Math.min(...times);
        const max = Math.max(...times);

        return { avg, min, max, count: times.length };
    }

    static getAllStats() {
        const stats: Record<string, any> = {};
        for (const [name, _] of this.metrics) {
            stats[name] = this.getStats(name);
        }
        return stats;
    }

    static clear() {
        this.metrics.clear();
    }
}

// Usage:
// const result = await PerformanceMonitor.measureAsync('ai-request', () => fetch(...));
// console.log(PerformanceMonitor.getStats('ai-request'));
