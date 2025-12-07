'use client';

import { useEffect, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';

interface UseWebSocketOptions {
    url?: string;
    autoConnect?: boolean;
}

export function useWebSocket(options: UseWebSocketOptions = {}) {
    const { url = 'http://localhost:4001', autoConnect = true } = options;
    const socketRef = useRef<Socket | null>(null);
    const [isConnected, setIsConnected] = useState(false);

    useEffect(() => {
        if (!autoConnect) return;

        // Create socket connection
        socketRef.current = io(url, {
            transports: ['websocket'],
            reconnection: true,
            reconnectionDelay: 1000,
            reconnectionAttempts: 5
        });

        const socket = socketRef.current;

        socket.on('connect', () => {
            console.log('🔌 WebSocket connected');
            setIsConnected(true);
        });

        socket.on('disconnect', () => {
            console.log('🔌 WebSocket disconnected');
            setIsConnected(false);
        });

        socket.on('connect_error', (error) => {
            console.error('🔌 WebSocket connection error:', error);
        });

        return () => {
            socket.disconnect();
        };
    }, [url, autoConnect]);

    const emit = (event: string, data: any) => {
        socketRef.current?.emit(event, data);
    };

    const on = (event: string, callback: (...args: any[]) => void) => {
        socketRef.current?.on(event, callback);
        return () => socketRef.current?.off(event, callback);
    };

    const off = (event: string, callback?: (...args: any[]) => void) => {
        if (callback) {
            socketRef.current?.off(event, callback);
        } else {
            socketRef.current?.off(event);
        }
    };

    return {
        socket: socketRef.current,
        isConnected,
        emit,
        on,
        off
    };
}

// Usage:
// const { isConnected, emit, on } = useWebSocket();
//
// useEffect(() => {
//   const unsubscribe = on('stroke-update', (data) => {
//     console.log('Received stroke update:', data);
//   });
//   return unsubscribe;
// }, [on]);
