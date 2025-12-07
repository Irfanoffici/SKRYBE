import { Injectable, OnModuleInit } from '@nestjs/common';
import { Server } from 'socket.io';
import { Logger } from '@nestjs/common';

@Injectable()
export class WebSocketGateway implements OnModuleInit {
    private readonly logger = new Logger(WebSocketGateway.name);
    private io: Server;

    onModuleInit() {
        this.io = new Server(4001, {
            cors: {
                origin: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000',
                credentials: true
            }
        });

        this.io.on('connection', (socket) => {
            this.logger.log(`🔌 Client connected: ${socket.id}`);

            // Join whiteboard room
            socket.on('join-whiteboard', (whiteboardId: string) => {
                socket.join(`whiteboard:${whiteboardId}`);
                this.logger.log(`📝 ${socket.id} joined whiteboard:${whiteboardId}`);

                // Notify others in room
                socket.to(`whiteboard:${whiteboardId}`).emit('user-joined', {
                    userId: socket.id,
                    timestamp: new Date().toISOString()
                });
            });

            // Leave whiteboard room
            socket.on('leave-whiteboard', (whiteboardId: string) => {
                socket.leave(`whiteboard:${whiteboardId}`);
                this.logger.log(`📝 ${socket.id} left whiteboard:${whiteboardId}`);

                socket.to(`whiteboard:${whiteboardId}`).emit('user-left', {
                    userId: socket.id,
                    timestamp: new Date().toISOString()
                });
            });

            // Broadcast stroke updates
            socket.on('stroke-update', (data: { whiteboardId: string; strokes: any[] }) => {
                socket.to(`whiteboard:${data.whiteboardId}`).emit('stroke-update', {
                    userId: socket.id,
                    strokes: data.strokes,
                    timestamp: new Date().toISOString()
                });
            });

            // Broadcast cursor position
            socket.on('cursor-move', (data: { whiteboardId: string; x: number; y: number }) => {
                socket.to(`whiteboard:${data.whiteboardId}`).emit('cursor-move', {
                    userId: socket.id,
                    x: data.x,
                    y: data.y
                });
            });

            socket.on('disconnect', () => {
                this.logger.log(`🔌 Client disconnected: ${socket.id}`);
            });
        });

        this.logger.log('✅ WebSocket server running on :4001');
    }

    // Broadcast to specific room
    broadcast(room: string, event: string, data: any) {
        this.io.to(room).emit(event, data);
    }

    // Broadcast to all clients
    broadcastAll(event: string, data: any) {
        this.io.emit(event, data);
    }
}
