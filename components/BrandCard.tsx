
import React from 'react';
import { BrandIdentity } from '../types';

interface BrandCardProps {
  brand: BrandIdentity;
  isSelected: boolean;
  onClick: () => void;
}

const BrandCard: React.FC<BrandCardProps> = ({ brand, isSelected, onClick }) => {
  return (
    <button
      onClick={onClick}
      className={`group w-full text-left p-4 rounded-xl border-2 transition-all flex items-start gap-4 ${
        isSelected 
        ? 'border-yellow-500 bg-yellow-500/5 ring-1 ring-yellow-500' 
        : 'border-slate-800 bg-slate-900/50 hover:border-slate-700'
      }`}
    >
      <div className="flex-1">
        <div className="flex items-center justify-between mb-1">
          <h3 className={`font-bold text-lg ${isSelected ? 'text-yellow-500' : 'text-slate-100'}`}>
            {brand.name}
          </h3>
          {isSelected && (
            <span className="bg-yellow-500 text-slate-900 text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider">
              Selected
            </span>
          )}
        </div>
        <p className="text-sm text-slate-400 line-clamp-2 mb-3">{brand.identity}</p>
        <div className="flex gap-2">
          {brand.colors.map((color, i) => (
            <div 
              key={i} 
              className="w-5 h-5 rounded-full border border-white/10 shadow-sm" 
              style={{ backgroundColor: color.hex }}
              title={`${color.name}: ${color.hex}`}
            />
          ))}
        </div>
      </div>
    </button>
  );
};

export default BrandCard;
