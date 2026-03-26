import React, { useState } from 'react';
import { AccountType, PostCategory } from '../types';
import { Layers, X, PlusCircle, Loader2 } from 'lucide-react';

interface CreateContentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onGenerate: (account: AccountType, selections: { category: PostCategory, count: number }[]) => void;
}

export const CreateContentModal: React.FC<CreateContentModalProps> = ({ isOpen, onClose, onGenerate }) => {
  const [account, setAccount] = useState<AccountType>(AccountType.QC);
  const [selections, setSelections] = useState<{category: PostCategory, count: number}[]>([
    { category: 'Reel', count: 1 }
  ]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState(0);

  if (!isOpen) return null;

  const handleAddSelection = () => {
    setSelections([...selections, { category: 'Carousel', count: 1 }]);
  };

  const handleUpdateSelection = (index: number, field: 'category' | 'count', value: any) => {
    const newSels = [...selections];
    newSels[index] = { ...newSels[index], [field]: value };
    setSelections(newSels);
  };

  const handleRemoveSelection = (index: number) => {
    setSelections(selections.filter((_, i) => i !== index));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsGenerating(true);
    setProgress(0);
    
    const duration = 1500;
    const intervalTime = 50;
    const steps = duration / intervalTime;
    let currentStep = 0;
    
    const interval = setInterval(() => {
      currentStep++;
      setProgress((currentStep / steps) * 100);
      
      if (currentStep >= steps) {
        clearInterval(interval);
        onGenerate(account, selections);
        setIsGenerating(false);
        onClose();
      }
    }, intervalTime);
  };

  const availableAccounts = [AccountType.QC, AccountType.LIB, AccountType.IB];
  const availableCategories: PostCategory[] = ['Reel', 'Carousel', 'Infographic', 'Slide', 'Meme', 'Story', 'Video', 'YouTube Shorts', 'Text', 'Holiday'];

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-700 w-full max-w-lg rounded-2xl shadow-2xl animate-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between p-5 border-b border-slate-800">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Layers className="w-5 h-5 text-blue-400" />
            Create Campaign Content
          </h2>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div>
            <label className="block text-sm font-bold text-slate-400 mb-2 uppercase tracking-wide">Brand Account</label>
            <select 
              value={account} 
              onChange={e => setAccount(e.target.value as AccountType)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all font-semibold"
            >
              {availableAccounts.map(acc => (
                <option key={acc} value={acc}>{acc}</option>
              ))}
            </select>
          </div>

          <div>
            <div className="flex justify-between items-center mb-3">
                <label className="block text-sm font-bold text-slate-400 uppercase tracking-wide">Content Mix</label>
                <button type="button" onClick={handleAddSelection} className="flex items-center gap-1 text-xs text-blue-400 hover:text-blue-300 font-bold transition-colors">
                  <PlusCircle className="w-3.5 h-3.5" /> Add Format
                </button>
            </div>
            <div className="space-y-3">
              {selections.map((sel, i) => (
                <div key={i} className="flex items-center gap-3 animate-in fade-in slide-in-from-top-2 duration-200">
                  <select 
                    value={sel.category}
                    onChange={e => handleUpdateSelection(i, 'category', e.target.value)}
                    className="flex-1 bg-slate-950 border border-slate-800 rounded-lg p-3 text-white focus:border-blue-500 outline-none font-semibold"
                  >
                    {availableCategories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                  </select>
                  <input 
                    type="number" 
                    min="1" 
                    max="50"
                    value={sel.count}
                    onChange={e => handleUpdateSelection(i, 'count', parseInt(e.target.value) || 1)}
                    className="w-20 bg-slate-950 border border-slate-800 rounded-lg p-3 text-white font-bold text-center focus:border-blue-500 outline-none"
                  />
                  {selections.length > 1 && (
                    <button type="button" onClick={() => handleRemoveSelection(i)} className="text-slate-500 hover:text-red-400 p-2 transition-colors">
                       <X className="w-5 h-5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {isGenerating && (
            <div className="pt-2 animate-in fade-in duration-200">
              <div className="flex justify-between items-center mb-1">
                <span className="text-xs font-bold text-blue-400">Building Strategies...</span>
                <span className="text-xs font-bold text-slate-400">{Math.round(progress)}%</span>
              </div>
              <div className="w-full bg-slate-800 rounded-full h-2">
                <div className="bg-blue-600 h-2 rounded-full transition-all duration-75" style={{ width: `${progress}%` }}></div>
              </div>
            </div>
          )}

          <div className="pt-4 flex gap-3">
             <button type="button" onClick={onClose} disabled={isGenerating} className="flex-1 px-4 py-3 rounded-xl border border-slate-700 text-slate-300 font-bold hover:bg-slate-800 transition-colors disabled:opacity-50">
               Cancel
             </button>
             <button type="submit" disabled={isGenerating} className="flex-1 px-4 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold transition-all shadow-[0_0_20px_rgba(37,99,235,0.2)] disabled:opacity-80 flex items-center justify-center gap-2">
               {isGenerating && <Loader2 className="w-4 h-4 animate-spin" />}
               {isGenerating ? 'Generating...' : 'Generate'}
             </button>
          </div>
        </form>
      </div>
    </div>
  );
};
