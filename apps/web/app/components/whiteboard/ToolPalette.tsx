'use client';

import { Pen, Eraser, MousePointer2, Minus, type LucideIcon } from 'lucide-react';
import { motion } from 'framer-motion';

export type ToolType = 'pen' | 'eraser' | 'select' | 'shape';

type Tool = {
    id: ToolType;
    icon: LucideIcon;
    label: string;
};

const tools: Tool[] = [
    { id: 'select', icon: MousePointer2, label: 'Select' },
    { id: 'pen', icon: Pen, label: 'Pen' },
    { id: 'eraser', icon: Eraser, label: 'Eraser' },
    { id: 'shape', icon: Minus, label: 'Shape' },
];

export default function ToolPalette({
    activeTool,
    onSelectTool
}: {
    activeTool: ToolType;
    onSelectTool: (t: ToolType) => void;
}) {
    return (
        <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="fixed bottom-8 left-1/2 -translate-x-1/2 bg-[#0E0E0E]/80 backdrop-blur-xl border border-white/10 p-2 rounded-2xl flex gap-2 shadow-2xl z-50 transform hover:scale-105 transition-transform duration-300"
        >
            {tools.map((tool) => (
                <button
                    key={tool.id}
                    onClick={() => onSelectTool(tool.id)}
                    className={`p-3 rounded-xl transition-all relative group flex flex-col items-center justify-center
                        ${activeTool === tool.id
                            ? 'bg-white text-black shadow-[0_0_15px_rgba(255,255,255,0.3)]'
                            : 'text-zinc-400 hover:text-white hover:bg-white/10'
                        }`}
                    title={tool.label}
                >
                    <tool.icon className="w-5 h-5" />
                    {activeTool === tool.id && (
                        <motion.div
                            layoutId="active-indicator"
                            className="absolute -bottom-1 w-1 h-1 bg-black rounded-full"
                        />
                    )}
                </button>
            ))}
        </motion.div>
    );
}
