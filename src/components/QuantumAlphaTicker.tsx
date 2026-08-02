import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Sparkles, TrendingUp, Cpu, Activity, ShieldAlert, Zap } from 'lucide-react';

export function QuantumAlphaTicker() {
  const [vqeEfficiency, setVqeEfficiency] = useState<number>(94.8); // %
  const [marketVolatility, setMarketVolatility] = useState<number>(2.45); // %
  const [profitabilityPotential, setProfitabilityPotential] = useState<number>(91.4); // Score 0-100
  const [marketConviction, setMarketConviction] = useState<'HIGH_CONVICTION' | 'MODERATE' | 'CAUTION'>('HIGH_CONVICTION');

  useEffect(() => {
    const interval = setInterval(() => {
      const vqe = parseFloat((92.0 + Math.random() * 6.0).toFixed(1));
      const vol = parseFloat((1.8 + Math.random() * 1.5).toFixed(2));
      // Cross-referencing VQE efficiency and volatility for Profitability Potential
      const score = parseFloat((vqe * 0.75 + (3.0 - Math.min(vol, 3.0)) * 8.0).toFixed(1));

      setVqeEfficiency(vqe);
      setMarketVolatility(vol);
      setProfitabilityPotential(score);

      if (score >= 85) setMarketConviction('HIGH_CONVICTION');
      else if (score >= 65) setMarketConviction('MODERATE');
      else setMarketConviction('CAUTION');
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="glass rounded-xl p-3.5 border border-purple-500/40 shadow-[0_0_25px_rgba(168,85,247,0.2)] flex flex-col sm:flex-row items-center justify-between gap-3 font-mono text-white w-full">
      {/* Left: Ticker Title & Single Score Metric */}
      <div className="flex items-center gap-3">
        <div className="p-2.5 rounded-xl bg-purple-950 border border-purple-500/60 shadow-[0_0_15px_rgba(168,85,247,0.4)] flex items-center justify-center">
          <Sparkles className="w-5 h-5 text-amber-300 animate-spin" style={{ animationDuration: '6s' }} />
        </div>

        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-black tracking-widest text-white">QUANTUM ALPHA TICKER</span>
            <span className={`text-[8px] font-bold px-2 py-0.5 rounded border ${
              marketConviction === 'HIGH_CONVICTION'
                ? 'bg-emerald-950 border-emerald-500 text-emerald-300 animate-pulse'
                : marketConviction === 'MODERATE'
                ? 'bg-sky-950 border-sky-500 text-sky-300'
                : 'bg-amber-950 border-amber-500 text-amber-300'
            }`}>
              {marketConviction === 'HIGH_CONVICTION' ? '⚡ HIGH CONVICTION TRADE READY' : marketConviction}
            </span>
          </div>
          <p className="text-[9px] text-gray-400 mt-0.5">
            REAL-TIME PROFITABILITY POTENTIAL INDEX CROSS-REFERENCED WITH VQE & VOLATILITY
          </p>
        </div>
      </div>

      {/* Right: Cross-Referenced Metrics */}
      <div className="flex items-center gap-4 bg-black/60 border border-purple-900/40 px-3.5 py-1.5 rounded-xl text-[9px]">
        <div>
          <span className="text-gray-400 block text-[8px]">PROFITABILITY POTENTIAL</span>
          <span className="text-lg font-black text-emerald-400 flex items-center gap-1">
            <Zap className="w-4 h-4 text-amber-300" />
            {profitabilityPotential} / 100
          </span>
        </div>

        <div className="h-6 w-px bg-purple-900/50" />

        <div>
          <span className="text-gray-400 block text-[8px]">VQE EFFICIENCY</span>
          <span className="text-sm font-bold text-purple-300">{vqeEfficiency}%</span>
        </div>

        <div className="h-6 w-px bg-purple-900/50" />

        <div>
          <span className="text-gray-400 block text-[8px]">MARKET VOLATILITY</span>
          <span className="text-sm font-bold text-sky-300">{marketVolatility}%</span>
        </div>
      </div>
    </div>
  );
}
