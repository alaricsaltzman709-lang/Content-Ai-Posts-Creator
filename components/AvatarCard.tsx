import React, { useState } from 'react';
import { AccountType } from '../types';
import { Loader2, Mic, Bot, Shield, DollarSign, CheckCircle, RotateCcw } from 'lucide-react';
import { generateAvatarScript } from '../services/geminiService';

interface AvatarCardProps {
  account: AccountType;
  topic: string;
  onViewPrompt: (prompt: string, title: string) => void;
  onToggleComplete: () => void;
  isCompleted?: boolean;
}

export const AvatarCard: React.FC<AvatarCardProps> = ({ account, topic, onViewPrompt, onToggleComplete, isCompleted = false }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [progress, setProgress] = useState(0);

  const handleGenerateScript = async () => {
    setIsLoading(true);
    setProgress(0);
    
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 95) return 95;
        const increment = (95 - prev) * 0.1; 
        return prev + (increment > 0.5 ? increment : 0.5);
      });
    }, 200);

    const script = await generateAvatarScript(account, topic);
    
    clearInterval(interval);
    setProgress(100);
    
    setTimeout(() => {
        setIsLoading(false);
        onViewPrompt(script, `Avatar Script: ${topic}`);
    }, 300);
  };

  const getStyle = () => {
      if (isCompleted) {
         return {
            wrapper: "border-slate-800 bg-slate-950 text-slate-600 opacity-60 grayscale shadow-none",
            badge: "bg-slate-900 text-slate-600 border border-slate-800",
            icon: <Bot className="w-5 h-5 opacity-10 text-slate-600" />,
            button: "bg-slate-900 text-slate-600 cursor-not-allowed border border-slate-800"
         };
      }
      switch (account) {
        case AccountType.IB:
            return {
                wrapper: "border-yellow-400 bg-slate-900 text-slate-100 shadow-[0_0_20px_rgba(250,204,21,0.05)]",
                badge: "bg-yellow-400 text-black",
                icon: <Shield className="w-5 h-5 opacity-40 text-yellow-400" />,
                button: "bg-yellow-400 text-black hover:bg-yellow-300"
            };
        case AccountType.QC:
            return {
                wrapper: "border-teal-500 bg-slate-900 text-slate-100 shadow-[0_0_20px_rgba(20,184,166,0.05)]",
                badge: "bg-teal-500 text-white",
                icon: <DollarSign className="w-5 h-5 opacity-40 text-teal-500" />,
                button: "bg-teal-500 text-white hover:bg-teal-400"
            };
        default:
             return {
                wrapper: "border-slate-500 bg-slate-900 text-slate-100 shadow-[0_0_20px_rgba(100,116,139,0.05)]",
                badge: "bg-slate-200 text-black",
                icon: <Bot className="w-5 h-5 opacity-40 text-slate-400" />,
                button: "bg-slate-200 text-black hover:bg-white"
            };
      }
  }

  const style = getStyle();

  return (
    <div className={`flex flex-col p-6 rounded-xl border transition-all hover:scale-[1.02] shadow-2xl ${style.wrapper}`}>
      <div className="flex justify-between items-start mb-4">
        <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-full ${style.badge}`}>
          {account}
        </span>
        {style.icon}
      </div>
      
      <p className={`text-xl font-bold leading-tight mb-6 flex-grow ${isCompleted ? 'text-slate-400' : 'text-white'}`}>
        {topic}
      </p>

      {isLoading && (
        <div className="mb-4 animate-in fade-in duration-200">
            <div className="flex justify-between items-center mb-1">
                <span className="text-[10px] font-bold text-blue-400 uppercase tracking-widest animate-pulse">Writing Script...</span>
                <span className="text-[10px] font-bold text-slate-400">{Math.round(progress)}%</span>
            </div>
            <div className="w-full bg-slate-800 rounded-full h-1.5 border border-slate-700 overflow-hidden">
                <div className="bg-gradient-to-r from-blue-600 to-indigo-400 h-full rounded-full transition-all duration-200" style={{ width: `${progress}%` }}></div>
            </div>
        </div>
      )}

      <div className="mt-auto space-y-2">
        <button
          onClick={handleGenerateScript}
          disabled={isLoading || isCompleted}
          className={`w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-sm font-bold transition-all active:scale-95 disabled:opacity-50 ${style.button}`}
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Generating...
            </>
          ) : (
            <>
              <Mic className="w-4 h-4" />
              Generate Script
            </>
          )}
        </button>
        
        <button
          onClick={onToggleComplete}
          className={`w-full flex items-center justify-center gap-2 py-2 px-4 rounded-lg text-sm font-semibold transition-all active:scale-95 ${
            isCompleted 
              ? 'bg-slate-700 text-white hover:bg-slate-600' 
              : 'bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white border border-slate-700'
          }`}
        >
          {isCompleted ? (
            <><RotateCcw className="w-4 h-4" /> Recover</>
          ) : (
            <><CheckCircle className="w-4 h-4" /> Complete</>
          )}
        </button>
      </div>
    </div>
  );
};
