import React, { useState } from 'react';
import { Target, Zap, Settings2 } from 'lucide-react';
import { cn } from '../lib/utils';

interface TradingPanelProps {
  onOpenSettings: () => void;
}

export const TradingPanel: React.FC<TradingPanelProps> = ({ onOpenSettings }) => {
  const [tab, setTab] = useState<'manual' | 'auto'>('manual');
  const [stake, setStake] = useState('5');

  return (
    <div className="glass-card overflow-hidden">
      {/* Tabs */}
      <div className="bg-white/5 flex border-bottom border-white/10">
        <button
          onClick={() => setTab('manual')}
          className={cn(
            "flex-1 py-3 text-xs font-bold uppercase tracking-widest transition-all",
            tab === 'manual' ? "bg-bg-dark text-white border-b-2 border-brand-green" : "text-white/40 hover:bg-white/5"
          )}
        >
          Manual Trading
        </button>
        <button
          onClick={() => setTab('auto')}
          className={cn(
            "flex-1 py-3 text-xs font-bold uppercase tracking-widest transition-all",
            tab === 'auto' ? "bg-bg-dark text-white border-b-2 border-brand-green" : "text-white/40 hover:bg-white/5"
          )}
        >
          Auto Trading
        </button>
      </div>

      <div className="p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-blue-500/10 rounded border border-blue-500/20">
             <Target className="w-4 h-4 text-blue-400" />
          </div>
          <h3 className="font-bold text-sm">Manual Trading</h3>
        </div>

        <div className="space-y-4">
          <div>
            <label className="text-[10px] text-white/40 font-bold uppercase tracking-widest mb-1.5 block">
              Stake Amount (USD)
            </label>
            <input
              type="number"
              value={stake}
              onChange={(e) => setStake(e.target.value)}
              className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-3 text-sm font-mono focus:outline-none focus:border-brand-green/50 transition-colors"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
             <button className="flex flex-col items-center gap-1 py-4 glass-card hover:bg-white/5 transition-colors border-white/5">
                <span className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Type</span>
                <span className="text-sm font-bold">Matches</span>
             </button>
             <button className="flex flex-col items-center gap-1 py-4 glass-card hover:bg-white/5 transition-colors border-white/5">
                <span className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Duration</span>
                <span className="text-sm font-bold">1 Tick</span>
             </button>
          </div>

          <button className="w-full bg-brand-green text-black font-black uppercase tracking-widest py-4 rounded-xl shadow-[0_0_20px_rgba(0,255,0,0.2)] hover:shadow-[0_0_30px_rgba(0,255,0,0.3)] transition-all active:scale-[0.98] mt-4 flex items-center justify-center gap-2">
            <Zap className="w-5 h-5 fill-current" />
            Place Trade
          </button>
          
          <div className="flex items-center justify-center gap-4 pt-4 opacity-40">
             <button 
              onClick={onOpenSettings}
              className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest hover:text-white transition-colors"
             >
                <Settings2 className="w-3 h-3" />
                Advanced Settings
             </button>
          </div>
        </div>
      </div>
    </div>
  );
};

