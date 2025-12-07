import { AiModelSelectorService } from './ai-model-selector.service';
import { AiMemoryService } from './ai-memory.service';
export interface AiResponse {
    engine_used: string;
    mode: string;
    text: string;
    structured: {
        headings: string[];
        paragraphs: string[];
        bullets: string[][];
    };
    metadata: {
        latency_ms: number;
        from_memory: boolean;
        reinforced: boolean;
    };
}
export declare class AiService {
    private readonly modelSelector;
    private readonly memory;
    private readonly logger;
    constructor(modelSelector: AiModelSelectorService, memory: AiMemoryService);
    generateAnswer(prompt: string, mode: 'cheat' | 'learn' | 'tutor', userId: string, notebookId?: string, pageId?: string): Promise<AiResponse>;
    private formatResponse;
    private getSystemPrompt;
    private callOllama;
    private callGroq;
}
