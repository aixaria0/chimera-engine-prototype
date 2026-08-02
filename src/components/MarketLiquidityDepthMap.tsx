import React from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';

interface MarketLiquidityDepthMapProps {
  currentPrice: number;
}

export function MarketLiquidityDepthMap({ currentPrice }: MarketLiquidityDepthMapProps) {
  // Generate mock order book depth around current price
  const generateDepth = () => {
    const data = [];
    const step = 2; // $2 steps
    const range = 50; // $100 range total

    let cumBids = 0;
    for (let i = range; i >= 0; i--) {
      const price = currentPrice - i * step;
      const volume = Math.random() * 50 + (i < 10 ? 100 : 0) + (i === 25 ? 500 : 0); // Spikes
      cumBids += volume;
      data.push({ price, bidVolume: cumBids, askVolume: null, type: 'bid' });
    }

    let cumAsks = 0;
    for (let i = 0; i <= range; i++) {
      const price = currentPrice + i * step;
      const volume = Math.random() * 50 + (i < 10 ? 100 : 0) + (i === 20 ? 400 : 0); // Spikes
      cumAsks += volume;
      data.push({ price, bidVolume: null, askVolume: cumAsks, type: 'ask' });
    }

    return data;
  };

  const data = React.useMemo(() => generateDepth(), [currentPrice]);

  return (
    <div className="w-full h-full flex flex-col bg-[#06020d] border border-purple-900/40 rounded-lg p-3">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-[10px] font-bold text-gray-400 font-mono">MARKET LIQUIDITY DEPTH</h3>
        <span className="text-[9px] text-gray-500 font-mono">±$100 SPREAD</span>
      </div>
      <div className="flex-1 w-full relative">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="bidGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="askGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis dataKey="price" type="number" domain={['dataMin', 'dataMax']} tickFormatter={(v) => `$${v}`} stroke="#374151" fontSize={9} tickLine={false} axisLine={false} />
            <YAxis stroke="#374151" fontSize={9} tickLine={false} axisLine={false} />
            <Tooltip
              contentStyle={{ backgroundColor: '#000', borderColor: '#4c1d95', fontSize: '10px' }}
              itemStyle={{ color: '#e5e7eb' }}
              labelFormatter={(v) => `Price: $${v}`}
            />
            <ReferenceLine x={currentPrice} stroke="#a855f7" strokeDasharray="3 3" label={{ position: 'top', value: 'SPOT', fill: '#a855f7', fontSize: 9 }} />
            <Area type="step" dataKey="bidVolume" stroke="#10b981" fillOpacity={1} fill="url(#bidGrad)" strokeWidth={1.5} connectNulls />
            <Area type="step" dataKey="askVolume" stroke="#ef4444" fillOpacity={1} fill="url(#askGrad)" strokeWidth={1.5} connectNulls />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
