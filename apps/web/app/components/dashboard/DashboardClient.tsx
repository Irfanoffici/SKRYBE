'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Book, Clock, ArrowRight, Loader2, Plus } from 'lucide-react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase';

export default function DashboardClient() {
    const [recentNotebooks, setRecentNotebooks] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [supabase] = useState(() => createClient());

    useEffect(() => {
        const fetchRecent = async () => {
            const { data: { session } } = await supabase.auth.getSession();
            if (!session) return;

            const backendUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

            try {
                // Use Backend API (Firestore)
                const response = await fetch(`${backendUrl}/api/notebooks`, {
                    headers: {
                        'Authorization': `Bearer ${session.access_token}`
                    }
                });

                if (response.ok) {
                    const data = await response.json();
                    // Sort by updated_at desc and take top 3
                    const sorted = Array.isArray(data) ? data.sort((a: any, b: any) =>
                        new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
                    ).slice(0, 3) : [];
                    setRecentNotebooks(sorted);
                }
            } catch (error) {
                console.error("Failed to load notebooks", error);
            } finally {
                setLoading(false);
            }
        };
        fetchRecent();
    }, [supabase]);

    return (
        <div>
            <header className="flex justify-between items-end mb-12">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">Good Afternoon</h1>
                    <p className="text-zinc-400">Ready to continue learning?</p>
                </div>
                <div className="text-sm text-zinc-500">
                    {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                </div>
            </header>

            {/* Recent Section */}
            <section>
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-semibold flex items-center gap-2">
                        <Clock className="w-5 h-5 text-[#7F5AF0]" />
                        Recent Notebooks
                    </h2>
                    <Link href="/library" className="text-sm text-zinc-400 hover:text-white flex items-center gap-1 transition-colors">
                        View All <ArrowRight className="w-4 h-4" />
                    </Link>
                </div>

                {loading ? (
                    <div className="flex items-center justify-center p-12">
                        <Loader2 className="w-6 h-6 animate-spin text-zinc-500" />
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {recentNotebooks.map((notebook, i) => (
                            <Link href={`/whiteboard/${notebook.id}`} key={notebook.id}>
                                <motion.div
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: i * 0.1 }}
                                    className="group relative bg-[#0E0E0E] border border-white/5 hover:border-white/20 p-6 rounded-2xl transition-all hover:shadow-lg hover:-translate-y-1 overflow-hidden h-full"
                                >
                                    {/* Decorative Gradient Blob */}
                                    <div className="absolute -top-10 -right-10 w-32 h-32 rounded-full blur-2xl opacity-10 group-hover:opacity-20 transition-opacity bg-[#2CB67D]" />

                                    <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center mb-4 text-white group-hover:scale-110 transition-transform duration-300">
                                        <Book className="w-6 h-6 text-[#2CB67D]" />
                                    </div>

                                    <h3 className="text-lg font-medium text-white mb-2 group-hover:text-[#2CB67D] transition-colors">{notebook.title}</h3>

                                    <div className="flex justify-between items-center text-sm text-zinc-500 mt-4">
                                        <span>Notebook</span>
                                        <span>{new Date(notebook.updated_at).toLocaleDateString()}</span>
                                    </div>
                                </motion.div>
                            </Link>
                        ))}

                        {/* Create New Card */}
                        <Link href="/create">
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.3 }}
                                className="h-full min-h-[180px] border border-dashed border-white/10 hover:border-[#7F5AF0]/50 rounded-2xl flex flex-col items-center justify-center text-zinc-500 hover:text-[#7F5AF0] hover:bg-white/[0.02] transition-colors cursor-pointer"
                            >
                                <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center mb-3">
                                    <PlusOutline className="w-6 h-6" />
                                </div>
                                <span className="font-medium">Create New Notebook</span>
                            </motion.div>
                        </Link>
                    </div>
                )}
            </section>

            {/* Magic Assist Teaser */}
            <section className="mt-12 p-8 rounded-2xl glass-panel relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-full h-full bg-gradient-to-l from-[#7F5AF0]/10 to-transparent pointer-events-none" />
                <div className="relative z-10 flex justify-between items-center">
                    <div>
                        <h3 className="text-xl font-bold text-white mb-2">Magic Assist AI</h3>
                        <p className="text-zinc-400 max-w-lg">Stuck on a problem? Ask the AI to solve it, explain it, or write it out in your handwriting.</p>
                    </div>
                    <Link href="/magic">
                        <button className="px-6 py-3 bg-white text-black font-semibold rounded-lg hover:scale-105 transition-transform accent-glow">
                            Open Assistant
                        </button>
                    </Link>
                </div>
            </section>
        </div>
    );
}

function PlusOutline({ className }: { className?: string }) {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
        </svg>
    )
}
