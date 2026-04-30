/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Upload, 
  User, 
  Briefcase, 
  Clock, 
  Sparkles, 
  Download, 
  RefreshCw, 
  Info,
  ChevronRight,
  ArrowLeft,
  Loader2,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { cn, fileToBase64 } from './lib/utils';
import { transformImage, TransformationType, TransformationOptions } from './services/geminiService';

interface EffectOption {
  id: string;
  name: string;
  description: string;
  icon: React.ReactNode;
}

const AGING_EFFECTS: EffectOption[] = [
  { id: '20', name: '20 Years Later', description: 'See yourself in the near future', icon: <Clock className="w-5 h-5" /> },
  { id: '40', name: '40 Years Later', description: 'A deeper look into the decades', icon: <Clock className="w-5 h-5" /> },
  { id: '60', name: 'Golden Years', description: 'Wisdom and age gracefully', icon: <Clock className="w-5 h-5" /> },
];

const PROFESSIONAL_EFFECTS: EffectOption[] = [
  { id: 'Corporate', name: 'Corporate Headshot', description: 'Classic suit and tie / formal blazer', icon: <Briefcase className="w-5 h-5" /> },
  { id: 'Creative', name: 'Modern Creative', description: 'Stylish business casual for tech/arts', icon: <Briefcase className="w-5 h-5" /> },
  { id: 'Executive', name: 'Executive Portrait', description: 'Confident leadership lighting and style', icon: <Briefcase className="w-5 h-5" /> },
];

export default function App() {
  const [selectedType, setSelectedType] = useState<TransformationType>('aging');
  const [selectedEffectId, setSelectedEffectId] = useState<string>('20');
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (file) {
      try {
        const base64 = await fileToBase64(file);
        setOriginalImage(base64);
        setResultImage(null);
        setError(null);
      } catch (err) {
        setError("Failed to load image. Please try again.");
      }
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': [] as string[] },
    multiple: false
  } as any);

  const handleTransform = async () => {
    if (!originalImage) return;

    setIsProcessing(true);
    setError(null);

    try {
      const mimeType = originalImage.split(';')[0].split(':')[1];
      const result = await transformImage(originalImage, mimeType, {
        type: selectedType,
        subStyle: selectedEffectId
      });

      if (result) {
        setResultImage(result);
      } else {
        throw new Error("No image generated");
      }
    } catch (err: any) {
      console.error(err);
      setError("Transformation failed. Make sure your face is clearly visible and try a different photo.");
    } finally {
      setIsProcessing(false);
    }
  };

  const reset = () => {
    setOriginalImage(null);
    setResultImage(null);
    setError(null);
  };

  const downloadImage = () => {
    if (!resultImage) return;
    const link = document.createElement('a');
    link.href = resultImage;
    link.download = `transformed-${selectedType}-${Date.now()}.png`;
    link.click();
  };

  return (
    <div className="min-h-screen bg-[var(--color-brand-surface)] text-slate-100 font-sans overflow-hidden relative selection:bg-indigo-500/30">
      {/* Immersive Background Decorations */}
      <div className="absolute top-[-10%] left-[-5%] w-[400px] h-[400px] bg-indigo-600/20 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-5%] w-[500px] h-[500px] bg-emerald-500/10 rounded-full blur-[140px] pointer-events-none"></div>

      <div className="flex flex-col md:flex-row h-screen relative z-10">
        {/* Sidebar Navigation */}
        <aside className="w-full md:w-96 bg-black/20 backdrop-blur-xl border-b md:border-b-0 md:border-r border-white/5 p-8 flex flex-col overflow-y-auto">
          <div className="flex items-center gap-3 mb-10">
            <div className="w-10 h-10 bg-gradient-to-tr from-indigo-500 to-emerald-400 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-white uppercase">
              MORPH<span className="text-indigo-400 font-bold">AI</span>
            </h1>
          </div>

          <div className="flex-1 space-y-10">
            <section>
              <h2 className="text-4xl font-extrabold leading-[1.1] mb-4 text-transparent bg-clip-text bg-gradient-to-br from-white to-slate-500">
                Redefine Your<br/>Digital Identity.
              </h2>
              <p className="text-slate-400 text-sm leading-relaxed">
                Advanced AI to visualize your future self or craft your executive presence in seconds.
              </p>
            </section>

            <nav className="space-y-8">
              <div>
                <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500 mb-4 block">
                  Transformation Mode
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => {
                      setSelectedType('aging');
                      setSelectedEffectId('20');
                    }}
                    className={cn(
                      "flex flex-col items-center gap-2 p-4 rounded-2xl border transition-all duration-300",
                      selectedType === 'aging' 
                        ? "border-indigo-500 bg-indigo-500 text-white shadow-[0_0_20px_rgba(99,102,241,0.3)]" 
                        : "border-white/5 bg-white/5 hover:border-white/20 text-slate-400"
                    )}
                  >
                    <Clock className="w-6 h-6" />
                    <span className="text-xs font-bold">Age Flow</span>
                  </button>
                  <button
                    onClick={() => {
                      setSelectedType('professional');
                      setSelectedEffectId('Corporate');
                    }}
                    className={cn(
                      "flex flex-col items-center gap-2 p-4 rounded-2xl border transition-all duration-300",
                      selectedType === 'professional' 
                        ? "border-indigo-500 bg-indigo-500 text-white shadow-[0_0_20px_rgba(99,102,241,0.3)]" 
                        : "border-white/5 bg-white/5 hover:border-white/20 text-slate-400"
                    )}
                  >
                    <Briefcase className="w-6 h-6" />
                    <span className="text-xs font-bold">Executive</span>
                  </button>
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500 mb-4 block">
                  Fine-tune Visuals
                </label>
                <div className="space-y-3">
                  {(selectedType === 'aging' ? AGING_EFFECTS : PROFESSIONAL_EFFECTS).map((effect) => (
                    <button
                      key={effect.id}
                      onClick={() => setSelectedEffectId(effect.id)}
                      className={cn(
                        "w-full flex items-center gap-4 p-4 rounded-2xl border transition-all duration-300 text-left group",
                        selectedEffectId === effect.id
                          ? "border-indigo-500/50 bg-indigo-500/10 shadow-inner"
                          : "border-white/5 bg-white/5 hover:bg-white/10"
                      )}
                    >
                      <div className={cn(
                        "w-10 h-10 rounded-xl flex items-center justify-center transition-all",
                        selectedEffectId === effect.id 
                          ? "bg-indigo-500 text-white" 
                          : "bg-white/5 text-slate-500 group-hover:bg-white/10"
                      )}>
                        {effect.icon}
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-bold text-white">{effect.name}</p>
                        <p className="text-[10px] text-slate-500">{effect.description}</p>
                      </div>
                      <ChevronRight className={cn(
                        "w-4 h-4 text-slate-600 transition-all",
                        selectedEffectId === effect.id ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-2"
                      )} />
                    </button>
                  ))}
                </div>
              </div>
            </nav>
          </div>

          <div className="mt-10 pt-10 border-t border-white/5">
            <div className="flex -space-x-2 mb-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="w-8 h-8 rounded-full border-2 border-[#050508] bg-slate-800" />
              ))}
            </div>
            <p className="text-[11px] text-slate-500">
              Join <span className="text-slate-200 font-bold">12,000+ users</span> transforming their digital presence.
            </p>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 flex flex-col p-6 md:p-12 overflow-y-auto relative">
          <AnimatePresence mode="wait">
            {!originalImage ? (
              <motion.div
                key="upload"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 1.05 }}
                className="flex-1 flex flex-col items-center justify-center"
              >
                <div 
                  {...getRootProps()} 
                  className={cn(
                    "w-full max-w-3xl aspect-[16/9] border-2 border-dashed rounded-[40px] flex flex-col items-center justify-center gap-8 cursor-pointer transition-all duration-500 group relative overflow-hidden",
                    isDragActive ? "border-indigo-500 bg-indigo-500/5" : "border-white/10 bg-slate-900/40 hover:border-white/20 hover:bg-slate-900/60"
                  )}
                >
                  <input {...getInputProps()} />
                  
                  {/* Decorative corner elements */}
                  <div className="absolute top-8 left-8 w-8 h-8 border-t-2 border-l-2 border-white/10 rounded-tl-xl transition-all group-hover:border-indigo-500/40" />
                  <div className="absolute top-8 right-8 w-8 h-8 border-t-2 border-r-2 border-white/10 rounded-tr-xl transition-all group-hover:border-indigo-500/40" />
                  <div className="absolute bottom-8 left-8 w-8 h-8 border-b-2 border-l-2 border-white/10 rounded-bl-xl transition-all group-hover:border-indigo-500/40" />
                  <div className="absolute bottom-8 right-8 w-8 h-8 border-b-2 border-r-2 border-white/10 rounded-br-xl transition-all group-hover:border-indigo-500/40" />

                  <div className="w-24 h-24 bg-indigo-500/10 rounded-full flex items-center justify-center mb-2 group-hover:scale-110 transition-transform duration-500">
                    <Upload className="w-10 h-10 text-indigo-400" />
                  </div>
                  <div className="text-center px-10 relative z-10">
                    <h2 className="font-display text-4xl font-extrabold mb-4 text-white">Import Your Portrait</h2>
                    <p className="text-slate-400 max-w-md mx-auto text-lg">
                      Drag and drop your raw photo here. High clarity results in superior AI mapping.
                    </p>
                  </div>
                  <button className="py-4 px-10 rounded-2xl bg-white text-black font-extrabold text-sm shadow-2xl hover:scale-105 active:scale-95 transition-all">
                    Browse Files
                  </button>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="editor"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex-1 flex flex-col max-w-7xl mx-auto w-full gap-8"
              >
                <div className="flex items-center justify-between">
                  <button 
                    onClick={reset}
                    className="flex items-center gap-3 px-5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm font-bold hover:bg-white/10 transition-all text-slate-300"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    Reset Studio
                  </button>
                  <div className="flex items-center gap-4">
                    {error && (
                      <motion.div 
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="flex items-center gap-2 py-2 px-5 bg-red-500/10 text-red-400 rounded-xl text-xs font-bold border border-red-500/20"
                      >
                        <AlertCircle className="w-4 h-4" />
                        {error}
                      </motion.div>
                    )}
                    {resultImage && (
                      <button 
                        onClick={downloadImage}
                        className="flex items-center gap-3 py-3 px-8 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-2xl text-sm font-extrabold shadow-2xl shadow-indigo-500/40 hover:scale-105 active:scale-95 transition-all"
                      >
                        <Download className="w-5 h-5" />
                        Export Result
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 flex-1 min-h-0">
                  {/* Original Input */}
                  <div className="flex flex-col gap-4">
                    <div className="flex items-center justify-between px-2">
                      <div className="flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-slate-500 animate-pulse" />
                        <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">Source Image</span>
                      </div>
                      <span className="text-[10px] font-mono text-slate-600">INPUT_PORTRAIT.RAW</span>
                    </div>
                    <div className="relative flex-1 bg-slate-900/40 border border-white/5 rounded-[40px] overflow-hidden group shadow-inner">
                      <img 
                        src={originalImage} 
                        alt="Original" 
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent pointer-events-none" />
                      <div className="absolute top-6 left-6 py-2 px-4 bg-black/40 backdrop-blur-md border border-white/10 rounded-xl">
                        <span className="text-[10px] font-bold uppercase tracking-tight text-slate-300">Original Identity</span>
                      </div>
                    </div>
                  </div>

                  {/* AI Output */}
                  <div className="flex flex-col gap-4">
                    <div className="flex items-center justify-between px-2">
                      <div className="flex items-center gap-2">
                        <div className={cn(
                          "w-1.5 h-1.5 rounded-full",
                          isProcessing ? "bg-indigo-400 animate-pulse" : "bg-emerald-400"
                        )} />
                        <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">Transformed Result</span>
                      </div>
                      {isProcessing && (
                        <div className="flex items-center gap-2 text-[10px] font-bold text-indigo-400 uppercase tracking-widest">
                          <Loader2 className="w-3 h-3 animate-spin" />
                          Processing Latent Space
                        </div>
                      )}
                    </div>
                    
                    <div className={cn(
                      "relative flex-1 bg-slate-900/40 border-2 rounded-[40px] flex items-center justify-center overflow-hidden transition-all duration-700",
                      isProcessing 
                        ? "border-indigo-500/50 shadow-[0_0_80px_rgba(79,70,229,0.15)]" 
                        : resultImage 
                          ? "border-indigo-500 shadow-[0_0_50px_rgba(79,70,229,0.2)]" 
                          : "border-white/5 border-dashed"
                    )}>
                      <AnimatePresence mode="wait">
                        {isProcessing ? (
                          <motion.div 
                            key="loading"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="flex flex-col items-center gap-6 text-center p-8"
                          >
                            <div className="relative">
                              <div className="w-20 h-20 border-4 border-white/5 rounded-full" />
                              <div className="absolute inset-0 w-20 h-20 border-4 border-indigo-500 rounded-full border-t-transparent animate-spin" />
                              <Sparkles className="absolute inset-0 m-auto w-8 h-8 text-indigo-400 animate-pulse" />
                            </div>
                            <div>
                              <p className="font-display text-2xl font-bold text-white tracking-tight">Applying Visual Diffusion</p>
                              <p className="text-sm text-slate-500 mt-2 max-w-[280px]">Synthesizing pixel data based on targeted style presets...</p>
                            </div>
                          </motion.div>
                        ) : resultImage ? (
                          <motion.div 
                            key="result"
                            initial={{ opacity: 0, scale: 1.1 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="w-full h-full relative"
                          >
                            <img 
                              src={resultImage} 
                              alt="Result" 
                              className="w-full h-full object-cover filter contrast-[1.05]"
                              referrerPolicy="no-referrer"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent pointer-events-none" />
                            
                            <div className="absolute bottom-10 left-10 z-20">
                              <div className="flex items-center gap-2 mb-3">
                                <span className="px-2.5 py-1 bg-indigo-500 text-[10px] font-black rounded uppercase tracking-tighter text-white">AI GENERATED</span>
                                <span className="px-2.5 py-1 bg-white/10 text-[10px] font-black rounded uppercase tracking-tighter text-slate-300 backdrop-blur-md border border-white/5">v4.2 CORE</span>
                              </div>
                              <h4 className="text-3xl font-extrabold text-white tracking-tight">{selectedType === 'aging' ? 'Future Identity' : 'Executive Master'}</h4>
                              <p className="text-sm text-slate-400">{selectedEffectId} preset enhancement applied</p>
                            </div>

                            <button 
                              onClick={downloadImage}
                              className="absolute top-6 right-6 p-3 rounded-2xl bg-black/40 backdrop-blur-xl border border-white/10 text-white hover:bg-black/60 transition-all active:scale-95 group"
                            >
                               <Download className="w-5 h-5 group-hover:translate-y-0.5 transition-transform" />
                            </button>
                          </motion.div>
                        ) : (
                          <motion.div 
                            key="placeholder"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="flex flex-col items-center gap-6 text-center p-12"
                          >
                            <div className="w-24 h-24 bg-white/5 rounded-[32px] flex items-center justify-center border border-white/10">
                              <Sparkles className="w-10 h-10 text-slate-700" />
                            </div>
                            <div>
                              <p className="font-display text-xl font-bold text-slate-700 uppercase tracking-[0.3em]">Latent Ready</p>
                              <p className="text-sm text-slate-700 mt-2 max-w-sm">Configure parameters from the sidebar and execute the neural transformation.</p>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                </div>

                {/* Final CTA Bar */}
                {!resultImage && !isProcessing && (
                  <motion.div 
                    initial={{ y: 50, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    className="bg-indigo-600 rounded-[32px] p-6 flex flex-col md:flex-row items-center justify-between gap-6 shadow-[0_20px_50px_rgba(79,70,229,0.3)] sticky bottom-0"
                  >
                    <div className="flex flex-col gap-1 text-center md:text-left">
                      <h3 className="font-bold text-white text-lg">Initialize Neural Map</h3>
                      <p className="text-indigo-100 text-xs font-medium opacity-80 uppercase tracking-widest">Targeting: {selectedType} — Style: {selectedEffectId}</p>
                    </div>
                    <button 
                      onClick={handleTransform}
                      className="w-full md:w-auto flex items-center justify-center gap-3 py-4 px-12 bg-white text-indigo-600 rounded-2xl font-black shadow-xl hover:scale-[1.03] active:scale-95 transition-all text-sm tracking-tight"
                    >
                      <RefreshCw className="w-5 h-5" />
                      EXECUTE TRANSFORMATION
                    </button>
                  </motion.div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}

