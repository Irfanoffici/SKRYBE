type EventCallback = (...args: any[]) => void;

class EventBus {
    private events = new Map<string, Set<EventCallback>>();

    // Subscribe to event
    on(event: string, callback: EventCallback) {
        if (!this.events.has(event)) {
            this.events.set(event, new Set());
        }
        this.events.get(event)!.add(callback);

        // Return unsubscribe function
        return () => this.off(event, callback);
    }

    // Unsubscribe from event
    off(event: string, callback: EventCallback) {
        const callbacks = this.events.get(event);
        if (callbacks) {
            callbacks.delete(callback);
            if (callbacks.size === 0) {
                this.events.delete(event);
            }
        }
    }

    // Emit event
    emit(event: string, ...args: any[]) {
        const callbacks = this.events.get(event);
        if (callbacks) {
            callbacks.forEach(callback => {
                try {
                    callback(...args);
                } catch (error) {
                    console.error(`Error in event handler for ${event}:`, error);
                }
            });
        }
    }

    // Subscribe once
    once(event: string, callback: EventCallback) {
        const wrappedCallback = (...args: any[]) => {
            callback(...args);
            this.off(event, wrappedCallback);
        };
        return this.on(event, wrappedCallback);
    }

    // Clear all listeners for an event
    clear(event?: string) {
        if (event) {
            this.events.delete(event);
        } else {
            this.events.clear();
        }
    }

    // Get listener count
    listenerCount(event: string): number {
        return this.events.get(event)?.size || 0;
    }
}

// Global event bus instance
export const eventBus = new EventBus();

// Predefined event types for type safety
export const Events = {
    // Whiteboard events
    STROKE_ADDED: 'stroke:added',
    STROKE_UPDATED: 'stroke:updated',
    STROKE_DELETED: 'stroke:deleted',

    // User events
    USER_JOINED: 'user:joined',
    USER_LEFT: 'user:left',
    CURSOR_MOVED: 'cursor:moved',

    // AI events
    AI_REQUEST_START: 'ai:request:start',
    AI_REQUEST_COMPLETE: 'ai:request:complete',
    AI_REQUEST_ERROR: 'ai:request:error',

    // System events
    SAVE_START: 'save:start',
    SAVE_COMPLETE: 'save:complete',
    SAVE_ERROR: 'save:error',
} as const;

// Usage:
// eventBus.on(Events.STROKE_ADDED, (stroke) => console.log('New stroke:', stroke));
// eventBus.emit(Events.STROKE_ADDED, { id: '123', points: [...] });
