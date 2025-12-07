import { Body, Controller, Post, Res } from '@nestjs/common';
import { HandwritingService } from './handwriting.service';
import type { Response } from 'express';

@Controller('api/handwriting')
export class HandwritingController {
    constructor(private readonly handwritingService: HandwritingService) { }

    @Post('convert')
    async convert(@Body() body: { text: string }, @Res() res: Response) {
        const pdfBuffer = await this.handwritingService.convertTextToPdf(body.text);

        res.set({
            'Content-Type': 'application/pdf',
            'Content-Disposition': 'attachment; filename=notes.pdf',
            'Content-Length': pdfBuffer.length,
        });

        res.end(pdfBuffer);
    }
}
