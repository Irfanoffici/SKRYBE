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
var AiMemoryService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AiMemoryService = void 0;
const common_1 = require("@nestjs/common");
const firebase_service_1 = require("../firebase/firebase.service");
const firestore_1 = require("firebase/firestore");
let AiMemoryService = AiMemoryService_1 = class AiMemoryService {
    firebaseService;
    logger = new common_1.Logger(AiMemoryService_1.name);
    constructor(firebaseService) {
        this.firebaseService = firebaseService;
    }
    async storeSession(session) {
        try {
            const sessionsRef = (0, firestore_1.collection)(this.firebaseService.db, 'ai_sessions');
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
            const docRef = await (0, firestore_1.addDoc)(sessionsRef, safeSessionData);
            this.logger.log(`AI session stored: ${docRef.id}`);
            return docRef.id;
        }
        catch (error) {
            this.logger.error(`Failed to store AI session: ${error.message}`);
            return '';
        }
    }
    async retrieveContext(userId, notebookId, maxResults = 3) {
        this.logger.debug(`Context retrieval temporarily disabled (Firestore index pending)`);
        return [];
    }
    formatContextForPrompt(sessions) {
        if (!sessions || sessions.length === 0)
            return '';
        const contextLines = sessions.map((s, idx) => `[Memory ${idx + 1}] User asked: "${s.prompt.substring(0, 100)}..." | I answered: "${s.answer.substring(0, 150)}..."`);
        return `\n\n--- SKRYBE Memory (Past Interactions) ---\n${contextLines.join('\n')}\n--- End Memory ---\n\n`;
    }
};
exports.AiMemoryService = AiMemoryService;
exports.AiMemoryService = AiMemoryService = AiMemoryService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [firebase_service_1.FirebaseService])
], AiMemoryService);
//# sourceMappingURL=ai-memory.service.js.map