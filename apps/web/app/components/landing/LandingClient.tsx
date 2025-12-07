'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { createClient } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import AuthForm from '../AuthForm';

export default function LandingClient() {
    const router = useRouter();
    const [loading, setLoading] = useState(true);

    const supabase = createClient();

    useEffect(() => {
        const checkUser = async () => {
            const { data: { session } } = await supabase.auth.getSession();
            if (session) {
                router.push('/dashboard');
            } else {
                setLoading(false);
            }
        };
        checkUser();
    }, [supabase, router]);

    if (loading) return <div className="min-h-screen bg-[#0A0A0A] flex items-center justify-center text-zinc-500">Checking session...</div>;

    return (
        <div className="min-h-screen flex flex-col items-center justify-center p-4 relative overflow-hidden bg-[#0A0A0A]">
            {/* Background Gradients */}
            <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] bg-[#7F5AF0] rounded-full blur-[120px] opacity-20 pointer-events-none" />
            <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] bg-[#00E5FF] rounded-full blur-[120px] opacity-10 pointer-events-none" />

            <main className="z-10 w-full max-w-5xl flex flex-col md:flex-row items-center justify-between gap-12 md:gap-24">

                {/* Left Side: Hero Text */}
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.8 }}
                    className="flex-1 text-center md:text-left"
                >
                    <div className="inline-block px-3 py-1 mb-6 rounded-full border border-white/10 bg-white/5 text-xs tracking-wider text-[#CFCFCF] uppercase">
                        Productivity Evolved
                    </div>
                    <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6 bg-clip-text text-transparent bg-gradient-to-b from-white to-white/60 glow-text">
                        SKRYBE
                    </h1>
                    <p className="text-lg md:text-2xl text-[#CFCFCF] mb-8 font-light leading-relaxed">
                        Write without writing. <br />
                        <span className="text-white/40">The next-generation AI workspace for students.</span>
                    </p>

                    <div className="flex gap-4 items-center justify-center md:justify-start text-sm text-[#7F5AF0]">
                        <span className="flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-[#00E5FF] accent-glow animate-pulse"></span>
                            System Online
                        </span>
                    </div>
                </motion.div>

                {/* Right Side: Auth Panel */}
                <div className="flex-1 w-full max-w-md">
                    <AuthForm />
                </div>

            </main>
        </div>
    );
}
