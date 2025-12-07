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
var HealthController_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.HealthController = void 0;
const common_1 = require("@nestjs/common");
const firebase_service_1 = require("../firebase/firebase.service");
const ai_service_1 = require("../ai/ai.service");
const axios_1 = __importDefault(require("axios"));
let HealthController = HealthController_1 = class HealthController {
    firebaseService;
    aiService;
    logger = new common_1.Logger(HealthController_1.name);
    constructor(firebaseService, aiService) {
        this.firebaseService = firebaseService;
        this.aiService = aiService;
    }
    async healthCheck() {
        const result = { time: new Date().toISOString(), components: {} };
        try {
            const testRef = this.firebaseService.db;
            result.components.firestore = { ok: true };
        }
        catch (e) {
            this.logger.warn(`Firestore health check failed: ${e?.message ?? e}`);
            result.components.firestore = { ok: false, error: e?.message ?? String(e) };
        }
        try {
            const sbUrl = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL;
            const sbKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
            if (sbUrl && sbKey) {
                result.components.supabase = { ok: true, url_configured: true };
            }
            else {
                result.components.supabase = { ok: false, error: 'Missing URL or Service Key' };
            }
        }
        catch (e) {
            result.components.supabase = { ok: false, error: e?.message };
        }
        const aiStatus = {};
        try {
            const localUrl = (process.env.LOCAL_LLM_URL || 'http://localhost:11434/').replace(/\/$/, '');
            try {
                const r = await axios_1.default.get(localUrl, { timeout: 1000 }).catch(() => null);
                aiStatus.local = !!r;
            }
            catch {
                aiStatus.local = false;
            }
            aiStatus.deepseek = !!process.env.DEEPSEEK_API_KEY;
            aiStatus.gemini = !!process.env.GEMINI_API_KEY;
            aiStatus.groq = !!process.env.GROQ_API_KEY;
            result.components.ai = { ok: true, engines: aiStatus };
        }
        catch (e) {
            this.logger.warn(`AI health check failed: ${e?.message ?? e}`);
            result.components.ai = { ok: false, error: e?.message ?? String(e) };
        }
        result.components.queue = { ok: true, note: 'No queue configured (placeholder)' };
        return result;
    }
};
exports.HealthController = HealthController;
__decorate([
    (0, common_1.Get)('health'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], HealthController.prototype, "healthCheck", null);
exports.HealthController = HealthController = HealthController_1 = __decorate([
    (0, common_1.Controller)('api'),
    __metadata("design:paramtypes", [firebase_service_1.FirebaseService,
        ai_service_1.AiService])
], HealthController);
//# sourceMappingURL=health.controller.js.map