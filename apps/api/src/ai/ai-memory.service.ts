import { Injectable, Logger } from '@nestjs/common';
import { FirebaseService } from '../firebase/firebase.service';
import { collection, addDoc, query, where, orderBy, limit, getDocs } from 'firebase/firestore';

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

@Injectable()
export class AiMemoryService {
    private readonly logger = new Logger(AiMemoryService.name);

    constructor(private readonly firebaseService: FirebaseService) { }

    /**
     * Store a new AI session for future reinforcement learning
     */
    async storeSession(session: Omit<AiSession, 'createdAt'>): Promise<string> {
        try {
            const sessionsRef = collection(this.firebaseService.db, 'ai_sessions');

            // Safe session data: replace undefined with null for Firestore compatibility
            const safeSessionData = {
                userId: session.userId,
                mode: session.mode,
                engine_used: session.engine_used,
                prompt: session.prompt,
                answer: session.answer,
                structured: session.structured || null,
                notebookId: session.notebookId || null,
                pageId: session.pageId || null,
                feedbackScore: session.feedbackScore || null,
                tags: session.tags || [],
                usedForReinforcement: session.usedForReinforcement || false,
                createdAt: new Date().toISOString()
            };

            const docRef = await addDoc(sessionsRef, safeSessionData);

            this.logger.log(`AI session stored: ${docRef.id}`);
            return docRef.id;
        } catch (error: any) {
            this.logger.error(`Failed to store AI session: ${error.message}`);
            // Don't throw - gracefully degrade
            return '';
        }
    }

    /**
     * Retrieve relevant past sessions for context injection (Reinforcement Learning)
     * For MVP: Just fetch recent sessions for the user
     * Future: Implement semantic search, notebook-specific context, etc.
     */
    async retrieveContext(userId: string, notebookId?: string, maxResults: number = 3): Promise<AiSession[]> {
        // TEMPORARY: Disable context retrieval until Firestore composite index is created
        // This prevents "The query requires an index" errors
        // TODO: Create index for (userId ASC, createdAt DESC) in Firebase Console
        this.logger.debug(`Context retrieval temporarily disabled (Firestore index pending)`);
        return [];

        /* ENABLE AFTER CREATING FIRESTORE INDEX:
        try {
            const sessionsRef = collection(this.firebaseService.db, 'ai_sessions');

            // Build query: filter by userId, optionally by notebookId
            let q = query(
                sessionsRef,
                where('userId', '==', userId),
                orderBy('createdAt', 'desc'),
                limit(maxResults)
            );

            // Note: If we want to filter by notebookId AND userId, we need a composite index
            // For MVP, we'll just filter by userId and do client-side filtering if needed

            const querySnapshot = await getDocs(q);
            let sessions: AiSession[] = querySnapshot.docs.map(doc => doc.data() as AiSession);

            // Client-side filter if notebookId specified
            if (notebookId) {
                sessions = sessions.filter(s => s.notebookId === notebookId);
            }

            this.logger.log(`Retrieved ${sessions.length} context sessions for user ${userId}`);
            return sessions;
        } catch (error: any) {
            this.logger.warn(`Failed to retrieve context: ${error.message}`);
            return [];
        }
        */
    }

    /**
     * Format retrieved sessions as context string for prompt injection
     */
    formatContextForPrompt(sessions: AiSession[]): string {
        if (!sessions || sessions.length === 0) return '';

        const contextLines = sessions.map((s, idx) =>
            `[Memory ${idx + 1}] User asked: "${s.prompt.substring(0, 100)}..." | I answered: "${s.answer.substring(0, 150)}..."`
        );

        return `\n\n--- SKRYBE Memory (Past Interactions) ---\n${contextLines.join('\n')}\n--- End Memory ---\n\n`;
    }
}
