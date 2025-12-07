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
var FirebaseIndexService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.FirebaseIndexService = void 0;
const common_1 = require("@nestjs/common");
const firebase_service_1 = require("../firebase/firebase.service");
const firestore_1 = require("firebase/firestore");
let FirebaseIndexService = FirebaseIndexService_1 = class FirebaseIndexService {
    firebaseService;
    logger = new common_1.Logger(FirebaseIndexService_1.name);
    requiredIndexes = [
        {
            collectionId: 'ai_sessions',
            fields: [
                { fieldPath: 'userId', order: 'ASCENDING' },
                { fieldPath: 'createdAt', order: 'DESCENDING' }
            ],
            queryScope: 'COLLECTION'
        },
        {
            collectionId: 'notebooks',
            fields: [
                { fieldPath: 'user_id', order: 'ASCENDING' },
                { fieldPath: 'updated_at', order: 'DESCENDING' }
            ],
            queryScope: 'COLLECTION'
        }
    ];
    constructor(firebaseService) {
        this.firebaseService = firebaseService;
    }
    async onModuleInit() {
        await this.checkIndexes();
    }
    async checkIndexes() {
        this.logger.log('🔍 Checking Firestore indexes...');
        for (const index of this.requiredIndexes) {
            try {
                await this.testIndex(index);
                this.logger.log(`✅ Index exists: ${index.collectionId} (${index.fields.map(f => f.fieldPath).join(', ')})`);
            }
            catch (error) {
                if (error.message?.includes('index')) {
                    this.logger.warn(`⚠️ Missing index: ${index.collectionId}`);
                    this.logger.warn(`   Create at: ${this.generateIndexUrl(index)}`);
                }
                else {
                    this.logger.debug(`ℹ️ Could not verify index for ${index.collectionId}: ${error.message}`);
                }
            }
        }
    }
    async testIndex(index) {
        const collectionRef = (0, firestore_1.collection)(this.firebaseService.db, index.collectionId);
        const snapshot = await (0, firestore_1.getDocs)(collectionRef);
        this.logger.debug(`Checked ${index.collectionId}: ${snapshot.size} documents`);
    }
    generateIndexUrl(index) {
        const projectId = process.env.FIREBASE_PROJECT_ID || 'your-project';
        const fields = index.fields.map(f => `${f.fieldPath}:${f.order === 'ASCENDING' ? 'asc' : 'desc'}`).join(',');
        return `https://console.firebase.google.com/project/${projectId}/firestore/indexes?create_composite=${index.collectionId}:${fields}`;
    }
    async generateIndexCommands() {
        const commands = [];
        for (const index of this.requiredIndexes) {
            const fieldsStr = index.fields.map(f => `--field-config field-path=${f.fieldPath},order=${f.order.toLowerCase()}`).join(' ');
            commands.push(`firebase firestore:indexes:create --collection-group=${index.collectionId} ${fieldsStr}`);
        }
        return commands;
    }
    getIndexStatus() {
        return {
            required: this.requiredIndexes.length,
            indexes: this.requiredIndexes.map(idx => ({
                collection: idx.collectionId,
                fields: idx.fields.map(f => `${f.fieldPath} (${f.order})`),
                url: this.generateIndexUrl(idx)
            }))
        };
    }
};
exports.FirebaseIndexService = FirebaseIndexService;
exports.FirebaseIndexService = FirebaseIndexService = FirebaseIndexService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [firebase_service_1.FirebaseService])
], FirebaseIndexService);
//# sourceMappingURL=firebase-index.service.js.map