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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotesController = void 0;
const common_1 = require("@nestjs/common");
const notes_service_1 = require("./notes.service");
const supabase_auth_guard_1 = require("../auth/supabase-auth.guard");
let NotesController = class NotesController {
    notesService;
    constructor(notesService) {
        this.notesService = notesService;
    }
    async createNotebook(req, body) {
        const userId = req.user.id;
        const token = req.headers.authorization;
        return this.notesService.createNotebook(token, userId, body.title, body.description);
    }
    async getNotebooks(req) {
        const userId = req.user.id;
        const token = req.headers.authorization;
        return this.notesService.getUserNotebooks(token, userId);
    }
    async getPages(req, id) {
        const token = req.headers.authorization;
        return this.notesService.getNotebookPages(token, id);
    }
    async createPage(req, notebookId, body) {
        const userId = req.user.id;
        const token = req.headers.authorization;
        return this.notesService.savePage(token, notebookId, undefined, userId, body.content);
    }
    async updatePageStrokes(req, notebookId, pageId, body) {
        const userId = req.user.id;
        const token = req.headers.authorization;
        return this.notesService.savePage(token, notebookId, pageId, userId, body.content);
    }
};
exports.NotesController = NotesController;
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], NotesController.prototype, "createNotebook", null);
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], NotesController.prototype, "getNotebooks", null);
__decorate([
    (0, common_1.Get)(':id/pages'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], NotesController.prototype, "getPages", null);
__decorate([
    (0, common_1.Post)(':id/pages'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", Promise)
], NotesController.prototype, "createPage", null);
__decorate([
    (0, common_1.Put)(':id/pages/:pageId/strokes'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Param)('pageId')),
    __param(3, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, Object]),
    __metadata("design:returntype", Promise)
], NotesController.prototype, "updatePageStrokes", null);
exports.NotesController = NotesController = __decorate([
    (0, common_1.Controller)('api/notebooks'),
    (0, common_1.UseGuards)(supabase_auth_guard_1.SupabaseAuthGuard),
    __metadata("design:paramtypes", [notes_service_1.NotesService])
], NotesController);
//# sourceMappingURL=notes.controller.js.map