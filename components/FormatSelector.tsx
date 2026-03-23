
import React from 'react';
import { OutputFormat } from '../types';

interface FormatSelectorProps {
  currentFormat: OutputFormat;
  onChange: (format: OutputFormat) => void;
}

const FormatSelector: React.FC<FormatSelectorProps> = ({ currentFormat, onChange }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <button
        onClick={() => onChange(OutputFormat.IG_POST)}
        className={`flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all ${
          currentFormat === OutputFormat.IG_POST
          ? 'border-yellow-500 bg-yellow-500/5 text-yellow-500'
          : 'border-slate-800 bg-slate-900/50 text-slate-400 hover:border-slate-700'
        }`}
      >
        <div className="w-8 h-10 border-2 border-current rounded mb-2 opacity-60"></div>
        <span className="font-bold text-sm">IG Post</span>
        <span className="text-[10px] opacity-60">3:4 Portrait</span>
      </button>

      <button
        onClick={() => onChange(OutputFormat.LINKEDIN_POST)}
        className={`flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all ${
          currentFormat === OutputFormat.LINKEDIN_POST
          ? 'border-yellow-500 bg-yellow-500/5 text-yellow-500'
          : 'border-slate-800 bg-slate-900/50 text-slate-400 hover:border-slate-700'
        }`}
      >
        <div className="w-8 h-10 border-2 border-current rounded mb-2 opacity-60"></div>
        <span className="font-bold text-sm">Linkedin</span>
        <span className="text-[10px] opacity-60">3:4 Portrait</span>
      </button>

      <button
        onClick={() => onChange(OutputFormat.IG_STORY)}
        className={`flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all ${
          currentFormat === OutputFormat.IG_STORY
          ? 'border-yellow-500 bg-yellow-500/5 text-yellow-500'
          : 'border-slate-800 bg-slate-900/50 text-slate-400 hover:border-slate-700'
        }`}
      >
        <div className="w-7 h-12 border-2 border-current rounded mb-2 opacity-60"></div>
        <span className="font-bold text-sm">IG Story</span>
        <span className="text-[10px] opacity-60">9:16 Vertical</span>
      </button>
    </div>
  );
};

export default FormatSelector;
