import React, { useRef, useEffect } from 'react';
import * as d3 from 'd3';
import { Target, ShieldCheck, Zap } from 'lucide-react';

interface PredictiveConfidenceGaugeProps {
  confidence?: number; // e.g. 94.2
}

export function PredictiveConfidenceGauge({ confidence = 94.2 }: PredictiveConfidenceGaugeProps) {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current) return;
    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const width = 220;
    const height = 130;
    const radius = Math.min(width, height * 2) / 2 - 12;

    const g = svg
      .append('g')
      .attr('transform', `translate(${width / 2}, ${height - 10})`);

    // Gradient definition for threshold (Red <65%, Yellow 65-80%, Emerald >80%)
    const defs = svg.append('defs');
    const linearGradient = defs
      .append('linearGradient')
      .attr('id', 'confidence-gradient')
      .attr('x1', '0%')
      .attr('y1', '0%')
      .attr('x2', '100%')
      .attr('y2', '0%');

    linearGradient.append('stop').attr('offset', '0%').attr('stop-color', '#ef4444');
    linearGradient.append('stop').attr('offset', '65%').attr('stop-color', '#f59e0b');
    linearGradient.append('stop').attr('offset', '80%').attr('stop-color', '#10b981');
    linearGradient.append('stop').attr('offset', '100%').attr('stop-color', '#34d399');

    // Background arc track
    const arcBackground = d3
      .arc()
      .innerRadius(radius - 14)
      .outerRadius(radius)
      .startAngle(-Math.PI / 2)
      .endAngle(Math.PI / 2);

    g.append('path')
      .attr('d', arcBackground as any)
      .attr('fill', '#1f1938');

    // Filled arc
    const targetAngle = -Math.PI / 2 + (confidence / 100) * Math.PI;
    const arcForeground = d3
      .arc()
      .innerRadius(radius - 14)
      .outerRadius(radius)
      .startAngle(-Math.PI / 2)
      .endAngle(targetAngle);

    g.append('path')
      .attr('d', arcForeground as any)
      .attr('fill', 'url(#confidence-gradient)')
      .style('filter', 'drop-shadow(0 0 8px rgba(16,185,129,0.5))');

    // 65% Signal Trigger Marker Line
    const signalAngle = -Math.PI / 2 + (0.65) * Math.PI;
    const markerRadiusInner = radius - 18;
    const markerRadiusOuter = radius + 4;

    const x1 = Math.cos(signalAngle - Math.PI / 2) * markerRadiusInner;
    const y1 = Math.sin(signalAngle - Math.PI / 2) * markerRadiusInner;
    const x2 = Math.cos(signalAngle - Math.PI / 2) * markerRadiusOuter;
    const y2 = Math.sin(signalAngle - Math.PI / 2) * markerRadiusOuter;

    g.append('line')
      .attr('x1', x1)
      .attr('y1', y1)
      .attr('x2', x2)
      .attr('y2', y2)
      .attr('stroke', '#f59e0b')
      .attr('stroke-width', 2.5)
      .attr('stroke-dasharray', '2 1');

    // Needle indicator
    const needleAngle = -Math.PI / 2 + (confidence / 100) * Math.PI;
    const needleLength = radius - 20;
    const nx = Math.cos(needleAngle - Math.PI / 2) * needleLength;
    const ny = Math.sin(needleAngle - Math.PI / 2) * needleLength;

    g.append('line')
      .attr('x1', 0)
      .attr('y1', 0)
      .attr('x2', nx)
      .attr('y2', ny)
      .attr('stroke', '#ffffff')
      .attr('stroke-width', 2.5)
      .attr('stroke-linecap', 'round')
      .style('filter', 'drop-shadow(0 0 6px rgba(255,255,255,0.8))');

    g.append('circle')
      .attr('cx', 0)
      .attr('cy', 0)
      .attr('r', 5)
      .attr('fill', '#a855f7');

  }, [confidence]);

  return (
    <div className="glass rounded-xl p-3 sm:p-4 border border-purple-900/40 flex flex-col items-center justify-between shadow-lg w-full max-w-full font-mono text-white">
      <div className="flex justify-between items-center w-full mb-1 flex-wrap gap-2">
        <h3 className="text-xs font-bold tracking-widest flex items-center gap-2">
          <Target className="w-4 h-4 text-amber-400 animate-pulse shrink-0" />
          <span>PREDICTIVE CONFIDENCE GAUGE</span>
        </h3>
        <span className="text-[9px] bg-amber-950 border border-amber-500/50 text-amber-300 font-bold px-2 py-0.5 rounded shrink-0">
          65%+ TRIGGER REGIME
        </span>
      </div>

      <div className="w-full flex items-center justify-center my-1 relative">
        <svg ref={svgRef} viewBox="0 0 220 130" className="w-full max-w-[220px] h-auto overflow-visible" />
        <div className="absolute bottom-2 text-center pointer-events-none">
          <span className="text-2xl font-black text-emerald-400 drop-shadow-[0_0_10px_rgba(16,185,129,0.5)]">
            {confidence.toFixed(1)}%
          </span>
          <span className="text-[8px] text-gray-400 block font-bold">ALGORITHMIC CERTAINTY</span>
        </div>
      </div>

      <div className="w-full flex justify-between items-center text-[9px] text-gray-400 border-t border-purple-900/30 pt-2 flex-wrap gap-1">
        <span className="flex items-center gap-1 text-emerald-400 font-bold">
          <ShieldCheck className="w-3.5 h-3.5" />
          65% Threshold Passed
        </span>
        <span className="text-purple-300 font-bold">Signal: BUY PREFERRED</span>
      </div>
    </div>
  );
}
