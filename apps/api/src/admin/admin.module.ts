import { Module } from '@nestjs/common';
import { AdminController } from './admin.controller';
import { FirebaseModule } from '../firebase/firebase.module';

@Module({
    imports: [FirebaseModule],
    controllers: [AdminController]
})
export class AdminModule { }
