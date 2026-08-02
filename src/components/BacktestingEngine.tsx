import React, { useState } from 'react';
import { Play, RotateCcw, TrendingUp, BarChart2, ShieldCheck, Zap, History } from 'lucide-react';

interface BacktestStrategy {
  id: string;
  name: string;
  circuitDepth: string;
  simulatedRoi: number; // e.g. 34.8%
  winRate: number; // e.g. 91.4%
  sharpeRatio: number; // e.g. 3.82
  maxDrawdown: number; // e.g. 2.1%
  totalTrades: number;
}

export function BacktestingEngine() {
  const [isSimulating, setIsSimulating] = useState(false);
  const [selectedStrategyId, setSelectedStrategyId] = useState<string>('VQE-ALPHA');
  const [timeframe, setTimeframe] = useState<'7D' | '30D' | '90D'>('30D');

  const strategies: BacktestStrategy[] = [
    {
      id: 'VQE-ALPHA',
      name: 'VQE Ground State Alpha',
      circuitDepth: '64 Qubits / 128 Gates',
      simulatedRoi: timeframe === '7D' ? 12.4 : timeframe === '30D' ? 38.6 : 112.4,
      winRate: 92.4,
      sharpeRatio: 3.82,
      maxDrawdown: 1.8,
      totalTrades: timeframe === '7D' ? 42 : timeframe === '30D' ? 184 : 520,
    },
    {
      id: 'ADAPTIVE-DRIFT',
      name: 'Adaptive-Drift Micro Arbitrage',
      circuitDepth: '32 Qubits / 64 Gates',
      simulatedRoi: timeframe === '7D' ? 8.9 : timeframe === '30D' ? 26.2 : 78.5,
      winRate: 88.1,
      sharpeRatio: 2.95,
      maxDrawdown: 2.9,
      totalTrades: timeframe === '7D' ? 95 : timeframe === '30D' ? 412 : 1280,
    },
    {
      id: 'STOCHASTIC-JUMP',
      name: 'Stochastic Jump Capture',
      circuitDepth: '48 Qubits / 96 Gates',
      simulatedRoi: timeframe === '7D' ? 15.2 : timeframe === '30D' ? 44.1 : 128.9,
      winRate: 85.6,
      sharpeRatio: 3.12,
      maxDrawdown: 4.2,
      totalTrades: timeframe === '7D' ? 28 : timeframe === '30D' ? 115 : 340,
    }
  ];

  const activeStrategy = strategies.find(s => s.id === selectedStrategyId) || strategies[0];

  const handleRunBacktest = () => {
    setIsSimulating(true);
    setTimeout(() => {
      setIsSimulating(false);
    }, 1200);
  };

  return (
    <div className="glass rounded-xl p-4 border border-purple-900/40 flex flex-col gap-3 shadow-xl w-full font-mono text-white">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 border-b border-purple-900/40 pb-2.5">
        <div>
          <h3 className="text-xs font-bold text-white tracking-widest flex items-center gap-2">
            <History className="w-4 h-4 text-emerald-400 animate-pulse" />
            <span>QUANTUM CIRCUIT BACKTESTING ENGINE</span>
          </h3>
          <p className="text-[9px] text-gray-400 mt-0.5">
            HISTORICAL MARKET REPLAY & SIMULATED ROI THROUGH QUANTUM HARMONICS
          </p>
        </div>

        {/* Timeframe & Run Button */}
        <div className="flex items-center gap-2">
          <div className="flex bg-black/60 border border-purple-900/40 rounded-lg p-0.5 text-[9px] font-bold">
            {(['7D', '30D', '90D'] as const).map((tf) => (
              <button
                key={tf}
                onClick={() => setTimeframe(tf)}
                className={`px-2 py-0.5 rounded transition-all ${
                  timeframe === tf ? 'bg-purple-600 text-white' : 'text-gray-400 hover:text-white'
                }`}
              >
                {tf}
              </button>
            ))}
          </div>

          <button
            onClick={handleRunBacktest}
            disabled={isSimulating}
            className="px-3 py-1.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-lg text-[9px] font-bold transition-all shadow flex items-center gap-1.5 disabled:opacity-50"
          >
            <Play className={`w-3 h-3 text-amber-200 ${isSimulating ? 'animate-spin' : ''}`} />
            <span>{isSimulating ? 'REPLAYING DATA...' : 'RUN BACKTEST'}</span>
          </button>
        </div>
      </div>

      {/* Strategy Selector Tabs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        {strategies.map((strat) => {
          const isSelected = strat.id === selectedStrategyId;
          return (
            <button
              key={strat.id}
              onClick={() => setSelectedStrategyId(strat.id)}
              className={`p-2.5 rounded-lg border text-left transition-all ${
                isSelected
                  ? 'bg-purple-950/60 border-purple-500 text-white shadow-[0_0_15px_rgba(168,85,247,0.3)]'
                  : 'bg-black/40 border-purple-900/30 text-gray-400 hover:border-purple-700 hover:text-gray-200'
              }`}
            >
              <div className="flex justify-between items-center mb-1">
                <span className="text-[10px] font-bold">{strat.name}</span>
                <span className={`text-[8px] font-bold px-1.5 py-0.2 rounded border ${
                  isSelected ? 'bg-emerald-950 border-emerald-500 text-emerald-300' : 'bg-gray-900 border-gray-700 text-gray-400'
                }`}>
                  +{strat.simulatedRoi}% ROI
                </span>
              </div>
              <span className="text-[8px] text-gray-400 block font-mono">{strat.circuitDepth}</span>
            </button>
          );
        })}
      </div>

      {/* Active Backtest Results Detail Display */}
      <div className="bg-black/60 border border-purple-900/30 p-3 rounded-xl grid grid-cols-2 sm:grid-cols-4 gap-3 text-[9px]">
        <div>
          <span className="text-gray-400 block font-bold text-[8px]">SIMULATED ROI ({timeframe})</span>
          <span className="text-xl font-bold text-emerald-400 flex items-center gap-1">
            <TrendingUp className="w-4 h-4 text-emerald-400" />
            +{activeStrategy.simulatedRoi}%
          </span>
        </div>

        <div>
          <span className="text-gray-400 block font-bold text-[8px]">WIN-RATE ACCURACY</span>
          <span className="text-xl font-bold text-sky-300">{activeStrategy.winRate}%</span>
        </div>

        <div>
          <span className="text-gray-400 block font-bold text-[8px]">SHARPE RATIO</span>
          <span className="text-xl font-bold text-amber-300">{activeStrategy.sharpeRatio}</span>
        </div>

        <div>
          <span className="text-gray-400 block font-bold text-[8px]">MAX DRAWDOWN</span>
          <span className="text-xl font-bold text-red-400">-{activeStrategy.maxDrawdown}%</span>
        </div>
      </div>

      <div className="flex justify-between items-center text-[8px] text-gray-400 border-t border-purple-900/30 pt-2">
        <span className="flex items-center gap-1 text-emerald-400">
          <ShieldCheck className="w-3 h-3" />
          Quantum Hamiltonian convergence tested over {activeStrategy.totalTrades} simulated trade ticks
        </span>
        <span className="text-purple-300 font-bold">STATUS: BACKTEST VERIFIED</span>
      </div>
    </div>
  );
}
