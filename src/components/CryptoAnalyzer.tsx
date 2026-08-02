import React, { useState, useEffect } from 'react';
import { ShieldAlert, Play, Pause, RotateCcw, Cpu, Lock, Terminal, CheckCircle2, Zap, Key } from 'lucide-react';

interface CipherTarget {
  id: string;
  name: string;
  hash: string;
  bitLength: number;
  complexity: string;
}

const CIPHER_TARGETS: CipherTarget[] = [
  {
    id: 'target_1',
    name: 'Quantum-Resistant Kyber-1024',
    hash: '0x8f7a3c9e2b1d4f0a6e5d8c7b9a0e1f2d3c4b5a6e7f8a9b0c1d2e3f4a5b6c7d8e',
    bitLength: 1024,
    complexity: 'LATTICE-BASED (PQC)'
  },
  {
    id: 'target_2',
    name: 'SHA-256 Ephemeral Block Header',
    hash: '000000000000000000028e3b1c9a4f6d8e0b2c4a6f8e0d2b4c6a8f0e2d4b6c8a',
    bitLength: 256,
    complexity: 'STANDARD CRACKING'
  },
  {
    id: 'target_3',
    name: 'Dilithium-5 Quantum Signature',
    hash: '0xd4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5',
    bitLength: 512,
    complexity: 'HIGH ENTROPY MATRIX'
  }
];

export function CryptoAnalyzer() {
  const [selectedTarget, setSelectedTarget] = useState<CipherTarget>(CIPHER_TARGETS[0]);
  const [isAttacking, setIsAttacking] = useState<boolean>(false);
  const [progress, setProgress] = useState<number>(14.2);
  const [hashRate, setHashRate] = useState<number>(18.4); // GH/s
  const [testedKeys, setTestedKeys] = useState<number>(412800000);
  const [candidateStream, setCandidateStream] = useState<string[]>([]);
  const [foundKey, setFoundKey] = useState<string | null>(null);

  // Simulated Grover search loop
  useEffect(() => {
    let interval: any;

    if (isAttacking) {
      interval = setInterval(() => {
        setProgress(prev => {
          if (prev >= 99.9) {
            setIsAttacking(false);
            setFoundKey(`0xQISKIT_${Math.random().toString(36).substring(2, 10).toUpperCase()}`);
            return 100;
          }
          return parseFloat((prev + Math.random() * 0.4).toFixed(2));
        });

        setHashRate(prev => parseFloat((18 + Math.random() * 3).toFixed(2)));
        setTestedKeys(prev => prev + Math.floor(Math.random() * 1500000));

        // Append candidate key stream
        const candidate = `0x${Math.random().toString(16).substring(2, 10)}... -> HASH MATCH ${(Math.random() * 0.05).toFixed(4)}%`;
        setCandidateStream(prev => [candidate, ...prev.slice(0, 15)]);
      }, 500);
    }

    return () => clearInterval(interval);
  }, [isAttacking]);

  const resetAttack = () => {
    setIsAttacking(false);
    setProgress(0);
    setFoundKey(null);
    setCandidateStream([]);
  };

  return (
    <div className="glass rounded-xl p-4 flex flex-col gap-4 font-mono text-gray-200">
      
      {/* Header */}
      <div className="flex justify-between items-center border-b border-purple-900/40 pb-2">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-red-950 border border-red-800 rounded-lg">
            <Lock className="w-5 h-5 text-red-400 animate-pulse" />
          </div>
          <div>
            <h2 className="text-xs font-bold text-white tracking-widest flex items-center gap-2">
              GROVER QUANTUM CRYPTO ANALYZER
            </h2>
            <p className="text-[9px] text-gray-400">PARALLEL HYPER-THREADED BRUTE-FORCE SOLVER</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsAttacking(!isAttacking)}
            className={`px-3 py-1.5 rounded text-xs font-bold flex items-center gap-1.5 transition-all shadow-lg ${
              isAttacking 
                ? 'bg-amber-600 hover:bg-amber-500 text-white' 
                : 'bg-red-600 hover:bg-red-500 text-white'
            }`}
          >
            {isAttacking ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {isAttacking ? 'PAUSE SOLVER' : 'START BRUTE-FORCE'}
          </button>

          <button
            onClick={resetAttack}
            className="px-2.5 py-1.5 bg-black/60 border border-purple-900/50 hover:border-purple-500/50 rounded text-xs text-purple-300 font-bold transition-all"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Cipher Target Selector */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
        {CIPHER_TARGETS.map(t => (
          <button
            key={t.id}
            onClick={() => {
              setSelectedTarget(t);
              resetAttack();
            }}
            className={`p-2.5 rounded-lg border text-left flex flex-col gap-1 transition-all ${
              selectedTarget.id === t.id
                ? 'bg-purple-950/80 border-purple-400 text-white shadow-[0_0_10px_rgba(168,85,247,0.3)]'
                : 'bg-black/40 border-purple-900/30 text-gray-400 hover:text-gray-200'
            }`}
          >
            <div className="flex justify-between items-center text-[10px] font-bold">
              <span className="text-purple-300 truncate">{t.name}</span>
              <span className="text-gray-500">{t.bitLength}-BIT</span>
            </div>
            <p className="text-[8px] text-gray-500 truncate">{t.hash}</p>
          </button>
        ))}
      </div>

      {/* Target Details and Progress Bar */}
      <div className="bg-black/60 border border-purple-900/40 rounded-xl p-4 flex flex-col gap-3">
        <div className="flex justify-between items-center text-[10px]">
          <span className="text-gray-400">TARGET HASH:</span>
          <span className="text-yellow-300 font-mono tracking-wider break-all max-w-[320px] truncate">{selectedTarget.hash}</span>
        </div>

        {/* Animated Progress Bar */}
        <div className="space-y-1">
          <div className="flex justify-between items-center text-[10px]">
            <span className="text-gray-400 font-bold">GROVER SEARCH PROGRESS</span>
            <span className="text-purple-300 font-bold">{progress}%</span>
          </div>

          <div className="h-3 bg-black border border-purple-900/60 rounded-full overflow-hidden relative">
            <div
              className="h-full bg-gradient-to-r from-purple-600 via-amber-500 to-red-500 transition-all duration-300 relative"
              style={{ width: `${progress}%` }}
            >
              <div className="absolute inset-0 bg-white/20 animate-pulse"></div>
            </div>
          </div>
        </div>

        {/* Live Attack Metrics */}
        <div className="grid grid-cols-3 gap-2 text-[9px] pt-1">
          <div className="bg-purple-950/40 p-2 rounded border border-purple-900/30 flex flex-col">
            <span className="text-gray-500">HASH RATE</span>
            <span className="text-purple-300 font-bold text-xs">{hashRate} GH/s</span>
          </div>
          <div className="bg-purple-950/40 p-2 rounded border border-purple-900/30 flex flex-col">
            <span className="text-gray-500">KEYS TESTED</span>
            <span className="text-white font-bold text-xs">{testedKeys.toLocaleString()}</span>
          </div>
          <div className="bg-purple-950/40 p-2 rounded border border-purple-900/30 flex flex-col">
            <span className="text-gray-500">EST. TIME TO COLLISION</span>
            <span className="text-green-400 font-bold text-xs">{(100 - progress).toFixed(0)}s</span>
          </div>
        </div>
      </div>

      {/* Terminal Candidate Hash Stream */}
      <div className="bg-black/90 border border-purple-900/50 rounded-xl p-3 h-[120px] overflow-y-auto font-mono text-[9px] space-y-1">
        <div className="text-gray-500 flex items-center gap-1.5 border-b border-purple-900/30 pb-1 mb-1">
          <Terminal className="w-3 h-3 text-purple-400" />
          <span>GROVER CANDIDATE HASH DECRYPTION STREAM</span>
        </div>

        {foundKey ? (
          <div className="bg-green-950/80 border border-green-500 text-green-300 p-2 rounded font-bold flex items-center justify-between animate-bounce">
            <span className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-green-400" />
              KEY FOUND: {foundKey}
            </span>
            <button
              onClick={() => navigator.clipboard.writeText(foundKey)}
              className="text-[8px] bg-green-900 px-2 py-0.5 rounded text-white"
            >
              COPY KEY
            </button>
          </div>
        ) : (
          candidateStream.map((line, idx) => (
            <div key={idx} className="text-purple-400/80 flex items-center gap-2">
              <span className="text-purple-600">&gt;</span>
              <span>{line}</span>
            </div>
          ))
        )}
      </div>

    </div>
  );
}
