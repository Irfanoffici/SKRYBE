"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var WebSocketGateway_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.WebSocketGateway = void 0;
const common_1 = require("@nestjs/common");
const socket_io_1 = require("socket.io");
const common_2 = require("@nestjs/common");
let WebSocketGateway = WebSocketGateway_1 = class WebSocketGateway {
    logger = new common_2.Logger(WebSocketGateway_1.name);
    io;
    onModuleInit() {
        this.io = new socket_io_1.Server(4001, {
            cors: {
                origin: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000',
                credentials: true
            }
        });
        this.io.on('connection', (socket) => {
            this.logger.log(`🔌 Client connected: ${socket.id}`);
            socket.on('join-whiteboard', (whiteboardId) => {
                socket.join(`whiteboard:${whiteboardId}`);
                this.logger.log(`📝 ${socket.id} joined whiteboard:${whiteboardId}`);
                socket.to(`whiteboard:${whiteboardId}`).emit('user-joined', {
                    userId: socket.id,
                    timestamp: new Date().toISOString()
                });
            });
            socket.on('leave-whiteboard', (whiteboardId) => {
                socket.leave(`whiteboard:${whiteboardId}`);
                this.logger.log(`📝 ${socket.id} left whiteboard:${whiteboardId}`);
                socket.to(`whiteboard:${whiteboardId}`).emit('user-left', {
                    userId: socket.id,
                    timestamp: new Date().toISOString()
                });
            });
            socket.on('stroke-update', (data) => {
                socket.to(`whiteboard:${data.whiteboardId}`).emit('stroke-update', {
                    userId: socket.id,
                    strokes: data.strokes,
                    timestamp: new Date().toISOString()
                });
            });
            socket.on('cursor-move', (data) => {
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
    broadcast(room, event, data) {
        this.io.to(room).emit(event, data);
    }
    broadcastAll(event, data) {
        this.io.emit(event, data);
    }
};
exports.WebSocketGateway = WebSocketGateway;
exports.WebSocketGateway = WebSocketGateway = WebSocketGateway_1 = __decorate([
    (0, common_1.Injectable)()
], WebSocketGateway);
//# sourceMappingURL=websocket.gateway.js.map