import { Body, Controller, Get, Param, Post, Put, Req, UseGuards } from '@nestjs/common';
import { NotesService } from './notes.service';
import { SupabaseAuthGuard } from '../auth/supabase-auth.guard';

@Controller('api/notebooks')
@UseGuards(SupabaseAuthGuard)
export class NotesController {
    constructor(private readonly notesService: NotesService) { }

    @Post()
    async createNotebook(@Req() req, @Body() body: { title: string; description?: string }) {
        const userId = req.user.id;
        const token = req.headers.authorization;
        return this.notesService.createNotebook(token, userId, body.title, body.description);
    }

    @Get()
    async getNotebooks(@Req() req) {
        const userId = req.user.id;
        const token = req.headers.authorization;
        return this.notesService.getUserNotebooks(token, userId);
    }

    @Get(':id/pages')
    async getPages(@Req() req, @Param('id') id: string) {
        const token = req.headers.authorization;
        return this.notesService.getNotebookPages(token, id);
    }

    @Post(':id/pages')
    async createPage(@Req() req, @Param('id') notebookId: string, @Body() body: { content: string }) {
        const userId = req.user.id;
        const token = req.headers.authorization;
        // Create new page (no pageId passed)
        return this.notesService.savePage(token, notebookId, undefined, userId, body.content);
    }

    @Put(':id/pages/:pageId/strokes')
    async updatePageStrokes(@Req() req, @Param('id') notebookId: string, @Param('pageId') pageId: string, @Body() body: { content: string }) {
        const userId = req.user.id;
        const token = req.headers.authorization;
        // Update existing page
        return this.notesService.savePage(token, notebookId, pageId, userId, body.content);
    }
}
