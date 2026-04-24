import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Check, Monitor, Zap, Globe, Sliders } from 'lucide-react';
import { cn } from '../lib/utils';

export interface AppSettings {
  symbol: string;
  sensitivity: number;
  theme: 'dark' | 'oled' | 'cyber';
}

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: AppSettings;
  onUpdate: (settings: AppSettings) => void;
}

const SYMBOLS = [
  { id: 'R_10', name: 'Vol 10' },
  { id: 'R_25', name: 'Vol 25' },
  { id: 'R_50', name: 'Vol 50' },
  { id: 'R_75', name: 'Vol 75' },
  { id: 'R_100', name: 'Vol 100' },
  { id: '1HZ10V', name: 'Vol 10 (1s)' },
  { id: '1HZ25V', name: 'Vol 25 (1s)' },
  { id: '1HZ50V', name: 'Vol 50 (1s)' },
  { id: '1HZ75V', name: 'Vol 75 (1s)' },
  { id: '1HZ100V', name: 'Vol 100 (1s)' },
];

const THEMES = [
  { id: 'dark', name: 'Default Dark' },
  { id: 'oled', name: 'OLED Black' },
  { id: 'cyber', name: 'Cyber Neon' },
];

export const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose, settings, onUpdate }) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[100]"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="fixed inset-x-4 top-20 max-w-sm mx-auto glass-card z-[101] overflow-hidden shadow-2xl border-white/20"
          >
            <div className="flex items-center justify-between p-4 border-b border-white/10 bg-white/5">
              <div className="flex items-center gap-2">
                <Sliders className="w-4 h-4 text-brand-green" />
                <h3 className="text-xs font-black uppercase tracking-[0.2em]">Advanced Settings</h3>
              </div>
              <button onClick={onClose} className="p-1 hover:bg-white/10 rounded-full transition-colors">
                <X className="w-5 h-5 text-white/40" />
              </button>
            </div>

            <div className="p-6 space-y-8">
              {/* Market Selection */}
              <section>
                <label className="flex items-center gap-2 text-[10px] text-white/40 font-bold uppercase tracking-widest mb-3">
                  <Globe className="w-3 h-3" />
                  Market Symbol
                </label>
                <div className="grid grid-cols-2 gap-2 max-h-[240px] overflow-y-auto pr-2 custom-scrollbar">
                  {SYMBOLS.map((s) => (
                    <button
                      key={s.id}
                      onClick={() => onUpdate({ ...settings, symbol: s.id })}
                      className={cn(
                        "py-3 px-2 rounded-lg border text-[9px] font-black uppercase transition-all text-center",
                        settings.symbol === s.id 
                          ? "bg-brand-green/20 border-brand-green text-brand-green shadow-[0_0_10px_rgba(0,255,0,0.1)]"
                          : "bg-white/5 border-white/5 text-white/40 hover:bg-white/10"
                      )}
                    >
                      {s.name}
                    </button>
                  ))}
                </div>
              </section>

              {/* AI Sensitivity */}
              <section>
                <div className="flex items-center justify-between mb-3">
                  <label className="flex items-center gap-2 text-[10px] text-white/40 font-bold uppercase tracking-widest">
                    <Zap className="w-3 h-3" />
                    AI Sensitivity
                  </label>
                  <span className="text-xs font-mono font-bold text-brand-green">{settings.sensitivity}%+</span>
                </div>
                <input
                  type="range"
                  min="50"
                  max="95"
                  step="5"
                  value={settings.sensitivity}
                  onChange={(e) => onUpdate({ ...settings, sensitivity: parseInt(e.target.value) })}
                  className="w-full accent-brand-green"
                />
                <p className="text-[9px] text-white/30 mt-2 italic">Minimum confidence threshold for trade alerts</p>
              </section>

              {/* UI Theme */}
              <section>
                <label className="flex items-center gap-2 text-[10px] text-white/40 font-bold uppercase tracking-widest mb-3">
                  <Monitor className="w-3 h-3" />
                  UI Theme
                </label>
                <div className="flex flex-col gap-2">
                  {THEMES.map((t) => (
                    <button
                      key={t.id}
                      onClick={() => onUpdate({ ...settings, theme: t.id as any })}
                      className={cn(
                        "flex items-center justify-between p-3 rounded-lg border transition-all",
                        settings.theme === t.id 
                          ? "bg-white/10 border-white/20 text-white" 
                          : "bg-white/5 border-transparent text-white/40 opacity-60"
                      )}
                    >
                      <span className="text-xs font-bold">{t.name}</span>
                      {settings.theme === t.id && <Check className="w-4 h-4 text-brand-green" />}
                    </button>
                  ))}
                </div>
              </section>
            </div>

            <div className="p-4 bg-white/5 border-t border-white/10">
              <button
                onClick={onClose}
                className="w-full py-3 bg-white text-black font-black uppercase tracking-widest text-[10px] rounded-lg hover:bg-brand-green transition-colors"
              >
                Apply Changes
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
