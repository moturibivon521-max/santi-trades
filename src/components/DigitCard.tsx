import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

interface DigitCardProps {
  digit: number;
  count: number;
  percentage: number;
  isTarget?: boolean;
}

export const DigitCard: React.FC<DigitCardProps> = ({ digit, count, percentage, isTarget }) => {
  return (
    <motion.div
      layout
      className={cn(
        "glass-card p-4 flex flex-col items-center justify-center gap-1 transition-all duration-300",
        isTarget ? "border-brand-green bg-brand-green/10 shadow-[0_0_15px_rgba(0,255,0,0.1)]" : "hover:bg-white/5"
      )}
    >
      <span className={cn(
        "text-2xl font-bold font-mono",
        isTarget ? "text-brand-green" : "text-white/90"
      )}>
        {digit}
      </span>
      <div className="flex flex-col items-center gap-0.5">
        <span className="text-[10px] text-white/50 uppercase font-medium tracking-wider">
          {count}x
        </span>
        <span className={cn(
          "text-xs font-mono font-bold",
          percentage > 15 ? "text-brand-green" : "text-white/70"
        )}>
          {percentage.toFixed(1)}%
        </span>
      </div>
      
      {isTarget && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="absolute -top-1 -right-1 w-2 h-2 bg-brand-green rounded-full shadow-[0_0_8px_#00FF00]"
        />
      )}
    </motion.div>
  );
};
