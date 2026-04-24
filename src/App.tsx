/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Activity, ShieldCheck, History, Menu, User, ChevronDown, Zap } from 'lucide-react';
import { derivClient, Tick } from './lib/deriv';
import { getDigitPrediction, AIPrediction } from './lib/gemini';
import { DigitCard } from './components/DigitCard';
import { AIPredictionCard } from './components/AIPredictionCard';
import { TradingPanel } from './components/TradingPanel';
import { SettingsModal, AppSettings } from './components/SettingsModal';
import { cn } from './lib/utils';

export default function App() {
  const [ticks, setTicks] = useState<Tick[]>([]);
  const [prediction, setPrediction] = useState<AIPrediction | null>(null);
  const [isPredicting, setIsPredicting] = useState(false);
  const [connected, setConnected] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [settings, setSettings] = useState<AppSettings>({
    symbol: 'R_100',
    sensitivity: 80,
    theme: 'dark'
  });

  // Handle symbol changes
  useEffect(() => {
    derivClient.setSymbol(settings.symbol);
    setTicks([]); // Clear ticks on symbol change
  }, [settings.symbol]);

  // Initial connection
  useEffect(() => {
    derivClient.connect();
    setConnected(true);

    const unsubscribe = derivClient.onTick((tick) => {
      setTicks(prev => {
        const newTicks = [tick, ...prev].slice(0, 100);
        return newTicks;
      });
    });

    return () => {
      unsubscribe();
    };
  }, []);

  // Calculate statistics
  const stats = useMemo(() => {
    const counts = new Array(10).fill(0);
    const recent = ticks.slice(0, 50);
    recent.forEach(t => counts[t.lastDigit]++);
    
    return counts.map((count, digit) => ({
      digit,
      count,
      percentage: recent.length > 0 ? (count / recent.length) * 100 : 0
    }));
  }, [ticks]);

  // Trigger AI prediction logic
  useEffect(() => {
    const shouldPredict = 
      ticks.length >= 10 && 
      !isPredicting && 
      (!prediction || ticks.length % 10 === 0);

    if (shouldPredict) {
      updateAIAnalysis();
    }
  }, [ticks.length]);

  const updateAIAnalysis = useCallback(async () => {
    setIsPredicting(true);
    const lastDigits = ticks.slice(0, 50).map(t => t.lastDigit);
    const result = await getDigitPrediction(lastDigits, stats);
    
    // Only show if it meets sensitivity threshold
    if (result.confidence >= settings.sensitivity) {
      setPrediction(result);
    } else {
      setPrediction(prev => prev); // Keep prev or null? Usually better to keep prev until a new better one comes
    }
    setIsPredicting(false);
  }, [ticks, stats, settings.sensitivity]);

  const themeClasses = {
    dark: 'bg-bg-dark',
    oled: 'bg-black',
    cyber: 'bg-[#050505] shadow-[inset_0_0_100px_rgba(0,255,0,0.05)]'
  };

  return (
    <div className={cn(
      "min-h-screen transition-colors duration-1000",
      themeClasses[settings.theme]
    )}>
      <div className="max-w-md mx-auto flex flex-col pt-4 pb-12 px-4 gap-6">
        {/* Top Navigation Bar */}
        <header className="flex items-center justify-between px-2">
          <div className="flex items-center gap-2">
            <div className={cn(
              "w-8 h-8 rounded-lg flex items-center justify-center p-1.5 shadow-lg shadow-brand-red/20",
              settings.theme === 'cyber' ? "bg-cyan-500 shadow-cyan-500/40" : "bg-brand-red"
            )}>
              <Activity className="w-full h-full text-white" />
            </div>
            <div>
              <h1 className="text-xs font-black uppercase tracking-widest leading-none">Deriv Analyzer</h1>
              <p className="text-[9px] text-white/40 font-bold tracking-tight">Digits Tracing v1.0</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button className="p-2 glass-card border-none bg-white/5">
              <History className="w-4 h-4 text-white/60" />
            </button>
            <div className="flex items-center gap-2 bg-white/5 border border-white/10 px-3 py-1.5 rounded-full scale-90">
               <div className="w-6 h-6 bg-brand-green/20 rounded-full flex items-center justify-center text-[10px] text-brand-green font-bold">
                 <User className="w-3 h-3" />
               </div>
               <ChevronDown className="w-3 h-3 text-white/40" />
            </div>
            <button className="p-2">
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </header>

        {/* AI Prediction Area */}
        <AIPredictionCard 
          prediction={prediction} 
          isLoading={isPredicting} 
          onClear={() => setPrediction(null)} 
        />

        {/* Main Stats Grid */}
        <div className="grid grid-cols-5 gap-2">
          {stats.map((s) => (
            <DigitCard 
              key={s.digit} 
              digit={s.digit} 
              count={s.count} 
              percentage={s.percentage}
              isTarget={prediction?.targetDigit === s.digit}
            />
          ))}
        </div>

        {/* Recent Digits Feed */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between px-1">
            <span className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Live Digit Tracing</span>
            <span className="text-[10px] font-mono text-brand-green">Real-time</span>
          </div>
          <div className="flex gap-2 overflow-hidden glass-card p-3 border-white/5">
            {ticks.slice(0, 10).map((t, i) => {
              const isAiTarget = prediction?.targetDigit === t.lastDigit;
              return (
                <motion.div
                  key={t.uid}
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ 
                    scale: 1, 
                    opacity: 1,
                    boxShadow: isAiTarget ? [
                      '0 0 0px rgba(0,255,0,0)',
                      '0 0 8px rgba(0,255,0,0.2)',
                      '0 0 0px rgba(0,255,0,0)'
                    ] : 'none'
                  }}
                  transition={{
                    boxShadow: {
                      repeat: Infinity,
                      duration: 2
                    }
                  }}
                  className={cn(
                    "w-8 h-8 shrink-0 rounded flex items-center justify-center font-mono font-bold text-sm border transition-all duration-500",
                    i === 0 
                      ? "bg-brand-green/20 border-brand-green text-brand-green" 
                      : "bg-white/5 border-white/10 text-white/60",
                    isAiTarget && "border-brand-green/40 bg-brand-green/5"
                  )}
                >
                  {t.lastDigit}
                </motion.div>
              );
            })}
            {ticks.length === 0 && <div className="text-[10px] text-white/20 italic p-1">Receiving feed...</div>}
          </div>
        </div>

        {/* Trading Panel */}
        <TradingPanel onOpenSettings={() => setIsSettingsOpen(true)} />

        {/* Connection Indicator Floating UI */}
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2 bg-black/80 backdrop-blur-xl border border-white/10 px-4 py-2 rounded-full z-50">
          <div className={cn(
            "w-1.5 h-1.5 rounded-full animate-pulse",
            connected ? "bg-brand-green shadow-[0_0_8px_#00FF00]" : "bg-brand-red"
          )} />
          <span className="text-[10px] font-bold tracking-widest uppercase text-white/60">
            {connected ? `Live Data Feed (${settings.symbol})` : 'Connecting...'}
          </span>
        </div>

        <SettingsModal 
          isOpen={isSettingsOpen} 
          onClose={() => setIsSettingsOpen(false)}
          settings={settings}
          onUpdate={setSettings}
        />
        
        {/* Background Glow */}
        <div className={cn(
          "fixed top-0 left-0 w-full h-[50vh] transition-opacity duration-1000 bg-gradient-to-b from-brand-red/5 to-transparent pointer-events-none -z-10",
          settings.theme === 'cyber' && "from-cyan-500/10"
        )} />
      </div>
    </div>
  );
}


