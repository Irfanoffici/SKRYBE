'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Book, Search, Filter } from 'lucide-react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase';

export default function LibraryClient() {
    const [notebooks, setNotebooks] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [supabase] = useState(() => createClient());

    useEffect(() => {
        const fetchNotebooks = async () => {
            const { data: { session } } = await supabase.auth.getSession();
            if (!session) return;

            const backendUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

            try {
                const response = await fetch(`${backendUrl}/api/notebooks`, {
                    headers: { 'Authorization': `Bearer ${session.access_token}` }
                });

                if (response.ok) {
                    const data = await response.json();
                    setNotebooks(data);
                }
            } catch (error) {
                console.error("Failed to fetch notebooks", error);
            } finally {
                setLoading(false);
            }
        };

        fetchNotebooks();
    }, [supabase]);

    const filteredNotebooks = notebooks.filter(nb =>
        nb.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (nb.description && nb.description.toLowerCase().includes(searchQuery.toLowerCase()))
    );

    return (
        <div className="h-full">
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-bold text-white">My Library</h1>

                <div className="flex gap-4">
                    <div className="relative">
                        <Search className="w-5 h-5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                            type="text"
                            placeholder="Search notebooks..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="bg-[#0E0E0E] border border-white/10 rounded-lg pl-10 pr-4 py-2 text-white focus:ring-2 focus:ring-[#7F5AF0] focus:outline-none w-64 transition-all"
                        />
                    </div>
                    <button className="p-2 bg-[#0E0E0E] border border-white/10 rounded-lg text-zinc-400 hover:text-white hover:bg-white/5 transition-colors">
                        <Filter className="w-5 h-5" />
                    </button>
                </div>
            </div>

            {loading ? (
                <div className="text-center text-zinc-500 py-20">Loading Library...</div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
                    {filteredNotebooks.map((notebook, i) => (
                        <Link href={`/whiteboard/${notebook.id}`} key={notebook.id}>
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: i * 0.05 }}
                                className="group relative bg-[#0E0E0E] border border-white/5 hover:border-white/20 p-5 rounded-2xl transition-all hover:shadow-lg hover:-translate-y-1 overflow-hidden aspect-[3/4] flex flex-col"
                            >
                                <div className="absolute inset-0 bg-gradient-to-b from-transparent to-[#0A0A0A]/50 pointer-events-none" />

                                <div className="flex-1 flex items-center justify-center">
                                    <Book className="w-12 h-12 text-[#2CB67D] opacity-50 group-hover:scale-110 transition-transform duration-300" />
                                </div>

                                <div className="relative z-10 mt-4">
                                    <h3 className="text-lg font-medium text-white mb-1 truncate">{notebook.title}</h3>
                                    <p className="text-sm text-zinc-500 line-clamp-2">{notebook.description || 'No description'}</p>
                                    <div className="mt-3 text-xs text-zinc-600 font-mono">
                                        {new Date(notebook.updated_at).toLocaleDateString()}
                                    </div>
                                </div>
                            </motion.div>
                        </Link>
                    ))}
                    {filteredNotebooks.length === 0 && (
                        <div className="col-span-full text-center py-20 bg-[#0E0E0E] rounded-2xl border border-dashed border-white/10">
                            <p className="text-zinc-500">No notebooks found.</p>
                            <Link href="/create" className="mt-4 inline-block text-[#7F5AF0] hover:underline">Create one?</Link>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
