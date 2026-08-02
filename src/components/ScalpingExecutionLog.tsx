import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowUpRight, ArrowDownRight, Zap } from 'lucide-react';

interface ScalpTrade {
  id: string;
  type: 'LONG' | 'SHORT';
  entry: number;
  exit: number;
  pnl: number;
  timestamp: Date;
  durationMs: number;
}

interface ScalpingExecutionLogProps {
  livePrice: number;
  volatility: number;
}

export function ScalpingExecutionLog({ livePrice, volatility }: ScalpingExecutionLogProps) {
  const [trades, setTrades] = useState<ScalpTrade[]>([]);

  useEffect(() => {
    // Simulate micro-trades during volatility spikes
    if (volatility > 2.0 && Math.random() > 0.7) {
      const isLong = Math.random() > 0.5;
      const pnl = (Math.random() * 15 + 5) * (Math.random() > 0.2 ? 1 : -1);
      
      const trade: ScalpTrade = {
        id: Math.random().toString(),
        type: isLong ? 'LONG' : 'SHORT',
        entry: livePrice,
        exit: livePrice + (isLong ? pnl / 10 : -pnl / 10),
        pnl,
        timestamp: new Date(),
        durationMs: Math.floor(Math.random() * 800 + 200)
      };

      setTrades(prev => [trade, ...prev].slice(0, 8));
    }
  }, [livePrice, volatility]);

  return (
    <div className="w-full h-full bg-[#06020d] border border-purple-900/40 rounded-lg p-3 font-mono flex flex-col">
      <div className="flex items-center justify-between mb-3 border-b border-purple-900/30 pb-2">
        <h3 className="text-[10px] font-bold text-gray-400 flex items-center gap-1.5">
          <Zap className="w-3.5 h-3.5 text-amber-400" />
          SCALPING EXECUTION LOG
        </h3>
        <span className="text-[9px] px-2 py-0.5 bg-purple-900/30 text-purple-300 rounded border border-purple-700/50">
          HFT ENGINE
        </span>
      </div>

      <div className="flex-1 overflow-y-auto space-y-1.5 pr-1 custom-scrollbar">
        <AnimatePresence>
          {trades.map((trade) => (
            <motion.div
              key={trade.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center justify-between p-2 bg-black/40 border border-white/5 rounded text-[10px]"
            >
              <div className="flex items-center gap-2">
                {trade.type === 'LONG' ? (
                  <ArrowUpRight className="w-3.5 h-3.5 text-emerald-400" />
                ) : (
                  <ArrowDownRight className="w-3.5 h-3.5 text-red-400" />
                )}
                <div>
                  <div className={`font-bold ${trade.type === 'LONG' ? 'text-emerald-400' : 'text-red-400'}`}>
                    {trade.type}
                  </div>
                  <div className="text-gray-500 text-[8px]">{trade.timestamp.toLocaleTimeString()}</div>
                </div>
              </div>

              <div className="text-right">
                <div className="text-gray-300">
                  ${trade.entry.toFixed(2)} → ${trade.exit.toFixed(2)}
                </div>
                <div className={`font-bold ${trade.pnl >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                  {trade.pnl >= 0 ? '+' : ''}${trade.pnl.toFixed(2)}
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        
        {trades.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-gray-600 text-[10px] opacity-60 italic">
            <Zap className="w-6 h-6 mb-2 opacity-40" />
            Waiting for volatility spike...
          </div>
        )}
      </div>
    </div>
  );
}
