// Request deduplication utility
class RequestDeduplicator {
    private pending = new Map<string, Promise<any>>();

    async dedupe<T>(key: string, fn: () => Promise<T>): Promise<T> {
        // If request is already pending, return the existing promise
        if (this.pending.has(key)) {
            return this.pending.get(key)!;
        }

        // Create new request
        const promise = fn().finally(() => {
            this.pending.delete(key);
        });

        this.pending.set(key, promise);
        return promise;
    }
}

export const requestDeduplicator = new RequestDeduplicator();

// Priority queue for request scheduling
type PriorityLevel = 'high' | 'medium' | 'low';

interface QueuedRequest {
    fn: () => Promise<any>;
    priority: PriorityLevel;
    timestamp: number;
}

class RequestScheduler {
    private queue: QueuedRequest[] = [];
    private processing = false;
    private maxConcurrent = 3;
    private activeCount = 0;

    async schedule<T>(fn: () => Promise<T>, priority: PriorityLevel = 'medium'): Promise<T> {
        return new Promise((resolve, reject) => {
            this.queue.push({
                fn: async () => {
                    try {
                        const result = await fn();
                        resolve(result);
                    } catch (error) {
                        reject(error);
                    }
                },
                priority,
                timestamp: Date.now()
            });

            this.process();
        });
    }

    private async process() {
        if (this.processing || this.activeCount >= this.maxConcurrent) return;

        this.processing = true;

        while (this.queue.length > 0 && this.activeCount < this.maxConcurrent) {
            // Sort by priority and timestamp
            this.queue.sort((a, b) => {
                const priorityOrder = { high: 0, medium: 1, low: 2 };
                const priorityDiff = priorityOrder[a.priority] - priorityOrder[b.priority];
                return priorityDiff !== 0 ? priorityDiff : a.timestamp - b.timestamp;
            });

            const request = this.queue.shift();
            if (request) {
                this.activeCount++;
                request.fn().finally(() => {
                    this.activeCount--;
                    this.process();
                });
            }
        }

        this.processing = false;
    }
}

export const requestScheduler = new RequestScheduler();

// Usage:
// const result = await requestDeduplicator.dedupe('fetch-notebooks', () => fetch(...));
// const result = await requestScheduler.schedule(() => fetch(...), 'high');
