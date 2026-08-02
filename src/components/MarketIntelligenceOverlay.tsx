import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Zap, TrendingUp, TrendingDown, Activity, AlertTriangle, ShieldCheck, Flame, Radio } from 'lucide-react';

export interface IntelligenceSignal {
  id: string;
  type: 'BUY_TRIGGER' | 'SELL_TRIGGER' | 'MOMENTUM_SPIKE' | 'VOLUME_ANOMALY';
  asset: string;
  price: number;
  confidence: number;
  metric: string;
  timestamp: string;
}

interface MarketIntelligenceOverlayProps {
  livePrice: number;
}

export function MarketIntelligenceOverlay({ livePrice }: MarketIntelligenceOverlayProps) {
  const [currentSignalIndex, setCurrentSignalIndex] = useState(0);

  const signals: IntelligenceSignal[] = [
    {
      id: 'SIG-INT-01',
      type: 'BUY_TRIGGER',
      asset: 'ETH/USD',
      price: livePrice > 0 ? livePrice : 1867.50,
      confidence: 94.2,
      metric: '+4.85% VQE Acceleration',
      timestamp: 'LIVE NOW'
    },
    {
      id: 'SIG-INT-02',
      type: 'MOMENTUM_SPIKE',
      asset: 'ETH/USD',
      price: livePrice > 0 ? livePrice + 1.25 : 1868.75,
      confidence: 89.6,
      metric: '3.4x Orderbook Surge',
      timestamp: '12s ago'
    },
    {
      id: 'SIG-INT-03',
      type: 'VOLUME_ANOMALY',
      asset: 'ETH/USD',
      price: livePrice > 0 ? livePrice - 0.80 : 1866.70,
      confidence: 91.8,
      metric: 'Orderbook Delta $1.2M',
      timestamp: '34s ago'
    },
    {
      id: 'SIG-INT-04',
      type: 'BUY_TRIGGER',
      asset: 'ETH/USD',
      price: livePrice > 0 ? livePrice + 2.10 : 1869.60,
      confidence: 96.1,
      metric: 'Quantum Coherence 92.4%',
      timestamp: '1m ago'
    }
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSignalIndex((prev) => (prev + 1) % signals.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [signals.length]);

  const active = signals[currentSignalIndex];
  const isBuy = active.type === 'BUY_TRIGGER' || active.type === 'MOMENTUM_SPIKE';

  return (
    <div className="w-full bg-gradient-to-r from-[#0d0722] via-[#050212] to-[#0d0722] border-y border-purple-500/30 px-3 py-1.5 font-mono text-white text-[10px] flex items-center justify-between gap-2 overflow-hidden shadow-inner select-none">
      {/* Ticker Header Tag */}
      <div className="flex items-center gap-2 shrink-0">
        <span className="flex items-center gap-1 text-[9px] font-black text-amber-300 bg-amber-950/80 border border-amber-500/60 px-2 py-0.5 rounded-md">
          <Radio className="w-3 h-3 text-amber-400 animate-pulse" />
          MARKET INTELLIGENCE
        </span>
        <span className="text-[8px] text-gray-400 hidden sm:inline">REAL-TIME QUANTUM TRADE SIGNALS</span>
      </div>

      {/* Dynamic Animated Signal Item */}
      <AnimatePresence mode="wait">
        <motion.div
          key={active.id}
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 8 }}
          transition={{ duration: 0.3 }}
          className="flex items-center gap-3 shrink-0"
        >
          <div className="flex items-center gap-1.5">
            <span className={`px-2 py-0.5 rounded text-[8px] font-extrabold border flex items-center gap-1 ${
              isBuy
                ? 'bg-emerald-950 border-emerald-500 text-emerald-300 shadow-[0_0_10px_rgba(16,185,129,0.3)]'
                : 'bg-red-950 border-red-500 text-red-300 shadow-[0_0_10px_rgba(239,68,68,0.3)]'
            }`}>
              {isBuy ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
              {active.type.replace('_', ' ')}
            </span>

            <span className="font-bold text-white tracking-tight">${active.price.toFixed(2)}</span>
          </div>

          <div className="hidden md:flex items-center gap-2 border-l border-purple-900/50 pl-2 text-[9px]">
            <span className="text-gray-400">METRIC:</span>
            <span className="text-cyan-300 font-bold">{active.metric}</span>
          </div>

          <div className="flex items-center gap-1.5 border-l border-purple-900/50 pl-2">
            <span className="text-gray-400 text-[8px]">CONFIDENCE:</span>
            <span className="text-emerald-400 font-extrabold">{active.confidence}%</span>
            <span className="text-[8px] text-gray-500 hidden sm:inline">({active.timestamp})</span>
          </div>

          {/* High-density sparkline chart */}
          <div className="hidden lg:block h-5 w-16 opacity-80 pl-2 border-l border-purple-900/50">
            <svg viewBox="0 0 40 10" className="w-full h-full preserve-3d" preserveAspectRatio="none">
              <path
                d={isBuy 
                  ? "M 0 8 L 5 7 L 10 9 L 15 5 L 20 6 L 25 2 L 30 4 L 35 1 L 40 0" 
                  : "M 0 2 L 5 3 L 10 1 L 15 5 L 20 4 L 25 8 L 30 6 L 35 9 L 40 10"}
                fill="none"
                stroke={isBuy ? "#10b981" : "#ef4444"}
                strokeWidth="1.5"
                vectorEffect="non-scaling-stroke"
              />
              <path
                d={isBuy 
                  ? "M 0 8 L 5 7 L 10 9 L 15 5 L 20 6 L 25 2 L 30 4 L 35 1 L 40 0 L 40 10 L 0 10 Z" 
                  : "M 0 2 L 5 3 L 10 1 L 15 5 L 20 4 L 25 8 L 30 6 L 35 9 L 40 10 L 40 10 L 0 10 Z"}
                fill={isBuy ? "url(#buyGrad)" : "url(#sellGrad)"}
                opacity="0.2"
              />
              <defs>
                <linearGradient id="buyGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10b981" />
                  <stop offset="100%" stopColor="transparent" />
                </linearGradient>
                <linearGradient id="sellGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#ef4444" />
                  <stop offset="100%" stopColor="transparent" />
                </linearGradient>
              </defs>
            </svg>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Actionable Trigger Summary */}
      <div className="hidden lg:flex items-center gap-2 shrink-0">
        <span className="px-2 py-0.5 bg-purple-900/40 border border-purple-500/40 text-purple-200 rounded text-[8px] font-bold flex items-center gap-1">
          <Zap className="w-2.5 h-2.5 text-amber-300" />
          THRESHOLD &gt;65% CONFIRMED
        </span>
      </div>
    </div>
  );
}
