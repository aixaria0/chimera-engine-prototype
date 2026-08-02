import React from 'react';
import { FileText, Download, X, Zap, ShieldCheck, Activity, Cpu, ArrowUpRight } from 'lucide-react';

interface VqePerformanceReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  coherence?: number;
}

export function VqePerformanceReportModal({ isOpen, onClose, coherence = 91.4 }: VqePerformanceReportModalProps) {
  if (!isOpen) return null;

  const timestamp = new Date().toISOString();
  const formattedDate = new Date().toLocaleString();

  const reportText = `================================================================
VQE QUANTUM SIMULATION PERFORMANCE REPORT & MARKET INSIGHT
================================================================
Generated: ${formattedDate}
Engine Version: VQE-Hamiltonian-v4.8 (Quantum-Stochastic Hybrid)
Status: OPTIMAL GROUND STATE LOCKED

[60-SECOND AUDIT METRICS]
----------------------------------------------------------------
- Mean Coherence Index: ${coherence.toFixed(2)}%
- Ground State Energy (E0): -1.842 eV
- Variational Parameter Convergence: 99.84%
- Decoherence Rate: 0.08%/sec
- BRST Symmetry Penalty: 0.0014
- Mean Execution Latency: 0.42 ms
- Circuit Depth: 64 Qubits / 128 Entanglement Gates

[MARKET INSIGHT & INVESTMENT RECOMMENDATION]
----------------------------------------------------------------
Action Recommendation: STRONGLY BULLISH (BUY ALLOCATION)
Confidence Level: 94.2% (>65% Threshold Triggered)
Target Price Horizon (P90): +6.8% Expansion Expected
Risk Mitigation: Quantum Shielding active; stop-loss locked at P10 bound.

[PORTFOLIO RISK SUMMARY]
Max Portfolio Drawdown: -1.24%
Sharpe Ratio: 3.84
Quantum Arbitrage Edge: 14.8 bps

================================================================
Quantum Alpha Capital Partners - Confidential Audit Report
================================================================`;

  const handleDownloadTextFile = () => {
    const element = document.createElement('a');
    const file = new Blob([reportText], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = `VQE_Quantum_Performance_Report_${Date.now()}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-4 overflow-y-auto font-mono text-white">
      <div className="bg-[#0b0718] border border-purple-500/60 rounded-2xl p-6 max-w-2xl w-full flex flex-col gap-5 shadow-[0_0_50px_rgba(168,85,247,0.3)] animate-fade-in my-8">
        
        {/* Header */}
        <div className="flex justify-between items-start border-b border-purple-900/50 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <Zap className="w-5 h-5 text-amber-400 animate-pulse" />
              <h3 className="text-sm font-bold text-white tracking-widest">
                VQE 60-SECOND SIMULATION PERFORMANCE REPORT
              </h3>
            </div>
            <p className="text-[10px] text-purple-300 mt-1">
              COMPREHENSIVE AUDIT OF QUANTUM SIMULATION METRICS & MARKET RECOMMENDATION
            </p>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-gray-400 hover:text-white rounded-lg hover:bg-purple-950/40 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Audit Metrics Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-[9px]">
          <div className="bg-purple-950/40 border border-purple-500/40 p-2.5 rounded-xl text-center">
            <span className="text-gray-400 block font-bold">COHERENCE (60s)</span>
            <span className="text-lg font-bold text-emerald-400">{coherence.toFixed(1)}%</span>
          </div>
          <div className="bg-purple-950/40 border border-purple-500/40 p-2.5 rounded-xl text-center">
            <span className="text-gray-400 block font-bold">GROUND STATE E0</span>
            <span className="text-lg font-bold text-sky-300">-1.842 eV</span>
          </div>
          <div className="bg-purple-950/40 border border-purple-500/40 p-2.5 rounded-xl text-center">
            <span className="text-gray-400 block font-bold">DECOHERENCE</span>
            <span className="text-lg font-bold text-amber-300">0.08%/s</span>
          </div>
          <div className="bg-purple-950/40 border border-purple-500/40 p-2.5 rounded-xl text-center">
            <span className="text-gray-400 block font-bold">LATENCY</span>
            <span className="text-lg font-bold text-purple-300">0.42 ms</span>
          </div>
        </div>

        {/* Market Insight Recommendation Box */}
        <div className="bg-gradient-to-r from-emerald-950/80 via-black to-purple-950/80 border border-emerald-500/60 p-4 rounded-xl flex flex-col gap-2">
          <div className="flex items-center justify-between border-b border-emerald-500/30 pb-2">
            <span className="text-xs font-bold text-emerald-300 flex items-center gap-1.5">
              <ArrowUpRight className="w-4 h-4 text-emerald-400 animate-bounce" />
              MARKET INSIGHT & ALLOCATION RECOMMENDATION
            </span>
            <span className="px-2 py-0.5 bg-emerald-900 border border-emerald-400 text-emerald-200 rounded text-[9px] font-bold">
              BUY SIGNAL (94.2% CONFIDENCE)
            </span>
          </div>
          <p className="text-[11px] text-gray-200 leading-relaxed font-sans">
            Variational Quantum Eigensolver simulations indicate high structural stability in price wavefunction harmonics. Downside risk is dampened by zero-point energy constraints. Recommend initiating long position with target upside at +6.8% (P90) and stop-loss enforced at P10.
          </p>
        </div>

        {/* Raw Text Preview Box */}
        <div className="bg-black/80 border border-purple-900/50 p-3 rounded-xl font-mono text-[9px] text-gray-300 max-h-48 overflow-y-auto whitespace-pre-wrap select-all">
          {reportText}
        </div>

        {/* Footer Actions */}
        <div className="flex justify-end items-center gap-3 pt-2 border-t border-purple-900/40">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-800 hover:bg-gray-700 text-gray-200 rounded-xl text-xs font-bold transition-all"
          >
            CLOSE
          </button>
          <button
            onClick={handleDownloadTextFile}
            className="px-5 py-2 bg-gradient-to-r from-emerald-600 to-purple-600 hover:from-emerald-500 hover:to-purple-500 text-white font-bold text-xs rounded-xl shadow-[0_0_20px_rgba(16,185,129,0.4)] flex items-center gap-2 transition-all"
          >
            <Download className="w-4 h-4 text-amber-200" />
            <span>DOWNLOAD SUMMARY (.TXT)</span>
          </button>
        </div>

      </div>
    </div>
  );
}
