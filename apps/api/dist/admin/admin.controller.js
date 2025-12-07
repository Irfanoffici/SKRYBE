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
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdminController = void 0;
const common_1 = require("@nestjs/common");
const firebase_index_service_1 = require("../firebase/firebase-index.service");
let AdminController = class AdminController {
    indexService;
    constructor(indexService) {
        this.indexService = indexService;
    }
    getIndexStatus() {
        return this.indexService.getIndexStatus();
    }
    async getIndexCommands() {
        const commands = await this.indexService.generateIndexCommands();
        return {
            commands,
            note: 'Run these commands with Firebase CLI to create indexes'
        };
    }
};
exports.AdminController = AdminController;
__decorate([
    (0, common_1.Get)('indexes'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "getIndexStatus", null);
__decorate([
    (0, common_1.Get)('indexes/commands'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "getIndexCommands", null);
exports.AdminController = AdminController = __decorate([
    (0, common_1.Controller)('api/admin'),
    __metadata("design:paramtypes", [firebase_index_service_1.FirebaseIndexService])
], AdminController);
//# sourceMappingURL=admin.controller.js.map