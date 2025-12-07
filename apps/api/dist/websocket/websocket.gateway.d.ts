import { OnModuleInit } from '@nestjs/common';
export declare class WebSocketGateway implements OnModuleInit {
    private readonly logger;
    private io;
    onModuleInit(): void;
    broadcast(room: string, event: string, data: any): void;
    broadcastAll(event: string, data: any): void;
}
