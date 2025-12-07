import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';

interface ModelInfo {
    name: string;
    family?: string;
    version?: string;
}

@Injectable()
export class AiModelSelectorService {
    private readonly logger = new Logger(AiModelSelectorService.name);

    // Cache
    private ollamaModelsCache: { models: ModelInfo[], timestamp: number } | null = null;
    private groqModelsCache: { models: ModelInfo[], timestamp: number } | null = null;
    private readonly CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes

    private ollamaBaseUrl = process.env.OLLAMA_BASE_URL || 'http://localhost:11434';
    private groqApiKey = process.env.GROQ_API_KEY;
    private localModelPreference = (process.env.SKRYBE_LOCAL_MODEL_PREFERENCE || 'llama3,qwen,mistral').split(',');
    private groqModelPreference = (process.env.SKRYBE_GROQ_MODEL_PREFERENCE || 'llama,gemma,mixtral').split(',');

    /**
     * Select best available Ollama model based on preferences
     * TEMPORARY: Disabled until Ollama is properly configured
     */
    async selectOllamaModel(): Promise<string | null> {
        // DISABLED: Ollama not configured yet
        this.logger.debug('Ollama disabled (not configured)');
        return null;

        /* RE-ENABLE AFTER OLLAMA SETUP:
        try {
            const models = await this.getOllamaModels();
            if (!models || models.length === 0) {
                this.logger.warn('No Ollama models available');
                return null;
            }

            // Try to match preferences in order
            for (const pref of this.localModelPreference) {
                const match = models.find(m => m.name.toLowerCase().includes(pref.toLowerCase()));
                if (match) {
                    this.logger.log(`Selected Ollama model: ${match.name} (preference: ${pref})`);
                    return match.name;
                }
            }

            // Fallback to first available
            this.logger.log(`Using first available Ollama model: ${models[0].name}`);
            return models[0].name;
        } catch (error: any) {
            this.logger.error(`Failed to select Ollama model: ${error.message}`);
            return null;
        }
        */
    }

    /**
     * Select best available Groq model based on preferences
     * TEMPORARY: Hardcoded to stable chat model to avoid classifier model errors
     */
    async selectGroqModel(): Promise<string | null> {
        // HARDCODED: Use proven stable chat model
        // This prevents accidental selection of guard/classification models
        const STABLE_CHAT_MODEL = 'llama-3.3-70b-versatile';

        this.logger.log(`Using hardcoded stable Groq model: ${STABLE_CHAT_MODEL}`);
        return STABLE_CHAT_MODEL;

        /* DYNAMIC SELECTION (Re-enable after Groq API stabilizes):
        try {
            const models = await this.getGroqModels();
            if (!models || models.length === 0) {
                this.logger.warn('No Groq models available');
                return null;
            }

            // Try to match preferences in order (fuzzy match on model ID)
            for (const pref of this.groqModelPreference) {
                const matches = models.filter(m => m.name.toLowerCase().includes(pref.toLowerCase()));
                if (matches.length > 0) {
                    // Pick the "newest" by sorting alphabetically (higher version numbers come later)
                    matches.sort((a, b) => b.name.localeCompare(a.name));
                    this.logger.log(`Selected Groq model: ${matches[0].name} (preference: ${pref})`);
                    return matches[0].name;
                }
            }

            // Fallback to first available
            this.logger.log(`Using first available Groq model: ${models[0].name}`);
            return models[0].name;
        } catch (error: any) {
            this.logger.error(`Failed to select Groq model: ${error.message}`);
            return null;
        }
        */
    }

    /**
     * Fetch available Ollama models (with caching)
     */
    private async getOllamaModels(): Promise<ModelInfo[]> {
        const now = Date.now();
        if (this.ollamaModelsCache && (now - this.ollamaModelsCache.timestamp) < this.CACHE_TTL_MS) {
            return this.ollamaModelsCache.models;
        }

        try {
            const response = await axios.get(`${this.ollamaBaseUrl}/api/tags`, { timeout: 3000 });
            const models: ModelInfo[] = (response.data.models || []).map((m: any) => ({
                name: m.name,
                family: m.details?.family,
                version: m.details?.version
            }));

            this.ollamaModelsCache = { models, timestamp: now };
            this.logger.log(`Fetched ${models.length} Ollama models`);
            return models;
        } catch (error: any) {
            this.logger.warn(`Failed to fetch Ollama models: ${error.message}`);
            return [];
        }
    }

    /**
     * Fetch available Groq models (with caching and filtering)
     */
    private async getGroqModels(): Promise<ModelInfo[]> {
        const now = Date.now();
        if (this.groqModelsCache && (now - this.groqModelsCache.timestamp) < this.CACHE_TTL_MS) {
            return this.groqModelsCache.models;
        }

        if (!this.groqApiKey) {
            this.logger.warn('GROQ_API_KEY not set');
            return [];
        }

        try {
            const response = await axios.get('https://api.groq.com/openai/v1/models', {
                headers: { 'Authorization': `Bearer ${this.groqApiKey}` },
                timeout: 5000
            });

            // Whitelist of chat-capable models (as per user spec)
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

            // Blacklist patterns for non-chat models
            const INVALID_PATTERNS = ['guard', 'classification', 'whisper', 'distil'];

            const allModels = (response.data.data || []).map((m: any) => ({
                name: m.id,
                family: m.id.split('-')[0]
            }));

            // Filter: must be in whitelist OR match preference pattern, AND not match blacklist
            const models: ModelInfo[] = allModels.filter((m: ModelInfo) => {
                const modelId = m.name.toLowerCase();

                // Exclude blacklisted patterns
                if (INVALID_PATTERNS.some(pattern => modelId.includes(pattern))) {
                    this.logger.debug(`Excluding non-chat model: ${m.name}`);
                    return false;
                }

                // Prefer whitelist
                if (VALID_CHAT_MODELS.some(valid => modelId.includes(valid.toLowerCase()))) {
                    return true;
                }

                // Allow if matches user preference and looks like a chat model
                const matchesPreference = this.groqModelPreference.some(pref =>
                    modelId.includes(pref.toLowerCase())
                );
                const looksLikeChat = modelId.includes('llama') || modelId.includes('mixtral') ||
                    modelId.includes('gemma') || modelId.includes('qwen');

                return matchesPreference && looksLikeChat;
            });

            this.groqModelsCache = { models, timestamp: now };
            this.logger.log(`Fetched ${models.length} valid Groq chat models (filtered from ${allModels.length} total)`);
            return models;
        } catch (error: any) {
            this.logger.warn(`Failed to fetch Groq models: ${error.message}`);
            return [];
        }
    }

    /**
     * Debug endpoint helper: return current model selections
     */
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
}
