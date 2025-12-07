import { Module } from '@nestjs/common';
import { HealthController } from './health.controller';
import { FirebaseModule } from '../firebase/firebase.module';
import { AiModule } from '../ai/ai.module';

@Module({
  imports: [FirebaseModule, AiModule],
  controllers: [HealthController]
})
export class HealthModule {}
