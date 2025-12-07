import { FirebaseService } from '../firebase/firebase.service';
export interface AiSession {
    userId: string;
    mode: string;
    engine_used: string;
    prompt: string;
    answer: string;
    structured?: any;
    createdAt: string;
    notebookId?: string;
    pageId?: string;
    feedbackScore?: number;
    tags?: string[];
    usedForReinforcement?: boolean;
}
export declare class AiMemoryService {
    private readonly firebaseService;
    private readonly logger;
    constructor(firebaseService: FirebaseService);
    storeSession(session: Omit<AiSession, 'createdAt'>): Promise<string>;
    retrieveContext(userId: string, notebookId?: string, maxResults?: number): Promise<AiSession[]>;
    formatContextForPrompt(sessions: AiSession[]): string;
}
