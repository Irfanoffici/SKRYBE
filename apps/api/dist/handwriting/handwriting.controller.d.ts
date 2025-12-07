import { HandwritingService } from './handwriting.service';
import type { Response } from 'express';
export declare class HandwritingController {
    private readonly handwritingService;
    constructor(handwritingService: HandwritingService);
    convert(body: {
        text: string;
    }, res: Response): Promise<void>;
}
