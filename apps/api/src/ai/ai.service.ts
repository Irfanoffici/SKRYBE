import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';
import Groq from 'groq-sdk';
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

@Injectable()
export class AiService {
    private readonly logger = new Logger(AiService.name);

    constructor(
        private readonly modelSelector: AiModelSelectorService,
        private readonly memory: AiMemoryService
    ) { }

    async generateAnswer(
        prompt: string,
        mode: 'cheat' | 'learn' | 'tutor',
        userId: string,
        notebookId?: string,
        pageId?: string
    ): Promise<AiResponse> {
        const startTime = Date.now();
        const systemPrompt = this.getSystemPrompt(mode);

        this.logger.log(`🧠 AI Request: mode=${mode}, userId=${userId}, prompt="${prompt.substring(0, 50)}..."`);

        // 1. Retrieve Memory Context (Cognitive Learning)
        const pastSessions = await this.memory.retrieveContext(userId, notebookId, 3);
        this.logger.debug(`📚 Retrieved ${pastSessions.length} past sessions for context`);

        const memoryContext = this.memory.formatContextForPrompt(pastSessions);
        const fullPrompt = memoryContext + prompt;

        let response: AiResponse | null = null;

        // 2. Try Local LLM (Ollama) - Primary Brain
        try {
            this.logger.log('🏠 Attempting Local Brain (Ollama)...');
            const ollamaModel = await this.modelSelector.selectOllamaModel();
            if (ollamaModel) {
                this.logger.log(`✅ Selected Ollama model: ${ollamaModel}`);
                const rawText = await this.callOllama(ollamaModel, systemPrompt, fullPrompt);
                response = this.formatResponse(`ollama:${ollamaModel}`, mode, rawText, Date.now() - startTime, pastSessions.length > 0);
                this.logger.log(`✅ Local Brain responded in ${Date.now() - startTime}ms`);
            } else {
                this.logger.warn('⚠️ No Ollama model available');
            }
        } catch (error: any) {
            this.logger.warn(`❌ Local Brain failed: ${error.message}. Switching to Cloud...`);
        }

        // 3. Try Groq (Cloud Backup)
        if (!response) {
            try {
                this.logger.log('☁️ Attempting Cloud Brain (Groq)...');
                const groqModel = await this.modelSelector.selectGroqModel();
                if (groqModel) {
                    this.logger.log(`✅ Selected Groq model: ${groqModel}`);
                    const rawText = await this.callGroq(groqModel, systemPrompt, fullPrompt);
                    response = this.formatResponse(`groq:${groqModel}`, mode, rawText, Date.now() - startTime, pastSessions.length > 0);
                    this.logger.log(`✅ Cloud Brain responded in ${Date.now() - startTime}ms`);
                } else {
                    throw new Error('No Groq model available');
                }
            } catch (error: any) {
                this.logger.error(`❌ Cloud Brain failed: ${error.message}`);
                throw new Error('All AI engines failed. Please check your configuration.');
            }
        }

        // 4. Store Session for Future Learning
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
            } catch (error: any) {
                this.logger.warn(`⚠️ Failed to store session: ${error.message}`);
            }
        }

        return response!;
    }

    private formatResponse(engine: string, mode: string, rawText: string, latency: number, fromMemory: boolean): AiResponse {
        const cleanText = String(rawText || '').replace(/```json/g, '').replace(/```/g, '').trim();

        // Try JSON parse
        try {
            const json = JSON.parse(cleanText);
            const text = json.text || json.text_answer || (Array.isArray(json.structured_blocks) ? json.structured_blocks.join('\n\n') : cleanText);
            const structured = {
                headings: json.headings ?? [],
                paragraphs: json.paragraphs ?? (json.structured_blocks ?? []).map((b: any) => String(b)),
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
        } catch (e) {
            // Fallback: heuristic parsing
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

    private getSystemPrompt(mode: string): string {
        const base = 'You are SKRYBE, a local-first AI brain for students. Answer concisely and clearly.';
        switch (mode) {
            case 'cheat': return `${base} Provide a direct, concise "Cheat Sheet" style answer. No fluff. Return JSON if possible.`;
            case 'learn': return `${base} Explain concepts clearly with examples, like a teacher. Return JSON if possible.`;
            case 'tutor': return `${base} Be a Socratic tutor. Guide with questions. Return JSON if possible.`;
            default: return `${base} Help the user. Return JSON if possible.`;
        }
    }

    private async callOllama(model: string, system: string, user: string): Promise<string> {
        const ollamaBaseUrl = process.env.OLLAMA_BASE_URL || 'http://localhost:11434';

        const response = await axios.post(
            `${ollamaBaseUrl}/api/chat`,
            {
                model,
                messages: [
                    { role: 'system', content: system },
                    { role: 'user', content: user }
                ],
                stream: false
            },
            { timeout: 30000 }
        );

        return response.data.message?.content || '';
    }

    private async callGroq(model: string, system: string, user: string): Promise<string> {
        const groqApiKey = process.env.GROQ_API_KEY;
        if (!groqApiKey) throw new Error('GROQ_API_KEY not set');

        const groq = new Groq({ apiKey: groqApiKey });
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
}
