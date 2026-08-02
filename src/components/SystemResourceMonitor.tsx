import React, { useState, useEffect } from 'react';
import { Cpu, HardDrive, Zap, Server, Activity, Info, Gauge, Radio } from 'lucide-react';
import { usePerformanceMonitor } from '../hooks/usePerformanceMonitor';

export function SystemResourceMonitor() {
  const [cpuUsage, setCpuUsage] = useState<number>(34.2);
  const [ramUsed, setRamUsed] = useState<number>(4.8);
  const [gpuLoad, setGpuLoad] = useState<number>(62.5);
  const [gflops, setGflops] = useState<number>(1420);

  const { fps, frameTimeMs, wsLatencyMs, isConsistent60Fps } = usePerformanceMonitor();

  useEffect(() => {
    const interval = setInterval(() => {
      setCpuUsage(prev => Math.min(98, Math.max(12, +(prev + (Math.random() - 0.5) * 6).toFixed(1))));
      setRamUsed(prev => Math.min(15.8, Math.max(3.2, +(prev + (Math.random() - 0.5) * 0.2).toFixed(2))));
      setGpuLoad(prev => Math.min(99, Math.max(25, +(prev + (Math.random() - 0.5) * 8).toFixed(1))));
      setGflops(prev => Math.floor(1380 + Math.random() * 120));
    }, 1500);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="glass rounded-xl p-4 flex flex-col justify-between relative overflow-hidden border border-purple-500/30 bg-black/60 shadow-[0_0_25px_rgba(168,85,247,0.15)] hover:border-purple-400/60 hover:shadow-[0_0_30px_rgba(168,85,247,0.25)] hover:-translate-y-0.5 transition-all">
      
      {/* Header */}
      <div className="flex justify-between items-start z-10 border-b border-purple-900/40 pb-2">
        <div>
          <h2 className="text-xs font-bold text-white tracking-widest flex items-center gap-2">
            <Server className="w-4 h-4 text-purple-400 animate-pulse" />
            QUANTUM SYSTEM RESOURCE & INTEGRITY MONITOR
          </h2>
          <p className="text-[9px] text-gray-400 tracking-wider">REAL-TIME HARDWARE METRICS, FRAME TIMINGS & WEBSOCKET LATENCY</p>
        </div>
        <div className="flex items-center gap-2">
          <div className={`flex items-center gap-1.5 px-2 py-0.5 rounded border text-[8px] font-bold ${
            isConsistent60Fps ? 'bg-emerald-950/90 border-emerald-500/50 text-emerald-300' : 'bg-amber-950/90 border-amber-500/50 text-amber-300'
          }`}>
            <span className={`w-1.5 h-1.5 rounded-full ${isConsistent60Fps ? 'bg-emerald-400 animate-ping' : 'bg-amber-400'}`}></span>
            {fps} FPS ({frameTimeMs}ms)
          </div>
          <div className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-purple-950/90 border border-purple-500/50 text-purple-300 text-[8px] font-bold">
            <Radio className="w-3 h-3 text-cyan-400 animate-pulse" />
            WS: {wsLatencyMs}ms
          </div>
        </div>
      </div>

      {/* Resource Metrics Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 my-3 z-10">
        
        {/* CPU Workload */}
        <div className="bg-black/60 border border-purple-900/40 p-2.5 rounded-lg flex flex-col justify-between">
          <div className="flex justify-between items-center text-[8px] text-gray-400 font-bold">
            <span className="flex items-center gap-1"><Cpu className="w-3 h-3 text-purple-400" /> CPU CORE USAGE</span>
            <span className="text-purple-300">{cpuUsage}%</span>
          </div>
          <div className="text-sm font-bold text-white tracking-tight mt-1">
            {cpuUsage.toFixed(1)}% <span className="text-[9px] text-gray-400 font-normal">(16 vCPUs)</span>
          </div>
          <div className="w-full bg-gray-900 h-1.5 rounded mt-2 overflow-hidden">
            <div 
              className={`h-full transition-all duration-500 ${cpuUsage > 80 ? 'bg-red-500' : cpuUsage > 50 ? 'bg-purple-400' : 'bg-emerald-400'}`} 
              style={{ width: `${cpuUsage}%` }}
            />
          </div>
        </div>

        {/* Memory Footprint */}
        <div className="bg-black/60 border border-sky-900/40 p-2.5 rounded-lg flex flex-col justify-between">
          <div className="flex justify-between items-center text-[8px] text-gray-400 font-bold">
            <span className="flex items-center gap-1"><HardDrive className="w-3 h-3 text-sky-400" /> RAM FOOTPRINT</span>
            <span className="text-sky-300">{((ramUsed / 16) * 100).toFixed(0)}%</span>
          </div>
          <div className="text-sm font-bold text-sky-300 tracking-tight mt-1">
            {ramUsed.toFixed(1)} GB <span className="text-[9px] text-gray-400 font-normal">/ 16.0 GB</span>
          </div>
          <div className="w-full bg-gray-900 h-1.5 rounded mt-2 overflow-hidden">
            <div 
              className="bg-sky-400 h-full transition-all duration-500" 
              style={{ width: `${(ramUsed / 16) * 100}%` }}
            />
          </div>
        </div>

        {/* GPU Accelerator */}
        <div className="bg-black/60 border border-emerald-900/40 p-2.5 rounded-lg flex flex-col justify-between">
          <div className="flex justify-between items-center text-[8px] text-gray-400 font-bold">
            <span className="flex items-center gap-1"><Zap className="w-3 h-3 text-emerald-400" /> VRAM LOAD</span>
            <span className="text-emerald-300">{gpuLoad}%</span>
          </div>
          <div className="text-sm font-bold text-emerald-300 tracking-tight mt-1">
            {gpuLoad.toFixed(1)}% <span className="text-[9px] text-gray-400 font-normal">(NVIDIA A100 G)</span>
          </div>
          <div className="w-full bg-gray-900 h-1.5 rounded mt-2 overflow-hidden">
            <div 
              className="bg-emerald-400 h-full transition-all duration-500" 
              style={{ width: `${gpuLoad}%` }}
            />
          </div>
        </div>

        {/* VQE Computation Throughput & Frame Timing */}
        <div className="bg-black/60 border border-amber-900/40 p-2.5 rounded-lg flex flex-col justify-between">
          <div className="flex justify-between items-center text-[8px] text-gray-400 font-bold">
            <span className="flex items-center gap-1"><Gauge className="w-3 h-3 text-amber-400" /> FRAME TIMING</span>
            <span className="text-amber-300">{fps} FPS</span>
          </div>
          <div className="text-sm font-bold text-amber-300 tracking-tight mt-1">
            {frameTimeMs} ms <span className="text-[9px] text-gray-400 font-normal">(60 FPSTarget)</span>
          </div>
          <div className="w-full bg-gray-900 h-1.5 rounded mt-2 overflow-hidden">
            <div 
              className="bg-amber-400 h-full transition-all duration-500" 
              style={{ width: `${Math.min(100, (fps / 60) * 100)}%` }}
            />
          </div>
        </div>

      </div>

      {/* Footer Info */}
      <div className="flex justify-between items-center text-[8px] text-gray-400 pt-1.5 border-t border-purple-900/30 z-10">
        <span className="flex items-center gap-1">
          <Info className="w-3 h-3 text-purple-400" />
          Quantum Aer Engine Thread Pool: 16 Workers Synchronized • Engine Lock: 60 FPS
        </span>
        <span className="text-purple-300 font-bold flex items-center gap-1">
          WS LATENCY: {wsLatencyMs} ms
        </span>
      </div>

    </div>
  );
}
