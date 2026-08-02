import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { TrendingUp, TrendingDown, X, BellOff, Bell, ShieldAlert, Target, Zap, Activity } from 'lucide-react';

export interface TradingAlert {
  id: string;
  type: 'BUY_SIGNAL' | 'SELL_SIGNAL' | 'MOMENTUM_SPIKE' | 'VOLUME_EXPANSION';
  asset: string; // e.g. 'ETH/USD'
  price: number;
  changePct: number;
  confidence: number; // e.g. 94.5%
  metricLabel: string; // e.g. 'RSI Superposition'
  metricValue: string; // e.g. '1.842 VQE'
  stopLoss?: number;
  takeProfit?: number;
  timestamp: string;
  detail: string;
}

interface TradeCommandOverlayProps {
  alert: TradingAlert | null;
  onClose: () => void;
  isMuted: boolean;
  onToggleMute: () => void;
}

export function TradingAlertToast({ alert, onClose, isMuted, onToggleMute }: TradeCommandOverlayProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [progress, setProgress] = useState(100);

  useEffect(() => {
    if (!alert || isMuted) return;

    setProgress(100);
    const duration = 9000; // 9 seconds
    const intervalTime = 100;
    const step = (intervalTime / duration) * 100;

    const timer = setInterval(() => {
      if (isHovered) return;

      setProgress((prev) => {
        if (prev <= 0) {
          clearInterval(timer);
          onClose();
          return 0;
        }
        return prev - step;
      });
    }, intervalTime);

    return () => clearInterval(timer);
  }, [alert, isMuted, isHovered, onClose]);

  if (!alert || isMuted) return null;

  const isBuy = alert.type === 'BUY_SIGNAL' || alert.type === 'MOMENTUM_SPIKE';
  const decisionText = alert.type === 'BUY_SIGNAL' 
    ? 'STRONG BUY COMMAND' 
    : alert.type === 'SELL_SIGNAL' 
    ? 'STRONG SELL COMMAND' 
    : alert.type === 'MOMENTUM_SPIKE' 
    ? 'ACCELERATION BUY' 
    : 'VOLUME EXPANSION BUY';

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 25, scale: 0.92 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 20, scale: 0.95 }}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 w-80 sm:w-96 bg-[#080514]/95 backdrop-blur-2xl border border-purple-500/40 rounded-2xl p-4 shadow-[0_20px_50px_rgba(0,0,0,0.9)] font-mono text-white flex flex-col gap-3 overflow-hidden select-none"
      >
        {/* Trade Command Header */}
        <div className="flex justify-between items-center border-b border-purple-900/40 pb-2.5">
          <div className="flex items-center gap-2">
            <span className={`px-2.5 py-1 rounded-md text-[9px] font-extrabold tracking-wider border flex items-center gap-1.5 ${
              isBuy 
                ? 'bg-emerald-950/80 border-emerald-500/80 text-emerald-300 shadow-[0_0_12px_rgba(16,185,129,0.3)]' 
                : 'bg-red-950/80 border-red-500/80 text-red-300 shadow-[0_0_12px_rgba(239,68,68,0.3)]'
            }`}>
              {isBuy ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
              {decisionText}
            </span>
            <span className="text-xs font-black text-amber-300 tracking-wider">{alert.asset}</span>
          </div>

          <div className="flex items-center gap-1.5 text-gray-400">
            <span className="text-[9px] font-medium">{alert.timestamp}</span>
            <button
              onClick={onToggleMute}
              title={isMuted ? 'Unmute Trade Commands' : 'Mute Trade Commands'}
              className="p-1 hover:bg-purple-900/50 rounded-lg text-gray-400 hover:text-white transition-colors"
            >
              <BellOff className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={onClose}
              title="Dismiss Trade Overlay"
              className="p-1 hover:bg-purple-900/50 rounded-lg text-gray-400 hover:text-white transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Decision & Entry Price Display */}
        <div className="grid grid-cols-2 gap-3 items-center bg-purple-950/20 border border-purple-800/30 rounded-xl p-3">
          <div>
            <span className="text-[8px] text-gray-400 tracking-wider block">ENTRY PRICE</span>
            <span className="text-lg font-bold text-white tracking-tight">${alert.price.toFixed(2)}</span>
          </div>

          <div className="text-right">
            <span className="text-[8px] text-gray-400 tracking-wider block">{alert.metricLabel}</span>
            <span className="text-xs font-bold text-cyan-300">{alert.metricValue}</span>
          </div>
        </div>

        {/* Confidence Score Meter & Targets */}
        <div className="flex flex-col gap-1.5">
          <div className="flex justify-between items-center text-[9px] font-bold">
            <span className="text-gray-400 flex items-center gap-1">
              <Zap className="w-3 h-3 text-amber-400" />
              CONFIDENCE SCORE
            </span>
            <span className={isBuy ? 'text-emerald-400 font-extrabold' : 'text-red-400 font-extrabold'}>
              {alert.confidence.toFixed(1)}%
            </span>
          </div>

          {/* Confidence Progress Bar */}
          <div className="w-full bg-gray-900 h-2 rounded-full overflow-hidden p-0.5 border border-purple-900/40">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                isBuy
                  ? 'bg-gradient-to-r from-emerald-600 via-emerald-400 to-cyan-300 shadow-[0_0_8px_rgba(52,211,153,0.8)]'
                  : 'bg-gradient-to-r from-red-600 via-red-400 to-amber-300 shadow-[0_0_8px_rgba(239,68,68,0.8)]'
              }`}
              style={{ width: `${alert.confidence}%` }}
            />
          </div>
        </div>

        {/* Stop Loss & Take Profit Targets if available */}
        {alert.stopLoss && alert.takeProfit && (
          <div className="grid grid-cols-2 gap-2 text-[9px] bg-black/40 border border-purple-900/30 p-2 rounded-lg">
            <div className="flex items-center gap-1.5">
              <ShieldAlert className="w-3 h-3 text-red-400 shrink-0" />
              <div>
                <span className="text-[7px] text-gray-400 block">STOP-LOSS</span>
                <span className="text-red-400 font-bold">${alert.stopLoss.toFixed(2)}</span>
              </div>
            </div>

            <div className="flex items-center gap-1.5 justify-end text-right">
              <div>
                <span className="text-[7px] text-gray-400 block">TAKE-PROFIT</span>
                <span className="text-emerald-400 font-bold">${alert.takeProfit.toFixed(2)}</span>
              </div>
              <Target className="w-3 h-3 text-emerald-400 shrink-0" />
            </div>
          </div>
        )}

        {/* Action Detail note */}
        <p className="text-[8.5px] text-gray-300 leading-snug">
          {alert.detail}
        </p>

        {/* Countdown timer progress bar */}
        <div className="w-full bg-gray-950 h-1 rounded-full overflow-hidden mt-0.5">
          <div
            className="bg-gradient-to-r from-purple-500 via-indigo-400 to-emerald-400 h-full transition-all duration-100 ease-linear"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="flex justify-between items-center text-[7px] text-gray-500 font-semibold">
          <span>{isHovered ? '⏸ PAUSED ON HOVER' : '⏱ AUTO-DISMISS IN 9s'}</span>
          <span>TRADE COMMAND OVERLAY</span>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
