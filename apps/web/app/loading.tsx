'use client';

export default function Loading() {
    return (
        <div className="min-h-screen bg-black flex items-center justify-center">
            <div className="text-center">
                <div className="w-16 h-16 border-4 border-[#7F5AF0] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                <p className="text-zinc-400 text-sm">Loading SKRYBE...</p>
            </div>
        </div>
    );
}
