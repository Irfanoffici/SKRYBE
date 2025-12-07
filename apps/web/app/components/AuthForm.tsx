'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase'
import { motion } from 'framer-motion'
import { Loader2 } from 'lucide-react'

export default function AuthForm() {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [loading, setLoading] = useState(false)
    const [isLogin, setIsLogin] = useState(true)
    const [message, setMessage] = useState('')

    const supabase = createClient()

    const handleAuth = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        setMessage('')

        const { error } = isLogin
            ? await supabase.auth.signInWithPassword({ email, password })
            : await supabase.auth.signUp({ email, password })

        if (error) {
            setMessage(error.message)
        } else {
            setMessage(isLogin ? 'Logged in!' : 'Check your email for confirmation link!')
            if (isLogin && !error) {
                // Redirect logic would go here, e.g. router.push('/dashboard')
                window.location.href = '/dashboard'
            }
        }
        setLoading(false)
    }

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full max-w-md p-8 rounded-2xl glass-panel text-white"
        >
            <h2 className="text-2xl font-bold mb-6 text-center glow-text">{isLogin ? 'Welcome Back' : 'Join SKRYBE'}</h2>
            {message && <p className="text-[#FF0055] text-sm mb-4 text-center">{message}</p>}
            <form onSubmit={handleAuth} className="flex flex-col gap-6">
                <div className="space-y-4">
                    <input
                        type="email"
                        placeholder="Email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full bg-transparent border border-white/10 focus:border-[#7F5AF0] rounded-lg p-3 outline-none transition-colors placeholder:text-zinc-600"
                        required
                    />
                    <input
                        type="password"
                        placeholder="Password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full bg-transparent border border-white/10 focus:border-[#7F5AF0] rounded-lg p-3 outline-none transition-colors placeholder:text-zinc-600"
                        required
                    />
                </div>
                <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-[#7F5AF0] hover:bg-[#6f4ce0] text-white p-3 rounded-lg font-medium transition-all hover:scale-[1.02] active:scale-[0.98] accent-glow flex items-center justify-center gap-2"
                >
                    {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                    {isLogin ? 'Enter Workspace' : 'Create Account'}
                </button>
            </form>
            <button
                onClick={() => setIsLogin(!isLogin)}
                className="w-full mt-6 text-sm text-zinc-400 hover:text-white transition-colors"
            >
                {isLogin ? "New to Skrybe? Create account" : 'Already have an account? Login'}
            </button>
        </motion.div>
    )
}
