
import React, { useState, useRef } from 'react';
import { BRANDS } from './constants';
import { BrandID, OutputFormat, GenerationResult, AssetType, BatchItem } from './types';
import { artDirector } from './services/geminiService';
import BrandCard from './components/BrandCard';
import FormatSelector from './components/FormatSelector';
import ResultDisplay from './components/ResultDisplay';
import JSZip from 'jszip';

const App: React.FC = () => {
  const [selectedBrand, setSelectedBrand] = useState<BrandID>(BrandID.LIFE_INSURANCE_BOSS);
  const [format, setFormat] = useState<OutputFormat>(OutputFormat.IG_POST);
  const [globalNegative, setGlobalNegative] = useState('');
  const [referenceImage, setReferenceImage] = useState<string | null>(null);
  const [briefText, setBriefText] = useState('');
  const [isParsing, setIsParsing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Use AbortController for real-time cancellation of ongoing fetch/AI calls
  const abortControllerRef = useRef<AbortController | null>(null);
  
  const [postItems, setPostItems] = useState<BatchItem[]>([
    { id: 'p1', type: AssetType.POST, subject: '', negativePrompt: '' },
    { id: 'p2', type: AssetType.POST, subject: '', negativePrompt: '' },
    { id: 'p3', type: AssetType.POST, subject: '', negativePrompt: '' },
    { id: 'p4', type: AssetType.POST, subject: '', negativePrompt: '' },
    { id: 'p5', type: AssetType.POST, subject: '', negativePrompt: '' },
    { id: 'p6', type: AssetType.POST, subject: '', negativePrompt: '' }
  ]);

  const [isGenerating, setIsGenerating] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [results, setResults] = useState<GenerationResult[]>([]);
  const [error, setError] = useState<string | null>(null);

  const updateItem = (index: number, field: keyof BatchItem, value: any) => {
    const newItems = [...postItems];
    newItems[index] = { ...newItems[index], [field]: value };
    setPostItems(newItems);
  };

  const handleClearPosts = () => {
    if (isGenerating) handleStop();
    setPostItems(postItems.map(item => ({ ...item, subject: '', negativePrompt: '' })));
    setGlobalNegative('');
    setReferenceImage(null);
    setBriefText('');
    setResults([]);
    setError(null);
  };

  const handleStop = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setIsGenerating(false);
    setError("Process cancelled by user.");
  };

  const handleParseBrief = async () => {
    if (!briefText.trim()) return;
    setIsParsing(true);
    
    // Create new controller for parsing if we want it cancellable too
    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const concepts = await artDirector.parseBrief(briefText, controller.signal);
      const newItems = [...postItems];
      concepts.forEach((concept, idx) => {
        if (idx < newItems.length) {
          newItems[idx] = {
            ...newItems[idx],
            subject: concept.subject,
            negativePrompt: concept.negativePrompt
          };
        }
      });
      setPostItems(newItems);
    } catch (err: any) {
      if (err.name === 'AbortError') return;
      console.error("Brief parsing error:", err);
      setError("Failed to extract details from brief. Please check your text.");
    } finally {
      setIsParsing(false);
      if (abortControllerRef.current === controller) abortControllerRef.current = null;
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setReferenceImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGenerateBatch = async () => {
    const activeItems = postItems.filter(item => item.subject.trim());
    
    if (activeItems.length === 0) {
      setError("Please fill in at least one slot.");
      return;
    }

    setIsGenerating(true);
    setError(null);
    setResults([]);
    setProgress(0);

    const controller = new AbortController();
    abortControllerRef.current = controller;

    const brandData = BRANDS[selectedBrand];
    
    // Check for video generation and API key
    const hasVideo = activeItems.some(item => item.type === AssetType.VIDEO);
    if (hasVideo) {
      const hasKey = await (window as any).aistudio.hasSelectedApiKey();
      if (!hasKey) {
        await (window as any).aistudio.openSelectKey();
        // Proceeding as per instructions: assume success after openSelectKey
      }
    }

    try {
      for (let i = 0; i < activeItems.length; i++) {
        const item = activeItems[i];
        
        // Pass signal to the service to allow interrupting the current await
        const polished = await artDirector.refinePrompt(
          brandData, 
          format, 
          item.type, 
          item.subject, 
          item.negativePrompt || '',
          globalNegative,
          referenceImage || undefined,
          controller.signal
        );

        const imageUrl = await artDirector.generateAsset(polished, format, controller.signal, item.type);
        
        setResults(prev => [...prev, {
          id: item.id,
          type: item.type,
          polishedPrompt: polished,
          imageUrl: imageUrl,
          status: 'completed'
        }]);
        
        setProgress(((i + 1) / activeItems.length) * 100);
      }
    } catch (err: any) {
      if (err.name === 'AbortError') {
        console.debug("Generation aborted by user.");
        // Error state already handled in handleStop
      } else {
        console.error(`Generation error:`, err);
        setError(`An error occurred during generation. Some assets may be missing.`);
      }
    } finally {
      setIsGenerating(false);
      if (abortControllerRef.current === controller) abortControllerRef.current = null;
    }
  };

  const handleDownloadAll = async () => {
    if (results.length === 0) return;
    setIsDownloading(true);
    try {
      const zip = new JSZip();
      results.forEach((res, index) => {
        const base64Data = res.imageUrl.split(',')[1];
        zip.file(`brand-asset-post-${index + 1}.jpg`, base64Data, { base64: true });
      });
      const content = await zip.generateAsync({ type: 'blob' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(content);
      link.download = `brand-batch-${Date.now()}.zip`;
      link.click();
    } catch (err) {
      console.error("Failed to create ZIP:", err);
      setError("Failed to package assets. Try downloading them individually.");
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="min-h-screen pb-20 bg-[#0a0f1d]">
      <header className="bg-slate-900/80 backdrop-blur-md border-b border-slate-800 py-6 sticky top-0 z-50">
        <div className="container mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold brand-title tracking-tight text-white">Content Ai Posts Creator</h1>
            <p className="text-slate-500 text-xs">High-Volume Brand Asset Production</p>
          </div>
          <div className="flex items-center gap-4">
            {isGenerating && (
              <div className="w-32 h-2 bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-yellow-500 transition-all duration-300" style={{ width: `${progress}%` }}></div>
              </div>
            )}
            <div className="flex gap-2">
              <button
                onClick={handleGenerateBatch}
                disabled={isGenerating}
                className={`px-8 py-3 rounded-full font-bold transition-all shadow-lg ${
                  isGenerating 
                  ? 'bg-slate-700 text-slate-500 cursor-not-allowed' 
                  : 'bg-yellow-500 hover:bg-yellow-400 text-slate-900 transform active:scale-95'
                }`}
              >
                {isGenerating ? `Processing (${Math.round(progress)}%)` : 'Generate Batch'}
              </button>
              
              {isGenerating && (
                <button
                  onClick={handleStop}
                  className="px-6 py-3 rounded-full font-bold transition-all shadow-lg bg-red-600 hover:bg-red-500 text-white transform active:scale-95 flex items-center gap-2"
                >
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8 7a1 1 0 00-1 1v4a1 1 0 001 1h4a1 1 0 001-1V8a1 1 0 00-1-1H8z" clipRule="evenodd" /></svg>
                  Stop
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Input Section */}
        <section className="lg:col-span-5 space-y-8">
          
          {/* Creative Brief Scratchpad */}
          <div className="bg-slate-900/40 p-6 rounded-2xl border border-slate-800/60 shadow-xl">
            <h2 className="text-lg font-bold mb-4 flex items-center justify-between text-yellow-500 uppercase tracking-widest text-xs">
              <span>00 Art Direction Scratchpad</span>
              {briefText.length > 0 && (
                <button onClick={() => setBriefText('')} className="text-[10px] text-slate-500 hover:text-red-400 transition-colors">Clear Brief</button>
              )}
            </h2>
            <div className="space-y-4">
              <p className="text-[10px] text-slate-500 leading-tight">
                Paste your campaign strategy, art direction notes, or option descriptions here. 
                Gemini will automatically extract subjects to fill the slots below.
              </p>
              <textarea
                value={briefText}
                onChange={(e) => setBriefText(e.target.value)}
                placeholder="Paste your 'Art Direction' text here (e.g., Option 1: The Cinematic Action...)"
                className="w-full h-40 bg-slate-950/60 border border-slate-800 rounded-xl p-4 text-xs text-slate-300 placeholder:text-slate-700 focus:border-yellow-500/30 outline-none resize-none scrollbar-hide"
              />
              <button
                onClick={handleParseBrief}
                disabled={isParsing || !briefText.trim()}
                className={`w-full py-2.5 rounded-lg text-xs font-bold uppercase tracking-widest transition-all flex items-center justify-center gap-2 ${
                  isParsing || !briefText.trim()
                  ? 'bg-slate-800 text-slate-600'
                  : 'bg-yellow-500/10 text-yellow-500 border border-yellow-500/20 hover:bg-yellow-500/20'
                }`}
              >
                {isParsing ? (
                  <svg className="animate-spin h-3 w-3" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                ) : (
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                )}
                {isParsing ? 'Parsing Details...' : 'Auto-Fill Slots from Brief'}
              </button>
            </div>
          </div>

          {/* Reference Art */}
          <div className="bg-slate-900/40 p-6 rounded-2xl border border-slate-800/60">
            <h2 className="text-lg font-bold mb-4 flex items-center gap-2 text-yellow-500 uppercase tracking-widest text-xs">
              01 Reference Art (Master Style)
            </h2>
            <div 
              onClick={() => fileInputRef.current?.click()}
              className="relative group h-40 border-2 border-dashed border-slate-800 hover:border-yellow-500/50 rounded-xl bg-slate-950/30 flex flex-col items-center justify-center cursor-pointer transition-all overflow-hidden"
            >
              {referenceImage ? (
                <>
                  <img src={referenceImage} className="absolute inset-0 w-full h-full object-cover opacity-40 group-hover:opacity-60 transition-opacity" />
                  <div className="relative z-10 text-white font-bold text-xs bg-black/60 px-3 py-1.5 rounded-full border border-white/10">Change Reference</div>
                </>
              ) : (
                <>
                  <svg className="w-8 h-8 mb-2 text-slate-600 group-hover:text-yellow-500 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
                  <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">Upload Structure Reference</p>
                </>
              )}
              <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden" />
            </div>
            {referenceImage && (
              <button onClick={() => setReferenceImage(null)} className="mt-3 text-[10px] text-red-500 font-bold uppercase hover:underline">Remove Reference</button>
            )}
          </div>

          {/* Brand & Format */}
          <div className="bg-slate-900/40 p-6 rounded-2xl border border-slate-800/60">
            <h2 className="text-lg font-bold mb-4 flex items-center gap-2 text-slate-300 uppercase tracking-widest text-xs">
              02 Brand & Format
            </h2>
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-2">
                {Object.values(BRANDS).map((brand) => (
                  <BrandCard 
                    key={brand.id} 
                    brand={brand} 
                    isSelected={selectedBrand === brand.id}
                    onClick={() => setSelectedBrand(brand.id)}
                  />
                ))}
              </div>
              <FormatSelector currentFormat={format} onChange={setFormat} />
            </div>
          </div>

          {/* Social Posts Section */}
          <div className="space-y-4">
            <h2 className="text-lg font-bold flex items-center gap-2 text-yellow-500 uppercase tracking-widest text-xs">
              03 Social Post Concepts (6 Slots)
            </h2>
            {postItems.map((item, idx) => (
              <div key={item.id} className="bg-slate-900/40 p-4 rounded-xl border border-slate-800/60 space-y-3 shadow-md">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-bold text-slate-600 uppercase">POST #{idx + 1}</span>
                  <div className="flex bg-slate-950/50 rounded-md p-0.5">
                    {[AssetType.POST, AssetType.QUOTE, AssetType.VIDEO].map((type) => (
                      <button
                        key={type}
                        onClick={() => updateItem(idx, 'type', type)}
                        className={`px-2 py-1 text-[9px] font-bold rounded transition-all ${
                          item.type === type 
                          ? (type === AssetType.VIDEO ? 'bg-purple-500 text-white' : 'bg-yellow-500 text-slate-900') 
                          : 'text-slate-500 hover:text-slate-300'
                        }`}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                </div>
                <input
                  type="text"
                  placeholder="Subject (e.g., A luxury office view)"
                  value={item.subject}
                  onChange={(e) => updateItem(idx, 'subject', e.target.value)}
                  className="w-full bg-slate-950/50 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-200 focus:border-yellow-500/50 outline-none"
                />
                <input
                  type="text"
                  placeholder="Slot Negative Prompt (e.g. no people)"
                  value={item.negativePrompt}
                  onChange={(e) => updateItem(idx, 'negativePrompt', e.target.value)}
                  className="w-full bg-slate-950/30 border border-slate-800/50 rounded-lg px-3 py-1.5 text-xs text-slate-500 italic outline-none focus:border-red-500/30"
                />
              </div>
            ))}
          </div>

          {/* Global Negatives & Utility */}
          <div className="space-y-4">
            <div className="bg-slate-900/40 p-4 rounded-xl border border-slate-800/60">
              <h2 className="text-[10px] font-bold text-slate-600 uppercase tracking-widest mb-2">Global Exclusions</h2>
              <input
                type="text"
                placeholder="e.g. blurry, colorful (for Boss brands), low res"
                value={globalNegative}
                onChange={(e) => setGlobalNegative(e.target.value)}
                className="w-full bg-slate-950/50 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-400 outline-none"
              />
            </div>

            <button
              onClick={handleClearPosts}
              className="w-full py-3 px-4 bg-slate-800/40 hover:bg-red-900/20 text-slate-400 hover:text-red-400 border border-slate-700 hover:border-red-900/40 rounded-xl text-xs font-bold uppercase tracking-widest transition-all active:scale-[0.98] flex items-center justify-center gap-2"
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
              Clear All Slots & Brief
            </button>
          </div>
        </section>

        {/* Output Gallery */}
        <section className="lg:col-span-7">
          <div className="bg-slate-900/20 border border-slate-800/40 rounded-3xl p-6 min-h-[80vh]">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-xl font-bold flex items-center gap-3">
                <span className="w-2 h-8 bg-yellow-500 rounded-full"></span>
                Output Gallery
              </h2>
              <div className="flex items-center gap-4">
                {results.length > 0 && (
                  <>
                    <button
                      onClick={handleDownloadAll}
                      disabled={isDownloading}
                      className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold px-4 py-2 rounded-lg border border-slate-600 transition-all active:scale-95 disabled:opacity-50"
                    >
                      {isDownloading ? (
                        <svg className="animate-spin h-3 w-3" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                      ) : (
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>
                      )}
                      {isDownloading ? 'Packaging...' : 'Download All (.zip)'}
                    </button>
                    <span className="text-xs text-slate-500 font-mono">
                      {results.length} ASSETS
                    </span>
                  </>
                )}
              </div>
            </div>

            {results.length === 0 && !isGenerating ? (
              <div className="flex flex-col items-center justify-center h-64 text-slate-700">
                <svg className="w-16 h-16 mb-4 opacity-10" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" />
                </svg>
                <p className="text-sm font-medium">Ready to produce your brand suite.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {results.map((res) => (
                  <ResultDisplay key={res.id} result={res} format={format} />
                ))}
                {isGenerating && results.length < (postItems.filter(i => i.subject).length) && (
                  <div className="aspect-[3/4] bg-slate-900/50 rounded-2xl border-2 border-dashed border-slate-800 flex flex-col items-center justify-center p-8 text-center animate-pulse">
                     <div className="w-10 h-10 border-4 border-yellow-500/30 border-t-yellow-500 rounded-full animate-spin mb-4"></div>
                     <p className="text-slate-500 text-xs font-bold uppercase tracking-widest">Generating Next Asset...</p>
                  </div>
                )}
              </div>
            )}
            {error && <div className="mt-8 p-4 bg-red-900/20 border border-red-500/30 text-red-400 text-sm rounded-xl">{error}</div>}
          </div>
        </section>
      </main>
    </div>
  );
};

export default App;
