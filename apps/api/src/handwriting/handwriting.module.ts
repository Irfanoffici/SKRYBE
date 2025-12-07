import { Module } from '@nestjs/common';
import { HandwritingService } from './handwriting.service';
import { HandwritingController } from './handwriting.controller';

@Module({
  providers: [HandwritingService],
  controllers: [HandwritingController]
})
export class HandwritingModule {}
