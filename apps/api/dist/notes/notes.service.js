"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var NotesService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotesService = void 0;
const common_1 = require("@nestjs/common");
const firebase_service_1 = require("../firebase/firebase.service");
const firestore_1 = require("firebase/firestore");
let NotesService = NotesService_1 = class NotesService {
    firebaseService;
    logger = new common_1.Logger(NotesService_1.name);
    constructor(firebaseService) {
        this.firebaseService = firebaseService;
    }
    async createNotebook(token, userId, title, description) {
        try {
            this.logger.log(`Creating notebook for user ${userId}`);
            const notebooksRef = (0, firestore_1.collection)(this.firebaseService.db, 'notebooks');
            const docRef = await (0, firestore_1.addDoc)(notebooksRef, {
                user_id: userId,
                title,
                description,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
            });
            this.logger.log(`Notebook created: ${docRef.id}`);
            return { id: docRef.id, title, description, user_id: userId };
        }
        catch (error) {
            this.logger.error(`Failed to create notebook: ${error.message}`);
            throw new Error(`Database error: ${error.message}`);
        }
    }
    async getUserNotebooks(token, userId) {
        try {
            const notebooksRef = (0, firestore_1.collection)(this.firebaseService.db, 'notebooks');
            const q = (0, firestore_1.query)(notebooksRef, (0, firestore_1.where)("user_id", "==", userId));
            const querySnapshot = await (0, firestore_1.getDocs)(q);
            const notebooks = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            notebooks.sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime());
            return notebooks;
        }
        catch (error) {
            this.logger.error(`Failed to fetch notebooks: ${error.message}`);
            return [];
        }
    }
    async getNotebookPages(token, notebookId) {
        try {
            const pagesRef = (0, firestore_1.collection)(this.firebaseService.db, 'notebooks', notebookId, 'pages');
            const q = (0, firestore_1.query)(pagesRef);
            const querySnapshot = await (0, firestore_1.getDocs)(q);
            const pages = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            pages.sort((a, b) => (a.page_number || 0) - (b.page_number || 0));
            return pages;
        }
        catch (error) {
            this.logger.error(`Failed to fetch pages for notebook ${notebookId}: ${error.message}`);
            return [];
        }
    }
    async savePage(token, notebookId, pageId, userId, content) {
        try {
            const pagesCollectionRef = (0, firestore_1.collection)(this.firebaseService.db, 'notebooks', notebookId, 'pages');
            let finalPageId = pageId;
            if (pageId) {
                const pageRef = (0, firestore_1.doc)(this.firebaseService.db, 'notebooks', notebookId, 'pages', pageId);
                let updateData = {
                    updated_at: new Date().toISOString()
                };
                try {
                    const parsed = JSON.parse(content);
                    if (Array.isArray(parsed)) {
                        updateData.strokes = content;
                        this.logger.debug(`Updating strokes for page ${pageId}`);
                    }
                    else {
                        updateData.content_text = content;
                    }
                }
                catch (e) {
                    updateData.content_text = content;
                }
                await (0, firestore_1.runTransaction)(this.firebaseService.db, async (transaction) => {
                    const sfDoc = await transaction.get(pageRef);
                    if (!sfDoc.exists()) {
                        throw new Error("Page not found");
                    }
                    transaction.update(pageRef, updateData);
                });
            }
            else {
                const q = (0, firestore_1.query)(pagesCollectionRef, (0, firestore_1.where)("page_number", "==", 1));
                const querySnapshot = await (0, firestore_1.getDocs)(q);
                if (!querySnapshot.empty) {
                    const existingDoc = querySnapshot.docs[0];
                    finalPageId = existingDoc.id;
                    const existingRef = (0, firestore_1.doc)(this.firebaseService.db, 'notebooks', notebookId, 'pages', finalPageId);
                    await (0, firestore_1.updateDoc)(existingRef, {
                        content_text: content,
                        updated_at: new Date().toISOString()
                    });
                }
                else {
                    const newDoc = await (0, firestore_1.addDoc)(pagesCollectionRef, {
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
        }
        catch (error) {
            this.logger.error(`❌ Failed to save page: ${error.message}`, error.stack);
            throw new Error(`Save failed: ${error.message}`);
        }
    }
};
exports.NotesService = NotesService;
exports.NotesService = NotesService = NotesService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [firebase_service_1.FirebaseService])
], NotesService);
//# sourceMappingURL=notes.service.js.map