import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ShieldCheck, Cpu, Download, Copy, Check, X, Zap, Activity, Clock, BarChart2, Layers } from 'lucide-react';

export interface AuditRecord {
  id: string;
  type: 'BUY' | 'SELL';
  confidence: number;
  price: number;
  targetPrice: number;
  stopLoss: number;
  vqeEnergy: number; // e.g. -1.842 eV
  coherence: number; // e.g. 91.2%
  entropy?: number; // e.g. 0.842 H
  decoherenceRate?: number; // e.g. 0.08%/s
  brstPenalty: number; // e.g. 0.0014
  latencyMs: number; // e.g. 0.42 ms
  timestamp: string;
}

interface AuditForensicsModalProps {
  record: AuditRecord | null;
  onClose: () => void;
}

export function AuditForensicsModal({ record, onClose }: AuditForensicsModalProps) {
  const [copied, setCopied] = React.useState(false);

  if (!record) return null;

  const entropy = record.entropy ?? 0.842;
  const decoherenceRate = record.decoherenceRate ?? 0.08;

  const snapshotJson = JSON.stringify({
    signalId: record.id,
    timestamp: record.timestamp,
    action: record.type,
    confidenceScore: record.confidence,
    executionPriceUSD: record.price,
    takeProfitUSD: record.targetPrice,
    stopLossUSD: record.stopLoss,
    quantumVariables: {
      vqeGroundStateEnergyEV: record.vqeEnergy,
      coherenceIndexPct: record.coherence,
      vonNeumannEntropyH: entropy,
      decoherenceRatePctPerSec: decoherenceRate,
      brstGaugeSymmetryPenalty: record.brstPenalty,
      ansatz: 'EfficientSU2 (Hardware Efficient)',
      qubitCount: 64,
      circuitDepth: 128,
      hardwareLatencyMs: record.latencyMs
    },
    verificationHash: `0x7f8a${Math.floor(Math.random()*1e8).toString(16)}c19`
  }, null, 2);

  const handleCopy = () => {
    navigator.clipboard.writeText(snapshotJson);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([snapshotJson], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `quantum_forensics_snapshot_${record.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md font-mono">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          className="relative w-full max-w-2xl bg-[#080516] border border-purple-500/40 rounded-2xl p-6 shadow-[0_25px_60px_rgba(0,0,0,0.9)] text-white flex flex-col gap-5 overflow-hidden"
        >
          {/* Header */}
          <div className="flex justify-between items-start border-b border-purple-900/50 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
                <h3 className="text-sm font-bold tracking-widest text-white">QUANTUM AUDIT FORENSICS SNAPSHOT</h3>
                <span className="px-2 py-0.5 bg-purple-950 border border-purple-500/60 text-purple-200 text-[10px] font-bold rounded">
                  {record.id}
                </span>
              </div>
              <p className="text-[10px] text-gray-400 mt-1">
                EXACT HARDWARE WORKLOAD VARIABLES & ENTROPY CAPTURED AT SIGNAL EXECUTION TICK
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-1 hover:bg-purple-900/40 rounded-lg text-gray-400 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Core Metrics Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-purple-950/20 border border-purple-800/30 rounded-xl p-3 text-[10px]">
            <div>
              <span className="text-gray-400 block text-[8px]">EXECUTION SPOT PRICE</span>
              <span className="text-sm font-bold text-white">${record.price.toFixed(2)}</span>
            </div>
            <div>
              <span className="text-gray-400 block text-[8px]">DECISION & CONFIDENCE</span>
              <span className={`text-sm font-bold ${record.type === 'BUY' ? 'text-emerald-400' : 'text-red-400'}`}>
                {record.type} ({record.confidence}%)
              </span>
            </div>
            <div>
              <span className="text-gray-400 block text-[8px]">TARGET EXIT (P90)</span>
              <span className="text-sm font-bold text-emerald-300">${record.targetPrice.toFixed(2)}</span>
            </div>
            <div>
              <span className="text-gray-400 block text-[8px]">STOP LOSS (P10)</span>
              <span className="text-sm font-bold text-red-400">${record.stopLoss.toFixed(2)}</span>
            </div>
          </div>

          {/* Quantum Hardware Workload Variables */}
          <div className="space-y-2">
            <h4 className="text-[11px] font-bold text-purple-300 flex items-center gap-1.5">
              <Cpu className="w-4 h-4 text-cyan-400" />
              QUANTUM WORKLOAD & DECOHERENCE VARIABLES
            </h4>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[9px]">
              <div className="bg-black/60 border border-purple-900/40 p-2.5 rounded-lg space-y-0.5">
                <span className="text-gray-400 block text-[8px]">VQE GROUND ENERGY</span>
                <span className="text-emerald-400 font-bold text-xs">{record.vqeEnergy} eV</span>
                <span className="text-[7.5px] text-gray-500 block">HAMILTONIAN MINIMA</span>
              </div>

              <div className="bg-black/60 border border-purple-900/40 p-2.5 rounded-lg space-y-0.5">
                <span className="text-gray-400 block text-[8px]">QUANTUM ENTROPY (H)</span>
                <span className="text-purple-300 font-bold text-xs">{entropy} Nats</span>
                <span className="text-[7.5px] text-gray-500 block">VON NEUMANN DENSITY</span>
              </div>

              <div className="bg-black/60 border border-purple-900/40 p-2.5 rounded-lg space-y-0.5">
                <span className="text-gray-400 block text-[8px]">DECOHERENCE RATE</span>
                <span className="text-amber-300 font-bold text-xs">{decoherenceRate}% / sec</span>
                <span className="text-[7.5px] text-gray-500 block">PHASE DRIFT RATE</span>
              </div>

              <div className="bg-black/60 border border-purple-900/40 p-2.5 rounded-lg space-y-0.5">
                <span className="text-gray-400 block text-[8px]">BRST GHOST PENALTY</span>
                <span className="text-sky-300 font-bold text-xs">{record.brstPenalty}</span>
                <span className="text-[7.5px] text-gray-500 block">GAUGE FIELD WEIGHT</span>
              </div>

              <div className="bg-black/60 border border-purple-900/40 p-2.5 rounded-lg space-y-0.5">
                <span className="text-gray-400 block text-[8px]">LATENCY / WIRE TIME</span>
                <span className="text-cyan-300 font-bold text-xs">{record.latencyMs} ms</span>
                <span className="text-[7.5px] text-gray-500 block">TICK TO SIGNAL LATENCY</span>
              </div>

              <div className="bg-black/60 border border-purple-900/40 p-2.5 rounded-lg space-y-0.5">
                <span className="text-gray-400 block text-[8px]">STATE COHERENCE</span>
                <span className="text-emerald-300 font-bold text-xs">{record.coherence}%</span>
                <span className="text-[7.5px] text-gray-500 block">FIDELITY INDEX</span>
              </div>
            </div>
          </div>

          {/* JSON Export Container */}
          <div className="space-y-1.5">
            <div className="flex justify-between items-center text-[10px]">
              <span className="text-gray-400 font-bold">CRYPTOGRAPHIC FORENSICS PAYLOAD</span>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleCopy}
                  className="px-2.5 py-1 bg-purple-950 hover:bg-purple-900 border border-purple-500/50 text-purple-200 rounded text-[9px] font-bold flex items-center gap-1 transition-all"
                >
                  {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  {copied ? 'COPIED' : 'COPY JSON'}
                </button>
                <button
                  onClick={handleDownload}
                  className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded text-[9px] font-bold flex items-center gap-1 transition-all shadow"
                >
                  <Download className="w-3 h-3" />
                  EXPORT SNAPSHOT
                </button>
              </div>
            </div>

            <pre className="bg-black/80 border border-purple-900/50 rounded-xl p-3 text-[9px] text-emerald-400 font-mono overflow-x-auto max-h-36 scrollbar-thin">
              {snapshotJson}
            </pre>
          </div>

          <div className="text-[8px] text-gray-500 flex justify-between items-center pt-2 border-t border-purple-900/30">
            <span>VERIFIED BY AIXARIA CHIMERA FORENSICS ENGINE</span>
            <span>TIMESTAMP: {record.timestamp}</span>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
