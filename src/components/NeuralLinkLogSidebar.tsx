import React, { useState, useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { Terminal, Filter, Pause, Play, Trash2, Copy, Check, Search, Activity, Zap, ShieldAlert, Cpu, Ghost } from 'lucide-react';

export interface LogEntry {
  id: string;
  timestamp: string;
  level: 'INFO' | 'QUANTUM' | 'WARN' | 'DECAY';
  message: string;
}

interface NeuralLinkLogSidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

export function NeuralLinkLogSidebar({ isOpen = true, onClose }: NeuralLinkLogSidebarProps) {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [filterLevel, setFilterLevel] = useState<'ALL' | 'INFO' | 'QUANTUM' | 'WARN' | 'DECAY'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [isPaused, setIsPaused] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isDebugMode, setIsDebugMode] = useState(false);
  
  const logEndRef = useRef<HTMLDivElement>(null);
  const brstScatterRef = useRef<SVGSVGElement>(null);

  // Auto-generate BRST ghost particle effect scatter plot
  useEffect(() => {
    if (!brstScatterRef.current || isPaused) return;

    const svg = d3.select(brstScatterRef.current);
    svg.selectAll('*').remove();

    const width = 280;
    const height = 120;
    const margin = { top: 10, right: 10, bottom: 20, left: 30 };
    const innerW = width - margin.left - margin.right;
    const innerH = height - margin.top - margin.bottom;

    const g = svg.append('g').attr('transform', `translate(${margin.left}, ${margin.top})`);

    const numParticles = 40;
    const particles = Array.from({ length: numParticles }, () => ({
      x: Math.random() * innerW,
      y: Math.random() * innerH,
      r: Math.random() * 2 + 1,
      opacity: Math.random() * 0.5 + 0.2,
      isFiltered: Math.random() > 0.6 // Represents noise that gets filtered
    }));

    const xScale = d3.scaleLinear().domain([0, innerW]).range([0, innerW]);
    const yScale = d3.scaleLinear().domain([0, innerH]).range([innerH, 0]);

    // Grid
    g.append('g')
      .attr('stroke', 'rgba(139, 92, 246, 0.1)')
      .selectAll('line')
      .data(yScale.ticks(3))
      .enter()
      .append('line')
      .attr('x1', 0).attr('x2', innerW)
      .attr('y1', d => yScale(d)).attr('y2', d => yScale(d));

    g.selectAll('circle')
      .data(particles)
      .enter()
      .append('circle')
      .attr('cx', d => d.x)
      .attr('cy', d => d.y)
      .attr('r', d => d.r)
      .attr('fill', d => d.isFiltered ? '#3b82f6' : '#a855f7')
      .attr('opacity', d => d.opacity)
      .attr('filter', 'drop-shadow(0px 0px 2px rgba(168,85,247,0.5))')
      .append('animate')
      .attr('attributeName', 'cy')
      .attr('values', d => `${d.y};${d.y - (Math.random() * 10 + 5)};${d.y}`)
      .attr('dur', d => `${Math.random() * 2 + 1.5}s`)
      .attr('repeatCount', 'indefinite');

    // Add trend line (virtual state influence)
    const lineData = Array.from({ length: 5 }, (_, i) => ({
      x: (i / 4) * innerW,
      y: innerH / 2 + Math.sin(i + (Date.now() / 500)) * 20
    }));

    const line = d3.line<any>()
      .x(d => d.x)
      .y(d => d.y)
      .curve(d3.curveBasis);

    g.append('path')
      .datum(lineData)
      .attr('fill', 'none')
      .attr('stroke', '#10b981')
      .attr('stroke-width', 1.5)
      .attr('opacity', 0.8)
      .attr('stroke-dasharray', '3,3')
      .attr('d', line);

    // Axes styling
    g.append('g')
      .attr('transform', `translate(0, ${innerH})`)
      .call(d3.axisBottom(xScale).ticks(0).tickSize(0))
      .select('.domain').attr('stroke', 'rgba(255,255,255,0.1)');

    g.append('g')
      .call(d3.axisLeft(yScale).ticks(3).tickSize(0).tickFormat(() => ''))
      .select('.domain').attr('stroke', 'rgba(255,255,255,0.1)');

  }, [logs, isPaused]);

  // Generate initial real-time log entries
  useEffect(() => {
    const initial: LogEntry[] = [
      { id: '1', timestamp: new Date().toLocaleTimeString(), level: 'INFO', message: 'AixAria Chimera Engine initialized on Port 3000.' },
      { id: '2', timestamp: new Date().toLocaleTimeString(), level: 'QUANTUM', message: 'Qiskit Aer Simulator state vector compiled (3 Qubits).' },
      { id: '3', timestamp: new Date().toLocaleTimeString(), level: 'INFO', message: 'Gossip protocol mesh 8/8 nodes synchronized.' },
      { id: '4', timestamp: new Date().toLocaleTimeString(), level: 'DECAY', message: 'BRST Ghost field vacuum fluctuation detected: 0.042 H.' },
    ];
    setLogs(initial);
  }, []);

  // Streaming real-time events interval
  useEffect(() => {
    if (isPaused) return;

    const interval = setInterval(() => {
      const levels: LogEntry['level'][] = ['INFO', 'QUANTUM', 'WARN', 'DECAY'];
      const randomLevel = levels[Math.floor(Math.random() * levels.length)];

      const sampleMessages: Record<LogEntry['level'], string[]> = isDebugMode ? {
        INFO: [
          'DEBUG [Thread-402]: BRST ghost field equation check: Q_B |ψ⟩ = 0.',
          'DEBUG [Network-02]: TCP handshake with Relay-Node-X established in 0.4ms.',
          'DEBUG [Core]: Memory allocation 0x7FFF8A4302 for quantum state vector mapping.',
          'DEBUG [Sync]: Validator signature 0x82F1... verified.'
        ],
        QUANTUM: [
          'RAW [StateVector]: |ψ⟩ = α|0⟩ + β|1⟩, |α|² + |β|² = 0.99984.',
          'RAW [Qiskit]: transpiler pass unroll_3q finished in 1.2ms.',
          'RAW [Aer]: Noise model instance loaded with depolarizing error probability 0.001.',
          'RAW [Entanglement]: CNOT gate parity check complete.'
        ],
        WARN: [
          'TRACE [Exception]: Potential memory leak in D3 node binding (garbage collected).',
          'TRACE [Network]: Packet collision rate exceeded 0.05% threshold.',
          'TRACE [Physics]: Non-Hermitian Hamiltonian detected in step 4.'
        ],
        DECAY: [
          'BRST-GHOST [Anomaly]: Gauge fixing condition violation detected.',
          'BRST-GHOST [Fermion]: Ghost/anti-ghost pair annihilation logged.',
          'BRST-GHOST [Vacuum]: False vacuum decay simulation localized to sector 7.'
        ]
      } : {
        INFO: [
          'Binance/Coinbase WebSocket tick received: ETH/USD $1,867.50.',
          'Gossip protocol sync ping: 1.2ms latency.',
          'Firestore cloud state backup completed.',
          'Keep Alive Heartbeat token verified.'
        ],
        QUANTUM: [
          'Aer State vector fidelity: 99.4% coherence.',
          'OpenQASM circuit gate depth verified at 8.',
          'Superposition state |001⟩ amplitude shift: +0.02.',
          'Bloch sphere phase angle rotation: 0.45 rad.'
        ],
        WARN: [
          'Entropy harmonic fluctuation spike: 0.89 H.',
          'Gossip node RELAY-EU-CENTRAL delay: 3.1ms.',
          'Quantum noise depolarizing error threshold near limit.'
        ],
        DECAY: [
          'BRST Ghost particle decay event triggered.',
          'Decoherence attenuation active on register Q2.',
          'Session token TTL countdown tick.'
        ]
      };

      const messages = sampleMessages[randomLevel];
      const message = messages[Math.floor(Math.random() * messages.length)];

      const newEntry: LogEntry = {
        id: Math.random().toString(36).substring(2, 9),
        timestamp: new Date().toLocaleTimeString(),
        level: randomLevel,
        message
      };

      setLogs(prev => [...prev.slice(-99), newEntry]);
    }, 2500);

    return () => clearInterval(interval);
  }, [isPaused]);

  // Auto scroll
  useEffect(() => {
    if (!isPaused) {
      logEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [logs, isPaused]);

  const filteredLogs = logs.filter(log => {
    const matchesFilter = filterLevel === 'ALL' || log.level === filterLevel;
    const matchesSearch = log.message.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          log.level.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const copyLogs = () => {
    const text = logs.map(l => `[${l.timestamp}] [${l.level}] ${l.message}`).join('\n');
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="w-full lg:w-80 glass border-l border-purple-900/30 flex flex-col h-full font-mono text-[10px] select-none shrink-0 overflow-hidden">
      
      {/* Sidebar Header */}
      <div className="p-3 border-b border-purple-900/40 bg-black/60 flex justify-between items-center shrink-0">
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 text-purple-400 animate-pulse" />
          <span className="font-bold text-white tracking-widest text-xs">NEURAL LINK LOG</span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setIsPaused(!isPaused)}
            className="p-1 hover:bg-purple-900/40 rounded text-purple-300"
            title={isPaused ? "Resume Live Log" : "Pause Live Log"}
          >
            {isPaused ? <Play className="w-3.5 h-3.5 text-green-400" /> : <Pause className="w-3.5 h-3.5 text-amber-400" />}
          </button>
          <button
            onClick={() => setLogs([])}
            className="p-1 hover:bg-purple-900/40 rounded text-purple-300"
            title="Clear Logs"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={copyLogs}
            className="p-1 hover:bg-purple-900/40 rounded text-purple-300"
            title="Copy All Logs"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-2 border-b border-purple-900/30 bg-black/40 flex flex-col gap-2 shrink-0">
        <div className="flex items-center gap-2 bg-black/60 border border-purple-900/40 rounded px-2 py-1">
          <Search className="w-3 h-3 text-purple-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search terminal events..."
            className="w-full bg-transparent border-none text-purple-200 outline-none text-[9px] placeholder-purple-800"
          />
        </div>

        <div className="flex gap-1 overflow-x-auto pb-0.5">
          {(['ALL', 'INFO', 'QUANTUM', 'WARN', 'DECAY'] as const).map(lvl => (
            <button
              key={lvl}
              onClick={() => setFilterLevel(lvl)}
              className={`px-2 py-0.5 rounded text-[8px] font-bold border transition-all ${
                filterLevel === lvl
                  ? 'bg-purple-600 text-white border-purple-400'
                  : 'bg-black/40 border-purple-900/30 text-gray-400 hover:text-white'
              }`}
            >
              {lvl}
            </button>
          ))}
        </div>
        
        <div className="flex items-center gap-2 mt-1">
          <span className="text-[8px] text-gray-500 font-bold">MODE:</span>
          <button
            onClick={() => setIsDebugMode(false)}
            className={`px-2 py-0.5 rounded text-[8px] font-bold transition-all ${!isDebugMode ? 'bg-purple-900/80 text-white border-purple-400 border' : 'text-gray-500 hover:text-gray-300'}`}
          >
            PROD
          </button>
          <button
            onClick={() => setIsDebugMode(true)}
            className={`px-2 py-0.5 rounded text-[8px] font-bold transition-all ${isDebugMode ? 'bg-amber-900/80 text-amber-300 border-amber-400 border' : 'text-gray-500 hover:text-gray-300'}`}
          >
            RAW DEBUG
          </button>
        </div>
      </div>

      {/* BRST Ghost Protocol Monitor */}
      <div className="p-3 border-b border-purple-900/40 bg-black/80 shrink-0">
        <div className="flex justify-between items-center mb-2">
          <div className="flex items-center gap-1.5 text-white font-bold tracking-widest text-[9px]">
            <Ghost className="w-3 h-3 text-purple-400" />
            BRST GHOST PROTOCOL
          </div>
          <div className="text-[7px] text-gray-500 border border-purple-900/50 px-1 py-0.5 rounded">
            NOISE FILTRATION
          </div>
        </div>
        <div className="h-[120px] bg-black/40 border border-purple-900/30 rounded relative flex items-center justify-center overflow-hidden">
          <svg ref={brstScatterRef} width="100%" height="100%" className="block overflow-visible" preserveAspectRatio="none" viewBox="0 0 280 120" />
          <div className="absolute bottom-1 right-2 flex gap-2 text-[7px] text-gray-400 font-bold pointer-events-none">
            <div className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-[#3b82f6]"></span> FILTERED
            </div>
            <div className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-[#a855f7]"></span> RETAINED
            </div>
          </div>
        </div>
      </div>

      {/* Terminal Log Stream Window */}
      <div className="flex-1 bg-black/90 p-3 overflow-y-auto font-mono text-[9px] space-y-2 relative">
        <div className="absolute inset-0 pointer-events-none opacity-10 scan-line"></div>

        {filteredLogs.map(log => {
          const badgeColors = {
            INFO: 'bg-purple-950 text-purple-300 border-purple-800',
            QUANTUM: 'bg-blue-950 text-blue-300 border-blue-800',
            WARN: 'bg-amber-950 text-amber-300 border-amber-800',
            DECAY: 'bg-red-950 text-red-300 border-red-800',
          };

          return (
            <div key={log.id} className="flex items-start gap-2 border-b border-purple-950/40 pb-1.5 leading-relaxed">
              <span className="text-gray-500 shrink-0">{log.timestamp}</span>
              <span className={`px-1 py-0.2 rounded border text-[7px] font-bold shrink-0 ${badgeColors[log.level]}`}>
                {log.level}
              </span>
              <span className="text-gray-300 break-words">{log.message}</span>
            </div>
          );
        })}
        <div ref={logEndRef} />
      </div>

      {/* Sidebar Footer */}
      <div className="p-2 bg-black/80 border-t border-purple-900/30 flex justify-between items-center text-[8px] text-gray-500 shrink-0">
        <span>STATUS: {isPaused ? 'PAUSED' : 'STREAMING'}</span>
        <span>{filteredLogs.length} EVENTS</span>
      </div>

    </div>
  );
}
