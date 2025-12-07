import { OnModuleInit } from '@nestjs/common';
import { Firestore } from 'firebase/firestore';
export declare class FirebaseService implements OnModuleInit {
    private app;
    db: Firestore;
    onModuleInit(): void;
}
