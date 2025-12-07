"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.HandwritingModule = void 0;
const common_1 = require("@nestjs/common");
const handwriting_service_1 = require("./handwriting.service");
const handwriting_controller_1 = require("./handwriting.controller");
let HandwritingModule = class HandwritingModule {
};
exports.HandwritingModule = HandwritingModule;
exports.HandwritingModule = HandwritingModule = __decorate([
    (0, common_1.Module)({
        providers: [handwriting_service_1.HandwritingService],
        controllers: [handwriting_controller_1.HandwritingController]
    })
], HandwritingModule);
//# sourceMappingURL=handwriting.module.js.map