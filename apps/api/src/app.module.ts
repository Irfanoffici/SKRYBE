import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { HandwritingModule } from './handwriting/handwriting.module';
import { AiModule } from './ai/ai.module';
import { NotesModule } from './notes/notes.module';
import { FirebaseModule } from './firebase/firebase.module';
import { HealthModule } from './health/health.module';
import { WebSocketModule } from './websocket/websocket.module';
import { AdminModule } from './admin/admin.module';

@Module({
  imports: [
    HandwritingModule,
    AiModule,
    NotesModule,
    FirebaseModule,
    HealthModule,
    WebSocketModule,
    AdminModule
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule { }
