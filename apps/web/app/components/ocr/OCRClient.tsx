'use client';

import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, FileText, ArrowRight, Loader2, ScanLine } from 'lucide-react';
import { motion } from 'framer-motion';
// No DashboardLayout import here!

export default function OCRClient() {
    const [file, setFile] = useState<File | null>(null);
    const [status, setStatus] = useState<'idle' | 'scanning' | 'converting' | 'complete'>('idle');

    const onDrop = useCallback((acceptedFiles: File[]) => {
        if (acceptedFiles.length > 0) {
            setFile(acceptedFiles[0]);
        }
    }, []);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop, accept: { 'image/*': ['.png', '.jpg', '.jpeg'], 'application/pdf': ['.pdf'] } } as any);

    const handleProcess = async () => {
        if (!file) return;
        setStatus('scanning');

        // Mock delay for scanning
        setTimeout(() => {
            setStatus('converting');
            setTimeout(() => {
                setStatus('complete');
            }, 2000);
        }, 2000);
    };

    return (
        <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-3xl font-bold text-white mb-4">Smart Scan & Convert</h1>
            <p className="text-zinc-400 mb-12">Upload handwritten notes or textbook pages. We'll extract the text and convert it to your handwriting style.</p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">

                {/* Upload Zone */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="col-span-1"
                >
                    <div
                        {...getRootProps()}
                        className={`h-96 border-2 border-dashed rounded-3xl flex flex-col items-center justify-center cursor-pointer transition-all ${isDragActive ? 'border-[#7F5AF0] bg-[#7F5AF0]/10' : 'border-white/10 hover:border-white/20 hover:bg-white/5'
                            }`}
                    >
                        <input {...(getInputProps() as any)} />
                        {file ? (
                            <div className="flex flex-col items-center">
                                <FileText className="w-16 h-16 text-[#7F5AF0] mb-4" />
                                <span className="text-lg text-white font-medium">{file.name}</span>
                                <span className="text-sm text-zinc-500">{(file.size / 1024 / 1024).toFixed(2)} MB</span>
                            </div>
                        ) : (
                            <div className="flex flex-col items-center p-8">
                                <Upload className="w-12 h-12 text-zinc-500 mb-4" />
                                <span className="text-lg text-zinc-300 font-medium mb-2">Drag file here</span>
                                <span className="text-sm text-zinc-500">or click to browse</span>
                            </div>
                        )}
                    </div>
                </motion.div>

                {/* Process & Status Area */}
                <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="col-span-1 bg-[#0E0E0E] border border-white/10 rounded-3xl p-8 h-96 flex flex-col justify-between relative overflow-hidden"
                >
                    {/* Status Steps */}
                    <div className="space-y-6 relative z-10">
                        <StatusStep label="File Uploaded" active={!!file} date={file ? 'Ready' : 'Waiting...'} />
                        <StatusStep label="Text Extraction (OCR)" active={status === 'scanning' || status === 'converting' || status === 'complete'} date={status === 'scanning' ? 'Scanning...' : status !== 'idle' ? 'Done' : 'Waiting...'} loading={status === 'scanning'} />
                        <StatusStep label="Handwriting Conversion" active={status === 'converting' || status === 'complete'} date={status === 'converting' ? 'Rendering...' : status === 'complete' ? 'Done' : 'Waiting...'} loading={status === 'converting'} />
                    </div>

                    <button
                        onClick={handleProcess}
                        disabled={!file || status !== 'idle'}
                        className="w-full bg-white text-black py-4 rounded-xl font-bold hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 disabled:hover:scale-100 flex items-center justify-center gap-2"
                    >
                        {status === 'idle' ? 'Start Processing' : status === 'complete' ? 'Download PDF' : 'Processing...'}
                        {status === 'idle' && <ArrowRight className="w-5 h-5" />}
                    </button>

                    {/* Animated Scan Line Effect */}
                    {status === 'scanning' && (
                        <motion.div
                            className="absolute top-0 left-0 right-0 h-1 bg-[#00E5FF] shadow-[0_0_20px_#00E5FF]"
                            animate={{ top: ["0%", "100%", "0%"] }}
                            transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                        />
                    )}
                </motion.div>
            </div>
        </div>
    );
}

function StatusStep({ label, active, date, loading }: { label: string, active: boolean, date: string, loading?: boolean }) {
    return (
        <div className={`flex items-center gap-4 transition-opacity ${active ? 'opacity-100' : 'opacity-40'}`}>
            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${active ? 'bg-[#7F5AF0] text-white accent-glow' : 'bg-white/10 text-zinc-500'}`}>
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : active ? <ScanLine className="w-5 h-5" /> : <div className="w-3 h-3 bg-zinc-600 rounded-full" />}
            </div>
            <div>
                <div className="font-medium text-white">{label}</div>
                <div className="text-xs text-zinc-500">{date}</div>
            </div>
        </div>
    )
}
