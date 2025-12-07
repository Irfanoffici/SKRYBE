'use client';

import { useRef, useEffect, useState, useCallback } from 'react';
import { ToolType } from './ToolPalette';

type Point = { x: number; y: number; pressure?: number };
export type Stroke = {
    points: Point[];
    color: string;
    size: number;
    tool: ToolType;
};

export default function CanvasEngine({
    activeTool,
    color = '#FFFFFF',
    strokeSize = 2,
    initialStrokes = [],
    onSave
}: {
    activeTool: ToolType;
    color?: string;
    strokeSize?: number;
    initialStrokes?: Stroke[];
    onSave?: (strokes: Stroke[]) => void;
}) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [isDrawing, setIsDrawing] = useState(false);

    // For MVP, we flatten the stroke structure if it comes nested in layers
    // The backend should return purified Stroke[] but we keep this safety check for now
    const strokesToRender = Array.isArray(initialStrokes) ? initialStrokes : [];
    const [strokes, setStrokes] = useState<Stroke[]>(strokesToRender);

    const currentStroke = useRef<Stroke | null>(null);

    // Initialize Canvas
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const resize = () => {
            const parent = canvas.parentElement;
            if (parent) {
                canvas.width = parent.clientWidth;
                canvas.height = parent.clientHeight;
                redraw();
            }
        };

        window.addEventListener('resize', resize);
        resize();

        return () => window.removeEventListener('resize', resize);
    }, []);

    // Update strokes when initialStrokes changes (e.g. loaded from DB)
    useEffect(() => {
        // Handle potentially nested data from new schema
        const incomingStrokes = Array.isArray(initialStrokes) ? initialStrokes : [];

        if (incomingStrokes.length > 0 && strokes.length === 0) {
            setStrokes(incomingStrokes);
        }
    }, [initialStrokes]);

    // Redraw logic
    const redraw = useCallback(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Clear
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Grid Pattern (Background Layer)
        drawGrid(ctx, canvas.width, canvas.height);

        // Draw all strokes
        strokes.forEach(stroke => drawStroke(ctx, stroke));
        if (currentStroke.current) {
            drawStroke(ctx, currentStroke.current);
        }
    }, [strokes]);

    // Effect to trigger redraw when strokes change
    useEffect(() => {
        redraw();
    }, [redraw]);

    // Auto-save logic (Debounced)
    useEffect(() => {
        if (!onSave) return;
        const timeout = setTimeout(() => {
            onSave(strokes);
        }, 800); // Debounce save: waits 800ms after last stroke
        return () => clearTimeout(timeout);
    }, [strokes, onSave]);

    const drawGrid = (ctx: CanvasRenderingContext2D, w: number, h: number) => {
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
        ctx.lineWidth = 1;
        const gridSize = 40;

        ctx.beginPath();
        for (let x = 0; x <= w; x += gridSize) {
            ctx.moveTo(x, 0);
            ctx.lineTo(x, h);
        }
        for (let y = 0; y <= h; y += gridSize) {
            ctx.moveTo(0, y);
            ctx.lineTo(w, y);
        }
        ctx.stroke();
    };

    const drawStroke = (ctx: CanvasRenderingContext2D, stroke: Stroke) => {
        if (!stroke || !stroke.points || stroke.points.length < 2) return;

        ctx.beginPath();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.strokeStyle = stroke.tool === 'eraser' ? '#0A0A0A' : stroke.color;
        ctx.lineWidth = stroke.tool === 'eraser' ? 20 : stroke.size;

        ctx.moveTo(stroke.points[0].x, stroke.points[0].y);
        for (let i = 1; i < stroke.points.length; i++) {
            ctx.lineTo(stroke.points[i].x, stroke.points[i].y);
        }

        ctx.stroke();
    };

    // Event Handlers
    const startDrawing = (e: React.PointerEvent) => {
        if (activeTool === 'select') return;
        (e.target as HTMLElement).setPointerCapture(e.pointerId);

        setIsDrawing(true);
        const rect = canvasRef.current?.getBoundingClientRect();
        if (!rect) return;

        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        currentStroke.current = {
            points: [{ x, y }],
            color: activeTool === 'pen' ? color : '#0A0A0A',
            size: strokeSize,
            tool: activeTool
        };
    };

    const draw = (e: React.PointerEvent) => {
        if (!isDrawing || !currentStroke.current) return;

        const rect = canvasRef.current?.getBoundingClientRect();
        if (!rect) return;

        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        currentStroke.current.points.push({ x, y });
        redraw();
    };

    const endDrawing = (e: React.PointerEvent) => {
        if (!isDrawing || !currentStroke.current) return;
        (e.target as HTMLElement).releasePointerCapture(e.pointerId);

        setIsDrawing(false);
        const savedStroke = currentStroke.current;
        setStrokes(prev => {
            const newStrokes = [...prev, savedStroke];
            // Immediate save on stroke completion for snappy UX
            // Wrap in setTimeout to avoid "Cannot update component while rendering" error
            setTimeout(() => {
                if (onSave) onSave(newStrokes);
            }, 0);
            return newStrokes;
        });
        currentStroke.current = null;
    };

    return (
        <canvas
            ref={canvasRef}
            onPointerDown={startDrawing}
            onPointerMove={draw}
            onPointerUp={endDrawing}
            className="touch-none w-full h-full cursor-crosshair"
        />
    );
}
