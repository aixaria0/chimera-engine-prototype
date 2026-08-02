import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Zap,
  Crown,
  Check,
  Award,
  DollarSign,
  TrendingUp,
  Key,
  Copy,
  Sparkles,
  Lock,
  Star,
  Download,
  AlertCircle
} from 'lucide-react';

interface Tier {
  id: 'initiate' | 'expert' | 'sovereign';
  name: string;
  price: string;
  period: string;
  description: string;
  badge?: string;
  popular?: boolean;
  features: string[];
}

export function Subscription() {
  const [activeTier, setActiveTier] = useState<'initiate' | 'expert' | 'sovereign'>(() => {
    try {
      return (localStorage.getItem('aixaria_user_tier') as any) || 'expert';
    } catch {
      return 'expert';
    }
  });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedUpgradeTier, setSelectedUpgradeTier] = useState<Tier | null>(null);
  const [generatedApiKey, setGeneratedApiKey] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem('aixaria_user_tier', activeTier);
    } catch (e) {
      console.error("Failed to save user tier:", e);
    }
  }, [activeTier]);

  const tiers: Tier[] = [
    {
      id: 'initiate',
      name: 'Initiate Tier',
      price: '$0',
      period: 'Forever Free',
      description: 'Standard simulator feed and basic quantum register visualizers.',
      features: [
        'Standard Quantum Simulator Stream',
        'Basic Qiskit Preset Profiles (Max 3)',
        '15-Minute Delayed Market Feed',
        'Standard Community Terminal Log',
        'Basic Gemini Chat Assistance'
      ]
    },
    {
      id: 'expert',
      name: 'Expert Pro Tier',
      price: '$49',
      period: 'per month',
      badge: 'RECOMMENDED',
      popular: true,
      description: 'Full live Binance WebSocket stream, 10k Monte Carlo ETH predictions, and BRST ghost alerts.',
      features: [
        'Live Binance WebSocket ETH/USDT Real-Time Stream',
        '10,000 Monte Carlo Quantum Wavefunction Predictions',
        'Real-Time BRST Ghost Field Vacuum Decay Alerts',
        'Unlimited Qiskit & PennyLane Preset Manager',
        'JSON / CSV Heatmap & Prediction Report Exports',
        'Priority AI Neural Chat with Search Grounding',
        'Dedicated Expert API Access Key'
      ]
    },
    {
      id: 'sovereign',
      name: 'Sovereign Enterprise',
      price: '$299',
      period: 'per month',
      badge: 'ULTIMATE',
      description: 'Sub-millisecond dedicated Gossip Relay node and custom noise model architecture.',
      features: [
        'Everything in Expert Pro Tier',
        'Dedicated Sub-Millisecond Gossip Mesh Relay Node',
        'Custom Qiskit Noise Models & Hardware Backends',
        'Institutional API Rate Limits (100k requests/min)',
        '24/7 Dedicated Quantum Systems Architect Support',
        'Custom White-Label Report Exports',
        'Multi-User Enterprise Seat License'
      ]
    }
  ];

  const handleOpenUpgrade = (tier: Tier) => {
    setSelectedUpgradeTier(tier);
    setIsModalOpen(true);
  };

  const handleConfirmUpgrade = () => {
    if (selectedUpgradeTier) {
      setActiveTier(selectedUpgradeTier.id);
      // Generate instant API key for Pro / Sovereign tiers
      const key = `aix_${selectedUpgradeTier.id}_${Math.random().toString(36).substring(2, 12)}_${Date.now()}`;
      setGeneratedApiKey(key);
    }
  };

  const handleCopyApiKey = () => {
    if (generatedApiKey) {
      navigator.clipboard.writeText(generatedApiKey);
      setCopiedKey(true);
      setTimeout(() => setCopiedKey(false), 2000);
    }
  };

  return (
    <div className="flex-1 flex flex-col gap-4 h-full text-gray-300 font-mono overflow-y-auto p-1 relative">
      
      {/* Top Banner: Valuation & Empire Status */}
      <div className="glass rounded-xl p-5 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 relative overflow-hidden">
        <div className="z-10">
          <div className="flex items-center gap-2">
            <Crown className="w-6 h-6 text-yellow-400 animate-pulse" />
            <h1 className="text-sm font-bold text-white tracking-widest">
              EXPERT SUBSCRIPTION & EMPIRE VALUATION METRICS
            </h1>
            <span className="bg-yellow-950 border border-yellow-500/50 text-yellow-300 text-[8px] font-bold px-2 py-0.5 rounded">
              VALUATION: $1,850,000 USD
            </span>
          </div>
          <p className="text-[9px] text-gray-400 mt-1 max-w-2xl">
            AixAria Chimera Engine represents a quantum-neural platform combining real-time cryptocurrency prediction, BRST field theory, and high-frequency gossip mesh algorithms.
          </p>
        </div>

        <div className="z-10 flex items-center gap-3">
          <div className="bg-black/60 border border-purple-900/50 px-3 py-2 rounded-lg text-[9px] flex flex-col items-end">
            <span className="text-gray-400">YOUR CURRENT SUBSCRIPTION</span>
            <span className="text-purple-300 font-bold uppercase">{activeTier} TIER ACTIVE</span>
          </div>
        </div>
      </div>

      {/* Subscription Tier Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {tiers.map((t) => {
          const isCurrent = activeTier === t.id;

          return (
            <div
              key={t.id}
              className={`glass rounded-xl p-5 flex flex-col justify-between gap-4 relative transition-all ${
                t.popular ? 'border-purple-500/80 shadow-[0_0_20px_rgba(168,85,247,0.2)]' : ''
              }`}
            >
              {t.badge && (
                <div className="absolute -top-2.5 right-4 bg-purple-600 text-white font-bold text-[8px] tracking-widest px-2.5 py-0.5 rounded-full shadow-lg">
                  {t.badge}
                </div>
              )}

              <div className="space-y-3">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-sm font-bold text-white tracking-wider">{t.name}</h3>
                    <p className="text-[9px] text-gray-400 mt-0.5">{t.description}</p>
                  </div>
                </div>

                <div className="flex items-baseline gap-1 pt-2 border-t border-purple-900/30">
                  <span className="text-2xl font-bold text-white">{t.price}</span>
                  <span className="text-[9px] text-gray-400">{t.period}</span>
                </div>

                <div className="space-y-2 pt-2">
                  <span className="text-[8px] text-purple-400 font-bold uppercase tracking-wider block">INCLUDED CAPABILITIES</span>
                  <ul className="space-y-1.5 text-[10px] text-gray-300">
                    {t.features.map((f, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <Check className="w-3.5 h-3.5 text-purple-400 shrink-0 mt-0.5" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div>
                {isCurrent ? (
                  <div className="w-full py-2 bg-purple-950/60 border border-purple-500/50 rounded-lg text-center text-purple-300 font-bold text-xs flex items-center justify-center gap-2">
                    <Check className="w-4 h-4 text-purple-400" />
                    CURRENT ACTIVE PLAN
                  </div>
                ) : (
                  <button
                    onClick={() => handleOpenUpgrade(t)}
                    className={`w-full py-2 rounded-lg font-bold text-xs transition-all flex items-center justify-center gap-2 shadow-lg ${
                      t.popular
                        ? 'bg-purple-600 hover:bg-purple-500 text-white shadow-purple-900/50'
                        : 'bg-white/10 hover:bg-white/20 text-white border border-white/20'
                    }`}
                  >
                    <Zap className="w-3.5 h-3.5" />
                    SELECT {t.name.toUpperCase()}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Valuation Breakdown Panel */}
      <div className="glass rounded-xl p-5 space-y-3">
        <h3 className="text-xs font-bold text-white tracking-widest flex items-center gap-2">
          <Award className="w-4 h-4 text-yellow-400" />
          AixAria CHIMERA ENGINE IP & ASSET VALUATION BREAKDOWN
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-[9px]">
          <div className="bg-black/50 border border-purple-900/40 p-3 rounded-lg flex flex-col justify-between">
            <span className="text-gray-400">QUANTUM NEURAL ALGORITHMS</span>
            <span className="text-lg font-bold text-purple-300 mt-1">$650,000</span>
            <span className="text-[8px] text-gray-500">BRST Ghost Decay & State Vector Matrix</span>
          </div>

          <div className="bg-black/50 border border-purple-900/40 p-3 rounded-lg flex flex-col justify-between">
            <span className="text-gray-400">ETH PREDICTION PIPELINE</span>
            <span className="text-lg font-bold text-purple-300 mt-1">$480,000</span>
            <span className="text-[8px] text-gray-500">Binance WS & Monte Carlo Engine</span>
          </div>

          <div className="bg-black/50 border border-purple-900/40 p-3 rounded-lg flex flex-col justify-between">
            <span className="text-gray-400">HYPER-GOSSIP MESH TECH</span>
            <span className="text-lg font-bold text-purple-300 mt-1">$420,000</span>
            <span className="text-[8px] text-gray-500">P2P Latency Routing & Consensus</span>
          </div>

          <div className="bg-black/50 border border-purple-900/40 p-3 rounded-lg flex flex-col justify-between">
            <span className="text-gray-400">MULTI-MODAL GEMINI AI INTERFACES</span>
            <span className="text-lg font-bold text-purple-300 mt-1">$300,000</span>
            <span className="text-[8px] text-gray-500">Chat, Voice Live Link, Vision & Image Synth</span>
          </div>
        </div>
      </div>

      {/* Upgrade Modal */}
      {isModalOpen && selectedUpgradeTier && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#0f091f] border border-purple-500/50 rounded-xl p-5 max-w-md w-full font-mono text-gray-200 flex flex-col gap-4 shadow-2xl">
            <div className="flex justify-between items-center border-b border-purple-900/50 pb-2">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Crown className="w-4 h-4 text-yellow-400" />
                CONFIRM {selectedUpgradeTier.name.toUpperCase()} SUBSCRIPTION
              </h3>
              <button onClick={() => { setIsModalOpen(false); setGeneratedApiKey(null); }} className="text-gray-400 hover:text-white">
                ✕
              </button>
            </div>

            {!generatedApiKey ? (
              <div className="space-y-4 text-xs">
                <p className="text-gray-300">
                  You are activating the <strong className="text-white">{selectedUpgradeTier.name}</strong> for <strong className="text-purple-300">{selectedUpgradeTier.price} {selectedUpgradeTier.period}</strong>.
                </p>

                <div className="bg-purple-950/40 border border-purple-900/50 p-3 rounded-lg space-y-2">
                  <span className="text-[9px] text-purple-300 font-bold block">INCLUDED EXPERT ACCESS:</span>
                  <ul className="space-y-1 text-[10px] text-gray-300">
                    {selectedUpgradeTier.features.map((f, i) => (
                      <li key={i} className="flex items-center gap-1.5">
                        <Check className="w-3 h-3 text-purple-400" />
                        {f}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    onClick={() => setIsModalOpen(false)}
                    className="px-3 py-1.5 bg-gray-800 hover:bg-gray-700 rounded text-gray-300 text-xs"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleConfirmUpgrade}
                    className="px-4 py-1.5 bg-purple-600 hover:bg-purple-500 rounded text-white font-bold text-xs flex items-center gap-1.5"
                  >
                    <Zap className="w-3.5 h-3.5" />
                    CONFIRM & ACTIVATE
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4 text-xs">
                <div className="bg-green-950/60 border border-green-500/50 p-3 rounded-lg text-green-300 flex items-center gap-2">
                  <Check className="w-5 h-5 text-green-400 shrink-0" />
                  <div>
                    <span className="font-bold block text-sm">SUBSCRIPTION ACTIVATED!</span>
                    <span className="text-[10px]">Your user account is now upgraded to {selectedUpgradeTier.name}.</span>
                  </div>
                </div>

                <div className="bg-black/80 border border-purple-900/60 p-3 rounded-lg space-y-1.5">
                  <span className="text-[9px] text-gray-400 block font-bold">YOUR PRO API ACCESS KEY</span>
                  <div className="flex items-center justify-between bg-purple-950/60 border border-purple-800 p-2 rounded text-[10px] font-mono text-yellow-300">
                    <span className="truncate pr-2">{generatedApiKey}</span>
                    <button onClick={handleCopyApiKey} className="text-purple-300 hover:text-white shrink-0">
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  {copiedKey && <span className="text-[8px] text-green-400 block text-right">COPIED TO CLIPBOARD</span>}
                </div>

                <button
                  onClick={() => { setIsModalOpen(false); setGeneratedApiKey(null); }}
                  className="w-full py-2 bg-purple-600 hover:bg-purple-500 text-white rounded font-bold text-xs"
                >
                  RETURN TO APPLICATION
                </button>
              </div>
            )}
          </div>
        </div>
      )}

    </div>
  );
}
