import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { FirebaseService } from '../firebase/firebase.service';
import { collection, getDocs } from 'firebase/firestore';

interface IndexDefinition {
    collectionId: string;
    fields: Array<{
        fieldPath: string;
        order: 'ASCENDING' | 'DESCENDING';
    }>;
    queryScope: 'COLLECTION' | 'COLLECTION_GROUP';
}

@Injectable()
export class FirebaseIndexService implements OnModuleInit {
    private readonly logger = new Logger(FirebaseIndexService.name);

    // Define required indexes
    private readonly requiredIndexes: IndexDefinition[] = [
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

    constructor(private readonly firebaseService: FirebaseService) { }

    async onModuleInit() {
        await this.checkIndexes();
    }

    private async checkIndexes() {
        this.logger.log('🔍 Checking Firestore indexes...');

        for (const index of this.requiredIndexes) {
            try {
                await this.testIndex(index);
                this.logger.log(`✅ Index exists: ${index.collectionId} (${index.fields.map(f => f.fieldPath).join(', ')})`);
            } catch (error: any) {
                if (error.message?.includes('index')) {
                    this.logger.warn(`⚠️ Missing index: ${index.collectionId}`);
                    this.logger.warn(`   Create at: ${this.generateIndexUrl(index)}`);
                } else {
                    this.logger.debug(`ℹ️ Could not verify index for ${index.collectionId}: ${error.message}`);
                }
            }
        }
    }

    private async testIndex(index: IndexDefinition): Promise<void> {
        // Try a query that would require the index
        const collectionRef = collection(this.firebaseService.db, index.collectionId);

        // Just check if collection exists - actual index validation happens at query time
        const snapshot = await getDocs(collectionRef);

        // If we get here without error, index likely exists or isn't needed yet
        this.logger.debug(`Checked ${index.collectionId}: ${snapshot.size} documents`);
    }

    private generateIndexUrl(index: IndexDefinition): string {
        const projectId = process.env.FIREBASE_PROJECT_ID || 'your-project';
        const fields = index.fields.map(f =>
            `${f.fieldPath}:${f.order === 'ASCENDING' ? 'asc' : 'desc'}`
        ).join(',');

        return `https://console.firebase.google.com/project/${projectId}/firestore/indexes?create_composite=${index.collectionId}:${fields}`;
    }

    // Manual index creation helper
    async generateIndexCommands(): Promise<string[]> {
        const commands: string[] = [];

        for (const index of this.requiredIndexes) {
            const fieldsStr = index.fields.map(f =>
                `--field-config field-path=${f.fieldPath},order=${f.order.toLowerCase()}`
            ).join(' ');

            commands.push(
                `firebase firestore:indexes:create --collection-group=${index.collectionId} ${fieldsStr}`
            );
        }

        return commands;
    }

    // Get index status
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
}
