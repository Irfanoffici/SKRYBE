import { FirebaseIndexService } from '../firebase/firebase-index.service';
export declare class AdminController {
    private readonly indexService;
    constructor(indexService: FirebaseIndexService);
    getIndexStatus(): {
        required: number;
        indexes: {
            collection: string;
            fields: string[];
            url: string;
        }[];
    };
    getIndexCommands(): Promise<{
        commands: string[];
        note: string;
    }>;
}
