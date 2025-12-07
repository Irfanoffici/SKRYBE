import { Injectable, Logger } from '@nestjs/common';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { FirebaseService } from '../firebase/firebase.service';
import { collection, addDoc, getDocs, query, where, orderBy, doc, getDoc, updateDoc, runTransaction } from 'firebase/firestore';

@Injectable()
export class NotesService {
    private readonly logger = new Logger(NotesService.name);

    constructor(private readonly firebaseService: FirebaseService) { }

    async createNotebook(token: string, userId: string, title: string, description?: string) {
        try {
            this.logger.log(`Creating notebook for user ${userId}`);
            const notebooksRef = collection(this.firebaseService.db, 'notebooks');
            const docRef = await addDoc(notebooksRef, {
                user_id: userId,
                title,
                description,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
            });

            this.logger.log(`Notebook created: ${docRef.id}`);
            return { id: docRef.id, title, description, user_id: userId };
        } catch (error: any) {
            this.logger.error(`Failed to create notebook: ${error.message}`);
            throw new Error(`Database error: ${error.message}`);
        }
    }

    async getUserNotebooks(token: string, userId: string) {
        try {
            const notebooksRef = collection(this.firebaseService.db, 'notebooks');
            const q = query(notebooksRef, where("user_id", "==", userId));
            const querySnapshot = await getDocs(q);

            const notebooks = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            notebooks.sort((a: any, b: any) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime());

            return notebooks;
        } catch (error: any) {
            this.logger.error(`Failed to fetch notebooks: ${error.message}`);
            return [];
        }
    }

    async getNotebookPages(token: string, notebookId: string) {
        try {
            const pagesRef = collection(this.firebaseService.db, 'notebooks', notebookId, 'pages');
            const q = query(pagesRef);
            const querySnapshot = await getDocs(q);

            const pages = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            pages.sort((a: any, b: any) => (a.page_number || 0) - (b.page_number || 0));

            return pages;
        } catch (error: any) {
            this.logger.error(`Failed to fetch pages for notebook ${notebookId}: ${error.message}`);
            return [];
        }
    }

    async savePage(token: string, notebookId: string, pageId: string | undefined, userId: string, content: string) {
        try {
            const pagesCollectionRef = collection(this.firebaseService.db, 'notebooks', notebookId, 'pages');
            let finalPageId = pageId;

            if (pageId) {
                // Update existing document
                const pageRef = doc(this.firebaseService.db, 'notebooks', notebookId, 'pages', pageId);

                // Determine if this is stroke data (JSON array) or text content
                let updateData: any = {
                    updated_at: new Date().toISOString()
                };

                try {
                    const parsed = JSON.parse(content);
                    if (Array.isArray(parsed)) {
                        updateData.strokes = content;
                        this.logger.debug(`Updating strokes for page ${pageId}`);
                    } else {
                        updateData.content_text = content;
                    }
                } catch (e) {
                    updateData.content_text = content;
                }

                await runTransaction(this.firebaseService.db, async (transaction) => {
                    const sfDoc = await transaction.get(pageRef);
                    if (!sfDoc.exists()) {
                        throw new Error("Page not found");
                    }
                    transaction.update(pageRef, updateData);
                });
            } else {
                const q = query(pagesCollectionRef, where("page_number", "==", 1));
                const querySnapshot = await getDocs(q);

                if (!querySnapshot.empty) {
                    const existingDoc = querySnapshot.docs[0];
                    finalPageId = existingDoc.id;
                    const existingRef = doc(this.firebaseService.db, 'notebooks', notebookId, 'pages', finalPageId);
                    await updateDoc(existingRef, {
                        content_text: content,
                        updated_at: new Date().toISOString()
                    });
                } else {
                    const newDoc = await addDoc(pagesCollectionRef, {
                        notebook_id: notebookId,
                        user_id: userId,
                        page_number: 1,
                        content_text: '',
                        strokes: content,
                        widthPx: 1200,
                        heightPx: 1600,
                        layers: { ink: content },
                        created_at: new Date().toISOString(),
                        updated_at: new Date().toISOString()
                    });
                    finalPageId = newDoc.id;
                }
            }

            this.logger.log(`✅ Page saved successfully: ${finalPageId} (Notebook: ${notebookId})`);
            this.logger.debug(`Stroke data length: ${content.length} characters`);
            return {
                ok: true,
                message: 'Strokes saved successfully',
                id: finalPageId,
                timestamp: new Date().toISOString()
            };

        } catch (error: any) {
            this.logger.error(`❌ Failed to save page: ${error.message}`, error.stack);
            throw new Error(`Save failed: ${error.message}`);
        }
    }
}
