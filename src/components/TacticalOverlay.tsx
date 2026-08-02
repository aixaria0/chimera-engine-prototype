import React from 'react';
import { Zap, TrendingUp, TrendingDown, Target, ShieldAlert, ArrowUpRight, ArrowDownRight, Activity } from 'lucide-react';

interface TacticalOverlayProps {
  currentPrice: number;
  confidence: number; // e.g. 94.2
  type: 'BUY' | 'SELL';
  targetPrice: number;
  stopLoss: number;
  decoherenceRate: number; // e.g. 0.08
  vqeLoad: number; // e.g. 84.5
  onExecuteTrade?: (type: 'BUY' | 'SELL') => void;
}

export function TacticalOverlay({
  currentPrice,
  confidence,
  type,
  targetPrice,
  stopLoss,
  decoherenceRate,
  vqeLoad,
  onExecuteTrade
}: TacticalOverlayProps) {
  const isBuy = type === 'BUY';
  const riskReward = Math.abs((targetPrice - currentPrice) / (currentPrice - stopLoss)).toFixed(2);

  return (
    <div className="bg-black/85 backdrop-blur-md border border-purple-500/50 rounded-xl p-3.5 shadow-[0_0_30px_rgba(168,85,247,0.25)] flex flex-col gap-2.5 w-full max-w-md font-mono text-white select-none">
      {/* Header Signal Indicator */}
      <div className="flex justify-between items-center border-b border-purple-900/40 pb-2">
        <div className="flex items-center gap-2">
          <div className={`p-1.5 rounded-lg border flex items-center justify-center ${
            isBuy 
              ? 'bg-emerald-950 border-emerald-500/80 text-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.4)]'
              : 'bg-red-950 border-red-500/80 text-red-400 shadow-[0_0_12px_rgba(239,68,68,0.4)]'
          }`}>
            {isBuy ? <ArrowUpRight className="w-4 h-4 animate-bounce" /> : <ArrowDownRight className="w-4 h-4 animate-bounce" />}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className={`text-xs font-black tracking-widest px-2 py-0.5 rounded border ${
                isBuy
                  ? 'bg-emerald-900/80 border-emerald-400 text-emerald-300'
                  : 'bg-red-900/80 border-red-400 text-red-300'
              }`}>
                {isBuy ? '🟢 TACTICAL BUY SIGNAL' : '🔴 TACTICAL SELL SIGNAL'}
              </span>
              <span className="text-[9px] bg-purple-950 border border-purple-500/80 text-purple-200 px-1.5 py-0.5 rounded font-bold">
                {confidence.toFixed(1)}% CONFIDENCE
              </span>
            </div>
            <p className="text-[8px] text-gray-400 mt-0.5">
              65%+ ALGORITHMIC CONFIDENCE THRESHOLD EXCEEDED
            </p>
          </div>
        </div>

        <Zap className="w-4 h-4 text-amber-400 animate-pulse shrink-0" />
      </div>

      {/* Entry / Target / Stop Loss Grid */}
      <div className="grid grid-cols-3 gap-2 text-center text-[9px] bg-black/60 p-2 rounded-lg border border-purple-900/30">
        <div>
          <span className="text-gray-400 block text-[8px]">ENTRY PRICE</span>
          <span className="text-white font-bold text-xs">${currentPrice.toFixed(2)}</span>
        </div>
        <div>
          <span className="text-emerald-400 block text-[8px]">TARGET (P90)</span>
          <span className="text-emerald-300 font-bold text-xs">${targetPrice.toFixed(2)}</span>
        </div>
        <div>
          <span className="text-red-400 block text-[8px]">STOP LOSS (P10)</span>
          <span className="text-red-300 font-bold text-xs">${stopLoss.toFixed(2)}</span>
        </div>
      </div>

      {/* Quantum Forensics Parameters */}
      <div className="flex justify-between items-center text-[8px] text-gray-400 border-t border-purple-900/30 pt-1.5">
        <span className="flex items-center gap-1 text-purple-300">
          <Activity className="w-3 h-3 text-purple-400" />
          DECOHERENCE: <b className="text-white">{(decoherenceRate * 100).toFixed(1)}%/s</b>
        </span>
        <span className="text-sky-300">
          VQE LOAD: <b className="text-white">{vqeLoad.toFixed(1)}%</b>
        </span>
        <span className="text-amber-300">
          R/R RATIO: <b className="text-white">1:{riskReward}</b>
        </span>
      </div>

      {/* Action Execution Button */}
      {onExecuteTrade && (
        <button
          onClick={() => {
            if (navigator.vibrate) navigator.vibrate([120, 60, 120]);
            onExecuteTrade(type);
          }}
          className={`w-full py-2 rounded-lg font-bold text-xs transition-all flex items-center justify-center gap-2 shadow-lg ${
            isBuy
              ? 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-[0_0_15px_rgba(16,185,129,0.4)]'
              : 'bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white shadow-[0_0_15px_rgba(239,68,68,0.4)]'
          }`}
        >
          {isBuy ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
          <span>EXECUTE {type} ORDER WITH QUANTUM SHIELD</span>
        </button>
      )}
    </div>
  );
}
