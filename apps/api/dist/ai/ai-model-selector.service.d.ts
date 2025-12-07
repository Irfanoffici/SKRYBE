interface ModelInfo {
    name: string;
    family?: string;
    version?: string;
}
export declare class AiModelSelectorService {
    private readonly logger;
    private ollamaModelsCache;
    private groqModelsCache;
    private readonly CACHE_TTL_MS;
    private ollamaBaseUrl;
    private groqApiKey;
    private localModelPreference;
    private groqModelPreference;
    selectOllamaModel(): Promise<string | null>;
    selectGroqModel(): Promise<string | null>;
    private getOllamaModels;
    private getGroqModels;
    getModelStatus(): Promise<{
        ollama: {
            selected: string | null;
            available: ModelInfo[];
            preference: string[];
        };
        groq: {
            selected: string | null;
            available: ModelInfo[];
            preference: string[];
        };
    }>;
}
export {};
