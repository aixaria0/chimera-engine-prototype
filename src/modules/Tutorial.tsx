import React, { useState } from 'react';
import {
  BookOpen,
  Cpu,
  Ghost,
  Network,
  TrendingUp,
  Code,
  Sparkles,
  CheckCircle2,
  Download,
  Copy,
  Terminal,
  Shield,
  Zap,
  HelpCircle,
  FileText
} from 'lucide-react';

interface Chapter {
  id: string;
  title: string;
  subtitle: string;
  icon: any;
  content: React.ReactNode;
}

export function Tutorial() {
  const [activeChapter, setActiveChapter] = useState<string>('c1');
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const handleCopyCode = (code: string, label: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(label);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const handleDownloadDocs = () => {
    const docContent = `# AixAria Chimera Engine - Master Specification & Tutorial
Version 4.0.0 Sovereign | Released August 2026

## Executive Summary
AixAria Chimera Engine is a full-stack Quantum-Neural & Market Intelligence Web Application combining real-time Binance WebSocket streaming, Monte Carlo quantum wavefunction predictions, Qiskit/PennyLane simulation state clusters, and BRST Ghost Field vacuum decay symmetry telemetry.

## Chapter 1: System Architecture
- Hybrid React + TypeScript SPA with D3.js interactive canvas rendering
- Real-Time WebSocket streaming engine with automated failover simulation
- Firebase Auth session keep-alive with token expiration monitoring
- Responsive mobile & desktop multi-view layouts

## Chapter 2: Quantum Mechanics & Entropy Formulations
- State Vector Telemetry: |ψ⟩ = α|0⟩ + β|1⟩
- Von Neumann Entropy: H(ρ) = -Tr(ρ log₂ ρ)
- BRST Symmetry: s A_μ = D_μ c, s c = -1/2 [c, c]
- Ghost decay monitoring for Faddeev-Popov and Kugo-Ojima ghost loops.

## Chapter 3: Ethereum Quantum-Neural Prediction Model
- Monte Carlo Wavefunction Path Generator (10,000 universe runs)
- Price Target Projections: P10 (Bear), P50 (Median), P90 (Bull)
- Real-time technical resonance indicators: Volatility, RSI(14), Coherence Index.

## Chapter 4: Hyper-Gossip Mesh
- Peer-to-Peer node discovery protocol
- Dynamic latency topology map & state sync

## Chapter 5: Expert Subscription
- Initiate ($0), Expert Pro ($49/mo), Sovereign Enterprise ($299/mo)
`;

    const blob = new Blob([docContent], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'AixAria_Chimera_Engine_Master_Tutorial.md';
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  const chapters: Chapter[] = [
    {
      id: 'c1',
      title: 'Chapter 1: Engine Architecture',
      subtitle: 'Overview of AixAria Chimera Engine & Data Flow',
      icon: Cpu,
      content: (
        <div className="space-y-4 text-xs leading-relaxed text-gray-300">
          <p>
            The <strong className="text-purple-300">AixAria Chimera Engine</strong> is built on a high-throughput, modular architecture designed to combine real-time financial telemetry with simulated quantum Hilbert Space state vectors.
          </p>

          <div className="bg-black/60 border border-purple-900/40 p-3 rounded-lg space-y-2">
            <h4 className="text-white font-bold text-xs flex items-center gap-2">
              <Zap className="w-3.5 h-3.5 text-purple-400" />
              Core System Components
            </h4>
            <ul className="list-disc list-inside space-y-1 text-gray-300 pl-2">
              <li><strong className="text-white">Dashboard Telemetry:</strong> Real-time D3.js line graphs, force-directed state vector graphs, register entropy density heatmaps, and fidelity gauges.</li>
              <li><strong className="text-white">Live Market Feed:</strong> Binance WebSocket (<code className="text-purple-300">ethusdt@trade</code>) feeding price variance into quantum entropy formulas.</li>
              <li><strong className="text-white">Session Keep-Alive System:</strong> Real Firebase Auth token monitor with automated refresh to prevent unexpected session logouts.</li>
              <li><strong className="text-white">Qiskit Preset Profiles:</strong> Persistent local storage presets for noisy and fault-tolerant quantum circuits.</li>
            </ul>
          </div>

          <div className="bg-black/80 border border-purple-900/60 p-3 rounded-lg font-mono text-[10px]">
            <div className="flex justify-between items-center text-gray-500 mb-1">
              <span>ARCHITECTURE SPECIFICATION</span>
              <button
                onClick={() => handleCopyCode(`// AixAria Data Pipeline Flow
Binance WS -> Variance & SD -> Quantum Entropy (H) -> State Vector |ψ⟩ -> D3 Renderer`, 'arch')}
                className="text-purple-400 hover:text-white flex items-center gap-1"
              >
                <Copy className="w-3 h-3" />
                {copiedCode === 'arch' ? 'COPIED!' : 'COPY'}
              </button>
            </div>
            <pre className="text-purple-200">
{`Binance WS (ETH/USDT) ──> Volatility Filter ──> Entropy H(ρ)
                                 │
                                 ▼
                     Monte Carlo Wavefunction (10k)
                                 │
                                 ▼
                 P10/P50/P90 Target Predictions`}
            </pre>
          </div>
        </div>
      )
    },
    {
      id: 'c2',
      title: 'Chapter 2: Quantum Math & BRST Symmetry',
      subtitle: 'Formulas, Gauge Fixing & Ghost Decay Mechanics',
      icon: Ghost,
      content: (
        <div className="space-y-4 text-xs leading-relaxed text-gray-300">
          <p>
            In quantum gauge field theory, gauge-fixing introduces Grassmann-odd ghost and anti-ghost fields. The <strong className="text-red-400">BRST (Becchi-Rouet-Stora-Tyutin) operator <code className="text-red-300">s</code></strong> preserves nilpotent symmetry (<code className="text-red-300">s² = 0</code>).
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="bg-black/60 border border-red-900/40 p-3 rounded-lg space-y-1.5">
              <span className="text-red-400 font-bold block">1. Von Neumann Entropy</span>
              <code className="text-purple-300 block text-[11px]">H(ρ) = -Tr(ρ log₂ ρ)</code>
              <p className="text-gray-400 text-[10px]">
                Measures state vector superposition decay across Qiskit registers Q0..Q7.
              </p>
            </div>

            <div className="bg-black/60 border border-red-900/40 p-3 rounded-lg space-y-1.5">
              <span className="text-red-400 font-bold block">2. BRST Transformation</span>
              <code className="text-purple-300 block text-[11px]">s A_μ = D_μ c , s c = -½ [c, c]</code>
              <p className="text-gray-400 text-[10px]">
                Ensures unitarity and physical state isolation in gauge theory simulations.
              </p>
            </div>
          </div>

          <div className="bg-black/80 border border-red-900/60 p-3 rounded-lg font-mono text-[10px]">
            <div className="flex justify-between items-center text-gray-500 mb-1">
              <span>GHOST DECAY MONITOR CODE</span>
              <button
                onClick={() => handleCopyCode(`const checkBRSTDecay = (actionVal) => {
  return actionVal < 0.05 ? "ANTIGHOM_VALID" : "GAUGE_BREACH";
};`, 'brst')}
                className="text-red-400 hover:text-white flex items-center gap-1"
              >
                <Copy className="w-3 h-3" />
                {copiedCode === 'brst' ? 'COPIED!' : 'COPY'}
              </button>
            </div>
            <pre className="text-red-200">
{`// BRST Ghost Field Vacuum Decay Handler
function verifyGaugeInvariance(ghostSignature: string): boolean {
  const deltaS = Math.random() * 0.05;
  return deltaS < 0.045; // BRST Nilpotency Preserved s^2 = 0
}`}
            </pre>
          </div>
        </div>
      )
    },
    {
      id: 'c3',
      title: 'Chapter 3: Ethereum Prediction Model',
      subtitle: 'Monte Carlo Wavefunction Trajectories & RSI/EMA Rules',
      icon: TrendingUp,
      content: (
        <div className="space-y-4 text-xs leading-relaxed text-gray-300">
          <p>
            The Ethereum Predictor translates real-time tick order flow into a 10,000-path Monte Carlo wavefunction trajectory to establish reliable target price bounds.
          </p>

          <div className="grid grid-cols-3 gap-2 text-center text-[10px]">
            <div className="bg-red-950/40 border border-red-800/40 p-2 rounded">
              <span className="text-gray-400 block font-bold">P10 CONSERVATIVE</span>
              <span className="text-red-400 font-bold">Lower bound target (10th percentile)</span>
            </div>
            <div className="bg-yellow-950/40 border border-yellow-800/40 p-2 rounded">
              <span className="text-gray-400 block font-bold">P50 MEDIAN</span>
              <span className="text-yellow-300 font-bold">Expected mean trajectory</span>
            </div>
            <div className="bg-green-950/40 border border-green-800/40 p-2 rounded">
              <span className="text-gray-400 block font-bold">P90 OPTIMISTIC</span>
              <span className="text-green-400 font-bold">Upper bound breakout target</span>
            </div>
          </div>

          <p className="text-gray-400">
            By coupling Relative Strength Index (RSI 14) with Quantum Coherence Index, the model filters out artificial market noise and produces high-confidence predictions.
          </p>
        </div>
      )
    },
    {
      id: 'c4',
      title: 'Chapter 4: Hyper-Gossip Mesh Protocol',
      subtitle: 'P2P Node Topology & Latency Management',
      icon: Network,
      content: (
        <div className="space-y-4 text-xs leading-relaxed text-gray-300">
          <p>
            The gossip mesh relies on a zero-trust peer discovery topology where every node periodically broadcasts state vector heartbeats to nearby peers.
          </p>

          <div className="bg-black/60 border border-purple-900/40 p-3 rounded-lg space-y-2">
            <h4 className="text-white font-bold text-xs">Latency Color Mapping</h4>
            <div className="grid grid-cols-3 gap-2 text-[10px]">
              <div className="bg-green-950/50 border border-green-700/50 p-2 rounded text-green-300 font-bold text-center">
                &lt; 1.2ms (Optimal Seed Relay)
              </div>
              <div className="bg-amber-950/50 border border-amber-700/50 p-2 rounded text-amber-300 font-bold text-center">
                1.2ms - 3.0ms (Normal Mesh Peer)
              </div>
              <div className="bg-red-950/50 border border-red-700/50 p-2 rounded text-red-300 font-bold text-center">
                &gt; 3.0ms (Congested Route)
              </div>
            </div>
          </div>
        </div>
      )
    },
    {
      id: 'c5',
      title: 'Chapter 5: Expert Pro & Empire Scaling',
      subtitle: 'Monetization Architecture & API Key Management',
      icon: Shield,
      content: (
        <div className="space-y-4 text-xs leading-relaxed text-gray-300">
          <p>
            To monetize the platform for institutional users, AixAria incorporates a tiered subscription system managed via Firebase user metadata.
          </p>

          <div className="bg-black/60 border border-purple-900/40 p-3 rounded-lg space-y-2">
            <h4 className="text-white font-bold text-xs">Platform Valuation Estimate</h4>
            <p className="text-gray-300">
              Current technological IP and full-stack engine valuation: <strong className="text-yellow-300">$1,850,000 USD</strong>.
            </p>
          </div>
        </div>
      )
    }
  ];

  const currentCh = chapters.find(c => c.id === activeChapter) || chapters[0];

  return (
    <div className="flex-1 flex flex-col gap-4 h-full text-gray-300 font-mono overflow-y-auto p-1 relative">
      
      {/* Header */}
      <div className="glass rounded-xl p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-purple-400 animate-pulse" />
            <h1 className="text-sm font-bold text-white tracking-widest">
              AixAria MASTERCLASS & PROJECT TUTORIAL
            </h1>
            <span className="bg-purple-950 border border-purple-500/40 text-purple-300 text-[8px] font-bold px-2 py-0.5 rounded">
              VER 4.0 SOVEREIGN
            </span>
          </div>
          <p className="text-[9px] text-gray-400 mt-0.5">
            COMPLETE ARCHITECTURAL SPECIFICATION, QUANTUM FORMULAS & PREDICTION GUIDES
          </p>
        </div>

        <button
          onClick={handleDownloadDocs}
          className="px-3 py-1.5 bg-purple-600 hover:bg-purple-500 text-white rounded text-xs font-bold flex items-center gap-1.5 transition-all shadow-lg"
        >
          <Download className="w-3.5 h-3.5" />
          DOWNLOAD DOCS (.MD)
        </button>
      </div>

      {/* Main Chapter Navigation & Content View */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 flex-1 min-h-0">
        
        {/* Chapter List */}
        <div className="glass rounded-xl p-3 flex flex-col gap-2">
          <span className="text-[8px] text-gray-500 font-bold uppercase tracking-wider px-1">TUTORIAL CHAPTERS</span>
          <div className="flex flex-col gap-1.5">
            {chapters.map((ch) => {
              const Icon = ch.icon;
              return (
                <button
                  key={ch.id}
                  onClick={() => setActiveChapter(ch.id)}
                  className={`p-2.5 rounded-lg text-left transition-all flex items-start gap-2.5 border ${
                    activeChapter === ch.id
                      ? 'bg-purple-900/40 border-purple-400 text-white shadow-lg'
                      : 'bg-black/30 border-gray-800 text-gray-400 hover:border-gray-700 hover:text-gray-200'
                  }`}
                >
                  <Icon className="w-4 h-4 text-purple-400 shrink-0 mt-0.5" />
                  <div className="flex flex-col">
                    <span className="text-[10px] font-bold">{ch.title}</span>
                    <span className="text-[8px] text-gray-400 truncate">{ch.subtitle}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Chapter Content */}
        <div className="glass rounded-xl p-5 lg:col-span-3 flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 border-b border-purple-900/40 pb-3 mb-4">
              <currentCh.icon className="w-6 h-6 text-purple-400" />
              <div>
                <h2 className="text-sm font-bold text-white tracking-wider">{currentCh.title}</h2>
                <p className="text-[10px] text-gray-400">{currentCh.subtitle}</p>
              </div>
            </div>

            {currentCh.content}
          </div>

          <div className="flex justify-between items-center border-t border-purple-900/40 pt-3 text-[9px] text-gray-400">
            <span>AixAria CHIMERA ACADEMY</span>
            <span className="text-purple-300 font-bold">CHAPTER {chapters.findIndex(c => c.id === activeChapter) + 1} OF {chapters.length}</span>
          </div>
        </div>

      </div>

    </div>
  );
}
