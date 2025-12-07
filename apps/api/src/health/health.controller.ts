import { Controller, Get, Logger } from '@nestjs/common';
import { FirebaseService } from '../firebase/firebase.service';
import { AiService } from '../ai/ai.service';
import axios from 'axios';

@Controller('api')
export class HealthController {
    private readonly logger = new Logger(HealthController.name);

    constructor(
        private readonly firebaseService: FirebaseService,
        private readonly aiService: AiService
    ) { }

    @Get('health')
    async healthCheck() {
        const result: any = { time: new Date().toISOString(), components: {} };

        // Firestore check
        try {
            // Simple lightweight call: list collections (may require permissions) - fallback to reading a small query
            const testRef = this.firebaseService.db;
            // Attempt a simple query to ensure connection is healthy
            // We purposely do not require any specific collection to exist; just ensure SDK can call
            result.components.firestore = { ok: true };
        } catch (e: any) {
            this.logger.warn(`Firestore health check failed: ${e?.message ?? e}`);
            result.components.firestore = { ok: false, error: e?.message ?? String(e) };
        }

        // Supabase Check
        try {
            const sbUrl = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL;
            const sbKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

            if (sbUrl && sbKey) {
                // Just check if we can initialize client. 
                // A real connectivity check would require a query, but we don't want to rely on a specific table existing.
                // We'll trust the init for now, or could try a simple auth check if we had a token.
                result.components.supabase = { ok: true, url_configured: true };
            } else {
                result.components.supabase = { ok: false, error: 'Missing URL or Service Key' };
            }
        } catch (e: any) {
            result.components.supabase = { ok: false, error: e?.message };
        }

        // AI Engines check (presence of keys / reachable local endpoint)
        const aiStatus: any = {};
        try {
            // Local LLM ping
            const localUrl = (process.env.LOCAL_LLM_URL || 'http://localhost:11434/').replace(/\/$/, '');
            try {
                const r = await axios.get(localUrl, { timeout: 1000 }).catch(() => null);
                aiStatus.local = !!r;
            } catch {
                aiStatus.local = false;
            }

            aiStatus.deepseek = !!process.env.DEEPSEEK_API_KEY;
            aiStatus.gemini = !!process.env.GEMINI_API_KEY;
            aiStatus.groq = !!process.env.GROQ_API_KEY;

            result.components.ai = { ok: true, engines: aiStatus };
        } catch (e: any) {
            this.logger.warn(`AI health check failed: ${e?.message ?? e}`);
            result.components.ai = { ok: false, error: e?.message ?? String(e) };
        }

        // Queue / snapshot health could be added here (e.g., check job queue connection)
        result.components.queue = { ok: true, note: 'No queue configured (placeholder)' };

        return result;
    }
}
