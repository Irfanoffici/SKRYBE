import { Injectable } from '@nestjs/common';
import PDFDocument from 'pdfkit';
import { Stream } from 'stream';

@Injectable()
export class HandwritingService {
    async convertTextToPdf(text: string): Promise<Buffer> {
        return new Promise((resolve, reject) => {
            const doc = new PDFDocument({ size: 'A4', margin: 50 });
            const buffers: Buffer[] = [];

            doc.on('data', buffers.push.bind(buffers));
            doc.on('end', () => {
                const pdfData = Buffer.concat(buffers);
                resolve(pdfData);
            });
            doc.on('error', reject);

            // In a real app, load a custom handwriting font here.
            // For prototype, we use a standard font but pretend it's handwriting by using a script-like one if available, 
            // or just standard Courier for now as 'handwritten' placeholder until we add assets.
            // Actually, PDFKit standard fonts are limited. We'll use Courier for the MVP as a "typewriter" style
            // or look for a way to load a font if the user requested aesthetics. 
            // Let's use 'Courier' for now to ensure it works without external assets first.
            doc.font('Courier').fontSize(14).text(text, {
                lineGap: 10,
                paragraphGap: 20
            });

            doc.end();
        });
    }
}
