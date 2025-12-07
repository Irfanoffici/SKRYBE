'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Plus, BookOpen, Sparkles, Settings, LogOut } from 'lucide-react';
import { motion } from 'framer-motion';
import { createClient } from '@/lib/supabase';

const menuItems = [
    { icon: Home, label: 'Dashboard', href: '/dashboard' },
    { icon: Sparkles, label: 'Magic Assist', href: '/magic' },
    { icon: BookOpen, label: 'My Library', href: '/library' }, // Placeholder
];

export default function AppSidebar() {
    const pathname = usePathname();
    const supabase = createClient();

    const handleLogout = async () => {
        await supabase.auth.signOut();
        window.location.href = '/';
    };

    return (
        <aside className="w-64 h-screen fixed left-0 top-0 bg-[#0E0E0E] border-r border-white/10 flex flex-col z-50">
            <div className="p-6">
                <h1 className="text-2xl font-bold tracking-tight text-white mb-1 glow-text">SKRYBE</h1>
                <p className="text-xs text-zinc-500 uppercase tracking-wider">Workspace</p>
            </div>

            <nav className="flex-1 px-4 space-y-2 mt-4">
                <Link href="/create" className="flex items-center gap-3 px-4 py-3 mb-6 bg-[#7F5AF0] hover:bg-[#6f4ce0] text-white rounded-lg transition-all hover:scale-[1.02] active:scale-[0.98] accent-glow group">
                    <Plus className="w-5 h-5 group-hover:rotate-90 transition-transform" />
                    <span className="font-medium">New Notebook</span>
                </Link>

                {menuItems.map((item) => {
                    const isActive = pathname === item.href;
                    return (
                        <Link
                            key={item.label}
                            href={item.href}
                            className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all relative group ${isActive ? 'text-white' : 'text-zinc-400 hover:text-white hover:bg-white/5'}`}
                        >
                            {isActive && (
                                <motion.div
                                    layoutId="sidebar-active"
                                    className="absolute inset-0 bg-white/5 border-l-2 border-[#7F5AF0] rounded-r-lg"
                                    initial={false}
                                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                                />
                            )}
                            <item.icon className={`w-5 h-5 relative z-10 ${isActive ? 'text-[#7F5AF0]' : 'group-hover:text-white'}`} />
                            <span className="relative z-10">{item.label}</span>
                        </Link>
                    );
                })}
            </nav>

            <div className="p-4 border-t border-white/10 space-y-2">
                <button className="flex w-full items-center gap-3 px-4 py-3 text-zinc-400 hover:text-white hover:bg-white/5 rounded-lg transition-colors">
                    <Settings className="w-5 h-5" />
                    <span>Settings</span>
                </button>
                <button onClick={handleLogout} className="flex w-full items-center gap-3 px-4 py-3 text-zinc-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors">
                    <LogOut className="w-5 h-5" />
                    <span>Sign Out</span>
                </button>
            </div>
        </aside>
    );
}
