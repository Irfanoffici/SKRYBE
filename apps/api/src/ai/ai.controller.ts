import { Body, Controller, Post, UseGuards, Logger, Req } from '@nestjs/common';
import { AiService } from './ai.service';
import { SupabaseAuthGuard } from '../auth/supabase-auth.guard';

@Controller('api/ai')
@UseGuards(SupabaseAuthGuard)
export class AiController {
    private readonly logger = new Logger(AiController.name);
    constructor(private readonly aiService: AiService) { }

    @Post('magic')
    async magicWrite(
        @Body() body: { prompt: string; mode: 'cheat' | 'learn' | 'tutor'; notebookId?: string; pageId?: string },
        @Req() req: any
    ) {
        this.logger.log(`Magic Write request (mode=${body.mode})`);
        const userId = req.user?.id || req.user?.sub || 'anonymous';
        return this.aiService.generateAnswer(
            body.prompt,
            body.mode,
            userId,
            body.notebookId,
            body.pageId
        );
    }
}
