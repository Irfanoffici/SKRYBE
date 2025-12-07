import { Controller, Get } from '@nestjs/common';
import { FirebaseIndexService } from '../firebase/firebase-index.service';

@Controller('api/admin')
export class AdminController {
    constructor(private readonly indexService: FirebaseIndexService) { }

    @Get('indexes')
    getIndexStatus() {
        return this.indexService.getIndexStatus();
    }

    @Get('indexes/commands')
    async getIndexCommands() {
        const commands = await this.indexService.generateIndexCommands();
        return {
            commands,
            note: 'Run these commands with Firebase CLI to create indexes'
        };
    }
}
