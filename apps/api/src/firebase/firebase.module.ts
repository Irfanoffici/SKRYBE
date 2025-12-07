import { Module, Global } from '@nestjs/common';
import { FirebaseService } from './firebase.service';
import { FirebaseIndexService } from './firebase-index.service';

@Global()
@Module({
    providers: [FirebaseService, FirebaseIndexService],
    exports: [FirebaseService, FirebaseIndexService],
})
export class FirebaseModule { }
