import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { Gauge, ShieldCheck } from 'lucide-react';

interface FidelityGaugeProps {
  coherence: number;
  setCoherence?: (val: number) => void;
}

export function FidelityGauge({ coherence }: FidelityGaugeProps) {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current) return;
    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const width = 200;
    const height = 130;
    const radius = Math.min(width, height) - 10;

    const g = svg
      .append('g')
      .attr('transform', `translate(${width / 2}, ${height - 15})`);

    const arc = d3.arc()
      .innerRadius(radius * 0.6)
      .outerRadius(radius * 0.85)
      .startAngle(-Math.PI / 2)
      .endAngle(Math.PI / 2);

    // Background arc
    g.append('path')
      .datum({ endAngle: Math.PI / 2 })
      .style('fill', 'rgba(139, 92, 246, 0.15)')
      .attr('d', arc as any);

    // Foreground arc
    const progressAngle = (-Math.PI / 2) + (coherence / 100) * Math.PI;
    const valueArc = d3.arc()
      .innerRadius(radius * 0.6)
      .outerRadius(radius * 0.85)
      .startAngle(-Math.PI / 2)
      .endAngle(progressAngle);

    const fillColor = coherence > 80 ? '#34d399' : coherence > 50 ? '#f59e0b' : '#ef4444';

    g.append('path')
      .attr('d', valueArc as any)
      .style('fill', fillColor)
      .style('filter', `drop-shadow(0 0 8px ${fillColor})`);

    // Center text
    g.append('text')
      .attr('text-anchor', 'middle')
      .attr('dy', '-15px')
      .attr('fill', '#ffffff')
      .attr('font-size', '18px')
      .attr('font-weight', 'bold')
      .attr('font-family', 'monospace')
      .text(`${coherence.toFixed(1)}%`);

    g.append('text')
      .attr('text-anchor', 'middle')
      .attr('dy', '5px')
      .attr('fill', '#9ca3af')
      .attr('font-size', '9px')
      .attr('font-family', 'monospace')
      .text('STABILITY SCORE');

  }, [coherence]);

  return (
    <div className="glass rounded-xl p-3 sm:p-4 border border-purple-900/40 flex flex-col items-center justify-between shadow-lg w-full max-w-full">
      <div className="flex justify-between items-center w-full mb-1 flex-wrap gap-2">
        <h3 className="text-xs font-bold text-white tracking-widest flex items-center gap-2">
          <Gauge className="w-4 h-4 text-emerald-400 animate-pulse shrink-0" />
          <span>FIDELITY DEEP-DIVE GAUGE</span>
        </h3>
        <span className="text-[9px] bg-emerald-950 border border-emerald-500/50 text-emerald-300 font-bold px-2 py-1 rounded shrink-0">
          D3.JS REAL-TIME
        </span>
      </div>

      <div className="w-full flex items-center justify-center my-2 min-h-[120px]">
        <svg ref={svgRef} viewBox="0 0 200 130" className="w-full max-w-[220px] h-auto overflow-visible" />
      </div>

      <div className="w-full flex justify-between items-center text-[9px] text-gray-400 border-t border-purple-900/30 pt-2 flex-wrap gap-1">
        <span className="flex items-center gap-1 text-emerald-400 font-bold">
          <ShieldCheck className="w-3.5 h-3.5" />
          VQE Ground State Protected
        </span>
        <span className="text-purple-300 font-bold">Risk Score: {Math.max(1, Math.round(100 - coherence))}</span>
      </div>
    </div>
  );
}
