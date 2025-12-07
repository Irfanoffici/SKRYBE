import { Module } from '@nestjs/common';
import { AiService } from './ai.service';
import { AiController } from './ai.controller';
import { AiModelSelectorService } from './ai-model-selector.service';
import { AiMemoryService } from './ai-memory.service';
import { FirebaseModule } from '../firebase/firebase.module';

@Module({
  imports: [FirebaseModule],
  providers: [AiService, AiModelSelectorService, AiMemoryService],
  controllers: [AiController],
  exports: [AiService]
})
export class AiModule { }
