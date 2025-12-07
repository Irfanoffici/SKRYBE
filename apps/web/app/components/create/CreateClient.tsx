'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Loader2, Plus } from 'lucide-react';
import { createClient } from '@/lib/supabase';
import Link from 'next/link';

export default function CreateClient() {
    const router = useRouter();
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        const supabase = createClient();
        const { data: { session } } = await supabase.auth.getSession();

        if (!session) {
            router.push('/');
            return;
        }

        try {
            // Rewired: Call Backend API instead of direct Supabase
            // Ensure backend URL is correct (CORS is enabled on port 4000)
            const backendUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

            const response = await fetch(`${backendUrl}/api/notebooks`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${session.access_token}`
                },
                body: JSON.stringify({ title, description })
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || 'Failed to create notebook');
            }

            const data = await response.json();

            if (data) {
                router.push(`/whiteboard/${data.id}`);
            }

        } catch (error: any) {
            console.error('Error creating notebook:', JSON.stringify(error, null, 2));
            alert(`Failed to create notebook: ${error.message || 'Unknown error'}`);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#0A0A0A] text-white flex flex-col">
            <header className="p-6 border-b border-white/10">
                <Link href="/dashboard" className="inline-flex items-center text-zinc-400 hover:text-white transition-colors gap-2">
                    <ArrowLeft className="w-5 h-5" />
                    <span>Back to Dashboard</span>
                </Link>
            </header>

            <main className="flex-1 flex items-center justify-center p-6">
                <div className="w-full max-w-md">
                    <h1 className="text-3xl font-bold mb-2 glow-text">New Notebook</h1>
                    <p className="text-zinc-500 mb-8">Create a space for your ideas</p>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-zinc-300">Title</label>
                            <input
                                type="text"
                                required
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-[#7F5AF0] transition-all"
                                placeholder="e.g. Physics 101"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-zinc-300">Description (Optional)</label>
                            <textarea
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-[#7F5AF0] transition-all h-32 resize-none"
                                placeholder="What is this notebook about?"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-[#7F5AF0] hover:bg-[#6f4ce0] text-white font-bold py-4 rounded-xl transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:hover:scale-100 flex items-center justify-center gap-2 accent-glow"
                        >
                            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Plus className="w-5 h-5" />}
                            Create Notebook
                        </button>
                    </form>
                </div>
            </main>
        </div>
    );
}
