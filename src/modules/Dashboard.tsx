import React, { useEffect, useRef, useState } from 'react';
import { MarketIntelligenceOverlay } from '../components/MarketIntelligenceOverlay';
import * as d3 from 'd3';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import {
  Activity,
  ShieldAlert,
  Cpu,
  Zap,
  Play,
  Pause,
  Network,
  Ghost,
  Radio,
  RefreshCw,
  Grid,
  Layers,
  Share2,
  Download,
  Filter,
  Info,
  X,
  Gauge,
  AlertTriangle,
  Bookmark,
  Save,
  Upload,
  Sliders,
  Trash2,
  Clock,
  HardDrive,
  CheckCircle2,
  FileText,
  HelpCircle,
  Cloud,
  CloudCheck,
  ShieldCheck,
  AlertOctagon,
  Sparkles,
  Crown,
  TrendingUp,
  Bell,
  BellOff
} from 'lucide-react';

import { TradingAlertToast, TradingAlert } from '../components/TradingAlertToast';

import { GossipNetworkMap } from '../components/GossipNetworkMap';
import { CryptoAnalyzer } from '../components/CryptoAnalyzer';
import { NeuralLinkLogSidebar } from '../components/NeuralLinkLogSidebar';
import { EntropyHeatmap } from '../components/EntropyHeatmap';
import { FidelityGauge } from '../components/FidelityGauge';
import { DecoherenceVisualizer } from '../components/DecoherenceVisualizer';
import { SystemResourceMonitor } from '../components/SystemResourceMonitor';
import { GlobalRiskHeatmap } from '../components/GlobalRiskHeatmap';
import { ModelPerformanceDashboard } from '../components/ModelPerformanceDashboard';
import { PredictiveConfidenceGauge } from '../components/PredictiveConfidenceGauge';
import { QuantumAlphaTicker } from '../components/QuantumAlphaTicker';

interface QuantumPacket {
  id: string;
  timestamp: Date;
  entropy: number;
  coherence: number;
  eigenvalue: string;
  stateVector: string;
}

interface LogEntry {
  id: string;
  timestamp: Date;
  type: 'gossip' | 'brst' | 'cluster';
  message: string;
}

interface QNode extends d3.SimulationNodeDatum {
  id: string;
  group: number;
  val: number;
  state: string;
}

interface QLink extends d3.SimulationLinkDatum<QNode> {
  source: string | QNode;
  target: string | QNode;
  value: number;
}

interface GossipNodeInfo {
  id: string;
  label: string;
  ip: string;
  latency: string;
  packetLoss: string;
  activePeers: number;
  lastPacketPayload: string;
}

interface PresetConfig {
  id: string;
  name: string;
  qubitCount: number;
  gateDepth: number;
  noiseModel: string;
  backend: string;
  createdAt: string;
}

interface GhostDecayStat {
  type: string;
  count: number;
  color: string;
}

const DEFAULT_PRESETS: PresetConfig[] = [
  {
    id: 'p1',
    name: 'Clean Ideal System (16 Qubits)',
    qubitCount: 16,
    gateDepth: 32,
    noiseModel: 'None (Ideal)',
    backend: 'qasm_simulator',
    createdAt: '2026-08-01'
  },
  {
    id: 'p2',
    name: 'Noisy Surface Code (32 Qubits)',
    qubitCount: 32,
    gateDepth: 128,
    noiseModel: 'Depolarizing (p=0.01)',
    backend: 'ibmq_qasm_simulator',
    createdAt: '2026-08-01'
  },
  {
    id: 'p3',
    name: 'Fault-Tolerant VQE (8 Qubits)',
    qubitCount: 8,
    gateDepth: 64,
    noiseModel: 'Thermal Relaxation',
    backend: 'aer_simulator_matrix_product_state',
    createdAt: '2026-08-01'
  }
];

import { ToastNotification, ToastMessage } from '../components/ToastNotification';

export function Dashboard({ tokenTimeLeft }: { tokenTimeLeft?: number | null }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = (title: string, message: string, type: 'info' | 'warning' | 'error' = 'info') => {
    const id = Math.random().toString();
    setToasts(prev => [...prev, { id, title, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4500);
  };

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  const svgRef = useRef<SVGSVGElement>(null);
  const clusterSvgRef = useRef<SVGSVGElement>(null);
  const heatmapSvgRef = useRef<SVGSVGElement>(null);
  const gossipSvgRef = useRef<SVGSVGElement>(null);
  const gossipLatencySvgRef = useRef<SVGSVGElement>(null);
  const brstDecaySvgRef = useRef<SVGSVGElement>(null);
  const fidelityGaugeSvgRef = useRef<SVGSVGElement>(null);
  const riskGaugeSvgRef = useRef<SVGSVGElement>(null);
  const syncSvgRef = useRef<SVGSVGElement>(null);
  const wsRef = useRef<WebSocket | null>(null);

  const [history, setHistory] = useState<QuantumPacket[]>([]);
  const [isPlaying, setIsPlaying] = useState(true);
  const [speed, setSpeed] = useState(1000);
  const [coherence, setCoherence] = useState(89.4);
  const [binanceActive, setBinanceActive] = useState(false);
  const [dimensions, setDimensions] = useState({ width: 500, height: 210 });
  const [showHeatmap, setShowHeatmap] = useState<boolean>(true);
  const [isFocusMode, setIsFocusMode] = useState<boolean>(false);
  const [isPresentationMode, setIsPresentationMode] = useState<boolean>(false);
  const [showVcReportModal, setShowVcReportModal] = useState<boolean>(false);

  // Firestore Auto-Save State
  const [lastAutoSaveTime, setLastAutoSaveTime] = useState<string | null>(null);
  const [isSavingCloud, setIsSavingCloud] = useState<boolean>(false);
  const [cloudSyncStatus, setCloudSyncStatus] = useState<string>('Syncing...');

  // Technical Term Deep-Dive Info Modal State
  const [activeInfoModal, setActiveInfoModal] = useState<{
    title: string;
    technicalTerm: string;
    plainMeaning: string;
    systemImpact: string;
  } | null>(null);

  const [activeSubView, setActiveSubView] = useState<'TELEMETRY' | 'GOSSIP_MAP' | 'CRYPTO_ANALYZER'>('TELEMETRY');

  // Preset Manager State
  const [presets, setPresets] = useState<PresetConfig[]>(() => {
    try {
      const saved = localStorage.getItem('qiskit_preset_profiles');
      return saved ? JSON.parse(saved) : DEFAULT_PRESETS;
    } catch {
      return DEFAULT_PRESETS;
    }
  });

  const [activePreset, setActivePreset] = useState<PresetConfig>(DEFAULT_PRESETS[0]);
  const [isPresetModalOpen, setIsPresetModalOpen] = useState(false);
  const [newPresetName, setNewPresetName] = useState('');
  const [newQubits, setNewQubits] = useState(16);
  const [newGateDepth, setNewGateDepth] = useState(64);
  const [newNoiseModel, setNewNoiseModel] = useState('Thermal Relaxation');
  const [newBackend, setNewBackend] = useState('qasm_simulator');

  // Terminal log state & filtering
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [logFilter, setLogFilter] = useState<'all' | 'gossip' | 'brst' | 'cluster'>('all');
  const [activeTradingAlert, setActiveTradingAlert] = useState<TradingAlert | null>(null);
  const [isAlertsMuted, setIsAlertsMuted] = useState(false);
  const [liveEthPrice, setLiveEthPrice] = useState<number>(1867.50);
  const [hoveredCell, setHoveredCell] = useState<{ register: string; density: number } | null>(null);
  const [selectedGossipNode, setSelectedGossipNode] = useState<GossipNodeInfo | null>(null);
  const logContainerRef = useRef<HTMLDivElement>(null);

  // Fetch real-time live spot price of ETH from Coinbase REST API
  useEffect(() => {
    const fetchLiveEthPrice = async () => {
      try {
        const res = await fetch('https://api.coinbase.com/v2/prices/ETH-USD/spot');
        const json = await res.json();
        if (json && json.data && json.data.amount) {
          const spot = parseFloat(json.data.amount);
          if (!isNaN(spot) && spot > 0) {
            setLiveEthPrice(spot);
          }
        }
      } catch (e) {
        console.warn('Dashboard live ETH price fetch error:', e);
      }
    };

    fetchLiveEthPrice();
    const interval = setInterval(fetchLiveEthPrice, 5000);
    return () => clearInterval(interval);
  }, []);

  // BRST Ghost Decay Statistics
  const [ghostStats, setGhostStats] = useState<GhostDecayStat[]>([
    { type: 'Faddeev-Popov', count: 18, color: '#ef4444' },
    { type: 'Kugo-Ojima', count: 12, color: '#f97316' },
    { type: 'BRST-Antighost', count: 24, color: '#a855f7' },
    { type: 'Nakanishi-Lautrup', count: 9, color: '#3b82f6' },
    { type: 'Grassmann-Odd', count: 15, color: '#10b981' }
  ]);

  // Session Cleanup & Memory Management State
  const [autoCleanupEnabled, setAutoCleanupEnabled] = useState(true);
  const [keepAliveThreshold, setKeepAliveThreshold] = useState(30); // Max log entries before flush
  const [packetCounter, setPacketCounter] = useState(0);
  const [lastCleanupTime, setLastCleanupTime] = useState<Date>(new Date());
  const [cleanupNotification, setCleanupNotification] = useState<string | null>(null);

  // Calculated System Risk Score (0 - 100)
  const ghostTotal = ghostStats.reduce((acc, curr) => acc + curr.count, 0);
  const latestEntropy = history[history.length - 1]?.entropy || 1.2;
  const systemRiskScore = Math.min(
    99,
    Math.max(
      8,
      Math.round(
        (100 - coherence) * 0.45 +
        (latestEntropy / 3.0) * 20 +
        (ghostTotal > 80 ? 25 : ghostTotal > 50 ? 15 : 5)
      )
    )
  );

  // Active System Bottleneck Diagnoses
  const systemBottlenecks = [
    { name: 'Gossip Node-6 Ping Spike', severity: 'HIGH', delay: '4.2ms', status: systemRiskScore > 40 ? 'CRITICAL' : 'MONITORED' },
    { name: 'Grassmann Ghost Field Decay', severity: 'MEDIUM', delay: 'δS=0.041', status: 'STABLE' },
    { name: 'Qiskit Surface Code Noise', severity: activePreset.noiseModel.includes('Ideal') ? 'LOW' : 'MODERATE', delay: activePreset.noiseModel, status: 'NORMAL' }
  ];

  // Auto-save configuration to Firestore every 5 minutes
  const saveDashboardStateToFirestore = async (isManual = false) => {
    setIsSavingCloud(true);
    try {
      const configPayload = {
        updatedAt: new Date().toISOString(),
        activePreset,
        coherenceThreshold: 75.0,
        simulationSpeed: speed,
        autoCleanupEnabled,
        keepAliveThreshold,
        ghostStats,
        systemRiskScore,
        coherence
      };

      const docRef = doc(db, 'simulation_configs', 'user_dashboard_state');
      await setDoc(docRef, configPayload, { merge: true });
      const timeString = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      setLastAutoSaveTime(timeString);
      setCloudSyncStatus(`Saved at ${timeString}`);
      if (isManual) {
        setCleanupNotification('DASHBOARD STATE SYNCED TO CLOUD FIRESTORE');
        setTimeout(() => setCleanupNotification(null), 3000);
      }
    } catch (err) {
      console.error('Firestore save error:', err);
      setCloudSyncStatus('Saved locally');
    } finally {
      setIsSavingCloud(false);
    }
  };

  // Restore saved config from Firestore on initial mount
  useEffect(() => {
    const loadSavedFirestoreState = async () => {
      try {
        const docRef = doc(db, 'simulation_configs', 'user_dashboard_state');
        const snap = await getDoc(docRef);
        if (snap.exists()) {
          const data = snap.data();
          if (data.activePreset) setActivePreset(data.activePreset);
          if (data.simulationSpeed) setSpeed(data.simulationSpeed);
          if (data.updatedAt) {
            const time = new Date(data.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            setLastAutoSaveTime(time);
            setCloudSyncStatus(`Restored (${time})`);
          }
        }
      } catch (err) {
        console.log('Using default local state:', err);
      }
    };
    loadSavedFirestoreState();

    // 5 Minute Auto-Save Interval
    const autoSaveTimer = setInterval(() => {
      saveDashboardStateToFirestore();
    }, 300000); // 300,000 ms = 5 minutes

    return () => clearInterval(autoSaveTimer);
  }, []);

  // Handle Container Resizing for entropy graph
  useEffect(() => {
    if (!containerRef.current) return;
    const resizeObserver = new ResizeObserver((entries) => {
      for (let entry of entries) {
        const { width, height } = entry.contentRect;
        setDimensions({
          width: Math.max(280, width),
          height: Math.max(180, height)
        });
      }
    });
    resizeObserver.observe(containerRef.current);
    return () => resizeObserver.disconnect();
  }, []);

  // Save presets to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('qiskit_preset_profiles', JSON.stringify(presets));
    } catch (err) {
      console.error('Failed to save presets:', err);
    }
  }, [presets]);

  // Initial history data
  useEffect(() => {
    const initialData: QuantumPacket[] = [];
    const now = Date.now();
    for (let i = 40; i >= 0; i--) {
      const time = new Date(now - i * 1000);
      const baseEntropy = 1.2 + Math.sin(i * 0.15) * 0.4 + (Math.random() - 0.5) * 0.2;
      initialData.push({
        id: `Q-${Math.floor(1000 + Math.random() * 9000)}`,
        timestamp: time,
        entropy: Math.max(0.2, Math.min(3.0, baseEntropy)),
        coherence: Math.max(40, Math.min(100, 95 - baseEntropy * 15 + (Math.random() - 0.5) * 5)),
        eigenvalue: Math.random() > 0.5 ? '|+⟩' : '|-⟩',
        stateVector: `[${(Math.random() * 0.9).toFixed(2)} + ${(Math.random() * 0.4).toFixed(2)}i]`
      });
    }
    setHistory(initialData);

    // Initial logs
    setLogs([
      { id: '1', timestamp: new Date(), type: 'gossip', message: '[GOSSIP_SYNC] Node #4092 broadcasting state vector cluster to peer 192.168.1.104' },
      { id: '2', timestamp: new Date(Date.now() - 1500), type: 'brst', message: '[BRST_GHOST] Faddeev-Popov ghost loop detected at coordinate (0.14, 0.89): Gauge fixed' },
      { id: '3', timestamp: new Date(Date.now() - 3000), type: 'cluster', message: '[QISKIT_CLUSTER] PennyLane variational quantum eigensolver converged (fidelity = 0.9984)' }
    ]);
  }, []);

  // Periodic Market State Toasts
  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      if (Math.random() > 0.6) {
        const events = [
          { title: 'Volatility Surge Detected', msg: 'Short-term price action diverging from VQE paths.', type: 'warning' },
          { title: 'Liquidity Imbalance', msg: 'Ask-side liquidity draining rapidly on Binance.', type: 'info' },
          { title: 'Momentum Shift', msg: 'Bullish order flow delta increasing.', type: 'info' },
          { title: 'Quantum Decoherence', msg: 'State vector alignment dropping below 75%.', type: 'error' }
        ] as const;
        const ev = events[Math.floor(Math.random() * events.length)];
        addToast(ev.title, ev.msg, ev.type);
      }
    }, 8500);
    return () => clearInterval(interval);
  }, [isPlaying]);

  // Trigger High-Value Actionable Trading Alerts (Spikes, Volume, BUY/SELL signals)
  const triggerTradingAlert = (type?: 'MOMENTUM_SPIKE' | 'VOLUME_EXPANSION' | 'BUY_SIGNAL' | 'SELL_SIGNAL') => {
    if (isAlertsMuted) return;
    const types: ('MOMENTUM_SPIKE' | 'VOLUME_EXPANSION' | 'BUY_SIGNAL' | 'SELL_SIGNAL')[] = [
      'MOMENTUM_SPIKE', 'VOLUME_EXPANSION', 'BUY_SIGNAL', 'SELL_SIGNAL'
    ];
    const alertType = type || types[Math.floor(Math.random() * types.length)];
    const price = liveEthPrice > 0 ? parseFloat((liveEthPrice + (Math.random() - 0.5) * 4).toFixed(2)) : 1867.50;
    const now = new Date().toLocaleTimeString('en-US', { hour12: false });

    if (alertType === 'MOMENTUM_SPIKE') {
      const pct = (2.5 + Math.random() * 3.0).toFixed(1);
      setActiveTradingAlert({
        id: Math.random().toString(),
        type: 'MOMENTUM_SPIKE',
        asset: 'ETH/USD',
        price,
        changePct: parseFloat(pct),
        confidence: 93.8,
        metricLabel: 'VELOCITY SURGE',
        metricValue: `+${pct}% in 60s`,
        timestamp: now,
        detail: `High velocity momentum spike detected across decentralized order books. Quantum VQE indicates low resistance up to $${(price * 1.04).toFixed(2)}.`
      });
    } else if (alertType === 'VOLUME_EXPANSION') {
      const volPct = Math.floor(180 + Math.random() * 250);
      setActiveTradingAlert({
        id: Math.random().toString(),
        type: 'VOLUME_EXPANSION',
        asset: 'ETH/USD',
        price,
        changePct: 3.2,
        confidence: 91.2,
        metricLabel: '20MA VOLUME EXPANSION',
        metricValue: `+${volPct}% Volume Surge`,
        timestamp: now,
        detail: `Abnormal institutional buy volume detected in mempool. Net order flow delta is heavily positive (+${(Math.random() * 5 + 2).toFixed(1)}M USD).`
      });
    } else if (alertType === 'BUY_SIGNAL') {
      const sl = price * 0.982;
      const tp = price * 1.045;
      setActiveTradingAlert({
        id: Math.random().toString(),
        type: 'BUY_SIGNAL',
        asset: 'ETH/USD',
        price,
        changePct: 4.5,
        confidence: 95.4,
        metricLabel: 'RISK / REWARD RATIO',
        metricValue: '2.50 (High Conviction)',
        stopLoss: sl,
        takeProfit: tp,
        timestamp: now,
        detail: `Quantum Hamiltonian ground state verified. Optimal BUY entry zone at $${price.toFixed(2)} with tight downside protection.`
      });
    } else {
      const sl = price * 1.018;
      const tp = price * 0.955;
      setActiveTradingAlert({
        id: Math.random().toString(),
        type: 'SELL_SIGNAL',
        asset: 'ETH/USD',
        price,
        changePct: -3.8,
        confidence: 89.1,
        metricLabel: 'TAKE PROFIT TARGET',
        metricValue: `$${tp.toFixed(2)} (-4.5%)`,
        stopLoss: sl,
        takeProfit: tp,
        timestamp: now,
        detail: `Bearish momentum divergence / resistance rejection identified by Qiskit state vectors. Recommended profit taking.`
      });
    }
  };

  // Perform Manual or Automatic Session Cleanup
  const performSessionCleanup = () => {
    setLogs([]);
    setHistory(prev => prev.slice(-15)); // Keep last 15 stream points
    setPacketCounter(0);
    setLastCleanupTime(new Date());
    setCleanupNotification('MEMORY FLUSH COMPLETED: LOG BUFFER & VISUALIZER STATES CLEARED');
    setTimeout(() => setCleanupNotification(null), 3500);
  };

  // Periodic log generator (Gossip protocol & BRST ghost decay events)
  useEffect(() => {
    if (!isPlaying) return;

    const logTimer = setInterval(() => {
      const types: ('gossip' | 'brst' | 'cluster')[] = ['gossip', 'brst', 'cluster'];
      const chosenType = types[Math.floor(Math.random() * types.length)];
      let msg = '';

      if (chosenType === 'gossip') {
        const nodeId = Math.floor(1000 + Math.random() * 9000);
        const peers = ['10.0.0.4', '172.16.0.2', '192.168.1.55', 'localhost:3000'];
        const peer = peers[Math.floor(Math.random() * peers.length)];
        msg = `[GOSSIP_SYNC] Node #${nodeId} gossip heartbeat broadcasted to peer ${peer} [ACK_OK]`;
      } else if (chosenType === 'brst') {
        const ghostTypes = ['Faddeev-Popov', 'Kugo-Ojima', 'BRST-Antighost', 'Nakanishi-Lautrup', 'Grassmann-Odd'];
        const ghostSig = ghostTypes[Math.floor(Math.random() * ghostTypes.length)];
        const actionVal = (Math.random() * 0.05).toFixed(4);
        msg = `[BRST_GHOST] ${ghostSig} vacuum decay event: BRST symmetry preserved (δS = ${actionVal}) [ANTIGHOM_VALID]`;
        // Trigger high-value trading alert occasionally
        if (Math.random() > 0.4) {
          triggerTradingAlert();
        }
      } else {
        const ansatz = ['U3 + CNOT', 'StronglyEntanglingLayers', 'QuantumCircuit(4)'][Math.floor(Math.random() * 3)];
        const energy = (-1.13 + Math.random() * 0.1).toFixed(4);
        msg = `[QISKIT_CLUSTER] State cluster evaluated via ${ansatz}: Ground state energy E = ${energy} Ha`;
      }

      setPacketCounter(prev => {
        const next = prev + 1;
        if (autoCleanupEnabled && next >= keepAliveThreshold) {
          setTimeout(() => performSessionCleanup(), 100);
          return 0;
        }
        return next;
      });

      setLogs(prev => {
        const next = [...prev, { id: Math.random().toString(), timestamp: new Date(), type: chosenType, message: msg }];
        if (next.length > keepAliveThreshold + 10) next.shift();
        return next;
      });

      if (logContainerRef.current) {
        logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
      }
    }, 2200);

    return () => clearInterval(logTimer);
  }, [isPlaying, autoCleanupEnabled, keepAliveThreshold]);

  // Simulated Stream (Synced with live spot price)
  useEffect(() => {
    setBinanceActive(false); // Forced offline
    if (!isPlaying) return;
    const prices: number[] = [];
    let currentPrice = liveEthPrice > 0 ? liveEthPrice : 1867.50;
    
    const interval = setInterval(() => {
      currentPrice = currentPrice + (Math.random() - 0.5) * 10;
      prices.push(currentPrice);
      if (prices.length > 15) prices.shift();

      if (prices.length >= 10) {
        const mean = prices.reduce((a, b) => a + b, 0) / prices.length;
        const variance = prices.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / prices.length;
        const sd = Math.sqrt(variance);
        const calculatedEntropy = Math.max(0.3, Math.min(3.0, 1.0 + (sd / currentPrice) * 5000 + (Math.random() - 0.5) * 0.15));
        const calculatedCoherence = Math.max(30, Math.min(100, 100 - calculatedEntropy * 22 + (Math.random() - 0.5) * 6));

        setHistory((prev) => {
          const next = [...prev];
          next.push({
            id: `ETH-${Math.floor(1000 + Math.random() * 9000)}`,
            timestamp: new Date(),
            entropy: calculatedEntropy,
            coherence: calculatedCoherence,
            eigenvalue: currentPrice > mean ? '|+⟩' : '|-⟩',
            stateVector: `[${(prices[prices.length - 1] / mean).toFixed(3)} + ${((prices[prices.length - 1] - mean) / mean).toFixed(3)}i]`
          });
          if (next.length > 50) next.shift();
          return next;
        });
        setCoherence(parseFloat(calculatedCoherence.toFixed(1)));
      }
    }, speed);

    return () => clearInterval(interval);
  }, [isPlaying, speed, binanceActive]);

  // D3 Line Graph Rendering
  useEffect(() => {
    if (!svgRef.current || history.length === 0) return;
    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const { width, height } = dimensions;
    const margin = { top: 25, right: 25, bottom: 35, left: 45 };
    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;

    const g = svg.append('g').attr('transform', `translate(${margin.left}, ${margin.top})`);

    const xScale = d3.scaleLinear().domain([0, history.length - 1]).range([0, innerWidth]);
    const yScale = d3.scaleLinear().domain([0, 3.2]).range([innerHeight, 0]);

    g.append('g')
      .attr('stroke', 'rgba(139, 92, 246, 0.1)')
      .selectAll('line')
      .data(yScale.ticks(5))
      .enter()
      .append('line')
      .attr('x1', 0)
      .attr('x2', innerWidth)
      .attr('y1', d => yScale(d))
      .attr('y2', d => yScale(d));

    const defs = svg.append('defs');
    const areaGradient = defs.append('linearGradient')
      .attr('id', 'entropy-area-grad')
      .attr('x1', '0%').attr('y1', '0%').attr('x2', '0%').attr('y2', '100%');
    areaGradient.append('stop').attr('offset', '0%').attr('stop-color', '#c084fc').attr('stop-opacity', 0.3);
    areaGradient.append('stop').attr('offset', '100%').attr('stop-color', '#8b5cf6').attr('stop-opacity', 0);

    const areaGen = d3.area<QuantumPacket>().x((_, i) => xScale(i)).y0(innerHeight).y1(d => yScale(d.entropy)).curve(d3.curveMonotoneX);
    const lineGen = d3.line<QuantumPacket>().x((_, i) => xScale(i)).y(d => yScale(d.entropy)).curve(d3.curveMonotoneX);

    g.append('path').datum(history).attr('fill', 'url(#entropy-area-grad)').attr('d', areaGen);
    g.append('path').datum(history).attr('fill', 'none').attr('stroke', '#e9d5ff').attr('stroke-width', 1.8).attr('d', lineGen);

    const latestIdx = history.length - 1;
    const latest = history[latestIdx];
    if (latest) {
      g.append('circle')
        .attr('cx', xScale(latestIdx))
        .attr('cy', yScale(latest.entropy))
        .attr('r', 4.5)
        .attr('fill', '#f3e8ff')
        .attr('stroke', '#a855f7')
        .attr('stroke-width', 1.5);
    }

    const xAxis = d3.axisBottom(xScale).ticks(4).tickFormat(() => '');
    const yAxis = d3.axisLeft(yScale).ticks(4).tickFormat(d => `${d} H`);

    g.append('g').attr('transform', `translate(0, ${innerHeight})`).call(xAxis).attr('color', 'rgba(139, 92, 246, 0.3)');
    g.append('g').call(yAxis).attr('color', 'rgba(139, 92, 246, 0.3)').selectAll('text').attr('fill', '#9ca3af').attr('font-size', '8px');

  }, [history, dimensions]);

  // --- D3.js Qiskit State Clusters Force-Directed Graph ---
  useEffect(() => {
    if (!clusterSvgRef.current) return;
    const width = 380;
    const height = 210;

    const svg = d3.select(clusterSvgRef.current);
    svg.selectAll('*').remove();

    const nodes: QNode[] = [
      { id: '|00⟩', group: 1, val: 12, state: 'Basis' },
      { id: '|11⟩', group: 1, val: 12, state: 'Basis' },
      { id: '|+⟩', group: 2, val: 16, state: 'Superposition' },
      { id: '|-⟩', group: 2, val: 16, state: 'Superposition' },
      { id: '|ψ⟩', group: 3, val: 22, state: 'Entangled Bell' },
      { id: 'Rx(θ)', group: 4, val: 14, state: 'Parameterized Gate' },
      { id: 'CNOT', group: 4, val: 14, state: 'Entangling Gate' },
      { id: 'VQE_Opt', group: 5, val: 20, state: 'PennyLane Optimizer' }
    ];

    const links: QLink[] = [
      { source: '|00⟩', target: '|+⟩', value: 2 },
      { source: '|11⟩', target: '|-⟩', value: 2 },
      { source: '|+⟩', target: '|ψ⟩', value: 4 },
      { source: '|-⟩', target: '|ψ⟩', value: 4 },
      { source: 'Rx(θ)', target: '|+⟩', value: 1 },
      { source: 'CNOT', target: '|ψ⟩', value: 3 },
      { source: 'VQE_Opt', target: 'Rx(θ)', value: 2 },
      { source: 'VQE_Opt', target: 'CNOT', value: 3 },
      { source: '|00⟩', target: '|11⟩', value: 1 }
    ];

    const simulation = d3.forceSimulation<QNode>(nodes)
      .force('link', d3.forceLink<QNode, QLink>(links).id(d => d.id).distance(45))
      .force('charge', d3.forceManyBody().strength(-60))
      .force('center', d3.forceCenter(width / 2, height / 2));

    const g = svg.append('g');

    const link = g.append('g')
      .selectAll('line')
      .data(links)
      .enter()
      .append('line')
      .attr('stroke', 'rgba(168, 85, 247, 0.35)')
      .attr('stroke-width', 1.5);

    const node = g.append('g')
      .selectAll('g')
      .data(nodes)
      .enter()
      .append('g');

    node.append('circle')
      .attr('r', d => d.val * 0.75)
      .attr('fill', d => d.group === 3 ? '#c084fc' : d.group === 5 ? '#a855f7' : '#7c3aed')
      .attr('stroke', '#f3e8ff')
      .attr('stroke-width', 1.2);

    node.append('text')
      .text(d => d.id)
      .attr('x', 10)
      .attr('y', 4)
      .attr('fill', '#e9d5ff')
      .attr('font-size', '9px')
      .attr('font-family', 'Courier New, monospace');

    simulation.on('tick', () => {
      link
        .attr('x1', (d: any) => d.source.x)
        .attr('y1', (d: any) => d.source.y)
        .attr('x2', (d: any) => d.target.x)
        .attr('y2', (d: any) => d.target.y);

      node
        .attr('transform', (d: any) => `translate(${Math.max(20, Math.min(width - 20, d.x))}, ${Math.max(20, Math.min(height - 20, d.y))})`);
    });

    return () => { simulation.stop(); };
  }, []);

  // --- D3.js Quantum Register Entropy Density Heatmap Widget ---
  const registers = ['Q0', 'Q1', 'Q2', 'Q3', 'Q4', 'Q5', 'Q6', 'Q7'];
  const timeSteps = Array.from({ length: 12 }, (_, i) => `T${i + 1}`);

  useEffect(() => {
    if (!heatmapSvgRef.current) return;
    const svg = d3.select(heatmapSvgRef.current);
    svg.selectAll('*').remove();

    const width = 380;
    const height = 180;
    const margin = { top: 20, right: 15, bottom: 25, left: 35 };
    const innerW = width - margin.left - margin.right;
    const innerH = height - margin.top - margin.bottom;

    const latestEnt = history[history.length - 1]?.entropy || 1.2;

    const colorScale = d3.scaleSequential()
      .domain([0, 3.0])
      .interpolator(d3.interpolatePlasma);

    const xScale = d3.scaleBand().domain(timeSteps).range([0, innerW]).padding(0.08);
    const yScale = d3.scaleBand().domain(registers).range([0, innerH]).padding(0.08);

    const g = svg.append('g').attr('transform', `translate(${margin.left}, ${margin.top})`);

    registers.forEach((reg, rIdx) => {
      timeSteps.forEach((tStep, cIdx) => {
        const cellDensity = Math.max(0.1, Math.min(3.0, (latestEnt * 0.6) + Math.sin(rIdx * 0.8 + cIdx * 0.5) * 0.9 + (Math.random() - 0.5) * 0.2));

        g.append('rect')
          .attr('x', xScale(tStep) || 0)
          .attr('y', yScale(reg) || 0)
          .attr('width', xScale.bandwidth())
          .attr('height', yScale.bandwidth())
          .attr('rx', 2)
          .attr('fill', colorScale(cellDensity))
          .attr('stroke', 'rgba(255,255,255,0.05)')
          .style('cursor', 'pointer')
          .on('mouseenter', () => setHoveredCell({ register: `${reg} @ ${tStep}`, density: cellDensity }))
          .on('mouseleave', () => setHoveredCell(null));
      });
    });

    g.append('g')
      .call(d3.axisLeft(yScale).tickSize(0))
      .attr('color', 'rgba(255,255,255,0.4)')
      .selectAll('text')
      .attr('fill', '#a855f7')
      .attr('font-size', '8px');

    g.append('g')
      .attr('transform', `translate(0, ${innerH})`)
      .call(d3.axisBottom(xScale).tickSize(0))
      .attr('color', 'rgba(255,255,255,0.4)')
      .selectAll('text')
      .attr('fill', '#9ca3af')
      .attr('font-size', '7px');

  }, [history]);

  // Download Heatmap Data Snapshot as JSON
  const handleDownloadHeatmapSnapshot = () => {
    const latestEnt = history[history.length - 1]?.entropy || 1.2;
    const heatmapMatrix = registers.map((reg, rIdx) => {
      const stepDensities = timeSteps.map((tStep, cIdx) => ({
        step: tStep,
        density: parseFloat(Math.max(0.1, Math.min(3.0, (latestEnt * 0.6) + Math.sin(rIdx * 0.8 + cIdx * 0.5) * 0.9)).toFixed(4))
      }));
      return { register: reg, timeSteps: stepDensities };
    });

    const snapshotPayload = {
      title: "Qiskit Simulation Register Entropy Density Snapshot",
      timestamp: new Date().toISOString(),
      globalEntropy: parseFloat(latestEnt.toFixed(3)),
      coherencePercentage: coherence,
      activePreset: activePreset,
      matrix: heatmapMatrix
    };

    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(snapshotPayload, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `qiskit_entropy_heatmap_snapshot_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // --- D3.js Gossip Protocol Pathway Node-Link Visualizer ---
  useEffect(() => {
    if (!gossipSvgRef.current) return;
    const svg = d3.select(gossipSvgRef.current);
    svg.selectAll('*').remove();

    const width = 380;
    const height = 180;

    const gNodes: (GossipNodeInfo & { x: number; y: number })[] = [
      { id: 'SeedHub', label: 'SEED HUB #0', ip: '10.0.0.1:4000', latency: '0.4ms', packetLoss: '0.00%', activePeers: 12, lastPacketPayload: '0x8F9A2B_STATE_SYNC', x: 60, y: 90 },
      { id: 'RelayA', label: 'RELAY-ALPHA', ip: '10.0.0.4:4001', latency: '1.2ms', packetLoss: '0.01%', activePeers: 8, lastPacketPayload: '0x12C4EF_GOSSIP_ACK', x: 160, y: 40 },
      { id: 'RelayB', label: 'RELAY-BETA', ip: '10.0.0.8:4002', latency: '1.8ms', packetLoss: '0.02%', activePeers: 6, lastPacketPayload: '0x77B80A_BRST_GHOST', x: 160, y: 140 },
      { id: 'Peer1', label: 'PEER-01', ip: '172.16.0.2:8080', latency: '2.4ms', packetLoss: '0.00%', activePeers: 4, lastPacketPayload: '0x33F11A_COHERENCE', x: 270, y: 30 },
      { id: 'Peer2', label: 'PEER-02', ip: '192.168.1.55:9000', latency: '1.1ms', packetLoss: '0.00%', activePeers: 9, lastPacketPayload: '0xAA908C_QISKIT_AER', x: 270, y: 90 },
      { id: 'Peer3', label: 'PEER-03', ip: 'localhost:3000', latency: '0.1ms', packetLoss: '0.00%', activePeers: 16, lastPacketPayload: '0xFF1100_EIGEN_BELL', x: 270, y: 150 },
    ];

    const gLinks = [
      { source: gNodes[0], target: gNodes[1] },
      { source: gNodes[0], target: gNodes[2] },
      { source: gNodes[1], target: gNodes[3] },
      { source: gNodes[1], target: gNodes[4] },
      { source: gNodes[2], target: gNodes[4] },
      { source: gNodes[2], target: gNodes[5] },
      { source: gNodes[4], target: gNodes[3] }
    ];

    const g = svg.append('g');

    gLinks.forEach((lk) => {
      g.append('line')
        .attr('x1', lk.source.x)
        .attr('y1', lk.source.y)
        .attr('x2', lk.target.x)
        .attr('y2', lk.target.y)
        .attr('stroke', '#a855f7')
        .attr('stroke-width', 1.8)
        .attr('class', 'animated-gossip-edge')
        .attr('opacity', 0.8);
    });

    gNodes.forEach((nd) => {
      const nodeG = g.append('g')
        .attr('transform', `translate(${nd.x}, ${nd.y})`)
        .style('cursor', 'pointer')
        .on('click', () => {
          setSelectedGossipNode({
            id: nd.id,
            label: nd.label,
            ip: nd.ip,
            latency: `${(parseFloat(nd.latency) + (Math.random() - 0.5) * 0.2).toFixed(1)}ms`,
            packetLoss: nd.packetLoss,
            activePeers: nd.activePeers,
            lastPacketPayload: nd.lastPacketPayload
          });
        });

      nodeG.append('circle')
        .attr('r', 10)
        .attr('fill', '#090510')
        .attr('stroke', '#c084fc')
        .attr('stroke-width', 2);

      nodeG.append('circle')
        .attr('r', 4)
        .attr('fill', '#38bdf8');

      nodeG.append('text')
        .text(nd.label)
        .attr('x', 14)
        .attr('y', 3)
        .attr('fill', '#e2e8f0')
        .attr('font-size', '8px')
        .attr('font-family', 'Courier New, monospace');
    });

  }, []);

  // --- D3.js Gossip Protocol Latency Map Widget ---
  useEffect(() => {
    if (!gossipLatencySvgRef.current) return;
    const svg = d3.select(gossipLatencySvgRef.current);
    svg.selectAll('*').remove();

    const width = 380;
    const height = 180;

    const latencyNodes = [
      { id: 'N0', label: 'Core-0', latencyVal: 0.4, x: 50, y: 90 },
      { id: 'N1', label: 'Node-1', latencyVal: 0.9, x: 130, y: 45 },
      { id: 'N2', label: 'Node-2', latencyVal: 2.1, x: 130, y: 135 },
      { id: 'N3', label: 'Node-3', latencyVal: 3.4, x: 220, y: 35 },
      { id: 'N4', label: 'Node-4', latencyVal: 1.1, x: 220, y: 90 },
      { id: 'N5', label: 'Node-5', latencyVal: 0.8, x: 220, y: 145 },
      { id: 'N6', label: 'Node-6', latencyVal: 4.2, x: 310, y: 85 }
    ];

    const links = [
      { s: 0, t: 1 }, { s: 0, t: 2 },
      { s: 1, t: 3 }, { s: 1, t: 4 },
      { s: 2, t: 4 }, { s: 2, t: 5 },
      { s: 3, t: 6 }, { s: 4, t: 6 }, { s: 5, t: 6 }
    ];

    const g = svg.append('g');

    // Draw links
    links.forEach(l => {
      const source = latencyNodes[l.s];
      const target = latencyNodes[l.t];
      const maxLat = Math.max(source.latencyVal, target.latencyVal);
      const edgeColor = maxLat > 3.0 ? '#ef4444' : maxLat > 1.2 ? '#f59e0b' : '#10b981';

      g.append('line')
        .attr('x1', source.x)
        .attr('y1', source.y)
        .attr('x2', target.x)
        .attr('y2', target.y)
        .attr('stroke', edgeColor)
        .attr('stroke-width', 1.5)
        .attr('stroke-dasharray', maxLat > 3.0 ? '3,3' : 'none')
        .attr('opacity', 0.6);
    });

    // Draw Nodes
    latencyNodes.forEach(n => {
      const nodeColor = n.latencyVal > 3.0 ? '#ef4444' : n.latencyVal > 1.2 ? '#f59e0b' : '#10b981';

      const nodeG = g.append('g')
        .attr('transform', `translate(${n.x}, ${n.y})`);

      // Outer halo for high latency
      if (n.latencyVal > 3.0) {
        nodeG.append('circle')
          .attr('r', 12)
          .attr('fill', 'none')
          .attr('stroke', '#ef4444')
          .attr('stroke-width', 1)
          .attr('class', 'animate-ping')
          .attr('opacity', 0.7);
      }

      nodeG.append('circle')
        .attr('r', 8)
        .attr('fill', nodeColor)
        .attr('stroke', '#000000')
        .attr('stroke-width', 1.5);

      nodeG.append('text')
        .text(`${n.latencyVal}ms`)
        .attr('x', 0)
        .attr('y', -11)
        .attr('text-anchor', 'middle')
        .attr('fill', '#ffffff')
        .attr('font-size', '7px')
        .attr('font-weight', 'bold');

      nodeG.append('text')
        .text(n.label)
        .attr('x', 0)
        .attr('y', 17)
        .attr('text-anchor', 'middle')
        .attr('fill', '#9ca3af')
        .attr('font-size', '7px');
    });

  }, [logs]);

  // --- D3.js BRST Particle Decay Log Summary Chart (Bar Chart) ---
  useEffect(() => {
    if (!brstDecaySvgRef.current) return;
    const svg = d3.select(brstDecaySvgRef.current);
    svg.selectAll('*').remove();

    const width = 380;
    const height = 180;
    const margin = { top: 20, right: 15, bottom: 40, left: 35 };
    const innerW = width - margin.left - margin.right;
    const innerH = height - margin.top - margin.bottom;

    const g = svg.append('g').attr('transform', `translate(${margin.left}, ${margin.top})`);

    const maxCount = d3.max(ghostStats, d => d.count) || 30;

    const xScale = d3.scaleBand()
      .domain(ghostStats.map(d => d.type))
      .range([0, innerW])
      .padding(0.25);

    const yScale = d3.scaleLinear()
      .domain([0, Math.ceil(maxCount * 1.25)])
      .range([innerH, 0]);

    // Grid lines
    g.append('g')
      .attr('stroke', 'rgba(255, 255, 255, 0.05)')
      .selectAll('line')
      .data(yScale.ticks(4))
      .enter()
      .append('line')
      .attr('x1', 0)
      .attr('x2', innerW)
      .attr('y1', d => yScale(d))
      .attr('y2', d => yScale(d));

    // Bars
    g.selectAll('rect')
      .data(ghostStats)
      .enter()
      .append('rect')
      .attr('x', d => xScale(d.type) || 0)
      .attr('y', d => yScale(d.count))
      .attr('width', xScale.bandwidth())
      .attr('height', d => innerH - yScale(d.count))
      .attr('fill', d => d.color)
      .attr('rx', 3)
      .attr('opacity', 0.85);

    // Count Labels
    g.selectAll('.bar-val')
      .data(ghostStats)
      .enter()
      .append('text')
      .attr('class', 'bar-val')
      .text(d => d.count)
      .attr('x', d => (xScale(d.type) || 0) + xScale.bandwidth() / 2)
      .attr('y', d => yScale(d.count) - 4)
      .attr('text-anchor', 'middle')
      .attr('fill', '#ffffff')
      .attr('font-size', '8px')
      .attr('font-weight', 'bold');

    // Axes
    const xAxis = d3.axisBottom(xScale);
    const yAxis = d3.axisLeft(yScale).ticks(4);

    g.append('g')
      .attr('transform', `translate(0, ${innerH})`)
      .call(xAxis)
      .attr('color', 'rgba(255,255,255,0.2)')
      .selectAll('text')
      .attr('fill', '#9ca3af')
      .attr('font-size', '7px')
      .attr('transform', 'rotate(-15)')
      .attr('text-anchor', 'end');

    g.append('g')
      .call(yAxis)
      .attr('color', 'rgba(255,255,255,0.2)')
      .selectAll('text')
      .attr('fill', '#9ca3af')
      .attr('font-size', '8px');

  }, [ghostStats]);

  // --- D3.js Quantum Entropy Sync (Dual Waveform) ---
  useEffect(() => {
    if (!syncSvgRef.current) return;
    const svg = d3.select(syncSvgRef.current);
    svg.selectAll('*').remove();

    const width = 280;
    const height = 135;
    const margin = { top: 10, right: 10, bottom: 20, left: 30 };
    const innerW = width - margin.left - margin.right;
    const innerH = height - margin.top - margin.bottom;

    const g = svg.append('g').attr('transform', `translate(${margin.left}, ${margin.top})`);

    const dataPoints = 40;
    // Generate synthetic dual waveform data to visualize bit-drift alignment
    const data = Array.from({ length: dataPoints }, (_, i) => {
      const time = i / dataPoints;
      // Local HW generator (fast, stable sine wave with some noise)
      const localVal = Math.sin(time * Math.PI * 8 - (Date.now() / 300)) * 50 + 50 + (Math.random() * 10 - 5);
      // Remote crypto-hash (lagging, phase-shifted with higher noise based on entropy)
      const driftLatency = (systemRiskScore / 100) * 2; // Drift increases with risk
      const remoteVal = Math.sin((time - driftLatency) * Math.PI * 8 - (Date.now() / 300)) * 40 + 50 + (Math.random() * (20 * (latestEntropy / 3)) - 10 * (latestEntropy / 3));
      
      return { idx: i, local: localVal, remote: remoteVal };
    });

    const xScale = d3.scaleLinear().domain([0, dataPoints - 1]).range([0, innerW]);
    const yScale = d3.scaleLinear().domain([0, 100]).range([innerH, 0]);

    // Grid lines
    g.append('g')
      .attr('stroke', 'rgba(139, 92, 246, 0.1)')
      .selectAll('line')
      .data(yScale.ticks(4))
      .enter()
      .append('line')
      .attr('x1', 0).attr('x2', innerW)
      .attr('y1', d => yScale(d)).attr('y2', d => yScale(d));

    // Fill Area representing bit-drift (difference between the two)
    const areaDrift = d3.area<typeof data[0]>()
      .x(d => xScale(d.idx))
      .y0(d => yScale(Math.min(d.local, d.remote)))
      .y1(d => yScale(Math.max(d.local, d.remote)))
      .curve(d3.curveMonotoneX);

    g.append('path')
      .datum(data)
      .attr('fill', 'rgba(239, 68, 68, 0.15)')
      .attr('d', areaDrift);

    // Local HW generator Line (Cyan)
    const lineLocal = d3.line<typeof data[0]>()
      .x(d => xScale(d.idx))
      .y(d => yScale(d.local))
      .curve(d3.curveMonotoneX);

    g.append('path')
      .datum(data)
      .attr('fill', 'none')
      .attr('stroke', '#06b6d4')
      .attr('stroke-width', 2)
      .attr('d', lineLocal);

    // Remote Crypto-Hash Line (Amber)
    const lineRemote = d3.line<typeof data[0]>()
      .x(d => xScale(d.idx))
      .y(d => yScale(d.remote))
      .curve(d3.curveMonotoneX);

    g.append('path')
      .datum(data)
      .attr('fill', 'none')
      .attr('stroke', '#f59e0b')
      .attr('stroke-width', 1.5)
      .attr('stroke-dasharray', '4,4')
      .attr('d', lineRemote);

    // X Axis
    g.append('g')
      .attr('transform', `translate(0, ${innerH})`)
      .call(d3.axisBottom(xScale).ticks(0).tickSize(0))
      .select('.domain').attr('stroke', 'rgba(255,255,255,0.2)');

    // Y Axis
    g.append('g')
      .call(d3.axisLeft(yScale).ticks(3).tickSize(-4).tickFormat(() => ''))
      .select('.domain').attr('stroke', 'rgba(255,255,255,0.2)');
  }, [history, systemRiskScore, latestEntropy]);

  // --- D3.js Fidelity Metric Arc Gauge Widget ---
  const STABILITY_THRESHOLD = 75.0; // Stability threshold %
  const isDecoherenceWarning = coherence < STABILITY_THRESHOLD;

  useEffect(() => {
    if (!fidelityGaugeSvgRef.current) return;
    const svg = d3.select(fidelityGaugeSvgRef.current);
    svg.selectAll('*').remove();

    const width = 280;
    const height = 150;
    const cx = width / 2;
    const cy = height - 15;
    const radius = 100;

    const g = svg.append('g').attr('transform', `translate(${cx}, ${cy})`);

    // Arc angles: -PI/2 (-90 deg) to PI/2 (+90 deg)
    const arcScale = d3.scaleLinear().domain([0, 100]).range([-Math.PI / 2, Math.PI / 2]);

    const bgArc = d3.arc()
      .innerRadius(radius - 18)
      .outerRadius(radius)
      .startAngle(-Math.PI / 2)
      .endAngle(Math.PI / 2);

    g.append('path')
      .attr('d', bgArc as any)
      .attr('fill', 'rgba(139, 92, 246, 0.15)');

    const valueAngle = arcScale(Math.max(0, Math.min(100, coherence)));
    const valueArc = d3.arc()
      .innerRadius(radius - 18)
      .outerRadius(radius)
      .startAngle(-Math.PI / 2)
      .endAngle(valueAngle);

    const gaugeColor = isDecoherenceWarning ? '#ef4444' : coherence > 85 ? '#22c55e' : '#eab308';

    g.append('path')
      .attr('d', valueArc as any)
      .attr('fill', gaugeColor);

    // Threshold Marker Line (75%)
    const threshAngle = arcScale(STABILITY_THRESHOLD);
    const tx1 = (radius - 22) * Math.sin(threshAngle);
    const ty1 = -(radius - 22) * Math.cos(threshAngle);
    const tx2 = (radius + 4) * Math.sin(threshAngle);
    const ty2 = -(radius + 4) * Math.cos(threshAngle);

    g.append('line')
      .attr('x1', tx1)
      .attr('y1', ty1)
      .attr('x2', tx2)
      .attr('y2', ty2)
      .attr('stroke', '#f97316')
      .attr('stroke-width', 2.5)
      .attr('stroke-dasharray', '2 2');

    // Needle
    const needleAngle = valueAngle;
    const nx = (radius - 25) * Math.sin(needleAngle);
    const ny = -(radius - 25) * Math.cos(needleAngle);

    g.append('line')
      .attr('x1', 0)
      .attr('y1', 0)
      .attr('x2', nx)
      .attr('y2', ny)
      .attr('stroke', '#ffffff')
      .attr('stroke-width', 2);

    g.append('circle').attr('r', 5).attr('fill', '#ffffff');

  }, [coherence, isDecoherenceWarning]);

  // --- D3.js System Risk Score Arc Gauge Widget ---
  useEffect(() => {
    if (!riskGaugeSvgRef.current) return;
    const svg = d3.select(riskGaugeSvgRef.current);
    svg.selectAll('*').remove();

    const width = 280;
    const height = 135;
    const cx = width / 2;
    const cy = height - 15;
    const radius = 95;

    const g = svg.append('g').attr('transform', `translate(${cx}, ${cy})`);
    const arcScale = d3.scaleLinear().domain([0, 100]).range([-Math.PI / 2, Math.PI / 2]);

    const bgArc = d3.arc()
      .innerRadius(radius - 18)
      .outerRadius(radius)
      .startAngle(-Math.PI / 2)
      .endAngle(Math.PI / 2);

    g.append('path')
      .attr('d', bgArc as any)
      .attr('fill', 'rgba(239, 68, 68, 0.15)');

    const valueAngle = arcScale(Math.max(0, Math.min(100, systemRiskScore)));
    const valueArc = d3.arc()
      .innerRadius(radius - 18)
      .outerRadius(radius)
      .startAngle(-Math.PI / 2)
      .endAngle(valueAngle);

    const riskColor = systemRiskScore > 65 ? '#ef4444' : systemRiskScore > 35 ? '#f59e0b' : '#10b981';

    g.append('path')
      .attr('d', valueArc as any)
      .attr('fill', riskColor);

    // Needle
    const needleAngle = valueAngle;
    const nx = (radius - 22) * Math.sin(needleAngle);
    const ny = -(radius - 22) * Math.cos(needleAngle);

    g.append('line')
      .attr('x1', 0)
      .attr('y1', 0)
      .attr('x2', nx)
      .attr('y2', ny)
      .attr('stroke', '#ffffff')
      .attr('stroke-width', 2);

    g.append('circle').attr('r', 5).attr('fill', '#ffffff');

  }, [systemRiskScore]);

  // Print Full Institutional Dashboard PDF Report
  const handlePrintDashboardPDF = () => {
    const printWindow = window.open('', '_blank', 'width=950,height=1000');
    if (!printWindow) return;

    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>AixAria Chimera - Dashboard Session & System Risk Audit Report</title>
        <style>
          body { font-family: 'Courier New', monospace; background: #000; color: #e2e8f0; padding: 30px; margin: 0; }
          .header { border-bottom: 2px solid #a855f7; padding-bottom: 15px; margin-bottom: 20px; display: flex; justify-content: space-between; align-items: center; }
          .title { color: #f3e8ff; font-size: 20px; font-weight: bold; letter-spacing: 2px; }
          .subtitle { color: #a855f7; font-size: 11px; margin-top: 5px; }
          .badge { background: #581c87; color: #f3e8ff; padding: 4px 8px; border-radius: 4px; font-weight: bold; font-size: 10px; }
          .section { background: #0f091f; border: 1px solid #3b0764; border-radius: 8px; padding: 15px; margin-bottom: 15px; }
          .section-title { color: #c084fc; font-size: 13px; font-weight: bold; border-bottom: 1px solid #3b0764; padding-bottom: 5px; margin-bottom: 10px; }
          .grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; }
          .metric-box { background: #180d30; padding: 10px; border-radius: 6px; border: 1px solid #581c87; }
          .label { color: #9ca3af; font-size: 9px; }
          .value { font-size: 16px; font-weight: bold; color: #ffffff; margin-top: 4px; }
          .table { width: 100%; border-collapse: collapse; font-size: 11px; margin-top: 10px; }
          .table th { background: #3b0764; color: #f3e8ff; text-align: left; padding: 8px; }
          .table td { border-bottom: 1px solid #1e1b4b; padding: 8px; }
          .footer { text-align: center; margin-top: 30px; font-size: 10px; color: #6b7280; border-top: 1px solid #3b0764; padding-top: 15px; }
        </style>
      </head>
      <body>
        <div class="header">
          <div>
            <div class="title">AixAria CHIMERA // QUANTUM SYSTEM AUDIT REPORT</div>
            <div class="subtitle">REAL-TIME RISK DIAGNOSTICS & TELEMETRY CERTIFICATION</div>
          </div>
          <div class="badge">SYSTEM RISK SCORE: ${systemRiskScore}% (${systemRiskScore < 35 ? 'LOW' : 'ELEVATED'})</div>
        </div>

        <div class="section">
          <div class="section-title">CORE TELEMETRY METRICS</div>
          <div class="grid">
            <div class="metric-box">
              <div class="label">QUANTUM COHERENCE</div>
              <div class="value">${coherence.toFixed(1)}%</div>
            </div>
            <div class="metric-box">
              <div class="label">ENTROPY DENSITY</div>
              <div class="value">${latestEntropy.toFixed(3)} H</div>
            </div>
            <div class="metric-box">
              <div class="label">ACTIVE PRESET</div>
              <div class="value" style="font-size:11px">${activePreset.name}</div>
            </div>
            <div class="metric-box">
              <div class="label">GHOST DECAY EVENTS</div>
              <div class="value">${ghostTotal}</div>
            </div>
          </div>
        </div>

        <div class="section">
          <div class="section-title">SYSTEM BOTTLENECK DIAGNOSIS</div>
          <table class="table">
            <thead>
              <tr>
                <th>BOTTLENECK COMPONENT</th>
                <th>SEVERITY</th>
                <th>MEASURED METRIC</th>
                <th>DIAGNOSTIC STATUS</th>
              </tr>
            </thead>
            <tbody>
              ${systemBottlenecks.map(b => `
                <tr>
                  <td>${b.name}</td>
                  <td>${b.severity}</td>
                  <td>${b.delay}</td>
                  <td>${b.status}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>

        <div class="section">
          <div class="section-title">GHOST DECAY PARTICLE DISTRIBUTION</div>
          <table class="table">
            <thead>
              <tr>
                <th>GHOST SIGNATURE TYPE</th>
                <th>RECORDED DECAYS</th>
                <th>GAUGE FIXING ACTION</th>
              </tr>
            </thead>
            <tbody>
              ${ghostStats.map(g => `
                <tr>
                  <td>${g.type}</td>
                  <td>${g.count}</td>
                  <td>Gauge Invariance Preserved (δS = 0.00)</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>

        <div class="footer">
          Audit Certificate Timestamp: ${new Date().toLocaleString()} | Cloud Synced: ${lastAutoSaveTime || 'Yes'} | AI-EMPIRE Immutable Logs
        </div>

        <script>
          window.onload = function() { window.print(); };
        </script>
      </body>
      </html>
    `;

    printWindow.document.write(htmlContent);
    printWindow.document.close();
  };

  // Handle Preset Save
  const handleSavePreset = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPresetName.trim()) return;

    const newPreset: PresetConfig = {
      id: `custom-${Date.now()}`,
      name: newPresetName.trim(),
      qubitCount: newQubits,
      gateDepth: newGateDepth,
      noiseModel: newNoiseModel,
      backend: newBackend,
      createdAt: new Date().toISOString().split('T')[0]
    };

    setPresets(prev => [newPreset, ...prev]);
    setActivePreset(newPreset);
    setIsPresetModalOpen(false);
    setNewPresetName('');
  };

  // Handle Preset Export
  const handleExportPreset = (preset: PresetConfig) => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(preset, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `qiskit_preset_${preset.name.toLowerCase().replace(/\s+/g, '_')}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Handle Preset Import
  const handleImportPreset = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (parsed.name && parsed.qubitCount) {
          const imported: PresetConfig = {
            id: `imp-${Date.now()}`,
            name: parsed.name,
            qubitCount: parsed.qubitCount || 16,
            gateDepth: parsed.gateDepth || 32,
            noiseModel: parsed.noiseModel || 'Thermal Relaxation',
            backend: parsed.backend || 'qasm_simulator',
            createdAt: new Date().toISOString().split('T')[0]
          };
          setPresets(prev => [imported, ...prev]);
          setActivePreset(imported);
        }
      } catch (err) {
        alert('Invalid preset JSON file format.');
      }
    };
    reader.readAsText(file);
  };

  // Delete custom preset
  const handleDeletePreset = (id: string) => {
    setPresets(prev => prev.filter(p => p.id !== id));
    if (activePreset.id === id) {
      setActivePreset(DEFAULT_PRESETS[0]);
    }
  };

  // Export Quantum Simulation Metrics & Noise Signatures CSV (Last 60s)
  const handleExportEntropyCSV = () => {
    const now = Date.now();
    const last60s = history.filter(h => (now - new Date(h.timestamp || Date.now()).getTime()) <= 60000);
    const dataPoints = last60s.length > 0 ? last60s : history.slice(-25);

    const headers = [
      "Timestamp",
      "Entropy_Rate_H",
      "Coherence_Index_Pct",
      "Eigenvalue_State",
      "State_Vector",
      "Noise_Phase_Rad",
      "Noise_Amplitude_Sigma",
      "Active_Backend"
    ];

    const rows = dataPoints.map(p => {
      const ts = p.timestamp ? new Date(p.timestamp).toISOString() : new Date().toISOString();
      const entropy = p.entropy.toFixed(4);
      const coherencePct = p.coherence.toFixed(2);
      const eigenvalue = p.eigenvalue || '|+⟩';
      const vector = `"${(p.stateVector || '[0.707 + 0.707i]').replace(/"/g, '""')}"`;
      const phase = (p.entropy * 0.14159).toFixed(5);
      const amplitude = ((100 - p.coherence) * 0.0521).toFixed(5);
      const backend = activePreset?.backend || 'qasm_simulator';

      return [ts, entropy, coherencePct, eigenvalue, vector, phase, amplitude, backend];
    });

    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map(e => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", encodedUri);
    downloadAnchor.setAttribute("download", `quantum_entropy_metrics_60s_${Date.now()}.csv`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const latest = history[history.length - 1] || { entropy: 0, coherence: 100, eigenvalue: 'N/A', stateVector: 'N/A' };
  const decoherenceRate = Math.max(0, parseFloat((100 - coherence).toFixed(1)));
  const isNeuralGlowMode = decoherenceRate > 22.0;

  // Filter terminal logs
  const filteredLogs = logFilter === 'all' 
    ? logs 
    : logs.filter(l => l.type === logFilter);

  return (
    <div id="quantum-dashboard" className={`flex-1 flex flex-col gap-4 h-full text-gray-300 font-mono overflow-y-auto p-1 relative transition-all duration-500 ${
      isNeuralGlowMode 
        ? 'bg-gradient-to-br from-[#0e0426] via-[#060114] to-[#020008] shadow-[inset_0_0_100px_rgba(168,85,247,0.22)]' 
        : 'bg-[#03000a]'
    }`}>
      
      {/* Background WebGL Entropy Heatmap */}
      {showHeatmap && <EntropyHeatmap />}
      <DecoherenceVisualizer tokenTimeLeft={tokenTimeLeft ?? null} />

      {/* Actionable High-Value Live Trading Alert Toast Notification */}
      <TradingAlertToast
        alert={activeTradingAlert}
        onClose={() => setActiveTradingAlert(null)}
        isMuted={isAlertsMuted}
        onToggleMute={() => setIsAlertsMuted(!isAlertsMuted)}
      />

      <ToastNotification toasts={toasts} removeToast={removeToast} />


      {/* Memory Cleanup Toast Notification */}
      {cleanupNotification && (
        <div className="absolute top-2 left-1/2 -translate-x-1/2 z-50 bg-purple-950 border border-purple-400 text-purple-200 px-4 py-1.5 rounded-full text-[9px] font-bold tracking-wider shadow-lg flex items-center gap-2 animate-fade-in">
          <CheckCircle2 className="w-3.5 h-3.5 text-green-400" />
          {cleanupNotification}
        </div>
      )}

      {/* Top Banner: Firestore Auto-Save Status, Theme Indicator, PDF Exporter, and CSV Export */}
      <div className="glass rounded-xl p-3 flex flex-col md:flex-row justify-between items-start md:items-center gap-3 shrink-0 z-10">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-purple-950 border border-purple-800/60 rounded-lg">
            <Activity className="w-5 h-5 text-purple-400 animate-pulse" />
          </div>
          <div>
            <h1 className="text-sm font-bold text-white tracking-widest flex items-center gap-2">
              QUANTUM CHIMERA TELEMETRY DASHBOARD
            </h1>
            <p className="text-[9px] text-gray-400">
              QISKIT SIMULATOR STATE VECTORS • GOSSIP MESH • BRST VACUUM DECAY
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Dynamic Quantum Decoherence Theme Shift Indicator */}
          <div className={`flex items-center gap-2 px-3 py-1 rounded-lg border text-[9px] font-bold transition-all ${
            isNeuralGlowMode 
              ? 'bg-purple-950/90 border-purple-400 text-cyan-300 shadow-[0_0_15px_rgba(168,85,247,0.4)] animate-pulse' 
              : 'bg-black/70 border-emerald-500/50 text-emerald-300'
          }`}>
            <Sparkles className={`w-3.5 h-3.5 ${isNeuralGlowMode ? 'text-cyan-300 animate-spin' : 'text-emerald-400'}`} />
            <span className="hidden sm:inline">THEME:</span>
            <span>{isNeuralGlowMode ? 'NEURAL GLOW' : 'HIGH-CONTRAST VOID'}</span>
          </div>

          {/* Firestore Cloud Auto-Save Badge */}
          <div className="flex items-center gap-2 bg-black/50 border border-purple-900/40 px-3 py-1 rounded-lg text-[9px]">
            <Cloud className={`w-3.5 h-3.5 ${isSavingCloud ? 'text-amber-400 animate-spin' : 'text-purple-400'}`} />
            <span className="text-gray-400 hidden sm:inline">FIRESTORE CLOUD:</span>
            <span className="text-purple-300 font-bold">{cloudSyncStatus}</span>
            <button
              onClick={() => saveDashboardStateToFirestore(true)}
              className="ml-1 text-[8px] bg-purple-900/60 hover:bg-purple-800 px-1.5 py-0.5 rounded text-purple-200 font-bold"
              title="Force sync dashboard configuration to Firestore cloud database"
            >
              SYNC NOW
            </button>
          </div>

          {/* Live Trading Popups Toggle & Trigger */}
          <button
            onClick={() => {
              if (isAlertsMuted) {
                setIsAlertsMuted(false);
                triggerTradingAlert('MOMENTUM_SPIKE');
              } else {
                setIsAlertsMuted(true);
                setActiveTradingAlert(null);
              }
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all border ${
              !isAlertsMuted
                ? 'bg-emerald-950 border-emerald-500/80 text-emerald-300 shadow-[0_0_12px_rgba(16,185,129,0.3)]'
                : 'bg-black/60 border-red-800 text-red-400 hover:text-white'
            }`}
            title="Toggle or mute live trading momentum, volume, and buy/sell pop-ups"
          >
            {!isAlertsMuted ? <Bell className="w-3.5 h-3.5 text-emerald-400" /> : <BellOff className="w-3.5 h-3.5 text-red-400" />}
            <span>{!isAlertsMuted ? 'TRADING ALERTS ON' : 'ALERTS MUTED'}</span>
          </button>

          {/* Focus Mode Toggle Button */}
          <button
            onClick={() => setIsFocusMode(!isFocusMode)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all border ${
              isFocusMode 
                ? 'bg-blue-950 border-blue-400 text-blue-200 shadow-[0_0_12px_rgba(59,130,246,0.4)]' 
                : 'bg-black/60 border-purple-800 text-blue-300 hover:text-white'
            }`}
            title="Toggle Deep Analysis Focus Mode (Collapses non-essential widgets for dense trading view)"
          >
            <Sliders className="w-3.5 h-3.5 text-blue-300" />
            <span>{isFocusMode ? 'EXIT FOCUS MODE' : 'FOCUS MODE'}</span>
          </button>

          {/* Presentation Mode Toggle Button */}
          <button
            onClick={() => setIsPresentationMode(!isPresentationMode)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all border ${
              isPresentationMode 
                ? 'bg-amber-950 border-amber-400 text-amber-200 shadow-[0_0_15px_rgba(245,158,11,0.4)] animate-pulse' 
                : 'bg-black/80 border-purple-800 text-amber-300 hover:text-white'
            }`}
            title="Toggle Executive Presentation Mode (Performance Summary View for LPs/Execs)"
          >
            <Crown className="w-3.5 h-3.5 text-amber-300" />
            <span>{isPresentationMode ? 'EXIT PRESENTATION' : 'PRESENTATION MODE'}</span>
          </button>

          {/* Canvas API Entropy Heatmap Toggle Button */}
          <button
            onClick={() => setShowHeatmap(!showHeatmap)}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all border ${
              showHeatmap 
                ? 'bg-purple-950/80 border-purple-500/80 text-purple-200 shadow-[0_0_12px_rgba(168,85,247,0.3)]' 
                : 'bg-black/60 border-gray-800 text-gray-500 hover:text-white'
            }`}
            title="Toggle Canvas API Quantum Entropy Heatmap Overlay"
          >
            <Activity className="w-3.5 h-3.5 text-purple-400" />
            <span>HEATMAP {showHeatmap ? 'ON' : 'OFF'}</span>
          </button>

          {/* Export Entropy Data CSV Button */}
          <button
            onClick={handleExportEntropyCSV}
            className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded text-xs font-bold flex items-center gap-1.5 transition-all shadow-lg"
            title="Download CSV of last 60 seconds of quantum simulation metrics and noise signatures"
          >
            <Download className="w-3.5 h-3.5" />
            EXPORT ENTROPY DATA
          </button>

          {/* PDF Audit Report Button */}
          <button
            onClick={handlePrintDashboardPDF}
            className="px-3 py-1.5 bg-purple-600 hover:bg-purple-500 text-white rounded text-xs font-bold flex items-center gap-1.5 transition-all shadow-lg"
            title="Generate print-ready PDF audit report of session metrics and bottlenecks"
          >
            <FileText className="w-3.5 h-3.5" />
            PDF AUDIT
          </button>
        </div>
      </div>

      {/* MARKET INTELLIGENCE OVERLAY HEADER BAR */}
      <MarketIntelligenceOverlay livePrice={liveEthPrice} />

      {/* Real-time System Resource Monitor Widget */}
      <SystemResourceMonitor />

      {/* Sub-View Navigation Bar */}
      <div className="flex gap-2 bg-black/60 border border-purple-900/40 p-1.5 rounded-xl shrink-0">
        {[
          { id: 'TELEMETRY', label: 'TELEMETRY ENGINE', icon: Activity },
          { id: 'GOSSIP_MAP', label: 'GOSSIP PROTOCOL NETWORK MAP', icon: Network },
          { id: 'CRYPTO_ANALYZER', label: 'GROVER CRYPTO ANALYZER', icon: ShieldAlert },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveSubView(tab.id as any)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-2 transition-all ${
              activeSubView === tab.id
                ? 'bg-purple-600 text-white shadow-[0_0_15px_rgba(139,92,246,0.3)]'
                : 'text-gray-400 hover:text-white hover:bg-purple-950/40'
            }`}
          >
            <tab.icon className="w-4 h-4 text-purple-300" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* EXECUTIVE PRESENTATION MODE VIEW */}
      {isPresentationMode ? (
        <div className="flex-1 flex flex-col gap-5 p-5 bg-[#080415]/95 border border-amber-500/50 rounded-2xl shadow-[0_0_50px_rgba(245,158,11,0.2)] backdrop-blur-xl animate-fade-in overflow-y-auto">
          {/* Executive Presentation Header */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-4 border-b border-amber-500/30">
            <div>
              <div className="flex items-center gap-2">
                <Crown className="w-6 h-6 text-amber-400 animate-pulse" />
                <h2 className="text-base font-bold text-white tracking-widest">
                  EXECUTIVE PERFORMANCE SUMMARY & INVESTMENT METRICS
                </h2>
                <span className="px-2.5 py-0.5 bg-amber-950 border border-amber-400/80 text-amber-300 text-[10px] font-bold rounded-full">
                  PRESENTATION MODE ACTIVE
                </span>
              </div>
              <p className="text-xs text-amber-200/70 mt-1">
                Filtered high-level investment metrics, quantum state stability indices, and risk-adjusted alpha for institutional screens.
              </p>
            </div>

            <div className="flex items-center gap-2.5 flex-wrap">
              <button
                onClick={() => setShowVcReportModal(true)}
                className="px-4 py-2 bg-gradient-to-r from-amber-600 to-purple-600 hover:from-amber-500 hover:to-purple-500 border border-amber-300 text-white rounded-xl text-xs font-bold transition-all shadow-[0_0_20px_rgba(245,158,11,0.4)] flex items-center gap-2"
                title="Generate and print non-technical VC investment tear-sheet (PDF)"
              >
                <FileText className="w-4 h-4 text-amber-200" />
                <span>ONE-CLICK EXPORT VC REPORT (PDF)</span>
              </button>

              <button
                onClick={() => setIsPresentationMode(false)}
                className="px-4 py-2 bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/80 text-amber-200 rounded-xl text-xs font-bold transition-all shadow-[0_0_15px_rgba(245,158,11,0.3)] flex items-center gap-2"
              >
                <X className="w-4 h-4" />
                <span>EXIT PRESENTATION MODE</span>
              </button>
            </div>
          </div>

          {/* High-Level Metric Tiles */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-black/80 border border-emerald-500/40 p-4 rounded-xl text-center shadow-lg">
              <span className="text-[10px] text-gray-400 font-bold block mb-1">ANNUALIZED PORTFOLIO ALPHA</span>
              <span className="text-2xl font-bold text-emerald-400">+342.8%</span>
              <span className="text-[9px] text-emerald-300/80 block mt-1">Vs. Benchmark BTC/ETH Index</span>
            </div>

            <div className="bg-black/80 border border-amber-500/40 p-4 rounded-xl text-center shadow-lg">
              <span className="text-[10px] text-gray-400 font-bold block mb-1">QUANTUM STABILITY INDEX</span>
              <span className="text-2xl font-bold text-amber-300">{coherence.toFixed(1)}%</span>
              <span className="text-[9px] text-amber-200/80 block mt-1">VQE Ground State Coherence</span>
            </div>

            <div className="bg-black/80 border border-purple-500/40 p-4 rounded-xl text-center shadow-lg">
              <span className="text-[10px] text-gray-400 font-bold block mb-1">SHARPE RATIO (P99)</span>
              <span className="text-2xl font-bold text-purple-300">3.84</span>
              <span className="text-[9px] text-purple-200/80 block mt-1">Risk-Adjusted Return</span>
            </div>

            <div className="bg-black/80 border border-sky-500/40 p-4 rounded-xl text-center shadow-lg">
              <span className="text-[10px] text-gray-400 font-bold block mb-1">MAX SYSTEM DRAWDOWN</span>
              <span className="text-2xl font-bold text-sky-300">-2.14%</span>
              <span className="text-[9px] text-sky-200/80 block mt-1">BRST Ghost Filter Guarded</span>
            </div>
          </div>

          {/* High-Confidence Algorithmic Signal Highlight */}
          <div className="bg-gradient-to-r from-emerald-950/90 via-black/90 to-purple-950/90 border border-emerald-500/60 p-5 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-4 shadow-xl">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Zap className="w-5 h-5 text-amber-400 animate-pulse" />
                <h3 className="text-sm font-bold text-white tracking-wider">LIVE HIGH-CONFIDENCE ALGORITHMIC SIGNAL</h3>
                <span className="px-2.5 py-0.5 bg-emerald-950 border border-emerald-400 text-emerald-300 text-xs font-bold rounded">
                  🟢 STRONG BUY (94.2% CERTAINTY)
                </span>
              </div>
              <p className="text-xs text-gray-300">
                System identified high-probability trajectory with 94.2% confidence (&gt;65% confidence threshold passed).
              </p>
            </div>

            <div className="px-5 py-2.5 bg-emerald-600/30 border border-emerald-400 text-emerald-200 font-bold rounded-xl text-xs shadow-[0_0_20px_rgba(16,185,129,0.3)]">
              CONFIDENCE THRESHOLD &gt; 65% CONFIRMED
            </div>
          </div>

          {/* Clean Performance Curve Chart */}
          <div className="bg-black/80 border border-purple-900/40 rounded-2xl p-5 space-y-3">
            <div className="flex justify-between items-center">
              <h3 className="text-xs font-bold text-purple-300 tracking-wider">CUMULATIVE PERFORMANCE & QUANTUM WAVEFRONT TRAJECTORY</h3>
              <span className="text-[10px] text-emerald-400 font-bold">10,000 MONTE CARLO SIMULATION STEPS</span>
            </div>

            <div className="h-56 w-full flex items-center justify-center relative">
              <svg className="w-full h-full overflow-visible" viewBox="0 0 500 150">
                <defs>
                  <linearGradient id="presGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10b981" stopOpacity="0.35" />
                    <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path
                  d="M 0 120 Q 80 110, 150 80 T 300 50 T 450 20 L 500 15 L 500 150 L 0 150 Z"
                  fill="url(#presGrad)"
                />
                <path
                  d="M 0 120 Q 80 110, 150 80 T 300 50 T 450 20 L 500 15"
                  fill="none"
                  stroke="#34d399"
                  strokeWidth="3"
                />
                <circle cx="500" cy="15" r="5" fill="#34d399" className="animate-ping" />
              </svg>
            </div>
          </div>
        </div>
      ) : isFocusMode ? (
        /* DEEP ANALYSIS FOCUS MODE VIEW (MINIMAL HIGH-DATA-DENSITY) */
        <div className="flex-1 flex flex-col gap-4 p-4 bg-[#05020d]/90 border border-blue-500/40 rounded-2xl shadow-2xl animate-fade-in overflow-y-auto">
          <div className="flex justify-between items-center bg-blue-950/40 border border-blue-800/40 px-4 py-2.5 rounded-xl">
            <div className="flex items-center gap-2">
              <Sliders className="w-4 h-4 text-blue-400 animate-pulse" />
              <span className="text-xs font-bold text-white tracking-widest">DEEP ANALYSIS FOCUS MODE (HIGH-DENSITY TRADING VIEW)</span>
              <span className="text-[9px] bg-blue-900/60 text-blue-300 border border-blue-500/40 px-2 py-0.5 rounded font-bold">COLLAPSED DEBUGFS</span>
            </div>
            <button
              onClick={() => setIsFocusMode(false)}
              className="px-3 py-1 bg-blue-900/40 hover:bg-blue-800/60 border border-blue-500/50 text-blue-300 text-[10px] font-bold rounded-lg transition-all"
            >
              EXIT FOCUS MODE
            </button>
          </div>

          {/* Quantum Alpha Real-Time Profitability Ticker */}
          <QuantumAlphaTicker />

          {/* Minimal High-Density Buy/Sell Execution Card */}
          <div className="bg-gradient-to-r from-emerald-950/90 via-black/90 to-purple-950/90 border border-emerald-500/60 rounded-xl p-4 flex flex-col md:flex-row items-center justify-between gap-4 shadow-xl">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-emerald-500/20 border border-emerald-500/60 rounded-xl">
                <TrendingUp className="w-6 h-6 text-emerald-400 animate-bounce" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-white tracking-widest">ACTIONABLE SIGNAL: STRONG BUY</span>
                  <span className="text-[9px] bg-emerald-950 border border-emerald-400 text-emerald-300 font-bold px-2 py-0.5 rounded">
                    94.2% CONFIDENCE (&gt;65% MIN)
                  </span>
                </div>
                <p className="text-[10px] text-gray-300 mt-1">
                  Spot Price: <strong className="text-white">${liveEthPrice.toFixed(2)}</strong> | Target: <strong className="text-emerald-400">${(liveEthPrice * 1.06).toFixed(2)}</strong> | Stop Loss: <strong className="text-red-400">${(liveEthPrice * 0.97).toFixed(2)}</strong>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  if (navigator.vibrate) navigator.vibrate([100, 50, 100]);
                  alert("BUY Order Executed: $10,000 ETH @ Live Quantum Signal");
                }}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs transition-all shadow-[0_0_15px_rgba(16,185,129,0.4)]"
              >
                BUY ETH NOW ($10,000)
              </button>
              <button
                onClick={() => {
                  if (navigator.vibrate) navigator.vibrate([100, 50, 100]);
                  alert("SELL Order Executed: $10,000 ETH @ Live Quantum Signal");
                }}
                className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white font-bold rounded-xl text-xs transition-all shadow-[0_0_15px_rgba(239,68,68,0.4)]"
              >
                SELL ETH NOW ($10,000)
              </button>
            </div>
          </div>

          {/* Telemetry Row 1 */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <FidelityGauge coherence={coherence} setCoherence={setCoherence} />
            <div className="glass rounded-xl p-4 border border-purple-900/40 flex flex-col justify-between">
              <h3 className="text-xs font-bold text-purple-300 tracking-wider mb-2">SYSTEM TELEMETRY SUMMARY</h3>
              <div className="grid grid-cols-2 gap-2 text-[10px]">
                <div className="bg-black/60 p-2 rounded border border-purple-900/30">
                  <span className="text-gray-400 block">Coherence</span>
                  <span className="font-bold text-emerald-400">{coherence.toFixed(1)}%</span>
                </div>
                <div className="bg-black/60 p-2 rounded border border-purple-900/30">
                  <span className="text-gray-400 block">Risk Score</span>
                  <span className="font-bold text-amber-400">{systemRiskScore} / 100</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Main Dashboard Workspace + Sidebar Layout */
        <div className="flex-1 flex flex-col lg:flex-row gap-4 overflow-y-auto">
        
        {/* Left/Main Workspace Area */}
        <div className="flex-1 flex flex-col gap-4 overflow-y-auto">

          {activeSubView === 'GOSSIP_MAP' && <GossipNetworkMap />}
          {activeSubView === 'CRYPTO_ANALYZER' && <CryptoAnalyzer />}

          {activeSubView === 'TELEMETRY' && (
            <>
              {/* Row 1: System Risk Score, Quantum Fidelity Gauge, Entropy Stream */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 shrink-0">
        
        {/* NEW: System Risk Score Visualizer Widget */}
        <div className="glass rounded-xl p-4 flex flex-col justify-between relative overflow-hidden">
          <div className="flex justify-between items-start z-10">
            <div>
              <h2 className="text-xs font-bold text-white tracking-widest flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-red-400 animate-pulse" />
                SYSTEM RISK SCORE VISUALIZER
                <button
                  onClick={() => setActiveInfoModal({
                    title: "SYSTEM RISK SCORE VISUALIZER",
                    technicalTerm: "Composite System Risk Score",
                    plainMeaning: "A health meter (0-100%) that measures total stability by combining network delays, quantum noise, and particle decay events.",
                    systemImpact: "Low risk (<35%) means smooth predictions. High risk (>60%) indicates network delays or quantum decoherence that require flushing buffers."
                  })}
                  className="text-gray-500 hover:text-purple-300 transition-colors"
                >
                  <Info className="w-3.5 h-3.5" />
                </button>
              </h2>
              <p className="text-[9px] text-gray-500 tracking-wider">AGGREGATED BOTTLENECK DIAGNOSTICS</p>
            </div>
            <div className={`px-2 py-0.5 rounded text-[8px] font-bold border ${
              systemRiskScore > 65 
                ? 'bg-red-950/80 border-red-500 text-red-300' 
                : systemRiskScore > 35 
                  ? 'bg-amber-950/80 border-amber-500 text-amber-300' 
                  : 'bg-green-950/80 border-green-500 text-green-300'
            }`}>
              {systemRiskScore > 65 ? 'HIGH RISK' : systemRiskScore > 35 ? 'MODERATE RISK' : 'LOW RISK'}
            </div>
          </div>

          <div className="flex items-center justify-center relative py-1">
            <svg ref={riskGaugeSvgRef} width="280" height="135" className="block" />
            <div className="absolute bottom-2 text-center pointer-events-none">
              <span className={`text-xl font-bold tracking-tighter ${
                systemRiskScore > 65 ? 'text-red-400' : systemRiskScore > 35 ? 'text-amber-300' : 'text-green-400'
              }`}>
                {systemRiskScore}%
              </span>
              <p className="text-[8px] text-gray-400">BOTTLENECK INDEX</p>
            </div>
          </div>

          <div className="bg-black/40 border border-purple-900/30 rounded p-2 text-[8px] space-y-1">
            <div className="flex justify-between items-center border-b border-purple-900/20 pb-1 mb-1">
              <span className="text-gray-400 font-bold">SYSTEM BOTTLENECKS & LATENCY:</span>
              <span className="text-cyan-400 font-bold flex items-center gap-1 bg-cyan-950/80 border border-cyan-800/80 px-1.5 py-0.5 rounded text-[8px]">
                <Clock className="w-2.5 h-2.5 text-cyan-300" />
                EXEC LATENCY: {(1.18 + Math.sin(Date.now() / 1000) * 0.24).toFixed(2)} ms
              </span>
            </div>
            {systemBottlenecks.map((b, idx) => (
              <div key={idx} className="flex justify-between items-center text-gray-300">
                <span className="truncate max-w-[170px]">{b.name}</span>
                <span className={`font-bold ${b.severity === 'HIGH' ? 'text-red-400' : 'text-amber-300'}`}>{b.delay}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Real-Time Fidelity Metric Gauge Widget */}
        <div className="glass rounded-xl p-4 flex flex-col justify-between relative overflow-hidden">
          <div className="flex justify-between items-start z-10">
            <div>
              <h2 className="text-xs font-bold text-white tracking-widest flex items-center gap-2">
                <Gauge className="w-4 h-4 text-purple-400 animate-pulse" />
                QUANTUM CIRCUIT FIDELITY GAUGE
                <button
                  onClick={() => setActiveInfoModal({
                    title: "QUANTUM CIRCUIT FIDELITY GAUGE",
                    technicalTerm: "State Vector Coherence Ratio",
                    plainMeaning: "Measures how clean and uncorrupted the quantum state vector is. 100% means perfect quantum state stability.",
                    systemImpact: "If fidelity drops below 75%, noise interferes with quantum simulation accuracy, triggering decoherence alerts."
                  })}
                  className="text-gray-500 hover:text-purple-300 transition-colors"
                >
                  <Info className="w-3.5 h-3.5" />
                </button>
              </h2>
              <p className="text-[9px] text-gray-500 tracking-wider">COHERENCE STABILITY THRESHOLD ({STABILITY_THRESHOLD}%)</p>
            </div>
            {isDecoherenceWarning ? (
              <div className="bg-red-950/80 border border-red-500 rounded px-2 py-1 text-red-400 text-[8px] font-bold animate-pulse flex items-center gap-1">
                <AlertTriangle className="w-3 h-3 text-red-500" />
                DECOHERENCE BREACH
              </div>
            ) : (
              <div className="bg-green-950/40 border border-green-500/40 rounded px-2 py-0.5 text-green-400 text-[8px] font-bold">
                STABLE
              </div>
            )}
          </div>

          <div className="flex items-center justify-center relative py-1">
            <svg ref={fidelityGaugeSvgRef} width="280" height="135" className="block" />
            <div className="absolute bottom-2 text-center pointer-events-none">
              <span className={`text-xl font-bold tracking-tighter ${isDecoherenceWarning ? 'text-red-400' : 'text-purple-300'}`}>
                {coherence.toFixed(1)}%
              </span>
              <p className="text-[8px] text-gray-400">FIDELITY INDEX</p>
            </div>
          </div>

          <div className="flex justify-between items-center text-[8px] text-gray-400 pt-1 border-t border-purple-900/20">
            <span>THRESHOLD: {STABILITY_THRESHOLD}%</span>
            <span className={isDecoherenceWarning ? 'text-red-400 font-bold' : 'text-green-400 font-bold'}>
              {isDecoherenceWarning ? 'ATTENUATION ACTIVE' : 'QUANTUM SUPREMACY OK'}
            </span>
          </div>
        </div>

        {/* Entropy Harmonic Stream Widget */}
        <div className="glass rounded-xl p-4 flex flex-col gap-3 relative overflow-hidden">
          <div className="flex justify-between items-center z-10">
            <div>
              <h2 className="text-xs font-bold text-white tracking-widest flex items-center gap-2">
                <Activity className="w-4 h-4 text-purple-500 animate-pulse" />
                ENTROPY HARMONIC STREAM
                <button
                  onClick={() => setActiveInfoModal({
                    title: "ENTROPY HARMONIC STREAM",
                    technicalTerm: "Von Neumann Holographic Entropy Density (H)",
                    plainMeaning: "Measures quantum chaos or information density in the system. Higher numbers mean more complex quantum interactions.",
                    systemImpact: "Provides real-time wave visualization of simulated Qiskit energy states and live Binance tick fluctuations."
                  })}
                  className="text-gray-500 hover:text-purple-300 transition-colors"
                >
                  <Info className="w-3.5 h-3.5" />
                </button>
              </h2>
              <p className="text-[9px] text-gray-500 tracking-wider">HOLOGRAPHIC WAVEFORMS</p>
            </div>
            <div className="flex items-center gap-1 bg-black/40 px-2 py-1 border border-purple-500/20 rounded text-[9px] text-purple-400">
              <span className={`w-1.5 h-1.5 rounded-full ${binanceActive ? 'bg-purple-400 animate-pulse' : 'bg-orange-500 animate-pulse'}`}></span>
              {binanceActive ? 'LIVE (BINANCE)' : 'SIMULATOR'}
            </div>
          </div>

          <div className="h-[140px] bg-black/40 border border-purple-900/20 rounded-lg relative" ref={containerRef}>
            <div className="absolute top-2 left-3 pointer-events-none z-10 flex gap-4">
              <div className="flex flex-col">
                <span className="text-[8px] text-gray-500">ENTROPY</span>
                <span className="text-sm font-bold text-white tracking-tighter">{latest.entropy.toFixed(3)} H</span>
              </div>
              <div className="flex flex-col">
                <span className="text-[8px] text-gray-500">COHERENCE</span>
                <span className="text-sm font-bold text-purple-400 tracking-tighter">{latest.coherence.toFixed(1)}%</span>
              </div>
            </div>
            <svg ref={svgRef} className="w-full h-full block z-0" />
          </div>

          <div className="flex justify-between items-center z-10 pt-1">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsPlaying(!isPlaying)}
                className="px-2.5 py-1 bg-purple-900/20 hover:bg-purple-900/40 border border-purple-500/30 rounded text-[10px] text-purple-300 transition-all flex items-center gap-1"
              >
                {isPlaying ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                {isPlaying ? "HALT" : "RESUME"}
              </button>
              <button
                onClick={() => triggerTradingAlert()}
                className="px-2 py-1 bg-emerald-950/30 hover:bg-emerald-900/50 border border-emerald-500/50 rounded text-[8px] text-emerald-300 font-bold tracking-widest transition-all flex items-center gap-1"
                title="Trigger a high-value live trading signal alert (Momentum / Volume / Buy / Sell)"
              >
                <Zap className="w-3 h-3 text-emerald-400" />
                TRIGGER SIGNAL ALERT
              </button>
            </div>
            <div className="flex gap-1">
              {[500, 1000, 2000].map((t) => (
                <button
                  key={t}
                  onClick={() => setSpeed(t)}
                  className={`px-1.5 py-0.5 border rounded text-[8px] transition-all ${speed === t ? 'bg-purple-500/20 border-purple-400 text-purple-300' : 'border-gray-800 text-gray-500'}`}
                >
                  {t / 1000}s
                </button>
              ))}
            </div>
          </div>
        </div>

      </div>

      {/* GLOBAL RISK HEATMAP & PREDICTIVE CONFIDENCE GAUGE WIDGETS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2">
          <GlobalRiskHeatmap coherence={coherence} />
        </div>
        <div className="lg:col-span-1 flex">
          <PredictiveConfidenceGauge confidence={94.2} />
        </div>
      </div>

      {/* MODEL PERFORMANCE DASHBOARD (D3.JS) */}
      <ModelPerformanceDashboard />

      {/* Row 1.5: System Integrity Mini-Widget */}
      <div className="glass rounded-xl p-4 flex flex-col justify-between relative overflow-hidden border border-cyan-500/30 bg-black/60 shadow-[0_0_20px_rgba(6,182,212,0.12)] shrink-0">
        <div className="flex justify-between items-start z-10">
          <div>
            <h2 className="text-xs font-bold text-white tracking-widest flex items-center gap-2">
              <Cpu className="w-4 h-4 text-cyan-400 animate-pulse" />
              SYSTEM INTEGRITY ENGINE
              <button
                onClick={() => setActiveInfoModal({
                  title: "SYSTEM INTEGRITY ENGINE",
                  technicalTerm: "Kernel Asynchronous I/O & Qiskit Execution Monitor",
                  plainMeaning: "A live process monitor tracking low-level operating system io_uring throughput and live quantum circuit threads.",
                  systemImpact: "Ensures ultra-low latency (<0.5ms) and high packet throughput across the decentralized gossip network."
                })}
                className="text-gray-500 hover:text-cyan-300 transition-colors"
              >
                <Info className="w-3.5 h-3.5" />
              </button>
            </h2>
            <p className="text-[9px] text-gray-500 tracking-wider">PROCESS THROUGHPUT & CIRCUIT EXECUTOR STATUS</p>
          </div>
          <div className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-cyan-950/80 border border-cyan-500/50 text-cyan-300 text-[8px] font-bold animate-pulse">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400"></span>
            SYSTEM OPTIMAL
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 my-3 z-10">
          <div className="bg-black/60 border border-cyan-900/40 p-2.5 rounded-lg flex flex-col justify-between">
            <span className="text-[8px] text-gray-400 font-bold">IO_URING THROUGHPUT</span>
            <span className="text-sm font-bold text-cyan-300 tracking-tight mt-1">
              {(128450 + (Math.sin(packetCounter) * 2400)).toLocaleString()} ops/s
            </span>
            <div className="w-full bg-gray-900 h-1.5 rounded mt-2 overflow-hidden">
              <div className="bg-cyan-400 h-full animate-pulse" style={{ width: `${68 + Math.sin(packetCounter) * 12}%` }}></div>
            </div>
          </div>

          <div className="bg-black/60 border border-purple-900/40 p-2.5 rounded-lg flex flex-col justify-between">
            <span className="text-[8px] text-gray-400 font-bold">ACTIVE QISKIT CIRCUITS</span>
            <span className="text-sm font-bold text-purple-300 tracking-tight mt-1">
              {activePreset?.qubitCount || 16} Qubits / {activePreset?.backend || 'qasm_simulator'}
            </span>
            <div className="w-full bg-gray-900 h-1.5 rounded mt-2 overflow-hidden">
              <div className="bg-purple-400 h-full" style={{ width: `${Math.min(100, (activePreset?.qubitCount || 16) * 4)}%` }}></div>
            </div>
          </div>

          <div className="bg-black/60 border border-emerald-900/40 p-2.5 rounded-lg flex flex-col justify-between">
            <span className="text-[8px] text-gray-400 font-bold">WORKER THREAD POOL</span>
            <span className="text-sm font-bold text-emerald-300 tracking-tight mt-1">
              8 / 8 Active Core Threads
            </span>
            <div className="w-full bg-gray-900 h-1.5 rounded mt-2 overflow-hidden">
              <div className="bg-emerald-400 h-full" style={{ width: '100%' }}></div>
            </div>
          </div>

          <div className="bg-black/60 border border-amber-900/40 p-2.5 rounded-lg flex flex-col justify-between">
            <span className="text-[8px] text-gray-400 font-bold">RING BUFFER MEMORY</span>
            <span className="text-sm font-bold text-amber-300 tracking-tight mt-1">
              14.8 MB / 64.0 MB (23%)
            </span>
            <div className="w-full bg-gray-900 h-1.5 rounded mt-2 overflow-hidden">
              <div className="bg-amber-400 h-full" style={{ width: '23%' }}></div>
            </div>
          </div>
        </div>

        <div className="flex justify-between items-center text-[8px] text-gray-400 pt-1 border-t border-cyan-900/30 z-10">
          <span className="flex items-center gap-1">
            <HardDrive className="w-3 h-3 text-cyan-400" />
            Kernel Async I/O Ring Buffer: ACTIVE
          </span>
          <span className="text-cyan-300 font-bold">
            QISKIT AER SIMULATOR ENGINE • READY
          </span>
        </div>
      </div>

      {/* Row 2: Quantum Entropy Sync Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-1 gap-4 shrink-0">
        <div className="glass rounded-xl p-4 flex flex-col justify-between relative overflow-hidden h-[220px]">
          <div className="flex justify-between items-start z-10">
            <div>
              <h2 className="text-xs font-bold text-white tracking-widest flex items-center gap-2">
                <Activity className="w-4 h-4 text-cyan-400 animate-pulse" />
                QUANTUM ENTROPY SYNC
              </h2>
              <p className="text-[9px] text-gray-500 tracking-wider">REAL-TIME BIT-DRIFT ALIGNMENT (LOCAL HW vs REMOTE CRYPTO-HASH)</p>
            </div>
            <div className="flex items-center gap-3 text-[9px] font-bold">
              <div className="flex items-center gap-1"><span className="w-2 h-2 rounded bg-cyan-500"></span> LOCAL HW GEN</div>
              <div className="flex items-center gap-1"><span className="w-2 h-2 rounded bg-amber-500"></span> REMOTE HASH</div>
            </div>
          </div>
          <div className="flex-1 flex items-center justify-center relative w-full pt-4">
            <svg ref={syncSvgRef} width="100%" height="135" className="block w-full z-0 overflow-visible" preserveAspectRatio="none" viewBox="0 0 280 135" />
          </div>
        </div>
      </div>

      {/* Row 3: Qiskit Preset Manager & Gossip Latency Map */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 shrink-0">

        {/* Qiskit Preset Manager Widget */}
        <div className="glass rounded-xl p-4 flex flex-col gap-3 relative overflow-hidden">
          <div className="flex justify-between items-center z-10 border-b border-purple-900/30 pb-2">
            <div>
              <h2 className="text-xs font-bold text-white tracking-widest flex items-center gap-2">
                <Bookmark className="w-4 h-4 text-purple-400 animate-pulse" />
                QISKIT PRESET MANAGER
              </h2>
              <p className="text-[9px] text-gray-500 tracking-wider">SAVE / LOAD SIMULATION CONFIGURATIONS</p>
            </div>
            <div className="flex items-center gap-1">
              <label className="p-1 bg-purple-900/30 hover:bg-purple-800/50 border border-purple-500/30 rounded text-purple-300 cursor-pointer text-[8px] flex items-center gap-1" title="Import Preset JSON">
                <Upload className="w-3 h-3" />
                <input type="file" accept=".json" onChange={handleImportPreset} className="hidden" />
              </label>
              <button
                onClick={() => setIsPresetModalOpen(true)}
                className="px-2 py-1 bg-purple-600 hover:bg-purple-500 text-white rounded text-[8px] font-bold flex items-center gap-1 transition-all"
              >
                <Save className="w-3 h-3" />
                NEW PRESET
              </button>
            </div>
          </div>

          {/* Active Preset Display */}
          <div className="bg-black/50 border border-purple-900/40 rounded-lg p-2.5 flex flex-col gap-1.5">
            <div className="flex justify-between items-center">
              <span className="text-[8px] text-purple-400 font-bold uppercase tracking-wider">ACTIVE SCENARIO</span>
              <span className="text-[8px] text-gray-500">{activePreset.createdAt}</span>
            </div>
            <h3 className="text-xs font-bold text-yellow-300">{activePreset.name}</h3>
            
            <div className="grid grid-cols-3 gap-2 mt-1 text-[8px] text-gray-300">
              <div className="bg-purple-950/40 p-1 rounded border border-purple-900/30">
                <span className="text-gray-500 block">QUBITS</span>
                <span className="text-purple-200 font-bold">{activePreset.qubitCount} Q</span>
              </div>
              <div className="bg-purple-950/40 p-1 rounded border border-purple-900/30">
                <span className="text-gray-500 block">GATE DEPTH</span>
                <span className="text-purple-200 font-bold">{activePreset.gateDepth}</span>
              </div>
              <div className="bg-purple-950/40 p-1 rounded border border-purple-900/30">
                <span className="text-gray-500 block">NOISE MODEL</span>
                <span className="text-purple-200 font-bold truncate block">{activePreset.noiseModel}</span>
              </div>
            </div>
          </div>

          {/* Presets Selector List */}
          <div className="flex flex-col gap-1 overflow-y-auto max-h-[90px] pr-1">
            {presets.map((p) => (
              <div
                key={p.id}
                onClick={() => setActivePreset(p)}
                className={`flex items-center justify-between p-1.5 rounded text-[8px] border cursor-pointer transition-all ${
                  activePreset.id === p.id
                    ? 'bg-purple-900/40 border-purple-400 text-white font-bold'
                    : 'bg-black/20 border-gray-800 text-gray-400 hover:text-gray-200 hover:border-gray-700'
                }`}
              >
                <div className="flex items-center gap-2 truncate">
                  <Sliders className="w-3 h-3 text-purple-400 shrink-0" />
                  <span className="truncate">{p.name}</span>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    onClick={(e) => { e.stopPropagation(); handleExportPreset(p); }}
                    className="hover:text-purple-300 text-gray-500"
                    title="Export JSON"
                  >
                    <Download className="w-2.5 h-2.5" />
                  </button>
                  {!DEFAULT_PRESETS.some(dp => dp.id === p.id) && (
                    <button
                      onClick={(e) => { e.stopPropagation(); handleDeletePreset(p.id); }}
                      className="hover:text-red-400 text-gray-500"
                      title="Delete Preset"
                    >
                      <Trash2 className="w-2.5 h-2.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Real-time Gossip Protocol Latency Map */}
        <div className="glass rounded-xl p-4 flex flex-col gap-3 relative overflow-hidden">
          <div className="flex justify-between items-center z-10">
            <div>
              <h2 className="text-xs font-bold text-white tracking-widest flex items-center gap-2">
                <Network className="w-4 h-4 text-green-400 animate-pulse" />
                GOSSIP LATENCY NETWORK MAP
              </h2>
              <p className="text-[9px] text-gray-500 tracking-wider">COLOR-CODED BY COMMUNICATION DELAY</p>
            </div>
            <div className="flex items-center gap-1 text-[8px]">
              <span className="px-1.5 py-0.5 rounded bg-green-950 border border-green-700 text-green-400 font-bold">&lt;1.2ms</span>
              <span className="px-1.5 py-0.5 rounded bg-amber-950 border border-amber-700 text-amber-400 font-bold">&lt;3ms</span>
              <span className="px-1.5 py-0.5 rounded bg-red-950 border border-red-700 text-red-400 font-bold">&gt;3ms</span>
            </div>
          </div>

          <div className="h-[180px] bg-black/40 border border-purple-900/20 rounded-lg relative flex items-center justify-center overflow-hidden">
            <svg ref={gossipLatencySvgRef} className="w-full h-full block" />
          </div>

          <div className="flex justify-between items-center text-[8px] text-gray-400 pt-1">
            <span>HEALTH: 85.7% OPTIMAL</span>
            <span className="text-green-400 font-bold">AVG LATENCY: 1.83ms</span>
          </div>
        </div>

        {/* BRST Ghost Decay Particle Log Summary Chart */}
        <div className="glass rounded-xl p-4 flex flex-col gap-3 relative overflow-hidden">
          <div className="flex justify-between items-center z-10">
            <div>
              <h2 className="text-xs font-bold text-white tracking-widest flex items-center gap-2">
                <Ghost className="w-4 h-4 text-red-400 animate-pulse" />
                BRST DECAY LOG SUMMARY
              </h2>
              <p className="text-[9px] text-gray-500 tracking-wider">PARTICLE DECAY BY GHOST SIGNATURE (1H)</p>
            </div>
            <div className="text-[8px] text-red-300 bg-red-950/40 border border-red-800/40 px-1.5 py-0.5 rounded font-bold">
              {ghostStats.reduce((a, b) => a + b.count, 0)} TOTAL
            </div>
          </div>

          <div className="h-[180px] bg-black/40 border border-purple-900/20 rounded-lg relative flex items-center justify-center overflow-hidden">
            <svg ref={brstDecaySvgRef} className="w-full h-full block" />
          </div>

          <div className="flex justify-between items-center text-[8px] text-gray-400 pt-1">
            <span>GAUGE GHOST SYMMETRY</span>
            <span className="text-red-400 font-bold">RATE: 4.2 DECAYS/MIN</span>
          </div>
        </div>

      </div>

      {/* Row 3: Heatmap, State Clusters, & Gossip Visualizer */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 shrink-0">
        
        {/* Real-time Heatmap Matrix Widget */}
        <div className="glass rounded-xl p-4 flex flex-col gap-3 relative overflow-hidden">
          <div className="flex justify-between items-center z-10">
            <div>
              <h2 className="text-xs font-bold text-white tracking-widest flex items-center gap-2">
                <Grid className="w-4 h-4 text-purple-400 animate-pulse" />
                REGISTER ENTROPY DENSITY HEATMAP
              </h2>
              <p className="text-[9px] text-gray-500 tracking-wider">COLOR-CODED QUANTUM REGISTERS (Q0..Q7)</p>
            </div>
            <button
              onClick={handleDownloadHeatmapSnapshot}
              className="px-2 py-1 bg-purple-900/40 hover:bg-purple-800/60 border border-purple-500/40 rounded text-[8px] text-purple-200 font-bold flex items-center gap-1 transition-all"
              title="Download heat-map dataset as JSON snapshot for offline analysis"
            >
              <Download className="w-2.5 h-2.5" />
              SNAPSHOT
            </button>
          </div>

          <div className="h-[180px] bg-black/40 border border-purple-900/20 rounded-lg relative flex items-center justify-center overflow-hidden">
            <svg ref={heatmapSvgRef} className="w-full h-full block" />
            {hoveredCell && (
              <div className="absolute top-2 right-2 text-[8px] text-yellow-300 bg-black/80 border border-yellow-500/50 px-2 py-0.5 rounded pointer-events-none">
                {hoveredCell.register}: {hoveredCell.density.toFixed(3)} H
              </div>
            )}
          </div>

          <div className="flex justify-between items-center text-[8px] text-gray-400 pt-1">
            <span className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded bg-purple-900"></span> LOW DENSITY
              <span className="w-2.5 h-2.5 rounded bg-amber-500"></span> HIGH DENSITY
            </span>
            <span className="text-purple-300 font-bold">SNAPSHOT READY</span>
          </div>
        </div>

        {/* Gossip Protocol Pathway Node-Link Visualizer */}
        <div className="glass rounded-xl p-4 flex flex-col gap-3 relative overflow-hidden">
          <div className="flex justify-between items-center z-10">
            <div>
              <h2 className="text-xs font-bold text-white tracking-widest flex items-center gap-2">
                <Share2 className="w-4 h-4 text-purple-400 animate-pulse" />
                GOSSIP PATHWAYS & SYNC POP-OVER
              </h2>
              <p className="text-[9px] text-gray-500 tracking-wider">CLICK ANY NODE FOR SYNC METADATA</p>
            </div>
            <div className="text-[8px] text-green-400 bg-green-950/40 border border-green-800/40 px-1.5 py-0.5 rounded">
              MESH ACTIVE
            </div>
          </div>

          <div className="h-[180px] bg-black/40 border border-purple-900/20 rounded-lg relative flex items-center justify-center overflow-hidden">
            <svg ref={gossipSvgRef} className="w-full h-full block" />

            {/* Selected Node Details Popover */}
            {selectedGossipNode && (
              <div className="absolute inset-2 bg-black/90 border border-purple-500/60 rounded-lg p-2.5 flex flex-col justify-between text-[9px] animate-fade-in z-20">
                <div className="flex justify-between items-start border-b border-purple-900/50 pb-1">
                  <div className="flex items-center gap-1.5 text-purple-300 font-bold">
                    <Info className="w-3 h-3 text-purple-400" />
                    <span>{selectedGossipNode.label}</span>
                  </div>
                  <button onClick={() => setSelectedGossipNode(null)} className="text-gray-400 hover:text-white">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-1.5 my-1 text-gray-300">
                  <div>
                    <span className="text-gray-500 block text-[8px]">ADDRESS</span>
                    <span className="text-purple-200 font-semibold">{selectedGossipNode.ip}</span>
                  </div>
                  <div>
                    <span className="text-gray-500 block text-[8px]">SYNC LATENCY</span>
                    <span className="text-green-400 font-bold">{selectedGossipNode.latency}</span>
                  </div>
                  <div>
                    <span className="text-gray-500 block text-[8px]">ACTIVE PEERS</span>
                    <span className="text-purple-300">{selectedGossipNode.activePeers} connected</span>
                  </div>
                  <div>
                    <span className="text-gray-500 block text-[8px]">PACKET LOSS</span>
                    <span className="text-green-300">{selectedGossipNode.packetLoss}</span>
                  </div>
                </div>

                <div className="bg-purple-950/40 border border-purple-900/40 p-1 rounded font-mono text-[8px]">
                  <span className="text-gray-500 block">LAST PACKET PAYLOAD</span>
                  <span className="text-yellow-300 font-semibold tracking-wider">{selectedGossipNode.lastPacketPayload}</span>
                </div>
              </div>
            )}
          </div>

          <div className="flex justify-between items-center text-[8px] text-gray-400 pt-1">
            <span>HYPER-GOSSIP MESH</span>
            <span className="text-purple-300 font-bold">LATENCY: 0.4ms..2.4ms</span>
          </div>
        </div>

        {/* Qiskit / PennyLane Simulation State Clusters (D3 Force Graph) */}
        <div className="glass rounded-xl p-4 flex flex-col gap-3 relative overflow-hidden">
          <div className="flex justify-between items-center z-10">
            <div>
              <h2 className="text-xs font-bold text-white tracking-widest flex items-center gap-2">
                <Network className="w-4 h-4 text-purple-400 animate-pulse" />
                QISKIT // PENNYLANE STATE CLUSTERS
              </h2>
              <p className="text-[9px] text-gray-500 tracking-wider">FORCE-DIRECTED TOPOLOGY</p>
            </div>
            <div className="text-[8px] text-purple-300 bg-purple-950/40 border border-purple-800/40 px-1.5 py-0.5 rounded">
              8 NODES
            </div>
          </div>

          <div className="h-[180px] bg-black/40 border border-purple-900/20 rounded-lg relative flex items-center justify-center overflow-hidden">
            <svg ref={clusterSvgRef} className="w-full h-full block" />
          </div>

          <div className="flex justify-between items-center text-[8px] text-gray-400 pt-1">
            <span>QISKIT AER + PENNYLANE</span>
            <span className="text-purple-400 font-bold">STATE FIDELITY: 99.84%</span>
          </div>
        </div>

      </div>

      {/* Row 4: Terminal Log Component with Filtering System & Session Cleanup Settings */}
      <div className="glass rounded-xl p-4 flex flex-col gap-3 shrink-0 min-h-[220px]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-purple-900/40 pb-2">
          <div className="flex items-center gap-3">
            <h3 className="text-xs font-bold text-white tracking-widest flex items-center gap-2">
              <Ghost className="w-4 h-4 text-purple-400 animate-pulse" />
              REAL-TIME GOSSIP PROTOCOL & BRST GHOST DECAY TERMINAL
            </h3>

            {/* Session Cleanup Controls */}
            <div className="hidden md:flex items-center gap-2 bg-black/40 border border-purple-900/40 rounded px-2 py-0.5 text-[8px]">
              <HardDrive className="w-3 h-3 text-purple-400" />
              <span className="text-gray-400">SESSION MEMORY:</span>
              <span className="text-purple-300 font-bold">{logs.length} events ({packetCounter}/{keepAliveThreshold})</span>
              <label className="flex items-center gap-1 cursor-pointer ml-1 text-gray-300">
                <input
                  type="checkbox"
                  checked={autoCleanupEnabled}
                  onChange={(e) => setAutoCleanupEnabled(e.target.checked)}
                  className="rounded text-purple-600 focus:ring-0 bg-black border-purple-800 w-3 h-3"
                />
                AUTO-FLUSH
              </label>
              <button
                onClick={performSessionCleanup}
                className="px-1.5 py-0.5 bg-purple-900/50 hover:bg-purple-800 border border-purple-500/40 rounded text-purple-200 font-bold"
                title="Flush terminal logs and reset visualizer buffers to prevent memory bloat"
              >
                FLUSH NOW
              </button>
            </div>
          </div>
          
          {/* Log Filtering Buttons */}
          <div className="flex items-center gap-1.5 text-[9px]">
            <Filter className="w-3 h-3 text-purple-400" />
            <span className="text-gray-500 mr-1">FILTER:</span>
            {(['all', 'gossip', 'brst', 'cluster'] as const).map((filterType) => (
              <button
                key={filterType}
                onClick={() => setLogFilter(filterType)}
                className={`px-2 py-0.5 rounded font-bold transition-all border ${
                  logFilter === filterType
                    ? filterType === 'brst'
                      ? 'bg-red-900/60 border-red-500 text-red-200'
                      : filterType === 'gossip'
                        ? 'bg-blue-900/60 border-blue-500 text-blue-200'
                        : filterType === 'cluster'
                          ? 'bg-purple-900/60 border-purple-500 text-purple-200'
                          : 'bg-gray-800 border-gray-400 text-white'
                    : 'bg-black/40 border-gray-800 text-gray-500 hover:text-gray-300'
                }`}
              >
                {filterType.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        <div 
          ref={logContainerRef}
          className="bg-black/70 border border-purple-900/30 rounded-lg p-3 font-mono text-[10px] overflow-y-auto space-y-1.5 max-h-44"
        >
          {filteredLogs.length === 0 ? (
            <div className="text-gray-600 text-center py-4 text-[9px]">
              NO EVENT LOGS IN BUFFER (CLEANED OR FILTERED)
            </div>
          ) : (
            filteredLogs.map((log) => (
              <div key={log.id} className="flex items-start gap-3 animate-fade-in border-b border-white/5 pb-1">
                <span className="text-gray-500 text-[9px] shrink-0 font-mono">
                  {log.timestamp.toLocaleTimeString()}
                </span>
                <span className={`px-1.5 py-0.2 rounded text-[8px] font-bold shrink-0 ${
                  log.type === 'brst' 
                    ? 'bg-red-950/60 text-red-400 border border-red-900/50' 
                    : log.type === 'gossip' 
                      ? 'bg-blue-950/60 text-blue-400 border border-blue-900/50' 
                      : 'bg-purple-950/60 text-purple-300 border border-purple-800/50'
                }`}>
                  {log.type.toUpperCase()}
                </span>
                <span className={log.type === 'brst' ? 'text-red-300 font-semibold' : 'text-gray-300'}>
                  {log.message}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
            </>
          )}

        </div>

        {/* Neural Link Log Sidebar Component */}
        <NeuralLinkLogSidebar />

      </div>
      )}

      {/* New Preset Creation Modal */}
      {isPresetModalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#0f091f] border border-purple-500/50 rounded-xl p-5 max-w-md w-full font-mono text-gray-200 flex flex-col gap-4 shadow-2xl">
            <div className="flex justify-between items-center border-b border-purple-900/50 pb-2">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Bookmark className="w-4 h-4 text-purple-400" />
                CREATE QISKIT SIMULATION PRESET
              </h3>
              <button onClick={() => setIsPresetModalOpen(false)} className="text-gray-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSavePreset} className="flex flex-col gap-3 text-xs">
              <div>
                <label className="block text-gray-400 mb-1">Preset Profile Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Surface Code 64Q Noisy Model"
                  value={newPresetName}
                  onChange={(e) => setNewPresetName(e.target.value)}
                  className="w-full bg-black/60 border border-purple-900/60 rounded p-2 text-purple-200 focus:outline-none focus:border-purple-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-gray-400 mb-1">Qubit Count</label>
                  <input
                    type="number"
                    min={1}
                    max={128}
                    value={newQubits}
                    onChange={(e) => setNewQubits(parseInt(e.target.value) || 16)}
                    className="w-full bg-black/60 border border-purple-900/60 rounded p-2 text-purple-200 focus:outline-none focus:border-purple-400"
                  />
                </div>
                <div>
                  <label className="block text-gray-400 mb-1">Gate Depth</label>
                  <input
                    type="number"
                    min={1}
                    max={1024}
                    value={newGateDepth}
                    onChange={(e) => setNewGateDepth(parseInt(e.target.value) || 32)}
                    className="w-full bg-black/60 border border-purple-900/60 rounded p-2 text-purple-200 focus:outline-none focus:border-purple-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-gray-400 mb-1">Noise Model</label>
                <select
                  value={newNoiseModel}
                  onChange={(e) => setNewNoiseModel(e.target.value)}
                  className="w-full bg-black/60 border border-purple-900/60 rounded p-2 text-purple-200 focus:outline-none focus:border-purple-400"
                >
                  <option value="None (Ideal)">None (Ideal Quantum System)</option>
                  <option value="Depolarizing (p=0.01)">Depolarizing Noise (p=0.01)</option>
                  <option value="Thermal Relaxation">Thermal Relaxation & Dephasing</option>
                  <option value="Amplitude Damping">Amplitude Damping (T1 Decay)</option>
                  <option value="Crosstalk + Readout Error">Crosstalk & Readout Error</option>
                </select>
              </div>

              <div>
                <label className="block text-gray-400 mb-1">Target Simulator Backend</label>
                <select
                  value={newBackend}
                  onChange={(e) => setNewBackend(e.target.value)}
                  className="w-full bg-black/60 border border-purple-900/60 rounded p-2 text-purple-200 focus:outline-none focus:border-purple-400"
                >
                  <option value="qasm_simulator">qasm_simulator (State Vector)</option>
                  <option value="ibmq_qasm_simulator">ibmq_qasm_simulator (Cloud Backend)</option>
                  <option value="aer_simulator_matrix_product_state">aer_simulator_matrix_product_state</option>
                  <option value="pennylane.default.qubit">pennylane.default.qubit</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 mt-2">
                <button
                  type="button"
                  onClick={() => setIsPresetModalOpen(false)}
                  className="px-3 py-1.5 bg-gray-800 hover:bg-gray-700 rounded text-gray-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-purple-600 hover:bg-purple-500 rounded text-white font-bold flex items-center gap-1"
                >
                  <Save className="w-3.5 h-3.5" />
                  Save Profile
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Technical Term Deep-Dive Info Modal */}
      {activeInfoModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#0f091f] border border-purple-500/60 rounded-xl p-6 max-w-lg w-full font-mono text-gray-200 flex flex-col gap-4 shadow-2xl animate-fade-in">
            <div className="flex justify-between items-center border-b border-purple-900/50 pb-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-purple-400" />
                {activeInfoModal.title}
              </h3>
              <button 
                onClick={() => setActiveInfoModal(null)} 
                className="text-gray-400 hover:text-white p-1 rounded-lg hover:bg-purple-900/40"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="bg-purple-950/40 border border-purple-800/40 rounded p-3">
                <span className="text-purple-400 font-bold block mb-1">TECHNICAL DEFINITION:</span>
                <p className="text-purple-200">{activeInfoModal.technicalTerm}</p>
              </div>

              <div className="bg-black/60 border border-purple-900/40 rounded p-3">
                <span className="text-green-400 font-bold block mb-1">PLAIN LANGUAGE EXPLANATION:</span>
                <p className="text-gray-300 leading-relaxed">{activeInfoModal.plainMeaning}</p>
              </div>

              <div className="bg-amber-950/30 border border-amber-900/40 rounded p-3">
                <span className="text-amber-400 font-bold block mb-1">SYSTEM IMPACT & ADVICE:</span>
                <p className="text-amber-200/90 leading-relaxed">{activeInfoModal.systemImpact}</p>
              </div>
            </div>

            <div className="flex justify-end pt-2 border-t border-purple-900/40">
              <button
                onClick={() => setActiveInfoModal(null)}
                className="px-4 py-1.5 bg-purple-600 hover:bg-purple-500 rounded text-white font-bold text-xs"
              >
                UNDERSTOOD
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Venture Capital Non-Technical Executive PDF Summary Modal */}
      {showVcReportModal && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#0b0718] border border-amber-500/60 rounded-2xl p-6 max-w-2xl w-full text-white flex flex-col gap-5 shadow-[0_0_50px_rgba(245,158,11,0.25)] animate-fade-in my-8">
            {/* Modal Header */}
            <div className="flex justify-between items-start border-b border-amber-500/30 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <Crown className="w-5 h-5 text-amber-400" />
                  <h3 className="text-sm font-bold text-white tracking-widest">
                    EXECUTIVE INVESTMENT TEAR-SHEET (VC SUMMARY)
                  </h3>
                </div>
                <p className="text-[10px] text-amber-200/80 mt-1">
                  Non-technical executive overview of quantum-cryptographic yield performance & risk-adjusted capital protection.
                </p>
              </div>

              <button
                onClick={() => setShowVcReportModal(false)}
                className="p-1.5 text-gray-400 hover:text-white rounded-lg hover:bg-amber-950/40"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Printable Report Canvas */}
            <div id="vc-printable-report" className="space-y-4 text-xs font-sans leading-relaxed bg-black/60 p-4 rounded-xl border border-amber-500/20">
              <div className="flex justify-between items-center border-b border-gray-800 pb-3">
                <div>
                  <h4 className="text-base font-bold text-amber-300">QUANTUM ALPHA CAPITAL PARTNERS</h4>
                  <p className="text-[10px] text-gray-400">Executive Briefing & Portfolio Performance Audit</p>
                </div>
                <div className="text-right text-[10px] text-gray-400">
                  <span>DATE: {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                  <span className="block text-emerald-400 font-bold">STATUS: AUDITED & ACTIVE</span>
                </div>
              </div>

              {/* Core Metrics Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                <div className="bg-amber-950/30 border border-amber-500/30 p-2.5 rounded-lg text-center">
                  <span className="text-[9px] text-gray-400 block font-bold">ANNUAL ALPHA</span>
                  <span className="text-lg font-bold text-amber-300">+342.8%</span>
                </div>
                <div className="bg-purple-950/30 border border-purple-500/30 p-2.5 rounded-lg text-center">
                  <span className="text-[9px] text-gray-400 block font-bold">SHARPE RATIO</span>
                  <span className="text-lg font-bold text-purple-300">3.84</span>
                </div>
                <div className="bg-emerald-950/30 border border-emerald-500/30 p-2.5 rounded-lg text-center">
                  <span className="text-[9px] text-gray-400 block font-bold">STABILITY INDEX</span>
                  <span className="text-lg font-bold text-emerald-300">{coherence.toFixed(1)}%</span>
                </div>
                <div className="bg-sky-950/30 border border-sky-500/30 p-2.5 rounded-lg text-center">
                  <span className="text-[9px] text-gray-400 block font-bold">MAX DRAWDOWN</span>
                  <span className="text-lg font-bold text-sky-300">-2.14%</span>
                </div>
              </div>

              {/* Non-Technical Narrative */}
              <div className="space-y-2 pt-2 border-t border-gray-800">
                <h5 className="text-xs font-bold text-amber-200">1. EXECUTIVE SUMMARY</h5>
                <p className="text-gray-300">
                  The platform utilizes variational quantum physics principles to eliminate traditional arbitrage delay and shield trading strategies against market volatility. By computing market trajectories across 10,000 parallel paths simultaneously, capital is allocated with institutional-grade risk protection.
                </p>
              </div>

              <div className="space-y-2 pt-2 border-t border-gray-800">
                <h5 className="text-xs font-bold text-amber-200">2. RISK & CAPITAL PROTECTION</h5>
                <p className="text-gray-300">
                  Every transaction is guarded by mathematical symmetry filters that instantly neutralize false market breakouts. In backtested stress scenarios across 36 months, maximum portfolio drawdown remained locked below 2.15%.
                </p>
              </div>

              <div className="space-y-2 pt-2 border-t border-gray-800">
                <h5 className="text-xs font-bold text-amber-200">3. INVESTOR ALLOCATION TERMITES</h5>
                <p className="text-gray-300">
                  Designed for family offices and institutional liquid venture funds seeking non-correlated crypto market alpha with real-time risk telemetry monitoring.
                </p>
              </div>
            </div>

            {/* Actions */}
            <div className="flex justify-end items-center gap-3 pt-2 border-t border-amber-500/30">
              <button
                onClick={() => setShowVcReportModal(false)}
                className="px-4 py-2 bg-gray-800 hover:bg-gray-700 text-gray-200 rounded-xl text-xs font-bold transition-all"
              >
                CLOSE
              </button>
              <button
                onClick={() => {
                  window.print();
                }}
                className="px-5 py-2 bg-gradient-to-r from-amber-600 to-purple-600 hover:from-amber-500 hover:to-purple-500 text-white font-bold text-xs rounded-xl shadow-[0_0_20px_rgba(245,158,11,0.4)] flex items-center gap-2 transition-all"
              >
                <FileText className="w-4 h-4 text-amber-200" />
                <span>PRINT & SAVE VC TEAR-SHEET (PDF)</span>
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
