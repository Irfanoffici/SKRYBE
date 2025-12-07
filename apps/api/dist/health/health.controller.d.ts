import { FirebaseService } from '../firebase/firebase.service';
import { AiService } from '../ai/ai.service';
export declare class HealthController {
    private readonly firebaseService;
    private readonly aiService;
    private readonly logger;
    constructor(firebaseService: FirebaseService, aiService: AiService);
    healthCheck(): Promise<any>;
}
