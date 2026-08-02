import React, { useState, useEffect } from 'react';
import { Flame, ShieldAlert, Thermometer, Activity, Gauge, Zap, AlertTriangle } from 'lucide-react';

interface GlobalRiskHeatmapProps {
  coherence: number;
}

export function GlobalRiskHeatmap({ coherence }: GlobalRiskHeatmapProps) {
  const [marketStressLevel, setMarketStressLevel] = useState<'CALM' | 'MODERATE' | 'ELEVATED' | 'CRITICAL'>('MODERATE');
  const [temperature, setTemperature] = useState<number>(62); // 0°C to 100°C scale
  const [evix, setEvix] = useState<number>(38.4);
  const [decoherenceVar, setDecoherenceVar] = useState<number>(1.82);
  const [cascadeRisk, setCascadeRisk] = useState<number>(14.2);
  const [jumpFrequency, setJumpFrequency] = useState<number>(0.34);

  // Auto update simulation loop
  useEffect(() => {
    const interval = setInterval(() => {
      // Temperature influenced by coherence
      const baseTemp = Math.max(15, Math.min(98, 100 - coherence + (Math.random() * 8 - 4)));
      setTemperature(parseFloat(baseTemp.toFixed(1)));

      setEvix(parseFloat((35 + (100 - coherence) * 0.4 + Math.random() * 3).toFixed(1)));
      setDecoherenceVar(parseFloat((1.2 + (100 - coherence) * 0.03 + Math.random() * 0.2).toFixed(2)));
      setCascadeRisk(parseFloat((10 + (100 - coherence) * 0.3 + Math.random() * 2).toFixed(1)));
      setJumpFrequency(parseFloat((0.2 + (100 - coherence) * 0.005).toFixed(2)));

      if (baseTemp < 35) setMarketStressLevel('CALM');
      else if (baseTemp < 65) setMarketStressLevel('MODERATE');
      else if (baseTemp < 85) setMarketStressLevel('ELEVATED');
      else setMarketStressLevel('CRITICAL');
    }, 3000);

    return () => clearInterval(interval);
  }, [coherence]);

  // Map temperature to color gradient & glow
  const getTheme = () => {
    switch (marketStressLevel) {
      case 'CALM':
        return {
          bg: 'from-emerald-950/80 via-black to-emerald-950/40',
          border: 'border-emerald-500/60',
          text: 'text-emerald-400',
          badge: 'bg-emerald-950 border-emerald-500 text-emerald-300',
          shadow: 'shadow-[0_0_30px_rgba(16,185,129,0.2)]',
          label: 'COOL & CALM (LOW VOLATILITY)'
        };
      case 'MODERATE':
        return {
          bg: 'from-sky-950/80 via-black to-blue-950/40',
          border: 'border-sky-500/60',
          text: 'text-sky-300',
          badge: 'bg-sky-950 border-sky-500 text-sky-200',
          shadow: 'shadow-[0_0_30px_rgba(14,165,233,0.2)]',
          label: 'WARM STABLE (OPTIMAL ALPHA)'
        };
      case 'ELEVATED':
        return {
          bg: 'from-amber-950/80 via-black to-orange-950/40',
          border: 'border-amber-500/60',
          text: 'text-amber-400',
          badge: 'bg-amber-950 border-amber-500 text-amber-300',
          shadow: 'shadow-[0_0_30px_rgba(245,158,11,0.25)]',
          label: 'ELEVATED HEAT (HIGH VOLATILITY)'
        };
      case 'CRITICAL':
        return {
          bg: 'from-red-950/90 via-black to-rose-950/60',
          border: 'border-red-500/80',
          text: 'text-red-400',
          badge: 'bg-red-950 border-red-500 text-red-300 animate-pulse',
          shadow: 'shadow-[0_0_40px_rgba(239,68,68,0.35)]',
          label: 'CRITICAL THERMAL SPIKE (EXTREME SPREAD)'
        };
    }
  };

  const theme = getTheme();

  return (
    <div className={`bg-gradient-to-br ${theme.bg} border ${theme.border} ${theme.shadow} rounded-xl p-4 flex flex-col gap-3 font-mono text-white transition-all duration-700 w-full`}>
      {/* Header */}
      <div className="flex justify-between items-center border-b border-white/10 pb-2.5">
        <div className="flex items-center gap-2">
          <Thermometer className={`w-5 h-5 ${theme.text} animate-pulse`} />
          <div>
            <h3 className="text-xs font-bold tracking-widest text-white flex items-center gap-2">
              <span>GLOBAL RISK HEATMAP & MARKET TEMPERATURE</span>
            </h3>
            <p className="text-[9px] text-gray-400">
              REAL-TIME AGGREGATED VOLATILITY & QUANTUM STABILITY MATRIX
            </p>
          </div>
        </div>

        <span className={`text-[9px] font-bold px-2.5 py-1 rounded-md border ${theme.badge}`}>
          {theme.label}
        </span>
      </div>

      {/* Main Temperature Display & Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-black/50 p-3 rounded-lg border border-white/10">
        <div className="flex items-center gap-3">
          <div className="relative flex items-center justify-center">
            <Flame className={`w-8 h-8 ${theme.text} animate-bounce`} />
          </div>
          <div>
            <span className="text-[9px] text-gray-400 font-bold block">MARKET TEMPERATURE</span>
            <div className="flex items-baseline gap-1">
              <span className={`text-2xl font-black ${theme.text}`}>{temperature}°C</span>
              <span className="text-[10px] text-gray-400 font-normal">/ 100°C Max Risk</span>
            </div>
          </div>
        </div>

        {/* Temperature Gauge Meter Bar */}
        <div className="w-full sm:w-1/2 flex flex-col gap-1">
          <div className="flex justify-between text-[8px] font-bold text-gray-400">
            <span>0°C (CALM)</span>
            <span>50°C (BALANCED)</span>
            <span>100°C (EXTREME)</span>
          </div>
          <div className="w-full h-3 bg-gray-950 border border-gray-800 rounded-full overflow-hidden p-0.5">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                temperature > 80 ? 'bg-gradient-to-r from-amber-500 to-red-500' :
                temperature > 50 ? 'bg-gradient-to-r from-sky-500 to-amber-500' :
                'bg-gradient-to-r from-emerald-500 to-sky-500'
              }`}
              style={{ width: `${Math.min(100, Math.max(5, temperature))}%` }}
            />
          </div>
        </div>
      </div>

      {/* Aggregated Volatility Metrics Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-[9px]">
        <div className="bg-black/60 border border-white/10 p-2 rounded-lg text-center">
          <span className="text-gray-400 block text-[8px] font-bold">ETH VOLATILITY (EVIX)</span>
          <span className="text-sm font-bold text-amber-300">{evix}%</span>
        </div>
        <div className="bg-black/60 border border-white/10 p-2 rounded-lg text-center">
          <span className="text-gray-400 block text-[8px] font-bold">DECOHERENCE VAR</span>
          <span className="text-sm font-bold text-purple-300">±{decoherenceVar}</span>
        </div>
        <div className="bg-black/60 border border-white/10 p-2 rounded-lg text-center">
          <span className="text-gray-400 block text-[8px] font-bold">CASCADE RISK</span>
          <span className="text-sm font-bold text-red-300">{cascadeRisk}%</span>
        </div>
        <div className="bg-black/60 border border-white/10 p-2 rounded-lg text-center">
          <span className="text-gray-400 block text-[8px] font-bold">JUMP DIFFUSION</span>
          <span className="text-sm font-bold text-emerald-300">{jumpFrequency} Hz</span>
        </div>
      </div>

      {/* Manual Stress Spike Simulation Controls */}
      <div className="flex justify-between items-center text-[8px] border-t border-white/10 pt-2 text-gray-400">
        <span className="flex items-center gap-1 text-emerald-400">
          <ShieldAlert className="w-3 h-3" />
          Quantum Shielding Active: Neutralizing Liquidation Cascades
        </span>
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setTemperature(22)}
            className="px-2 py-0.5 bg-emerald-950 hover:bg-emerald-800 border border-emerald-500/50 rounded text-emerald-200 transition-colors"
          >
            COOL MARKET
          </button>
          <button
            onClick={() => setTemperature(88)}
            className="px-2 py-0.5 bg-red-950 hover:bg-red-800 border border-red-500/50 rounded text-red-200 transition-colors"
          >
            SPIKE HEAT
          </button>
        </div>
      </div>
    </div>
  );
}
