import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import { DollarSign, TrendingUp, PieChart, ShieldCheck } from 'lucide-react';

interface GrowthPoint {
  day: number;
  projectedPortfolio: number;
  benchmarkVolatility: number;
}

export function QuantumPortfolioWidget() {
  const svgRef = useRef<SVGSVGElement>(null);
  const [totalYieldPct, setTotalYieldPct] = useState<number>(34.2); // %
  const [aggregatePnl, setAggregatePnl] = useState<number>(14850); // $
  const [sharpe, setSharpe] = useState<number>(3.84);

  const generateData = (): GrowthPoint[] => {
    const points: GrowthPoint[] = [];
    let portfolio = 100000;
    let bench = 100000;

    for (let i = 0; i <= 30; i++) {
      portfolio += (1200 + Math.sin(i * 0.4) * 400 + Math.random() * 200);
      bench += (Math.cos(i * 0.3) * 1200 + (Math.random() * 800 - 400));

      points.push({
        day: i,
        projectedPortfolio: parseFloat(portfolio.toFixed(0)),
        benchmarkVolatility: parseFloat(bench.toFixed(0))
      });
    }
    return points;
  };

  useEffect(() => {
    if (!svgRef.current) return;
    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const data = generateData();
    const margin = { top: 15, right: 20, bottom: 25, left: 45 };
    const width = 500 - margin.left - margin.right;
    const height = 180 - margin.top - margin.bottom;

    const g = svg
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    const xScale = d3.scaleLinear().domain([0, 30]).range([0, width]);
    const yScale = d3.scaleLinear().domain([90000, 145000]).range([height, 0]);

    // Gridlines
    g.append('g')
      .attr('class', 'grid')
      .attr('color', 'rgba(168, 85, 247, 0.1)')
      .call(d3.axisLeft(yScale).ticks(4).tickSize(-width).tickFormat(() => ''));

    // Axes
    g.append('g')
      .attr('transform', `translate(0,${height})`)
      .attr('color', '#6b7280')
      .attr('font-family', 'monospace')
      .attr('font-size', '8px')
      .call(d3.axisBottom(xScale).ticks(6).tickFormat(d => `Day ${d}`));

    g.append('g')
      .attr('color', '#6b7280')
      .attr('font-family', 'monospace')
      .attr('font-size', '8px')
      .call(d3.axisLeft(yScale).ticks(4).tickFormat(d => `$${(Number(d) / 1000).toFixed(0)}k`));

    // Area generator for quantum portfolio
    const area = d3.area<GrowthPoint>()
      .x(d => xScale(d.day))
      .y0(height)
      .y1(d => yScale(d.projectedPortfolio))
      .curve(d3.curveMonotoneX);

    g.append('path')
      .datum(data)
      .attr('fill', 'rgba(52, 211, 153, 0.15)')
      .attr('d', area as any);

    // Line generator portfolio
    const linePortfolio = d3.line<GrowthPoint>()
      .x(d => xScale(d.day))
      .y(d => yScale(d.projectedPortfolio))
      .curve(d3.curveMonotoneX);

    g.append('path')
      .datum(data)
      .attr('fill', 'none')
      .attr('stroke', '#34d399')
      .attr('stroke-width', 2.5)
      .attr('d', linePortfolio as any)
      .style('filter', 'drop-shadow(0 0 8px rgba(52,211,153,0.5))');

    // Line benchmark
    const lineBenchmark = d3.line<GrowthPoint>()
      .x(d => xScale(d.day))
      .y(d => yScale(d.benchmarkVolatility))
      .curve(d3.curveMonotoneX);

    g.append('path')
      .datum(data)
      .attr('fill', 'none')
      .attr('stroke', '#9ca3af')
      .attr('stroke-dasharray', '3 3')
      .attr('stroke-width', 1.5)
      .attr('d', lineBenchmark as any);

  }, []);

  return (
    <div className="glass rounded-xl p-4 border border-purple-900/40 flex flex-col gap-3 shadow-xl w-full font-mono text-white">
      {/* Header */}
      <div className="flex justify-between items-center border-b border-purple-900/40 pb-2.5">
        <div className="flex items-center gap-2">
          <PieChart className="w-4 h-4 text-emerald-400 animate-pulse" />
          <div>
            <h3 className="text-xs font-bold tracking-widest text-white">
              QUANTUM PORTFOLIO AGGREGATE YIELD CURVE
            </h3>
            <p className="text-[9px] text-gray-400">
              PROJECTED GROWTH CURVE VS CRYPTO BENCHMARK VOLATILITY
            </p>
          </div>
        </div>

        <span className="text-[9px] bg-emerald-950 border border-emerald-500/50 text-emerald-300 font-bold px-2 py-0.5 rounded">
          +{totalYieldPct}% PROJECTED YIELD
        </span>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-2 text-[9px] bg-black/50 p-2.5 rounded-lg border border-purple-900/30">
        <div>
          <span className="text-gray-400 block text-[8px]">AGGREGATE YIELD</span>
          <span className="text-emerald-400 font-bold text-sm">+${aggregatePnl.toLocaleString()}</span>
        </div>
        <div>
          <span className="text-gray-400 block text-[8px]">30-DAY GROWTH</span>
          <span className="text-white font-bold text-sm">+{totalYieldPct}%</span>
        </div>
        <div>
          <span className="text-gray-400 block text-[8px]">SHARPE RATIO</span>
          <span className="text-amber-300 font-bold text-sm">{sharpe}</span>
        </div>
      </div>

      {/* D3 Curve Container */}
      <div className="w-full bg-black/50 border border-purple-900/20 rounded-lg p-2 flex items-center justify-center overflow-x-auto">
        <svg ref={svgRef} viewBox="0 0 500 180" className="w-full max-w-full h-auto overflow-visible" />
      </div>

      <div className="flex justify-between items-center text-[8px] text-gray-400 border-t border-purple-900/30 pt-2">
        <span className="flex items-center gap-1 text-emerald-400">
          <ShieldCheck className="w-3 h-3" />
          Quantum Portfolio Yield Curve dynamically adjusted against market volatility
        </span>
        <span className="text-purple-300 font-bold">ALGORITHMIC SHIELD ACTIVE</span>
      </div>
    </div>
  );
}
