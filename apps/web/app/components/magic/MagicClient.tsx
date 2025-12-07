'use client';

import { useState } from 'react';
import { Send, Zap, BookOpen, GraduationCap, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { createClient } from '@/lib/supabase';

// Magic Page doesn't use DashboardLayout in original code (Step 347).
// It had its own structure. So I will keep it self-contained.

type Message = {
    role: 'user' | 'system' | 'assistant';
    content: string;
};

type Mode = 'cheat' | 'learn' | 'tutor';

export default function MagicClient() {
    const [messages, setMessages] = useState<Message[]>([
        { role: 'system', content: 'Hello! I am Skrybe Magic Assist. Select a mode and ask me anything.' }
    ]);
    const [input, setInput] = useState('');
    const [mode, setMode] = useState<Mode>('learn');
    const [loading, setLoading] = useState(false);

    const supabase = createClient();

    const handleSend = async () => {
        if (!input.trim() || loading) return;

        const userMessage = input;
        setInput('');
        setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
        setLoading(true);

        try {
            const { data: { session } } = await supabase.auth.getSession();
            const token = session?.access_token;

            const apiBase = process.env.NEXT_PUBLIC_API_URL ?? '';
            const endpoint = (apiBase ? apiBase.replace(/\/$/, '') : '') + '/api/ai/magic';

            const res = await fetch(endpoint, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ prompt: userMessage, mode })
            });

            if (!res.ok) {
                const errorText = await res.text();
                throw new Error(`API Error: ${res.status} - ${errorText}`);
            }

            const data = await res.json();
            // AI service returns {text, structured, engine_used, metadata}
            const responseText = data.text || data.answer || 'No response received';
            setMessages(prev => [...prev, { role: 'assistant', content: responseText }]);

        } catch (error: any) {
            console.error('Magic Assist Error:', error);
            setMessages(prev => [...prev, {
                role: 'system',
                content: `Error: ${error.message || 'Failed to connect to Magic Assist. Please try again.'}`
            }]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex h-[calc(100vh-theme(spacing.16))] gap-6">
            {/* Chat Area */}
            <div className="flex-1 flex flex-col bg-[#0E0E0E] rounded-2xl border border-white/10 overflow-hidden relative">

                {/* Header */}
                <div className="p-4 border-b border-white/10 flex justify-between items-center bg-[#0E0E0E]/80 backdrop-blur-md sticky top-0 z-10">
                    <div className="flex items-center gap-3">
                        <div className="w-2 h-2 rounded-full bg-[#00E5FF] animate-pulse" />
                        <h2 className="font-semibold text-white">Magic Assist</h2>
                    </div>
                    <div className="flex bg-white/5 p-1 rounded-lg">
                        {(['cheat', 'learn', 'tutor'] as Mode[]).map((m) => (
                            <button
                                key={m}
                                onClick={() => setMode(m)}
                                className={`px-3 py-1.5 text-xs font-medium rounded-md capitalize transition-colors ${mode === m ? 'bg-[#7F5AF0] text-white' : 'text-zinc-400 hover:text-white'}`}
                            >
                                {m}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-6 space-y-6">
                    {messages.map((msg, idx) => (
                        <motion.div
                            key={idx}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                        >
                            <div className={`max-w-[80%] p-4 rounded-2xl ${msg.role === 'user'
                                ? 'bg-[#7F5AF0] text-white rounded-tr-sm'
                                : msg.role === 'system'
                                    ? 'bg-zinc-800 text-zinc-400 text-sm'
                                    : 'bg-white/10 text-zinc-100 rounded-tl-sm border border-white/5'
                                }`}>
                                {msg.content}
                            </div>
                        </motion.div>
                    ))}
                    {loading && (
                        <div className="flex justify-start">
                            <div className="bg-white/10 p-4 rounded-2xl rounded-tl-sm flex items-center gap-2">
                                <Loader2 className="w-4 h-4 animate-spin text-zinc-400" />
                                <span className="text-sm text-zinc-400">Thinking...</span>
                            </div>
                        </div>
                    )}
                </div>

                {/* Input */}
                <div className="p-4 border-t border-white/10 bg-[#0E0E0E]">
                    <div className="relative">
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                            placeholder={`Ask in ${mode} mode...`}
                            className="w-full bg-white/5 border border-white/10 rounded-xl py-4 pl-4 pr-12 text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#7F5AF0] transition-colors"
                        />
                        <button
                            onClick={handleSend}
                            disabled={loading || !input.trim()}
                            className="absolute right-2 top-2 p-2 bg-[#7F5AF0] text-white rounded-lg hover:bg-[#6f4ce0] disabled:opacity-50 disabled:hover:bg-[#7F5AF0] transition-colors"
                        >
                            <Send className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            </div>

            {/* Sidebar Info Panel */}
            <div className="w-80 hidden lg:flex flex-col gap-6">
                <div className="p-6 rounded-2xl bg-[#0E0E0E] border border-white/10">
                    <h3 className="text-white font-medium mb-4 flex items-center gap-2">
                        <Zap className="w-4 h-4 text-[#FFD700]" /> Current Mode
                    </h3>
                    <div className="text-sm text-zinc-400 mb-4">
                        {mode === 'cheat' && 'Quick, direct answers. No fluff. Perfect for checking answers.'}
                        {mode === 'learn' && 'Detailed explanations with steps. Best for understanding concepts.'}
                        {mode === 'tutor' && 'Socratic method. I will ask you questions to guide you.'}
                    </div>
                </div>

                <div className="p-6 rounded-2xl bg-gradient-to-br from-[#7F5AF0]/20 to-[#0E0E0E] border border-[#7F5AF0]/20">
                    <h3 className="text-white font-medium mb-2">Pro Tip</h3>
                    <p className="text-sm text-zinc-400">
                        You can ask me to "Write this on page 5" and I will generate handwriting for your notebook.
                    </p>
                </div>
            </div>
        </div>
    );
}
