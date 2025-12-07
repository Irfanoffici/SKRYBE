'use client';

import { useState, useEffect, useCallback } from 'react';
import CanvasEngine, { Stroke } from '@/app/components/whiteboard/CanvasEngine';
import ToolPalette, { ToolType } from '@/app/components/whiteboard/ToolPalette';
import { ChevronLeft, Share2, MoreHorizontal, Save, Zap, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { createClient } from '@/lib/supabase';

export default function WhiteboardClient() {
    const params = useParams();
    const [activeTool, setActiveTool] = useState<ToolType>('pen');
    const [initialStrokes, setInitialStrokes] = useState<Stroke[]>([]);
    const [currentStrokes, setCurrentStrokes] = useState<Stroke[]>([]);
    const [pageId, setPageId] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    const [status, setStatus] = useState<'saved' | 'saving' | 'unsaved' | 'error'>('saved');
    const [supabase] = useState(() => createClient());

    // Load initial data
    useEffect(() => {
        const loadPage = async () => {
            if (!params.id) return;

            try {
                const { data: { session } } = await supabase.auth.getSession();
                if (!session) {
                    console.error('No session');
                    return;
                }

                const backendUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
                const response = await fetch(`${backendUrl}/api/notebooks/${params.id}/pages`, {
                    headers: { 'Authorization': `Bearer ${session.access_token}` }
                });

                if (response.ok) {
                    const pages = await response.json();
                    if (pages && pages.length > 0) {
                        const page = pages[0];
                        setPageId(page.id);

                        // Load strokes from the strokes field
                        let loadedStrokes: Stroke[] = [];
                        if (page.strokes) {
                            try {
                                loadedStrokes = JSON.parse(page.strokes);
                            } catch (e) {
                                console.error('Failed to parse strokes:', e);
                            }
                        }

                        setInitialStrokes(loadedStrokes);
                        setCurrentStrokes(loadedStrokes);
                        console.log('Loaded strokes:', loadedStrokes.length);
                    }
                }
            } catch (error) {
                console.error('Failed to load page:', error);
            } finally {
                setLoading(false);
            }
        };

        loadPage();
    }, [params.id, supabase]);

    // Auto-save when strokes change
    useEffect(() => {
        if (currentStrokes.length === 0 && initialStrokes.length === 0) return;
        if (JSON.stringify(currentStrokes) === JSON.stringify(initialStrokes)) return;

        const autoSaveTimer = setTimeout(() => {
            saveStrokes();
        }, 2000); // Auto-save after 2 seconds of inactivity

        return () => clearTimeout(autoSaveTimer);
    }, [currentStrokes]);

    // Save function
    const saveStrokes = async () => {
        if (status === 'saving') return;

        setStatus('saving');

        try {
            const { data: { session } } = await supabase.auth.getSession();
            if (!session) throw new Error('No session');

            const backendUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
            const payload = { content: JSON.stringify(currentStrokes) };

            let response;
            if (pageId) {
                // Update existing page
                response = await fetch(`${backendUrl}/api/notebooks/${params.id}/pages/${pageId}/strokes`, {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${session.access_token}`
                    },
                    body: JSON.stringify(payload)
                });
            } else {
                // Create new page
                response = await fetch(`${backendUrl}/api/notebooks/${params.id}/pages`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${session.access_token}`
                    },
                    body: JSON.stringify(payload)
                });
            }

            if (response.ok) {
                const result = await response.json();
                if (result.id && !pageId) setPageId(result.id);
                setInitialStrokes(currentStrokes);
                setStatus('saved');
                console.log('✅ Saved successfully');
            } else {
                console.error('Save failed:', response.status);
                setStatus('error');
            }
        } catch (error) {
            console.error('Save error:', error);
            setStatus('error');
        }
    };

    // Manual save
    const handleManualSave = useCallback(() => {
        saveStrokes();
    }, [currentStrokes, pageId, params.id, supabase]);

    // Force save (immediate)
    const handleForceSave = useCallback(() => {
        saveStrokes();
    }, [currentStrokes, pageId, params.id, supabase]);

    // Discard changes
    const handleDiscard = useCallback(() => {
        if (confirm('Discard all unsaved changes?')) {
            setCurrentStrokes(initialStrokes);
            setStatus('saved');
        }
    }, [initialStrokes]);

    // Handle stroke updates from canvas
    const handleStrokesUpdate = useCallback((strokes: Stroke[]) => {
        setCurrentStrokes(strokes);
        setStatus('unsaved');
    }, []);

    // Keyboard shortcut
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 's') {
                e.preventDefault();
                handleManualSave();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [handleManualSave]);

    const hasUnsavedChanges = JSON.stringify(currentStrokes) !== JSON.stringify(initialStrokes);

    if (loading) {
        return (
            <div className="h-screen w-screen bg-[#0A0A0A] flex items-center justify-center">
                <div className="text-white">Loading whiteboard...</div>
            </div>
        );
    }

    return (
        <div className="h-screen w-screen bg-[#0A0A0A] relative overflow-hidden flex flex-col">
            {/* Top Bar */}
            <header className="absolute top-0 left-0 right-0 p-4 flex justify-between items-center z-10 pointer-events-none">
                <div className="pointer-events-auto flex items-center gap-4">
                    <Link href="/dashboard" className="p-2 ml-2 hover:bg-white/10 rounded-lg text-zinc-400 hover:text-white transition-colors">
                        <ChevronLeft className="w-6 h-6" />
                    </Link>
                    <div>
                        <h1 className="text-white font-medium">
                            Notebook {params.id ? (typeof params.id === 'string' ? params.id.slice(0, 8) : '') : ''}...
                        </h1>
                        <p className={`text-xs flex items-center gap-2 ${status === 'error' ? 'text-red-400' :
                                status === 'saving' ? 'text-yellow-400' :
                                    hasUnsavedChanges ? 'text-orange-400' :
                                        'text-green-400'
                            }`}>
                            {status === 'saved' && !hasUnsavedChanges && '✓ Auto-saved'}
                            {status === 'saving' && '⏳ Saving...'}
                            {status === 'unsaved' && '● Unsaved changes'}
                            {status === 'error' && '✗ Error saving'}
                        </p>
                    </div>
                </div>

                <div className="pointer-events-auto flex gap-2 mr-2">
                    {/* Discard Button */}
                    {hasUnsavedChanges && (
                        <button
                            onClick={handleDiscard}
                            className="px-3 py-2 rounded-lg bg-red-500/20 hover:bg-red-500/30 text-red-400 flex items-center gap-2 transition-colors"
                            title="Discard changes"
                        >
                            <Trash2 className="w-4 h-4" />
                            <span className="text-sm font-medium">Discard</span>
                        </button>
                    )}

                    {/* Manual Save Button */}
                    <button
                        onClick={handleManualSave}
                        disabled={status === 'saving'}
                        className={`px-3 py-2 rounded-lg flex items-center gap-2 transition-all ${status === 'saving' ? 'bg-yellow-500/20 text-yellow-400' :
                                hasUnsavedChanges ? 'bg-blue-500/20 hover:bg-blue-500/30 text-blue-400' :
                                    'bg-green-500/20 text-green-400'
                            } disabled:opacity-50 disabled:cursor-not-allowed`}
                        title="Save (Ctrl+S)"
                    >
                        <Save className="w-4 h-4" />
                        <span className="text-sm font-medium">
                            {status === 'saving' ? 'Saving...' : hasUnsavedChanges ? 'Save' : 'Saved'}
                        </span>
                    </button>

                    {/* Force Save Button */}
                    <button
                        onClick={handleForceSave}
                        disabled={status === 'saving'}
                        className="px-3 py-2 rounded-lg bg-[#7F5AF0] hover:bg-[#6f4ce0] text-white flex items-center gap-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        title="Force save immediately"
                    >
                        <Zap className="w-4 h-4" />
                        <span className="text-sm font-medium">Force</span>
                    </button>

                    <button className="p-2 hover:bg-white/10 rounded-lg text-zinc-400 hover:text-white transition-colors">
                        <Share2 className="w-5 h-5" />
                    </button>
                    <button className="p-2 hover:bg-white/10 rounded-lg text-zinc-400 hover:text-white transition-colors">
                        <MoreHorizontal className="w-5 h-5" />
                    </button>
                </div>
            </header>

            {/* Canvas Area */}
            <div className="flex-1 w-full h-full bg-[#0A0A0A] relative">
                <CanvasEngine
                    activeTool={activeTool}
                    initialStrokes={initialStrokes}
                    onSave={handleStrokesUpdate}
                />
            </div>

            {/* Floating Tools */}
            <ToolPalette activeTool={activeTool} onSelectTool={setActiveTool} />
        </div>
    );
}
