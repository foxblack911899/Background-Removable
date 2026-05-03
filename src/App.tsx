/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useCallback } from 'react';
import { removeBackground } from '@imgly/background-removal';
import { 
  Upload, 
  Image as ImageIcon, 
  Download, 
  Loader2, 
  Trash2, 
  CheckCircle2, 
  AlertCircle,
  Scissors,
  Layers,
  Sparkles
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

type ProcessState = 'idle' | 'loading' | 'processing' | 'done' | 'error';

export default function App() {
  const [sourceImage, setSourceImage] = useState<string | null>(null);
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [processState, setProcessState] = useState<ProcessState>('idle');
  const [error, setError] = useState<string | null>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setSourceImage(url);
      setResultImage(null);
      setProcessState('idle');
      setError(null);
    }
  };

  const processImage = async () => {
    if (!sourceImage) return;

    try {
      setProcessState('processing');
      setError(null);
      
      const resultBlob = await removeBackground(sourceImage, {
        progress: (num, status) => {
          console.log(`Progress: ${num} - ${status}`);
        }
      });
      
      const url = URL.createObjectURL(resultBlob);
      setResultImage(url);
      setProcessState('done');
    } catch (err) {
      console.error(err);
      setError('Failed to process image. Please try a different photo.');
      setProcessState('error');
    }
  };

  const downloadResult = () => {
    if (!resultImage) return;
    const link = document.createElement('a');
    link.href = resultImage;
    link.download = 'removed_background.png';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const reset = () => {
    setSourceImage(null);
    setResultImage(null);
    setProcessState('idle');
    setError(null);
  };

  return (
    <div className="min-h-screen bg-[#0A0A0B] text-white font-sans selection:bg-emerald-500/30">
      {/* Mesh Gradient Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-emerald-500/10 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-500/10 blur-[120px] rounded-full" />
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 brightness-100 contrast-150" />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-6 py-12">
        {/* Header */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-16">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-2"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-emerald-500 flex items-center justify-center rounded-xl shadow-[0_0_20px_rgba(16,185,129,0.3)]">
                <Scissors className="w-6 h-6 text-black" />
              </div>
              <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
                BG Remover AI
              </h1>
            </div>
            <p className="text-gray-400 font-medium">Professional background removal tool for Photoshop editing</p>
          </motion.div>

          <div className="flex items-center gap-4 bg-white/5 border border-white/10 p-1.5 rounded-2xl backdrop-blur-md">
            <div className="px-4 py-2 rounded-xl bg-white/5 flex items-center gap-2">
              <Layers className="w-4 h-4 text-emerald-400" />
              <span className="text-xs font-bold uppercase tracking-widest text-gray-300">HQ Mode</span>
            </div>
            <div className="px-4 py-2 rounded-xl flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-blue-400" />
              <span className="text-xs font-bold uppercase tracking-widest text-gray-500">Auto Mask</span>
            </div>
          </div>
        </header>

        <main>
          <AnimatePresence mode="wait">
            {!sourceImage ? (
              <motion.div
                key="upload"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="group relative"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/20 to-blue-500/20 blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <label 
                  id="dropzone"
                  className="relative flex flex-col items-center justify-center w-full min-h-[400px] border-2 border-dashed border-white/10 rounded-[2.5rem] bg-[#121214]/50 backdrop-blur-xl hover:bg-[#161618]/80 hover:border-emerald-500/50 transition-all duration-300 cursor-pointer overflow-hidden group"
                >
                  <div className="flex flex-col items-center justify-center pt-5 pb-6 px-10 text-center">
                    <div className="w-20 h-20 mb-6 rounded-3xl bg-white/5 border border-white/10 flex items-center justify-center group-hover:scale-110 transition-transform duration-500 group-hover:border-emerald-500/50 group-hover:shadow-[0_0_30px_rgba(16,185,129,0.1)]">
                      <Upload className="w-8 h-8 text-emerald-400" />
                    </div>
                    <p className="mb-2 text-2xl font-bold text-white tracking-tight">
                      Drop your image here
                    </p>
                    <p className="text-gray-400 text-lg mb-8">
                      or click to browse from computer
                    </p>
                    <div className="px-6 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-black font-bold rounded-xl transition-colors shadow-lg shadow-emerald-500/20">
                      Select Image
                    </div>
                  </div>
                  <input type="file" className="hidden" onChange={handleFileUpload} accept="image/*" />
                </label>
              </motion.div>
            ) : (
              <motion.div
                key="workspace"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                className="grid lg:grid-cols-2 gap-8"
              >
                {/* Source View */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between px-2">
                    <span className="text-xs font-bold uppercase tracking-widest text-gray-500 flex items-center gap-2">
                      <ImageIcon className="w-3.5 h-3.5" /> Original
                    </span>
                    <button 
                      onClick={reset}
                      className="p-2 hover:bg-red-500/10 text-gray-500 hover:text-red-400 rounded-lg transition-colors"
                      title="Remove image"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="aspect-square rounded-[2rem] bg-white/5 border border-white/10 overflow-hidden group relative">
                    <img 
                      src={sourceImage} 
                      alt="Source" 
                      className="w-full h-full object-contain"
                    />
                    {processState === 'idle' && (
                      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                          onClick={processImage}
                          className="px-8 py-4 bg-emerald-500 text-black font-black rounded-2xl flex items-center gap-3 transform hover:scale-105 active:scale-95 transition-all shadow-xl shadow-emerald-500/20"
                        >
                          <Scissors className="w-5 h-5" />
                          REMOVE BACKGROUND
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Result View */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between px-2 h-8">
                    <span className="text-xs font-bold uppercase tracking-widest text-emerald-500 flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Resulting Mask
                    </span>
                  </div>
                  <div className="aspect-square rounded-[2rem] bg-white/5 border border-white/10 overflow-hidden relative group">
                    {/* Checkerboard Background (SVG) */}
                    <div className="absolute inset-0 opacity-10" 
                      style={{ 
                        backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 16 16'%3E%3Cpath fill='%23FFFFFF' d='M8 0h8v8H8zM0 8h8v8H0z'/%3E%3C/svg%3E")`,
                        backgroundSize: '16px 16px'
                      }} 
                    />

                    {processState === 'processing' && (
                      <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/40 backdrop-blur-md">
                        <Loader2 className="w-12 h-12 text-emerald-500 animate-spin mb-4" />
                        <p className="text-emerald-400 font-bold tracking-widest uppercase text-xs">Isolating Subject...</p>
                        <div className="mt-6 w-48 h-1.5 bg-white/10 rounded-full overflow-hidden">
                          <motion.div 
                            className="h-full bg-emerald-500"
                            initial={{ width: "0%" }}
                            animate={{ width: "100%" }}
                            transition={{ duration: 15, ease: "linear" }}
                          />
                        </div>
                      </div>
                    )}

                    {resultImage ? (
                      <motion.img 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        src={resultImage} 
                        alt="Result" 
                        className="w-full h-full object-contain relative z-10"
                      />
                    ) : (
                      <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-600">
                        {processState === 'error' ? (
                          <div className="flex flex-col items-center gap-3 text-red-400">
                            <AlertCircle className="w-10 h-10" />
                            <p className="font-bold">{error}</p>
                          </div>
                        ) : (
                          <>
                            <ImageIcon className="w-12 h-12 mb-4 opacity-20" />
                            <p className="text-sm font-medium opacity-50">Result will appear here</p>
                          </>
                        )}
                      </div>
                    )}

                    {resultImage && (
                      <div className="absolute top-6 right-6 z-30 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                          onClick={downloadResult}
                          className="p-4 bg-white text-black rounded-2xl shadow-2xl hover:bg-emerald-400 transition-colors transform hover:scale-105 active:scale-95"
                          title="Download PNG"
                        >
                          <Download className="w-6 h-6" />
                        </button>
                      </div>
                    )}
                  </div>
                  
                  {resultImage && (
                    <div className="pt-4 flex flex-col gap-4">
                      <button 
                        onClick={downloadResult}
                        className="w-full py-5 bg-white text-black font-black text-lg rounded-2xl flex items-center justify-center gap-3 hover:bg-emerald-400 transition-all shadow-xl"
                      >
                        <Download className="w-6 h-6" />
                        DOWNLOAD TRANSPARENT PNG
                      </button>
                      <p className="text-center text-xs font-bold uppercase tracking-widest text-gray-500">
                        Ready for Photoshop (.png)
                      </p>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        <footer className="mt-20 pt-10 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-6 opacity-40 hover:opacity-100 transition-opacity">
            <span className="text-[10px] font-bold uppercase tracking-[0.2em]">Privacy First</span>
            <span className="text-[10px] font-bold uppercase tracking-[0.2em]">100% Client-Side</span>
            <span className="text-[10px] font-bold uppercase tracking-[0.2em]">Pro Masking</span>
          </div>
          <p className="text-gray-600 text-[10px] font-bold uppercase tracking-[0.2em]">
            Built with Gemini AI & WASM
          </p>
        </footer>
      </div>
    </div>
  );
}
