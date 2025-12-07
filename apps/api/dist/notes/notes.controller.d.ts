import { NotesService } from './notes.service';
export declare class NotesController {
    private readonly notesService;
    constructor(notesService: NotesService);
    createNotebook(req: any, body: {
        title: string;
        description?: string;
    }): Promise<{
        id: string;
        title: string;
        description: string | undefined;
        user_id: string;
    }>;
    getNotebooks(req: any): Promise<{
        id: string;
    }[]>;
    getPages(req: any, id: string): Promise<{
        id: string;
    }[]>;
    createPage(req: any, notebookId: string, body: {
        content: string;
    }): Promise<{
        ok: boolean;
        message: string;
        id: string | undefined;
        timestamp: string;
    }>;
    updatePageStrokes(req: any, notebookId: string, pageId: string, body: {
        content: string;
    }): Promise<{
        ok: boolean;
        message: string;
        id: string | undefined;
        timestamp: string;
    }>;
}
