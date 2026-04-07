
import React, { useState } from 'react';
import { GenerationResult, OutputFormat, AssetType } from '../types';

interface ResultDisplayProps {
  result: GenerationResult;
  format: OutputFormat;
}

const ResultDisplay: React.FC<ResultDisplayProps> = ({ result, format }) => {
  const [isCopied, setIsCopied] = useState(false);
  const isVertical = format === OutputFormat.IG_STORY;
  const formatLabel = format === OutputFormat.IG_POST ? 'IG 3:4' : 
                      format === OutputFormat.LINKEDIN_POST ? 'LI 3:4' : '9:16';

  const copyAssetToClipboard = async () => {
    if (result.type === AssetType.VIDEO) {
      alert('Copying videos to clipboard is not supported by most browsers. Please use the download button.');
      return;
    }
    try {
      const response = await fetch(result.imageUrl);
      const blob = await response.blob();
      await navigator.clipboard.write([
        new ClipboardItem({
          [blob.type]: blob
        })
      ]);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy asset to clipboard:', err);
      alert('Failed to copy asset. Your browser might not support this feature for data URLs.');
    }
  };

  return (
    <div className="flex flex-col gap-4 animate-in fade-in zoom-in-95 duration-700">
      <div className={`relative group shadow-2xl overflow-hidden rounded-2xl bg-slate-800/50 border border-slate-700/30 ${isVertical ? 'aspect-[9/16]' : 'aspect-[3/4]'}`}>
        {result.type === AssetType.VIDEO ? (
          <video 
            src={result.imageUrl} 
            controls 
            autoPlay 
            loop 
            muted 
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
        ) : (
          <img 
            src={result.imageUrl} 
            alt="Generated brand asset" 
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
        )}
        
        {/* Overlays */}
        <div className="absolute top-3 left-3 flex gap-2">
           <span className={`text-[9px] font-bold px-2 py-1 rounded shadow-lg backdrop-blur-md uppercase tracking-wider ${result.type === AssetType.QUOTE ? 'bg-cyan-500 text-slate-900' : result.type === AssetType.VIDEO ? 'bg-purple-500 text-white' : 'bg-yellow-500 text-slate-900'}`}>
              {result.type}
           </span>
        </div>

        <div className="absolute top-3 right-3">
           <span className="bg-black/60 backdrop-blur-md text-[9px] text-white px-2 py-1 rounded shadow-lg border border-white/10 uppercase font-mono">
              {formatLabel}
           </span>
        </div>

        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-4 gap-2">
            <button 
              onClick={copyAssetToClipboard}
              className={`w-full py-2 rounded-lg font-bold text-xs transition-all flex items-center justify-center gap-2 ${
                isCopied ? 'bg-green-500 text-white' : 'bg-yellow-500 text-black hover:bg-yellow-400'
              }`}
            >
              {isCopied ? (
                <>
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"/></svg>
                  Copied to Clipboard!
                </>
              ) : (
                <>
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 00-2 2h2a2 2 0 002-2M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3"/></svg>
                  Copy Asset
                </>
              )}
            </button>
            <a 
              href={result.imageUrl} 
              download={`brand-${result.type}-${result.id}.${result.type === AssetType.VIDEO ? 'mp4' : 'jpg'}`}
              className="w-full bg-white/10 backdrop-blur-md text-white border border-white/20 text-center py-2 rounded-lg font-bold text-xs hover:bg-white hover:text-black transition-all"
            >
              Download File
            </a>
        </div>
      </div>
    </div>
  );
};

export default ResultDisplay;
