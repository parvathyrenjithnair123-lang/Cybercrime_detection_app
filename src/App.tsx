import React, { useState, useRef, useCallback } from 'react';
import { 
  Shield, 
  Upload, 
  FileText, 
  AlertTriangle, 
  CheckCircle2, 
  Info, 
  ChevronRight, 
  Globe,
  Loader2,
  X,
  Scale,
  Gavel,
  ShieldAlert
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { analyzeConversation, AnalysisResult } from './services/aiService';

const COUNTRIES = [
  { code: 'IN', name: 'India (BNS)', flag: '🇮🇳' },
  { code: 'US', name: 'USA', flag: '🇺🇸' },
  { code: 'UK', name: 'United Kingdom', flag: '🇬🇧' },
  { code: 'CA', name: 'Canada', flag: '🇨🇦' },
  { code: 'AU', name: 'Australia', flag: '🇦🇺' },
  { code: 'GLOBAL', name: 'International Laws', flag: '🌐' },
];

export default function App() {
  const [inputMode, setInputMode] = useState<'upload' | 'text'>('upload');
  const [selectedCountry, setSelectedCountry] = useState(COUNTRIES[0]);
  const [textInput, setTextInput] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      if (selectedFile.type.startsWith('image/')) {
        setFile(selectedFile);
        setPreviewUrl(URL.createObjectURL(selectedFile));
        setError(null);
      } else {
        setError('Please upload an image file (screenshot).');
      }
    }
  };

  const clearFile = () => {
    setFile(null);
    setPreviewUrl(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const convertToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const base64String = (reader.result as string).split(',')[1];
        resolve(base64String);
      };
      reader.onerror = (error) => reject(error);
    });
  };

  const handleAnalyze = async () => {
    setIsAnalyzing(true);
    setError(null);
    setResult(null);

    try {
      let analysisInput: string | { data: string; mimeType: string };

      if (inputMode === 'upload') {
        if (!file) throw new Error('Please upload a screenshot first.');
        const base64 = await convertToBase64(file);
        analysisInput = { data: base64, mimeType: file.type };
      } else {
        if (!textInput.trim()) throw new Error('Please enter some conversation text.');
        analysisInput = textInput;
      }

      const response = await analyzeConversation(analysisInput, selectedCountry.name);
      setResult(response);
    } catch (err: any) {
      setError(err.message || 'An error occurred during analysis.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-slate-900 font-sans selection:bg-indigo-100">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-200">
              <Shield className="text-white w-6 h-6" />
            </div>
            <span className="font-bold text-xl tracking-tight text-slate-800">CyberGuard AI</span>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="relative group">
              <button className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors text-sm font-medium">
                <span>{selectedCountry.flag}</span>
                <span className="hidden sm:inline">{selectedCountry.name}</span>
                <Globe className="w-4 h-4 text-slate-400" />
              </button>
              <div className="absolute right-0 top-full mt-2 w-56 bg-white border border-slate-200 rounded-xl shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50 overflow-hidden">
                {COUNTRIES.map((c) => (
                  <button
                    key={c.code}
                    onClick={() => setSelectedCountry(c)}
                    className="w-full text-left px-4 py-2.5 hover:bg-slate-50 flex items-center gap-3 text-sm transition-colors border-b border-slate-50 last:border-0"
                  >
                    <span>{c.flag}</span>
                    <span>{c.name}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Input */}
          <div className="lg:col-span-7 space-y-6">
            <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="flex border-b border-slate-100">
                <button 
                  onClick={() => setInputMode('upload')}
                  className={`flex-1 py-4 text-sm font-semibold flex items-center justify-center gap-2 transition-colors ${inputMode === 'upload' ? 'text-indigo-600 bg-indigo-50/30 border-b-2 border-indigo-600' : 'text-slate-500 hover:bg-slate-50'}`}
                >
                  <Upload className="w-4 h-4" />
                  Upload Screenshot
                </button>
                <button 
                  onClick={() => setInputMode('text')}
                  className={`flex-1 py-4 text-sm font-semibold flex items-center justify-center gap-2 transition-colors ${inputMode === 'text' ? 'text-indigo-600 bg-indigo-50/30 border-b-2 border-indigo-600' : 'text-slate-500 hover:bg-slate-50'}`}
                >
                  <FileText className="w-4 h-4" />
                  Paste Conversation
                </button>
              </div>

              <div className="p-6">
                {inputMode === 'upload' ? (
                  <div 
                    onClick={() => !previewUrl && fileInputRef.current?.click()}
                    className={`relative border-2 border-dashed rounded-xl transition-all ${previewUrl ? 'border-slate-200' : 'border-slate-300 hover:border-indigo-400 hover:bg-indigo-50/30 cursor-pointer'} min-h-[300px] flex flex-col items-center justify-center p-4`}
                  >
                    <input 
                      type="file" 
                      ref={fileInputRef} 
                      onChange={handleFileChange} 
                      className="hidden" 
                      accept="image/*"
                    />
                    
                    {previewUrl ? (
                      <div className="relative w-full h-full group">
                        <img 
                          src={previewUrl} 
                          alt="Preview" 
                          className="w-full max-h-[400px] object-contain rounded-lg shadow-sm"
                          referrerPolicy="no-referrer"
                        />
                        <button 
                          onClick={(e) => { e.stopPropagation(); clearFile(); }}
                          className="absolute top-2 right-2 p-1.5 bg-white/90 backdrop-blur shadow-md rounded-full text-slate-600 hover:text-red-500 transition-colors"
                        >
                          <X className="w-5 h-5" />
                        </button>
                      </div>
                    ) : (
                      <div className="text-center space-y-4">
                        <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto">
                          <Upload className="w-8 h-8 text-slate-400" />
                        </div>
                        <div>
                          <p className="text-slate-700 font-medium">Click to upload screenshot</p>
                          <p className="text-slate-400 text-sm mt-1">Supports PNG, JPG, WEBP</p>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <textarea
                    value={textInput}
                    onChange={(e) => setTextInput(e.target.value)}
                    placeholder="Paste the conversation text here..."
                    className="w-full h-[300px] p-4 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none resize-none text-slate-700 leading-relaxed"
                  />
                )}

                <button
                  onClick={handleAnalyze}
                  disabled={isAnalyzing || (inputMode === 'upload' ? !file : !textInput.trim())}
                  className="w-full mt-6 py-4 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 disabled:cursor-not-allowed text-white font-bold rounded-xl shadow-lg shadow-indigo-200 transition-all flex items-center justify-center gap-2"
                >
                  {isAnalyzing ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Analyzing Legal Context...
                    </>
                  ) : (
                    <>
                      <ShieldAlert className="w-5 h-5" />
                      Analyze for Cybercrime
                    </>
                  )}
                </button>
                
                {error && (
                  <div className="mt-4 p-4 bg-red-50 border border-red-100 rounded-xl flex items-start gap-3 text-red-700 text-sm animate-in fade-in slide-in-from-top-2">
                    <AlertTriangle className="w-5 h-5 shrink-0" />
                    <p>{error}</p>
                  </div>
                )}
              </div>
            </section>

            <div className="bg-indigo-50/50 border border-indigo-100 rounded-2xl p-6 flex gap-4">
              <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center shrink-0 shadow-sm">
                <Info className="w-5 h-5 text-indigo-600" />
              </div>
              <div className="space-y-1">
                <h3 className="font-semibold text-indigo-900">How it works</h3>
                <p className="text-sm text-indigo-700/80 leading-relaxed">
                  Our AI analyzes the uploaded content against the {selectedCountry.name} legal framework. It identifies patterns of harassment, threats, or fraud and maps them to specific legal sections.
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: Results */}
          <div className="lg:col-span-5">
            <AnimatePresence mode="wait">
              {result ? (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-6"
                >
                  {/* Summary Card */}
                  <div className={`rounded-2xl p-6 border shadow-sm ${result.isCyberCrime ? 'bg-red-50 border-red-100' : 'bg-emerald-50 border-emerald-100'}`}>
                    <div className="flex items-center gap-3 mb-4">
                      {result.isCyberCrime ? (
                        <div className="w-12 h-12 bg-red-500 rounded-xl flex items-center justify-center shadow-lg shadow-red-200">
                          <AlertTriangle className="text-white w-7 h-7" />
                        </div>
                      ) : (
                        <div className="w-12 h-12 bg-emerald-500 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-200">
                          <CheckCircle2 className="text-white w-7 h-7" />
                        </div>
                      )}
                      <div>
                        <h2 className={`font-bold text-lg ${result.isCyberCrime ? 'text-red-900' : 'text-emerald-900'}`}>
                          {result.isCyberCrime ? 'Potential Cybercrime Detected' : 'No Immediate Threat Detected'}
                        </h2>
                        <p className={`text-sm ${result.isCyberCrime ? 'text-red-700' : 'text-emerald-700'}`}>
                          Analysis Confidence: {Math.round(result.confidence * 100)}%
                        </p>
                      </div>
                    </div>
                    
                    <p className={`text-sm leading-relaxed ${result.isCyberCrime ? 'text-red-800' : 'text-emerald-800'}`}>
                      {result.advice}
                    </p>
                  </div>

                  {/* Detailed Crimes */}
                  {result.isCyberCrime && (
                    <div className="space-y-4">
                      <h3 className="font-bold text-slate-800 flex items-center gap-2">
                        <Scale className="w-5 h-5 text-indigo-600" />
                        Legal Analysis
                      </h3>
                      {result.detectedCrimes.map((crime, idx) => (
                        <motion.div 
                          key={idx}
                          initial={{ opacity: 0, x: 20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: idx * 0.1 }}
                          className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-3"
                        >
                          <div className="flex justify-between items-start">
                            <span className="px-3 py-1 bg-indigo-50 text-indigo-700 text-xs font-bold rounded-full uppercase tracking-wider">
                              {crime.type}
                            </span>
                            <span className="text-slate-400 text-xs font-mono">#{idx + 1}</span>
                          </div>
                          <h4 className="font-bold text-slate-900 text-lg flex items-center gap-2">
                            <Gavel className="w-4 h-4 text-slate-400" />
                            {crime.section}
                          </h4>
                          <p className="text-slate-600 text-sm leading-relaxed">
                            {crime.description}
                          </p>
                          <div className="pt-3 border-t border-slate-50">
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Penalty</p>
                            <p className="text-sm font-semibold text-red-600">
                              {crime.penalty}
                            </p>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  )}

                  {!result.isCyberCrime && (
                    <div className="bg-white border border-slate-200 rounded-2xl p-6 text-center space-y-4">
                      <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto">
                        <Shield className="w-8 h-8 text-slate-300" />
                      </div>
                      <div className="space-y-2">
                        <h3 className="font-bold text-slate-800">Stay Safe Online</h3>
                        <p className="text-sm text-slate-500 leading-relaxed">
                          Even if no crime was detected, always be cautious with online interactions. Block uncomfortable contacts and never share sensitive PII.
                        </p>
                      </div>
                    </div>
                  )}
                </motion.div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center p-8 border-2 border-dashed border-slate-200 rounded-3xl bg-white/50">
                  <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-6">
                    <Scale className="w-10 h-10 text-slate-200" />
                  </div>
                  <h3 className="text-slate-400 font-medium text-lg">Analysis results will appear here</h3>
                  <p className="text-slate-400 text-sm mt-2 max-w-[240px]">
                    Upload a screenshot or paste text to begin the legal evaluation.
                  </p>
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="max-w-5xl mx-auto px-4 py-12 border-t border-slate-200 mt-12">
        <div className="flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2 opacity-50">
            <Shield className="w-5 h-5" />
            <span className="font-bold text-sm tracking-tight">CyberGuard AI</span>
          </div>
          <p className="text-slate-400 text-xs text-center md:text-right max-w-md">
            Disclaimer: This tool provides AI-generated legal information based on available datasets. It is not a substitute for professional legal advice. Always consult with a qualified attorney or report to local authorities for serious matters.
          </p>
        </div>
      </footer>
    </div>
  );
}
