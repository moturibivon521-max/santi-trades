import React from 'react';
import { motion } from 'motion/react';
import { Brain, Target, AlertTriangle, TrendingUp, Zap, Activity, X, Shield, Radio, Cpu, Settings } from 'lucide-react';
import { AIPrediction } from '../lib/gemini';
import { cn } from '../lib/utils';

interface AIPredictionCardProps {
  prediction: AIPrediction | null;
  isLoading: boolean;
  onClear?: () => void;
}

const getStatusConfig = (status: string = 'STABLE') => {
  switch (status.toUpperCase()) {
    case 'CRITICAL':
      return {
        label: 'CRITICAL',
        color: 'text-brand-red',
        bg: 'bg-brand-red/10',
        border: 'border-brand-red/20',
        glow: 'shadow-[0_0_15px_rgba(255,68,68,0.3)]',
        icon: AlertTriangle,
        gradient: 'from-brand-red/10 to-transparent'
      };
    case 'ACTIVE':
      return {
        label: 'ACTIVE',
        color: 'text-brand-green',
        bg: 'bg-brand-green/10',
        border: 'border-brand-green/20',
        glow: 'shadow-[0_0_15px_rgba(0,255,0,0.2)]',
        icon: Radio,
        gradient: 'from-brand-green/10 to-transparent'
      };
    case 'STABLE':
    default:
      return {
        label: 'STABLE',
        color: 'text-blue-400',
        bg: 'bg-blue-400/10',
        border: 'border-blue-400/20',
        glow: 'shadow-[0_0_15px_rgba(96,165,250,0.2)]',
        icon: Shield,
        gradient: 'from-blue-400/10 to-transparent'
      };
  }
};

export const AIPredictionCard: React.FC<AIPredictionCardProps> = ({ prediction, isLoading, onClear }) => {
  if (isLoading && !prediction) {
    return (
      <div className="glass-card p-6 h-[320px] flex flex-col items-center justify-center gap-4 animate-pulse border-white/5">
        <div className="w-16 h-16 rounded-3xl bg-white/5 flex items-center justify-center relative">
          <Brain className="w-8 h-8 text-white/20 animate-pulse" />
          <div className="absolute inset-0 rounded-3xl border-2 border-brand-green/20 border-t-brand-green animate-spin" />
        </div>
        <div className="text-center">
          <p className="text-xs font-black uppercase tracking-widest text-white/40 mb-1">Engaging Quant Engine</p>
          <p className="text-[10px] text-white/20 font-mono">Scanning probability waves...</p>
        </div>
      </div>
    );
  }

  if (!prediction && !isLoading) {
    return (
      <div className="glass-card p-8 flex flex-col items-center justify-center gap-4 text-center border-dashed border-white/10">
        <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center border border-white/10 mb-2">
          <Brain className="w-6 h-6 text-white/20" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-white/60 mb-1">Awaiting Market Analysis</h3>
          <p className="text-[10px] text-white/30 uppercase tracking-widest font-black">Scanning Volatility Feed...</p>
        </div>
      </div>
    );
  }

  const statusConfig = getStatusConfig(prediction?.status);
  const StatusIcon = statusConfig.icon;
  const isCritical = prediction?.status === 'CRITICAL';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "glass-card overflow-hidden relative transition-all duration-500",
        statusConfig.border
      )}
    >
      {/* Dynamic Background Glow */}
      <div className={cn(
        "absolute inset-0 bg-gradient-to-b opacity-10 pointer-events-none transition-all duration-1000",
        statusConfig.gradient
      )} />

      <div className="p-6 relative z-10">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-purple-500/10 rounded-lg border border-purple-500/20">
              <Brain className="w-4 h-4 text-purple-400" />
            </div>
            <span className="font-bold text-xs uppercase tracking-widest text-white/80">Trend Intel</span>
          </div>
          
          <div className="flex items-center gap-3">
            {prediction && !isLoading && onClear && (
              <button 
                onClick={onClear}
                className="p-1.5 px-3 hover:bg-white/10 rounded-xl transition-all border border-white/5 group flex items-center gap-2"
                title="Clear Prediction"
              >
                <X className="w-3.5 h-3.5 text-white/40 group-hover:text-brand-red transition-colors" />
                <span className="text-[9px] font-black uppercase tracking-widest text-white/40 group-hover:text-white/70">Reset</span>
              </button>
            )}

            <div className={cn(
              "flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[9px] font-black uppercase tracking-widest transition-all duration-500",
              statusConfig.bg,
              statusConfig.color,
              statusConfig.border,
              statusConfig.glow
            )}>
              <StatusIcon className="w-3 h-3" />
              <span>{statusConfig.label}</span>
              <div className={cn(
                "w-1.5 h-1.5 rounded-full animate-pulse ml-0.5",
                statusConfig.color.replace('text-', 'bg-')
              )} />
            </div>
          </div>
        </div>

        {/* Market Indicators */}
        <div className="grid grid-cols-3 gap-2 mb-4">
          {[
            { label: 'Volatility', value: prediction.indicators.volatility, color: prediction.indicators.volatility === 'HIGH' ? 'text-brand-red' : prediction.indicators.volatility === 'LOW' ? 'text-brand-green' : 'text-white' },
            { label: 'Momentum', value: prediction.indicators.momentum, color: prediction.indicators.momentum === 'STRONG' ? 'text-blue-400' : 'text-white/70' },
            { label: 'Pattern', value: prediction.indicators.patternName, color: 'text-purple-400' }
          ].map((stat, i) => (stat.value && (
            <div key={i} className="bg-white/5 rounded-xl p-2 border border-white/5 flex flex-col items-center group/stat hover:bg-white/10 transition-colors">
               <span className="text-[8px] text-white/30 font-bold uppercase tracking-tighter mb-0.5 group-hover/stat:text-white/50 transition-colors">{stat.label}</span>
               <span className={cn(
                 "text-[10px] font-black truncate w-full text-center",
                 stat.color
               )}>{stat.value}</span>
            </div>
          )))}
        </div>

        <div className="mb-6 px-1">
          <p className="text-xs text-brand-green/80 font-bold leading-relaxed">
            <span className="text-white/20 mr-1.5 font-black uppercase text-[10px] tracking-widest">Analysis:</span>
            {prediction.analysisSummary}
          </p>
        </div>

        {/* Target Digit Display */}
        <div className="flex items-center justify-between mb-6 group bg-black/40 p-5 rounded-3xl border border-white/5 hover:border-white/10 transition-all">
          <div className="flex items-center gap-5">
            <div className={cn(
              "p-4 rounded-2xl border transition-all duration-500",
              statusConfig.bg,
              statusConfig.border
            )}>
              <Target className={cn(
                "w-8 h-8 transition-colors duration-500",
                statusConfig.color
              )} />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="w-2 h-2 rounded-full bg-brand-green animate-ping" />
                <p className="text-[10px] text-white/40 font-black uppercase tracking-[0.2em]">High Prob Target</p>
              </div>
              <h2 className="text-4xl font-black font-mono tracking-tighter leading-none">
                {prediction.targetDigit}
              </h2>
            </div>
          </div>

          <div className="text-right">
            <div className={cn(
              "text-5xl font-black font-mono leading-none tracking-tighter transition-all duration-700",
              prediction.confidence > 80 ? statusConfig.color : "text-white"
            )}>
              {prediction.confidence}%
            </div>
            <p className="text-[9px] text-white/30 font-black uppercase tracking-widest mt-1">Confidence</p>
          </div>
        </div>

        {/* Bot configuration settings */}
        <div className="mb-6">
          <h3 className="text-[10px] text-white/30 font-black uppercase tracking-[0.2em] mb-3 flex items-center gap-2">
            <Cpu className="w-3.5 h-3.5" />
            Bot Setup Parameters
          </h3>
          <div className="grid grid-cols-3 gap-2 bg-white/5 p-3 rounded-2xl border border-white/5">
            <div className="flex flex-col gap-1">
              <span className="text-[8px] text-white/20 uppercase font-black tracking-tighter">Contract</span>
              <span className="text-[11px] font-black text-brand-green">{prediction.botSetup.contractType}</span>
            </div>
            <div className="flex flex-col gap-1 border-x border-white/5 px-2">
              <span className="text-[8px] text-white/20 uppercase font-black tracking-tighter">Duration</span>
              <span className="text-[11px] font-black text-blue-400">{prediction.botSetup.duration} Ticks</span>
            </div>
            <div className="flex flex-col gap-1 items-end">
              <span className="text-[8px] text-white/20 uppercase font-black tracking-tighter">Prediction</span>
              <span className="text-[11px] font-black text-purple-400">Digit {prediction.botSetup.lastDigit}</span>
            </div>
          </div>
          <div className="mt-2 bg-blue-500/10 border border-blue-500/20 rounded-xl p-2 flex items-center gap-2">
            <Settings className="w-3 h-3 text-blue-400" />
            <p className="text-[9px] font-bold text-blue-100/70 leading-none">
              Apply these exact settings to your bot for high-precision Match trading.
            </p>
          </div>
        </div>

        {/* Execution Details */}
        <div className="grid grid-cols-2 gap-3 mb-6">
          <div className="bg-brand-green/5 border border-brand-green/10 rounded-2xl p-4 group/box hover:bg-brand-green/10 transition-colors">
             <div className="flex items-center gap-2 mb-2">
               <div className="p-1.5 bg-brand-green/20 rounded-lg">
                 <Zap className="w-3.5 h-3.5 text-brand-green" />
               </div>
               <span className="text-[10px] font-black uppercase tracking-widest text-brand-green/80">Entry</span>
             </div>
             <p className="text-xs font-bold text-white leading-snug">{prediction.entryPointCondition}</p>
          </div>
          <div className="bg-blue-500/5 border border-blue-500/10 rounded-2xl p-4 group/box hover:bg-blue-500/10 transition-colors">
             <div className="flex items-center gap-2 mb-2">
               <div className="p-1.5 bg-blue-500/20 rounded-lg">
                 <Activity className="w-3.5 h-3.5 text-blue-400" />
               </div>
               <span className="text-[10px] font-black uppercase tracking-widest text-blue-400/80">Duration</span>
             </div>
             <p className="text-xs font-bold text-white leading-snug">{prediction.signalDuration}</p>
          </div>
        </div>

        {/* Quantitative Reasoning */}
        <div className="bg-white/5 rounded-2xl p-4 border border-white/5">
          <h3 className="text-[10px] text-white/30 font-black uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
            <TrendingUp className="w-3.5 h-3.5" />
            Quant Analytics
          </h3>
          <div className="space-y-3">
            {prediction.reasoning.map((r, i) => (
              <div key={i} className="flex gap-3 group/reason">
                <div className="w-1.5 h-1.5 rounded-full bg-brand-green/30 mt-1.5 shrink-0 group-hover/reason:bg-brand-green transition-colors" />
                <p className="text-[11px] text-white/60 leading-relaxed font-semibold">{r}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Status Meta */}
        <div className="mt-6 flex items-center justify-between border-t border-white/5 pt-6">
           <div className="flex flex-col gap-1">
             <p className="text-[10px] text-white/40 font-medium italic">
               Expiry: Upon digit {prediction.targetDigit} emergence
             </p>
             <p className="text-[9px] text-white/20 font-bold tracking-widest uppercase">
               Sys: {prediction.modelName}
             </p>
           </div>
           
           {isCritical && (
             <motion.div 
               animate={{ opacity: [0.5, 1, 0.5] }}
               transition={{ duration: 2, repeat: Infinity }}
               className="flex items-center gap-2 px-3 py-1.5 bg-brand-red/10 border border-brand-red/20 rounded-xl text-[10px] font-black text-brand-red uppercase tracking-widest"
             >
               <AlertTriangle className="w-3.5 h-3.5" />
               Alert State
             </motion.div>
           )}
        </div>
      </div>
    </motion.div>
  );
};
