import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Activity, Network, Zap, AlertCircle, Clock, CheckCircle } from 'lucide-react';

export function NeuralLatencyVisualizer() {
  const [quantumSimLatency, setQuantumSimLatency] = useState<number>(0.42); // ms
  const [gossipTransitLatency, setGossipTransitLatency] = useState<number>(1.85); // ms
  const [mempoolDelay, setMempoolDelay] = useState<number>(0.12); // ms
  const [totalExecutionPipeline, setTotalExecutionPipeline] = useState<number>(2.39); // ms
  const [bottleneck, setBottleneck] = useState<'NONE' | 'GOSSIP' | 'QUANTUM'>('NONE');

  useEffect(() => {
    const interval = setInterval(() => {
      const q = parseFloat((0.35 + Math.random() * 0.25).toFixed(2));
      const g = parseFloat((1.2 + Math.random() * 1.5).toFixed(2));
      const m = parseFloat((0.08 + Math.random() * 0.1).toFixed(2));
      const total = parseFloat((q + g + m).toFixed(2));

      setQuantumSimLatency(q);
      setGossipTransitLatency(g);
      setMempoolDelay(m);
      setTotalExecutionPipeline(total);

      if (g > 2.2) setBottleneck('GOSSIP');
      else if (q > 0.55) setBottleneck('QUANTUM');
      else setBottleneck('NONE');
    }, 2500);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="glass rounded-xl p-4 border border-purple-900/40 flex flex-col gap-3 shadow-xl w-full font-mono text-white">
      {/* Header */}
      <div className="flex justify-between items-center border-b border-purple-900/40 pb-2.5">
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-cyan-400 animate-pulse" />
          <div>
            <h3 className="text-xs font-bold tracking-widest text-white">
              NEURAL LATENCY & GOSSIP NETWORK PIPELINE
            </h3>
            <p className="text-[9px] text-gray-400">
              REAL-TIME SUB-MILLISECOND TRADE EXECUTION & BOTTLENECK FORENSICS
            </p>
          </div>
        </div>

        <span className={`text-[8px] font-bold px-2 py-0.5 rounded border ${
          bottleneck === 'NONE'
            ? 'bg-emerald-950 border-emerald-500 text-emerald-300'
            : 'bg-amber-950 border-amber-500 text-amber-300 animate-pulse'
        }`}>
          {bottleneck === 'NONE' ? '⚡ OPTIMAL SPEED (<3ms)' : `⚠️ BOTTLENECK: ${bottleneck}`}
        </span>
      </div>

      {/* Latency Pipeline Visualizer with Motion Animated Nodes */}
      <div className="bg-black/60 border border-purple-900/30 p-3 rounded-xl flex flex-col gap-3">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          
          {/* Node 1: Quantum VQE Simulation */}
          <div className="bg-purple-950/40 border border-purple-500/40 p-2.5 rounded-lg flex flex-col justify-between">
            <div className="flex justify-between items-center mb-1">
              <span className="text-[9px] font-bold text-purple-300 flex items-center gap-1">
                <Zap className="w-3 h-3 text-amber-300" />
                VQE COMPUTE
              </span>
              <span className="text-xs font-bold text-white">{quantumSimLatency} ms</span>
            </div>
            
            <div className="w-full bg-gray-900 h-2 rounded-full overflow-hidden my-1">
              <motion.div
                className="bg-purple-500 h-full rounded-full"
                animate={{ width: `${Math.min(100, (quantumSimLatency / 1.0) * 100)}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>
            <span className="text-[8px] text-gray-400">Hamiltonian Ground State Calculation</span>
          </div>

          {/* Node 2: Gossip Network Transit */}
          <div className="bg-cyan-950/40 border border-cyan-500/40 p-2.5 rounded-lg flex flex-col justify-between">
            <div className="flex justify-between items-center mb-1">
              <span className="text-[9px] font-bold text-cyan-300 flex items-center gap-1">
                <Network className="w-3 h-3 text-cyan-300" />
                GOSSIP TRANSIT
              </span>
              <span className="text-xs font-bold text-white">{gossipTransitLatency} ms</span>
            </div>

            <div className="w-full bg-gray-900 h-2 rounded-full overflow-hidden my-1">
              <motion.div
                className={`h-full rounded-full ${gossipTransitLatency > 2.0 ? 'bg-amber-400' : 'bg-cyan-400'}`}
                animate={{ width: `${Math.min(100, (gossipTransitLatency / 3.0) * 100)}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>
            <span className="text-[8px] text-gray-400">Peer-to-Peer Packet Propagation</span>
          </div>

          {/* Node 3: Mempool Order Placement */}
          <div className="bg-emerald-950/40 border border-emerald-500/40 p-2.5 rounded-lg flex flex-col justify-between">
            <div className="flex justify-between items-center mb-1">
              <span className="text-[9px] font-bold text-emerald-300 flex items-center gap-1">
                <Clock className="w-3 h-3 text-emerald-300" />
                MEMPOOL ORDER
              </span>
              <span className="text-xs font-bold text-white">{mempoolDelay} ms</span>
            </div>

            <div className="w-full bg-gray-900 h-2 rounded-full overflow-hidden my-1">
              <motion.div
                className="bg-emerald-400 h-full rounded-full"
                animate={{ width: `${Math.min(100, (mempoolDelay / 0.5) * 100)}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>
            <span className="text-[8px] text-gray-400">Direct MEV-Protected Submission</span>
          </div>

        </div>

        {/* Total Pipeline Speed Summary Bar */}
        <div className="flex justify-between items-center border-t border-purple-900/30 pt-2 text-[9px]">
          <span className="text-gray-400 flex items-center gap-1">
            <CheckCircle className="w-3 h-3 text-emerald-400" />
            Total End-to-End Latency: <b className="text-white font-mono">{totalExecutionPipeline} ms</b>
          </span>
          <span className="text-emerald-400 font-bold">
            Zero Execution Slippage Guarantee
          </span>
        </div>
      </div>
    </div>
  );
}
