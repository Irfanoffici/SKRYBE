import { OnModuleInit } from '@nestjs/common';
import { FirebaseService } from '../firebase/firebase.service';
export declare class FirebaseIndexService implements OnModuleInit {
    private readonly firebaseService;
    private readonly logger;
    private readonly requiredIndexes;
    constructor(firebaseService: FirebaseService);
    onModuleInit(): Promise<void>;
    private checkIndexes;
    private testIndex;
    private generateIndexUrl;
    generateIndexCommands(): Promise<string[]>;
    getIndexStatus(): {
        required: number;
        indexes: {
            collection: string;
            fields: string[];
            url: string;
        }[];
    };
}
