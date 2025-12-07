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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
var AiService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AiService = void 0;
const common_1 = require("@nestjs/common");
const axios_1 = __importDefault(require("axios"));
const groq_sdk_1 = __importDefault(require("groq-sdk"));
const ai_model_selector_service_1 = require("./ai-model-selector.service");
const ai_memory_service_1 = require("./ai-memory.service");
let AiService = AiService_1 = class AiService {
    modelSelector;
    memory;
    logger = new common_1.Logger(AiService_1.name);
    constructor(modelSelector, memory) {
        this.modelSelector = modelSelector;
        this.memory = memory;
    }
    async generateAnswer(prompt, mode, userId, notebookId, pageId) {
        const startTime = Date.now();
        const systemPrompt = this.getSystemPrompt(mode);
        this.logger.log(`🧠 AI Request: mode=${mode}, userId=${userId}, prompt="${prompt.substring(0, 50)}..."`);
        const pastSessions = await this.memory.retrieveContext(userId, notebookId, 3);
        this.logger.debug(`📚 Retrieved ${pastSessions.length} past sessions for context`);
        const memoryContext = this.memory.formatContextForPrompt(pastSessions);
        const fullPrompt = memoryContext + prompt;
        let response = null;
        try {
            this.logger.log('🏠 Attempting Local Brain (Ollama)...');
            const ollamaModel = await this.modelSelector.selectOllamaModel();
            if (ollamaModel) {
                this.logger.log(`✅ Selected Ollama model: ${ollamaModel}`);
                const rawText = await this.callOllama(ollamaModel, systemPrompt, fullPrompt);
                response = this.formatResponse(`ollama:${ollamaModel}`, mode, rawText, Date.now() - startTime, pastSessions.length > 0);
                this.logger.log(`✅ Local Brain responded in ${Date.now() - startTime}ms`);
            }
            else {
                this.logger.warn('⚠️ No Ollama model available');
            }
        }
        catch (error) {
            this.logger.warn(`❌ Local Brain failed: ${error.message}. Switching to Cloud...`);
        }
        if (!response) {
            try {
                this.logger.log('☁️ Attempting Cloud Brain (Groq)...');
                const groqModel = await this.modelSelector.selectGroqModel();
                if (groqModel) {
                    this.logger.log(`✅ Selected Groq model: ${groqModel}`);
                    const rawText = await this.callGroq(groqModel, systemPrompt, fullPrompt);
                    response = this.formatResponse(`groq:${groqModel}`, mode, rawText, Date.now() - startTime, pastSessions.length > 0);
                    this.logger.log(`✅ Cloud Brain responded in ${Date.now() - startTime}ms`);
                }
                else {
                    throw new Error('No Groq model available');
                }
            }
            catch (error) {
                this.logger.error(`❌ Cloud Brain failed: ${error.message}`);
                throw new Error('All AI engines failed. Please check your configuration.');
            }
        }
        if (response) {
            try {
                await this.memory.storeSession({
                    userId,
                    mode,
                    engine_used: response.engine_used,
                    prompt,
                    answer: response.text,
                    structured: response.structured,
                    notebookId,
                    pageId,
                    usedForReinforcement: pastSessions.length > 0
                });
                this.logger.debug(`💾 Session stored for future learning`);
            }
            catch (error) {
                this.logger.warn(`⚠️ Failed to store session: ${error.message}`);
            }
        }
        return response;
    }
    formatResponse(engine, mode, rawText, latency, fromMemory) {
        const cleanText = String(rawText || '').replace(/```json/g, '').replace(/```/g, '').trim();
        try {
            const json = JSON.parse(cleanText);
            const text = json.text || json.text_answer || (Array.isArray(json.structured_blocks) ? json.structured_blocks.join('\n\n') : cleanText);
            const structured = {
                headings: json.headings ?? [],
                paragraphs: json.paragraphs ?? (json.structured_blocks ?? []).map((b) => String(b)),
                bullets: json.bullets ?? []
            };
            return {
                engine_used: engine,
                mode,
                text,
                structured,
                metadata: {
                    latency_ms: latency,
                    from_memory: fromMemory,
                    reinforced: fromMemory
                }
            };
        }
        catch (e) {
            const paragraphs = cleanText.split('\n\n').map(p => p.trim()).filter(Boolean);
            const headings = paragraphs.length && paragraphs[0].length < 100 ? [paragraphs[0]] : [];
            const structured = { headings, paragraphs, bullets: [] };
            return {
                engine_used: engine,
                mode,
                text: cleanText,
                structured,
                metadata: {
                    latency_ms: latency,
                    from_memory: fromMemory,
                    reinforced: fromMemory
                }
            };
        }
    }
    getSystemPrompt(mode) {
        const base = 'You are SKRYBE, a local-first AI brain for students. Answer concisely and clearly.';
        switch (mode) {
            case 'cheat': return `${base} Provide a direct, concise "Cheat Sheet" style answer. No fluff. Return JSON if possible.`;
            case 'learn': return `${base} Explain concepts clearly with examples, like a teacher. Return JSON if possible.`;
            case 'tutor': return `${base} Be a Socratic tutor. Guide with questions. Return JSON if possible.`;
            default: return `${base} Help the user. Return JSON if possible.`;
        }
    }
    async callOllama(model, system, user) {
        const ollamaBaseUrl = process.env.OLLAMA_BASE_URL || 'http://localhost:11434';
        const response = await axios_1.default.post(`${ollamaBaseUrl}/api/chat`, {
            model,
            messages: [
                { role: 'system', content: system },
                { role: 'user', content: user }
            ],
            stream: false
        }, { timeout: 30000 });
        return response.data.message?.content || '';
    }
    async callGroq(model, system, user) {
        const groqApiKey = process.env.GROQ_API_KEY;
        if (!groqApiKey)
            throw new Error('GROQ_API_KEY not set');
        const groq = new groq_sdk_1.default({ apiKey: groqApiKey });
        const chatCompletion = await groq.chat.completions.create({
            messages: [
                { role: 'system', content: system },
                { role: 'user', content: user }
            ],
            model,
            temperature: 0.7,
        });
        return chatCompletion.choices[0]?.message?.content || '';
    }
};
exports.AiService = AiService;
exports.AiService = AiService = AiService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [ai_model_selector_service_1.AiModelSelectorService,
        ai_memory_service_1.AiMemoryService])
], AiService);
//# sourceMappingURL=ai.service.js.map