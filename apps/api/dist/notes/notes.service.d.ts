import { FirebaseService } from '../firebase/firebase.service';
export declare class NotesService {
    private readonly firebaseService;
    private readonly logger;
    constructor(firebaseService: FirebaseService);
    createNotebook(token: string, userId: string, title: string, description?: string): Promise<{
        id: string;
        title: string;
        description: string | undefined;
        user_id: string;
    }>;
    getUserNotebooks(token: string, userId: string): Promise<{
        id: string;
    }[]>;
    getNotebookPages(token: string, notebookId: string): Promise<{
        id: string;
    }[]>;
    savePage(token: string, notebookId: string, pageId: string | undefined, userId: string, content: string): Promise<{
        ok: boolean;
        message: string;
        id: string | undefined;
        timestamp: string;
    }>;
}
