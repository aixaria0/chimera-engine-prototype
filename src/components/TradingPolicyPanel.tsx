import React, { useState } from 'react';
import { Sliders, ShieldAlert, Check, RefreshCw, Zap } from 'lucide-react';

export function TradingPolicyPanel() {
  const [maxSlippage, setMaxSlippage] = useState<number>(0.5); // %
  const [stopLossPct, setStopLossPct] = useState<number>(3.0); // %
  const [decoherenceTrigger, setDecoherenceTrigger] = useState<number>(0.15); // %/sec
  const [minConfidence, setMinConfidence] = useState<number>(65); // %
  const [autoExecute, setAutoExecute] = useState<boolean>(true);
  const [isSaved, setIsSaved] = useState<boolean>(false);

  const handleSavePolicy = () => {
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
  };

  return (
    <div className="glass rounded-xl p-4 border border-purple-900/40 flex flex-col gap-3.5 shadow-xl w-full font-mono text-white">
      {/* Header */}
      <div className="flex justify-between items-center border-b border-purple-900/40 pb-2.5">
        <div className="flex items-center gap-2">
          <Sliders className="w-4 h-4 text-purple-400 animate-pulse" />
          <div>
            <h3 className="text-xs font-bold tracking-widest text-white">
              AUTOMATED TRADING POLICY & RISK CONTROLS
            </h3>
            <p className="text-[9px] text-gray-400">
              GRANULAR SIGNAL EXECUTION, SLIPPAGE, & DECOHERENCE LIQUIDATION RULES
            </p>
          </div>
        </div>

        <button
          onClick={handleSavePolicy}
          className={`px-3 py-1.5 rounded-lg text-[9px] font-bold transition-all shadow flex items-center gap-1.5 ${
            isSaved
              ? 'bg-emerald-600 text-white'
              : 'bg-purple-600 hover:bg-purple-500 text-white'
          }`}
        >
          {isSaved ? <Check className="w-3 h-3" /> : <Zap className="w-3 h-3" />}
          <span>{isSaved ? 'POLICY APPLIED' : 'SAVE POLICY'}</span>
        </button>
      </div>

      {/* Control Sliders & Rules */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-[9px]">
        
        {/* Slippage Tolerance */}
        <div className="bg-black/50 border border-purple-900/30 p-3 rounded-lg flex flex-col gap-1.5">
          <div className="flex justify-between items-center">
            <span className="text-gray-300 font-bold">MAX SLIPPAGE TOLERANCE</span>
            <span className="text-emerald-400 font-bold">{maxSlippage}%</span>
          </div>
          <input
            type="range"
            min="0.1"
            max="3.0"
            step="0.1"
            value={maxSlippage}
            onChange={(e) => setMaxSlippage(parseFloat(e.target.value))}
            className="accent-purple-500 w-full cursor-pointer h-1.5 bg-gray-800 rounded-lg"
          />
          <span className="text-[8px] text-gray-400">Rejects orders exceeding max allowed price shift</span>
        </div>

        {/* Default Stop-Loss */}
        <div className="bg-black/50 border border-purple-900/30 p-3 rounded-lg flex flex-col gap-1.5">
          <div className="flex justify-between items-center">
            <span className="text-gray-300 font-bold">DEFAULT STOP-LOSS (P10)</span>
            <span className="text-red-400 font-bold">{stopLossPct}%</span>
          </div>
          <input
            type="range"
            min="1.0"
            max="10.0"
            step="0.5"
            value={stopLossPct}
            onChange={(e) => setStopLossPct(parseFloat(e.target.value))}
            className="accent-red-500 w-full cursor-pointer h-1.5 bg-gray-800 rounded-lg"
          />
          <span className="text-[8px] text-gray-400">Automated downside risk protection horizon</span>
        </div>

        {/* Decoherence Auto-Liquidate Trigger */}
        <div className="bg-black/50 border border-purple-900/30 p-3 rounded-lg flex flex-col gap-1.5">
          <div className="flex justify-between items-center">
            <span className="text-gray-300 font-bold">DECOHERENCE AUTO-LIQUIDATION</span>
            <span className="text-amber-300 font-bold">{decoherenceTrigger}%/s</span>
          </div>
          <input
            type="range"
            min="0.05"
            max="0.30"
            step="0.01"
            value={decoherenceTrigger}
            onChange={(e) => setDecoherenceTrigger(parseFloat(e.target.value))}
            className="accent-amber-500 w-full cursor-pointer h-1.5 bg-gray-800 rounded-lg"
          />
          <span className="text-[8px] text-gray-400">Forces position closure if quantum state collapses</span>
        </div>

        {/* Min Confidence Threshold */}
        <div className="bg-black/50 border border-purple-900/30 p-3 rounded-lg flex flex-col gap-1.5">
          <div className="flex justify-between items-center">
            <span className="text-gray-300 font-bold">MIN SIGNAL CONFIDENCE</span>
            <span className="text-purple-300 font-bold">{minConfidence}%</span>
          </div>
          <input
            type="range"
            min="50"
            max="95"
            step="1"
            value={minConfidence}
            onChange={(e) => setMinConfidence(parseInt(e.target.value))}
            className="accent-purple-500 w-full cursor-pointer h-1.5 bg-gray-800 rounded-lg"
          />
          <span className="text-[8px] text-gray-400">Default requirement: &gt;= 65% Confidence</span>
        </div>

      </div>

      {/* Auto-execution Toggle & Smart Liquidation Toggle */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="flex justify-between items-center bg-purple-950/40 border border-purple-500/40 p-2.5 rounded-lg text-[9px]">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-emerald-400" />
            <div>
              <span className="font-bold text-white block">AUTONOMOUS QUANTUM EXECUTION</span>
              <span className="text-[8px] text-gray-400">Routes verified 65%+ confidence signals to mempool</span>
            </div>
          </div>

          <button
            onClick={() => setAutoExecute(!autoExecute)}
            className={`px-3 py-1 rounded font-bold transition-all border ${
              autoExecute
                ? 'bg-emerald-950 border-emerald-500 text-emerald-300'
                : 'bg-gray-900 border-gray-700 text-gray-400'
            }`}
          >
            {autoExecute ? 'ENABLED' : 'DISABLED'}
          </button>
        </div>

        {/* Smart Liquidation Toggle */}
        <div className="flex justify-between items-center bg-amber-950/30 border border-amber-500/40 p-2.5 rounded-lg text-[9px]">
          <div className="flex items-center gap-2">
            <RefreshCw className="w-4 h-4 text-amber-400 animate-spin" style={{ animationDuration: '8s' }} />
            <div>
              <span className="font-bold text-amber-300 block">SMART LIQUIDATION PROTECTION</span>
              <span className="text-[8px] text-gray-400">Triggers SELL signal if decoherence exceeds threshold</span>
            </div>
          </div>

          <button
            onClick={() => {
              if (navigator.vibrate) navigator.vibrate([100, 50, 100]);
            }}
            className="px-3 py-1 rounded font-bold transition-all border bg-emerald-950 border-emerald-500 text-emerald-300 shadow-[0_0_10px_rgba(16,185,129,0.3)]"
          >
            ACTIVE TRIGGER
          </button>
        </div>
      </div>
    </div>
  );
}
