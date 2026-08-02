import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import { LineChart, Cpu, Trophy, CheckCircle2, RefreshCw } from 'lucide-react';

interface ModelPoint {
  step: number;
  quantumStochastic: number;
  adaptiveDrift: number;
  monteCarlo: number;
}

export function ModelPerformanceDashboard() {
  const svgRef = useRef<SVGSVGElement>(null);
  const [selectedModel, setSelectedModel] = useState<'ALL' | 'QUANTUM' | 'DRIFT'>('ALL');
  const [dataSeed, setDataSeed] = useState<number>(0);

  // Generated historical evaluation timeline
  const generateData = (): ModelPoint[] => {
    const points: ModelPoint[] = [];
    let qVal = 88;
    let dVal = 82;
    let mVal = 70;

    for (let i = 1; i <= 30; i++) {
      qVal = Math.min(98.5, Math.max(84, qVal + (Math.sin(i * 0.4 + dataSeed) * 2 + (Math.random() * 1.5 - 0.5))));
      dVal = Math.min(94, Math.max(78, dVal + (Math.cos(i * 0.3 + dataSeed) * 2.2 + (Math.random() * 1.8 - 0.8))));
      mVal = Math.min(80, Math.max(62, mVal + (Math.sin(i * 0.2) * 1.5 + (Math.random() * 2 - 1))));

      points.push({
        step: i,
        quantumStochastic: parseFloat(qVal.toFixed(1)),
        adaptiveDrift: parseFloat(dVal.toFixed(1)),
        monteCarlo: parseFloat(mVal.toFixed(1))
      });
    }
    return points;
  };

  useEffect(() => {
    if (!svgRef.current) return;
    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const data = generateData();
    const margin = { top: 20, right: 30, bottom: 30, left: 40 };
    const width = 580 - margin.left - margin.right;
    const height = 220 - margin.top - margin.bottom;

    const g = svg
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    const xScale = d3.scaleLinear()
      .domain([1, 30])
      .range([0, width]);

    const yScale = d3.scaleLinear()
      .domain([60, 100])
      .range([height, 0]);

    // Gridlines
    g.append('g')
      .attr('class', 'grid')
      .attr('color', 'rgba(139, 92, 246, 0.1)')
      .call(d3.axisLeft(yScale).ticks(5).tickSize(-width).tickFormat(() => ''));

    // Axes
    const xAxis = d3.axisBottom(xScale).ticks(6).tickFormat(d => `T-${30 - Number(d)}`);
    const yAxis = d3.axisLeft(yScale).ticks(5).tickFormat(d => `${d}%`);

    g.append('g')
      .attr('transform', `translate(0,${height})`)
      .attr('color', '#6b7280')
      .attr('font-family', 'monospace')
      .attr('font-size', '9px')
      .call(xAxis);

    g.append('g')
      .attr('color', '#6b7280')
      .attr('font-family', 'monospace')
      .attr('font-size', '9px')
      .call(yAxis);

    // Line generators
    const lineQuantum = d3.line<ModelPoint>()
      .x(d => xScale(d.step))
      .y(d => yScale(d.quantumStochastic))
      .curve(d3.curveMonotoneX);

    const lineDrift = d3.line<ModelPoint>()
      .x(d => xScale(d.step))
      .y(d => yScale(d.adaptiveDrift))
      .curve(d3.curveMonotoneX);

    const lineMonte = d3.line<ModelPoint>()
      .x(d => xScale(d.step))
      .y(d => yScale(d.monteCarlo))
      .curve(d3.curveMonotoneX);

    // Render lines based on selection
    if (selectedModel === 'ALL' || selectedModel === 'QUANTUM') {
      g.append('path')
        .datum(data)
        .attr('fill', 'none')
        .attr('stroke', '#34d399')
        .attr('stroke-width', 2.5)
        .attr('d', lineQuantum as any)
        .style('filter', 'drop-shadow(0 0 8px rgba(52,211,153,0.5))');
    }

    if (selectedModel === 'ALL' || selectedModel === 'DRIFT') {
      g.append('path')
        .datum(data)
        .attr('fill', 'none')
        .attr('stroke', '#38bdf8')
        .attr('stroke-dasharray', selectedModel === 'ALL' ? '4 2' : 'none')
        .attr('stroke-width', 2)
        .attr('d', lineDrift as any)
        .style('filter', 'drop-shadow(0 0 6px rgba(56,189,248,0.4))');
    }

    if (selectedModel === 'ALL') {
      g.append('path')
        .datum(data)
        .attr('fill', 'none')
        .attr('stroke', '#9ca3af')
        .attr('stroke-dasharray', '2 2')
        .attr('stroke-width', 1.5)
        .attr('d', lineMonte as any);
    }
  }, [selectedModel, dataSeed]);

  return (
    <div className="glass rounded-xl p-4 border border-purple-900/40 flex flex-col gap-3 shadow-xl w-full max-w-full font-mono text-white">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 border-b border-purple-900/40 pb-2.5">
        <div>
          <h3 className="text-xs font-bold text-white tracking-widest flex items-center gap-2">
            <Cpu className="w-4 h-4 text-emerald-400 animate-pulse" />
            <span>MODEL PERFORMANCE DASHBOARD (D3.JS COMPARATIVE)</span>
          </h3>
          <p className="text-[9px] text-gray-400 mt-0.5">
            HISTORICAL ACCURACY EVALUATION: QUANTUM-STOCHASTIC VS ADAPTIVE-DRIFT ENGINES
          </p>
        </div>

        {/* Model Filter Buttons */}
        <div className="flex items-center gap-1 bg-black/60 border border-purple-900/40 rounded-lg p-1 text-[9px] font-bold">
          <button
            onClick={() => setSelectedModel('ALL')}
            className={`px-2.5 py-1 rounded transition-all ${
              selectedModel === 'ALL' ? 'bg-purple-600 text-white' : 'text-gray-400 hover:text-white'
            }`}
          >
            COMPARE ALL
          </button>
          <button
            onClick={() => setSelectedModel('QUANTUM')}
            className={`px-2.5 py-1 rounded transition-all ${
              selectedModel === 'QUANTUM' ? 'bg-emerald-600 text-white' : 'text-gray-400 hover:text-white'
            }`}
          >
            QUANTUM-STOCHASTIC
          </button>
          <button
            onClick={() => setSelectedModel('DRIFT')}
            className={`px-2.5 py-1 rounded transition-all ${
              selectedModel === 'DRIFT' ? 'bg-sky-600 text-white' : 'text-gray-400 hover:text-white'
            }`}
          >
            ADAPTIVE-DRIFT
          </button>
        </div>
      </div>

      {/* Model Accuracy Comparison Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[9px]">
        <div className="bg-emerald-950/30 border border-emerald-500/40 p-2.5 rounded-lg">
          <div className="flex justify-between items-center mb-1">
            <span className="text-emerald-300 font-bold flex items-center gap-1">
              <Trophy className="w-3 h-3 text-amber-400" />
              QUANTUM-STOCHASTIC
            </span>
            <span className="bg-emerald-950 text-emerald-300 px-1.5 py-0.2 border border-emerald-500/50 rounded font-bold">
              BEST OVERALL
            </span>
          </div>
          <div className="text-lg font-bold text-emerald-400">94.2% Avg Accuracy</div>
          <span className="text-[8px] text-gray-400">P99 Confidence Win-Rate | Sharpe 3.84</span>
        </div>

        <div className="bg-sky-950/30 border border-sky-500/40 p-2.5 rounded-lg">
          <div className="flex justify-between items-center mb-1">
            <span className="text-sky-300 font-bold">ADAPTIVE-DRIFT</span>
            <span className="bg-sky-950 text-sky-300 px-1.5 py-0.2 border border-sky-500/50 rounded font-bold">
              FAST EXECUTION
            </span>
          </div>
          <div className="text-lg font-bold text-sky-300">88.6% Avg Accuracy</div>
          <span className="text-[8px] text-gray-400">High-Frequency Micro Spikes | Sharpe 2.91</span>
        </div>

        <div className="bg-gray-950/40 border border-gray-800 p-2.5 rounded-lg">
          <div className="flex justify-between items-center mb-1">
            <span className="text-gray-400 font-bold">BASELINE MONTE CARLO</span>
            <span className="bg-gray-900 text-gray-400 px-1.5 py-0.2 border border-gray-700 rounded font-bold">
              STANDARD
            </span>
          </div>
          <div className="text-lg font-bold text-gray-300">72.1% Avg Accuracy</div>
          <span className="text-[8px] text-gray-400">Unfiltered Brownian Motion | Sharpe 1.45</span>
        </div>
      </div>

      {/* D3 Chart Canvas Container */}
      <div className="w-full min-h-[220px] bg-black/50 border border-purple-900/20 rounded-lg p-2 flex items-center justify-center overflow-x-auto">
        <svg ref={svgRef} viewBox="0 0 580 220" className="w-full max-w-full h-auto overflow-visible" />
      </div>

      {/* Bottom Footer Details */}
      <div className="flex justify-between items-center text-[8px] text-gray-400 border-t border-purple-900/30 pt-2">
        <span className="flex items-center gap-1 text-emerald-400 font-bold">
          <CheckCircle2 className="w-3 h-3" />
          Quantum Engine Lead: +5.6% Win Rate vs Adaptive-Drift in volatile regimes
        </span>
        <button
          onClick={() => setDataSeed(s => s + 1)}
          className="px-2 py-0.5 bg-purple-900/40 hover:bg-purple-600 text-purple-200 border border-purple-700/50 rounded transition-all flex items-center gap-1"
        >
          <RefreshCw className="w-2.5 h-2.5" />
          RE-RUN BACKTEST EVAL
        </button>
      </div>
    </div>
  );
}
