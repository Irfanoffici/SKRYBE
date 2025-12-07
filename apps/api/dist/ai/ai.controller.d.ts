import { AiService } from './ai.service';
export declare class AiController {
    private readonly aiService;
    private readonly logger;
    constructor(aiService: AiService);
    magicWrite(body: {
        prompt: string;
        mode: 'cheat' | 'learn' | 'tutor';
        notebookId?: string;
        pageId?: string;
    }, req: any): Promise<import("./ai.service").AiResponse>;
}
