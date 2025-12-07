"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
var AiModelSelectorService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AiModelSelectorService = void 0;
const common_1 = require("@nestjs/common");
const axios_1 = __importDefault(require("axios"));
let AiModelSelectorService = AiModelSelectorService_1 = class AiModelSelectorService {
    logger = new common_1.Logger(AiModelSelectorService_1.name);
    ollamaModelsCache = null;
    groqModelsCache = null;
    CACHE_TTL_MS = 5 * 60 * 1000;
    ollamaBaseUrl = process.env.OLLAMA_BASE_URL || 'http://localhost:11434';
    groqApiKey = process.env.GROQ_API_KEY;
    localModelPreference = (process.env.SKRYBE_LOCAL_MODEL_PREFERENCE || 'llama3,qwen,mistral').split(',');
    groqModelPreference = (process.env.SKRYBE_GROQ_MODEL_PREFERENCE || 'llama,gemma,mixtral').split(',');
    async selectOllamaModel() {
        this.logger.debug('Ollama disabled (not configured)');
        return null;
    }
    async selectGroqModel() {
        const STABLE_CHAT_MODEL = 'llama-3.3-70b-versatile';
        this.logger.log(`Using hardcoded stable Groq model: ${STABLE_CHAT_MODEL}`);
        return STABLE_CHAT_MODEL;
    }
    async getOllamaModels() {
        const now = Date.now();
        if (this.ollamaModelsCache && (now - this.ollamaModelsCache.timestamp) < this.CACHE_TTL_MS) {
            return this.ollamaModelsCache.models;
        }
        try {
            const response = await axios_1.default.get(`${this.ollamaBaseUrl}/api/tags`, { timeout: 3000 });
            const models = (response.data.models || []).map((m) => ({
                name: m.name,
                family: m.details?.family,
                version: m.details?.version
            }));
            this.ollamaModelsCache = { models, timestamp: now };
            this.logger.log(`Fetched ${models.length} Ollama models`);
            return models;
        }
        catch (error) {
            this.logger.warn(`Failed to fetch Ollama models: ${error.message}`);
            return [];
        }
    }
    async getGroqModels() {
        const now = Date.now();
        if (this.groqModelsCache && (now - this.groqModelsCache.timestamp) < this.CACHE_TTL_MS) {
            return this.groqModelsCache.models;
        }
        if (!this.groqApiKey) {
            this.logger.warn('GROQ_API_KEY not set');
            return [];
        }
        try {
            const response = await axios_1.default.get('https://api.groq.com/openai/v1/models', {
                headers: { 'Authorization': `Bearer ${this.groqApiKey}` },
                timeout: 5000
            });
            const VALID_CHAT_MODELS = [
                'llama3-8b-8192',
                'llama3-70b-8192',
                'llama-3.1-8b-instant',
                'llama-3.1-70b-versatile',
                'llama-3.3-70b-versatile',
                'mixtral-8x7b-32768',
                'gemma2-9b-it',
                'gemma-7b-it'
            ];
            const INVALID_PATTERNS = ['guard', 'classification', 'whisper', 'distil'];
            const allModels = (response.data.data || []).map((m) => ({
                name: m.id,
                family: m.id.split('-')[0]
            }));
            const models = allModels.filter((m) => {
                const modelId = m.name.toLowerCase();
                if (INVALID_PATTERNS.some(pattern => modelId.includes(pattern))) {
                    this.logger.debug(`Excluding non-chat model: ${m.name}`);
                    return false;
                }
                if (VALID_CHAT_MODELS.some(valid => modelId.includes(valid.toLowerCase()))) {
                    return true;
                }
                const matchesPreference = this.groqModelPreference.some(pref => modelId.includes(pref.toLowerCase()));
                const looksLikeChat = modelId.includes('llama') || modelId.includes('mixtral') ||
                    modelId.includes('gemma') || modelId.includes('qwen');
                return matchesPreference && looksLikeChat;
            });
            this.groqModelsCache = { models, timestamp: now };
            this.logger.log(`Fetched ${models.length} valid Groq chat models (filtered from ${allModels.length} total)`);
            return models;
        }
        catch (error) {
            this.logger.warn(`Failed to fetch Groq models: ${error.message}`);
            return [];
        }
    }
    async getModelStatus() {
        const ollamaModel = await this.selectOllamaModel();
        const groqModel = await this.selectGroqModel();
        return {
            ollama: {
                selected: ollamaModel,
                available: await this.getOllamaModels(),
                preference: this.localModelPreference
            },
            groq: {
                selected: groqModel,
                available: await this.getGroqModels(),
                preference: this.groqModelPreference
            }
        };
    }
};
exports.AiModelSelectorService = AiModelSelectorService;
exports.AiModelSelectorService = AiModelSelectorService = AiModelSelectorService_1 = __decorate([
    (0, common_1.Injectable)()
], AiModelSelectorService);
//# sourceMappingURL=ai-model-selector.service.js.map