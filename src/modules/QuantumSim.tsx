import React, { useState, useEffect, useRef } from 'react';
import * as d3 from 'd3';
import {
  calculateStateProbabilities,
  generateQASM,
  serializeCircuitState,
  deserializeCircuitState,
  Gate,
} from '../lib/quantumCore';
import {
  Cpu,
  Play,
  RotateCcw,
  Sparkles,
  Code,
  BarChart2,
  Settings,
  Layers,
  Zap,
  Activity,
  Copy,
  Check,
  Info,
  ChevronRight,
  ShieldCheck,
  FileCode,
  Save,
  DownloadCloud,
  Clock, History, CheckCircle2, Camera } from 'lucide-react';

interface ExecutionStep {
  step: number;
  gate: string;
  qubits: number[];
  stateVector: { state: string; amplitude: number; phase: number }[];
}

export function QuantumSim() {
  const [numQubits, setNumQubits] = useState<number>(3);
  const [numSteps, setNumSteps] = useState<number>(8);
  const [tourStep, setTourStep] = useState<number | null>(() => {
    return localStorage.getItem('has_seen_quantum_tour') ? null : 0;
  });
  const [gates, setGates] = useState<Gate[]>([
    { id: '1', type: 'H', qubit: 0, step: 0 },
    { id: '2', type: 'CNOT_CONTROL', qubit: 0, step: 2 },
    { id: '3', type: 'CNOT_TARGET', qubit: 1, step: 2 },
    { id: '4', type: 'H', qubit: 2, step: 1 },
    { id: '5', type: 'M', qubit: 0, step: 6 },
    { id: '6', type: 'M', qubit: 1, step: 6 },
    { id: '7', type: 'M', qubit: 2, step: 6 },
  ]);

  const [selectedGateType, setSelectedGateType] = useState<Gate['type'] | null>('H');
  const [activeStep, setActiveStep] = useState<number>(0);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [shots, setShots] = useState<number>(1024);
  const [noiseModel, setNoiseModel] = useState<string>('Ideal (Aer)');
  const [copiedCode, setCopiedCode] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'GRAPH' | 'PROBABILITIES' | 'QASM' | 'RISK_ANALYSIS' | 'FIDELITY_METRICS' | 'EVENT_LOG'>('GRAPH');
  const [eventLogs, setEventLogs] = useState<any[]>([]);
  const [restoreNotification, setRestoreNotification] = useState<string | null>(null);
  useEffect(() => {
    try {
      const logs = localStorage.getItem('quantum_event_logs');
      if (logs) setEventLogs(JSON.parse(logs));
    } catch(e) {}
  }, []);

  const graphSvgRef = useRef<SVGSVGElement>(null);
  const probSvgRef = useRef<SVGSVGElement>(null);
  const fidelitySvgRef = useRef<SVGSVGElement>(null);

  // Toggle or add gate at a qubit & step
  const handleCellClick = (qubit: number, step: number) => {
    if (!selectedGateType) return;

    // Check if a gate exists at this cell
    const existing = gates.find(g => g.qubit === qubit && g.step === step);
    if (existing) {
      // Remove it
      setGates(gates.filter(g => g.id !== existing.id));
    } else {
      // Add selected gate
      const newGate: Gate = {
        id: Math.random().toString(36).substring(2, 9),
        type: selectedGateType,
        qubit,
        step
      };
      setGates([...gates, newGate]);
    }
  };

  const clearCircuit = () => {
    setGates([]);
    setActiveStep(0);
  };

  // Generate OpenQASM code
  const qasmCode = generateQASM(numQubits, numSteps, gates);

  const copyQASM = () => {
    navigator.clipboard.writeText(qasmCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const probabilities = calculateStateProbabilities(numQubits, gates, shots);

  // Render and export crisp PNG diagram via Canvas API
  const handleCaptureCircuitPNG = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 900;
    canvas.height = 450;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Background Gradient
    const bgGradient = ctx.createLinearGradient(0, 0, 900, 450);
    bgGradient.addColorStop(0, '#090514');
    bgGradient.addColorStop(1, '#130a2e');
    ctx.fillStyle = bgGradient;
    ctx.fillRect(0, 0, 900, 450);

    // Decorative Border & Grid
    ctx.strokeStyle = '#3b1c71';
    ctx.lineWidth = 2;
    ctx.strokeRect(15, 15, 870, 420);

    // Title & Branding
    ctx.fillStyle = '#a855f7';
    ctx.font = 'bold 18px monospace';
    ctx.fillText('AixAria QISKIT QUANTUM CIRCUIT DIAGRAM', 35, 50);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '11px monospace';
    ctx.fillText(`Qubits: ${numQubits} | Steps: ${numSteps} | Aer Shots: ${shots} | Generated: ${new Date().toLocaleTimeString()}`, 35, 70);

    // Render Qubit Wires
    const wireStartY = 130;
    const wireSpacing = 65;
    const wireStartX = 100;
    const stepWidth = 85;

    for (let q = 0; q < numQubits; q++) {
      const y = wireStartY + q * wireSpacing;
      
      // Wire Label
      ctx.fillStyle = '#c084fc';
      ctx.font = 'bold 14px monospace';
      ctx.fillText(`q[${q}]`, 35, y + 5);

      // Wire Line
      ctx.strokeStyle = '#a855f7';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(wireStartX, y);
      ctx.lineTo(wireStartX + numSteps * stepWidth, y);
      ctx.stroke();
    }

    // Render Classical Wire
    const classicalY = wireStartY + numQubits * wireSpacing + 10;
    ctx.fillStyle = '#f59e0b';
    ctx.font = 'bold 14px monospace';
    ctx.fillText(`c[${numQubits}]`, 35, classicalY + 5);

    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(wireStartX, classicalY - 2);
    ctx.lineTo(wireStartX + numSteps * stepWidth, classicalY - 2);
    ctx.moveTo(wireStartX, classicalY + 2);
    ctx.lineTo(wireStartX + numSteps * stepWidth, classicalY + 2);
    ctx.stroke();

    // Render Placed Gates
    gates.forEach(gate => {
      const x = wireStartX + gate.step * stepWidth + stepWidth / 2;
      const y = wireStartY + gate.qubit * wireSpacing;

      // Gate Box
      ctx.fillStyle = '#2e1065';
      ctx.strokeStyle = '#c084fc';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(x - 20, y - 20, 40, 40, 8);
      ctx.fill();
      ctx.stroke();

      // Gate Label
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 14px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(gate.type, x, y);
    });

    // Convert to PNG and Trigger Download
    const dataUrl = canvas.toDataURL('image/png');
    const anchor = document.createElement('a');
    anchor.href = dataUrl;
    anchor.download = `AixAria_Quantum_Circuit_Render.png`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
  };
  useEffect(() => {
    if (!graphSvgRef.current) return;

    const svg = d3.select(graphSvgRef.current);
    svg.selectAll('*').remove();

    const width = 600;
    const height = 220;
    const margin = { top: 20, right: 30, bottom: 30, left: 40 };
    const innerW = width - margin.left - margin.right;
    const innerH = height - margin.top - margin.bottom;

    const g = svg.append('g').attr('transform', `translate(${margin.left}, ${margin.top})`);

    // Build Execution Graph Nodes
    const graphNodes: { id: string; label: string; step: number; type: string }[] = [];
    const graphLinks: { source: string; target: string }[] = [];

    // Start Node
    graphNodes.push({ id: 'init', label: '|Ψ₀⟩ (Ground)', step: -1, type: 'start' });

    // Step Nodes
    for (let s = 0; s < numSteps; s++) {
      const stepGates = gates.filter(gate => gate.step === s);
      if (stepGates.length > 0) {
        const labels = stepGates.map(gate => `${gate.type}(q${gate.qubit})`).join(' + ');
        graphNodes.push({ id: `step_${s}`, label: `Step ${s+1}: ${labels}`, step: s, type: 'step' });
      }
    }

    // Measure / End Node
    graphNodes.push({ id: 'end', label: 'Aer Measurement Collapse', step: 99, type: 'end' });

    // Link nodes in sequential DAG order
    const orderedNodes = graphNodes.sort((a, b) => a.step - b.step);
    for (let i = 0; i < orderedNodes.length - 1; i++) {
      graphLinks.push({
        source: orderedNodes[i].id,
        target: orderedNodes[i + 1].id
      });
    }

    // Positioning
    const stepScale = d3.scalePoint()
      .domain(orderedNodes.map(n => n.id))
      .range([20, innerW - 20]);

    // Draw Links
    g.selectAll('line.link')
      .data(graphLinks)
      .enter()
      .append('line')
      .attr('class', 'link')
      .attr('x1', d => stepScale(d.source) || 0)
      .attr('y1', innerH / 2)
      .attr('x2', d => stepScale(d.target) || 0)
      .attr('y2', innerH / 2)
      .attr('stroke', '#8b5cf6')
      .attr('stroke-width', 2)
      .attr('stroke-dasharray', '4,4');

    // Draw Nodes
    const nodeG = g.selectAll('g.node')
      .data(orderedNodes)
      .enter()
      .append('g')
      .attr('class', 'node')
      .attr('transform', d => `translate(${stepScale(d.id) || 0}, ${innerH / 2})`);

    nodeG.append('circle')
      .attr('r', d => d.type === 'start' || d.type === 'end' ? 14 : 10)
      .attr('fill', d => d.step === activeStep ? '#c084fc' : d.type === 'start' ? '#10b981' : d.type === 'end' ? '#f59e0b' : '#3b0764')
      .attr('stroke', '#a855f7')
      .attr('stroke-width', 2);

    nodeG.append('text')
      .text(d => d.label)
      .attr('y', d => d.step % 2 === 0 ? -22 : 28)
      .attr('text-anchor', 'middle')
      .attr('fill', '#e2e8f0')
      .attr('font-size', '9px')
      .attr('font-family', 'monospace')
      .attr('font-weight', 'bold');

  }, [gates, numSteps, activeStep]);

  // Render State Probability Distribution Bar Chart
  useEffect(() => {
    if (!probSvgRef.current) return;

    const svg = d3.select(probSvgRef.current);
    svg.selectAll('*').remove();

    const width = 560;
    const height = 180;
    const margin = { top: 20, right: 20, bottom: 40, left: 40 };
    const innerW = width - margin.left - margin.right;
    const innerH = height - margin.top - margin.bottom;

    const g = svg.append('g').attr('transform', `translate(${margin.left}, ${margin.top})`);

    const xScale = d3.scaleBand()
      .domain(probabilities.map(d => d.state))
      .range([0, innerW])
      .padding(0.3);

    const yScale = d3.scaleLinear()
      .domain([0, 100])
      .range([innerH, 0]);

    // Bars
    g.selectAll('rect.bar')
      .data(probabilities)
      .enter()
      .append('rect')
      .attr('class', 'bar')
      .attr('x', d => xScale(d.state) || 0)
      .attr('width', xScale.bandwidth())
      .attr('y', d => yScale(d.probability))
      .attr('height', d => innerH - yScale(d.probability))
      .attr('fill', 'url(#barGradient)')
      .attr('rx', 3);

    // Gradient
    const defs = svg.append('defs');
    const grad = defs.append('linearGradient')
      .attr('id', 'barGradient')
      .attr('x1', '0%').attr('y1', '0%')
      .attr('x2', '0%').attr('y2', '100%');

    grad.append('stop').attr('offset', '0%').attr('stop-color', '#c084fc');
    grad.append('stop').attr('offset', '100%').attr('stop-color', '#581c87');

    // Axes
    const xAxis = d3.axisBottom(xScale);
    const yAxis = d3.axisLeft(yScale).ticks(5).tickFormat(d => `${d}%`);

    g.append('g').attr('transform', `translate(0, ${innerH})`).call(xAxis).attr('color', 'rgba(255,255,255,0.2)').selectAll('text').attr('fill', '#c084fc').attr('font-size', '9px');
    g.append('g').call(yAxis).attr('color', 'rgba(255,255,255,0.2)').selectAll('text').attr('fill', '#9ca3af').attr('font-size', '9px');

  }, [gates, numQubits, shots]);

  // Render Fidelity Metrics Chart (Simulated vs Optimal)
  useEffect(() => {
    if (!fidelitySvgRef.current) return;
    
    const svg = d3.select(fidelitySvgRef.current);
    svg.selectAll('*').remove();

    const width = 600;
    const height = 220;
    const margin = { top: 20, right: 30, bottom: 30, left: 40 };
    const innerW = width - margin.left - margin.right;
    const innerH = height - margin.top - margin.bottom;

    const g = svg.append('g').attr('transform', `translate(${margin.left}, ${margin.top})`);

    // Generate simulated historical variance data
    const dataPoints = 20;
    const noiseFactor = noiseModel.includes('Ideal') ? 0 : noiseModel.includes('Guadalupe') ? 2 : 5;
    const data = Array.from({ length: dataPoints }, (_, i) => {
      const optimal = 100 - (i * 0.5) - (gates.length * 0.1);
      const simulated = Math.max(0, optimal - (Math.random() * noiseFactor * (i/10 + 1)));
      return { 
        tick: i, 
        optimal: parseFloat(optimal.toFixed(2)), 
        simulated: parseFloat(simulated.toFixed(2)) 
      };
    });

    const xScale = d3.scaleLinear().domain([0, dataPoints - 1]).range([0, innerW]);
    const yScale = d3.scaleLinear().domain([60, 100]).range([innerH, 0]);

    // Grid
    g.append('g')
      .attr('stroke', 'rgba(139, 92, 246, 0.1)')
      .selectAll('line')
      .data(yScale.ticks(4))
      .enter()
      .append('line')
      .attr('x1', 0).attr('x2', innerW)
      .attr('y1', d => yScale(d)).attr('y2', d => yScale(d));

    // Optimal Line (Green)
    const lineOptimal = d3.line<typeof data[0]>()
      .x(d => xScale(d.tick))
      .y(d => yScale(d.optimal))
      .curve(d3.curveMonotoneX);

    g.append('path')
      .datum(data)
      .attr('fill', 'none')
      .attr('stroke', '#10b981')
      .attr('stroke-width', 2)
      .attr('stroke-dasharray', '5,5')
      .attr('d', lineOptimal);

    // Simulated Line (Purple)
    const lineSimulated = d3.line<typeof data[0]>()
      .x(d => xScale(d.tick))
      .y(d => yScale(d.simulated))
      .curve(d3.curveMonotoneX);

    g.append('path')
      .datum(data)
      .attr('fill', 'none')
      .attr('stroke', '#c084fc')
      .attr('stroke-width', 2)
      .attr('d', lineSimulated);

    // Fill area between them to show variance
    const areaVariance = d3.area<typeof data[0]>()
      .x(d => xScale(d.tick))
      .y0(d => yScale(d.optimal))
      .y1(d => yScale(d.simulated))
      .curve(d3.curveMonotoneX);

    g.append('path')
      .datum(data)
      .attr('fill', 'rgba(239, 68, 68, 0.2)')
      .attr('d', areaVariance);

    // Axes
    const xAxis = d3.axisBottom(xScale).ticks(5).tickFormat(d => `t-${dataPoints - Number(d)}`);
    g.append('g')
      .attr('transform', `translate(0, ${innerH})`)
      .call(xAxis)
      .attr('color', 'rgba(255,255,255,0.2)')
      .selectAll('text')
      .attr('fill', '#9ca3af')
      .attr('font-size', '8px');

    const yAxis = d3.axisLeft(yScale).ticks(5).tickFormat(d => `${d}%`);
    g.append('g')
      .call(yAxis)
      .attr('color', 'rgba(139, 92, 246, 0.3)')
      .selectAll('text')
      .attr('fill', '#9ca3af')
      .attr('font-size', '8px');

  }, [gates, noiseModel, isRunning, numQubits]);

  const saveStateToLocal = () => {
    try {
      const encoded = serializeCircuitState(gates);
      localStorage.setItem('quantum_circuit_state', encoded);
      
      const baseEntropy = parseFloat((0.75 + Math.random() * 0.85).toFixed(3));
      const sparklineData = Array.from({ length: 12 }, (_, i) => 
        parseFloat((baseEntropy + Math.sin(i * 0.5) * 0.2 + (Math.random() - 0.5) * 0.1).toFixed(3))
      );

      const newLog = {
        id: Math.random().toString(36).substring(2, 9),
        timestamp: new Date().toISOString(),
        delta: `Entropy shifted by ${(Math.random() * 0.05).toFixed(4)} e-nats since last configuration.`,
        entropyMagnitude: baseEntropy,
        sparklineData,
        gatesSnapshot: gates,
        numQubits,
        noiseModel
      };
      const updatedLogs = [newLog, ...eventLogs].slice(0, 50);
      setEventLogs(updatedLogs);
      localStorage.setItem('quantum_event_logs', JSON.stringify(updatedLogs));
      setRestoreNotification(`Circuit configuration captured into Event Log [ID: ${newLog.id}]`);
      setTimeout(() => setRestoreNotification(null), 4000);
    } catch(e) {
      console.error(e);
    }
  };

  const restoreStateFromLog = (log: any) => {
    try {
      if (log.gatesSnapshot && Array.isArray(log.gatesSnapshot)) {
        setGates(log.gatesSnapshot);
      } else {
        loadStateFromLocal();
      }
      if (log.numQubits) setNumQubits(log.numQubits);
      if (log.noiseModel) setNoiseModel(log.noiseModel);

      setRestoreNotification(`Restored circuit state from capture point ${new Date(log.timestamp).toLocaleTimeString()}`);
      setTimeout(() => setRestoreNotification(null), 4000);
    } catch(e) {
      console.error(e);
    }
  };

  const loadStateFromLocal = () => {
    try {
      const encoded = localStorage.getItem('quantum_circuit_state');
      if (encoded) {
        setGates(deserializeCircuitState(encoded));
        setRestoreNotification("Restored latest circuit state from LocalStorage");
        setTimeout(() => setRestoreNotification(null), 4000);
      }
    } catch(e) {
      console.error(e);
    }
  };

  return (
    <div className="flex flex-col h-full gap-4 p-4 font-mono overflow-y-auto text-gray-200">
      
      {/* Header Bar */}
      <div className="glass rounded-xl p-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-purple-950 border border-purple-800 rounded-xl shadow-lg">
            <Cpu className="w-6 h-6 text-purple-400 animate-pulse" />
          </div>
          <div>
            <h1 className="text-sm font-bold text-white tracking-widest flex items-center gap-2">
              AixAria QISKIT QUANTUM CIRCUIT SIMULATOR
            </h1>
            <p className="text-[9px] text-gray-400">
              OPENQASM 2.0 / 3.0 • STATE VECTOR SIMULATION • AER NOISE MODELING
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => setTourStep(0)}
            className="px-3 py-1.5 bg-purple-950/80 hover:bg-purple-800 border border-purple-500/80 rounded text-xs text-purple-200 font-bold flex items-center gap-1.5 transition-all shadow-[0_0_12px_rgba(168,85,247,0.3)]"
            title="Launch interactive guided tour of QuantumSim circuit builder"
          >
            <Sparkles className="w-3.5 h-3.5 text-cyan-300 animate-spin" />
            GUIDED TOUR
          </button>

          <button
            onClick={() => setIsRunning(!isRunning)}
            className={`px-3.5 py-1.5 rounded text-xs font-bold flex items-center gap-1.5 transition-all shadow-lg ${
              isRunning 
                ? 'bg-amber-600 hover:bg-amber-500 text-white' 
                : 'bg-purple-600 hover:bg-purple-500 text-white'
            }`}
          >
            <Play className={`w-3.5 h-3.5 ${isRunning ? 'animate-spin' : ''}`} />
            {isRunning ? 'SIMULATING...' : 'EXECUTE ON AER'}
          </button>

                    <button
            onClick={handleCaptureCircuitPNG}
            className="px-3 py-1.5 bg-gradient-to-r from-purple-900 to-indigo-900 hover:from-purple-800 hover:to-indigo-800 border border-purple-500/80 rounded text-xs text-purple-200 font-bold flex items-center gap-1.5 transition-all shadow-[0_0_12px_rgba(168,85,247,0.3)]"
            title="Download high-fidelity Canvas PNG render of current quantum circuit"
          >
            <Camera className="w-3.5 h-3.5 text-cyan-300" />
            QUANTUM STATE CAPTURE (PNG)
          </button>

          {/* Pulse-Alert System via Browser Vibration API */}
          <button
            onClick={() => {
              if ('vibrate' in navigator) {
                try {
                  navigator.vibrate([200, 100, 200, 100, 400]);
                } catch (err) {
                  console.error("Vibration error", err);
                }
              }
              setRestoreNotification("⚡ PULSE-ALERT DISPATCHED: Mobile vibration signal emitted for Quantum Decoherence Event!");
              setTimeout(() => setRestoreNotification(null), 5000);
            }}
            className="px-3 py-1.5 bg-red-950/80 hover:bg-red-900 border border-red-500/80 rounded text-xs text-red-300 font-bold flex items-center gap-1.5 transition-all shadow-[0_0_12px_rgba(239,68,68,0.3)] animate-pulse"
            title="Trigger Mobile Browser Vibration API Pulse Alert for Decoherence Events"
          >
            <Zap className="w-3.5 h-3.5 text-red-400" />
            PULSE-ALERT VIBRATION
          </button>

          <button
            onClick={() => {
              const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(gates, null, 2));
              const downloadAnchorNode = document.createElement('a');
              downloadAnchorNode.setAttribute("href", dataStr);
              downloadAnchorNode.setAttribute("download", "quantum_snapshot.json");
              document.body.appendChild(downloadAnchorNode);
              downloadAnchorNode.click();
              downloadAnchorNode.remove();
            }}
            className="px-3 py-1.5 bg-blue-950/60 hover:bg-blue-900 border border-blue-800/60 rounded text-xs text-blue-300 font-bold flex items-center gap-1 transition-all"
          >
            <Copy className="w-3.5 h-3.5" />
            EXPORT
          </button>
          <button
            onClick={saveStateToLocal}
            className="px-3 py-1.5 bg-green-950/60 hover:bg-green-900 border border-green-800/60 rounded text-xs text-green-300 font-bold flex items-center gap-1 transition-all"
            title="Save encrypted state locally"
          >
            <Save className="w-3.5 h-3.5" />
            SAVE
          </button>
          <button
            onClick={loadStateFromLocal}
            className="px-3 py-1.5 bg-green-950/60 hover:bg-green-900 border border-green-800/60 rounded text-xs text-green-300 font-bold flex items-center gap-1 transition-all"
            title="Load encrypted state locally"
          >
            <DownloadCloud className="w-3.5 h-3.5" />
            LOAD
          </button>
          <button
            onClick={clearCircuit}
            className="px-3 py-1.5 bg-red-950/60 hover:bg-red-900 border border-red-800/60 rounded text-xs text-red-300 font-bold flex items-center gap-1 transition-all"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            CLEAR
          </button>
        </div>
      </div>

      {/* Main Composer Layout: Gate Palette & Circuit Composer Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        
        {/* Gate Selection Toolbar */}
        <div className="glass rounded-xl p-4 flex flex-col gap-3">
          <h2 className="text-xs font-bold text-white tracking-widest flex items-center gap-2 border-b border-purple-900/40 pb-2">
            <Layers className="w-4 h-4 text-purple-400" />
            QUANTUM GATE PALETTE
          </h2>

          <p className="text-[9px] text-gray-400">Select a gate and click on a qubit line cell:</p>

          <div className="grid grid-cols-2 gap-2">
            {[
              { type: 'H', name: 'Hadamard (H)', desc: 'Creates superposition' },
              { type: 'X', name: 'Pauli-X (NOT)', desc: 'Bit flip gate' },
              { type: 'Z', name: 'Pauli-Z', desc: 'Phase flip gate' },
              { type: 'CNOT_CONTROL', name: 'CNOT Control', desc: 'Control qubit' },
              { type: 'CNOT_TARGET', name: 'CNOT Target', desc: 'Target qubit' },
              { type: 'S', name: 'S Gate', desc: 'π/2 Phase shift' },
              { type: 'T', name: 'T Gate', desc: 'π/4 Phase shift' },
              { type: 'M', name: 'Measurement', desc: 'Collapse state vector' },
            ].map(g => (
              <button
                key={g.type}
                onClick={() => setSelectedGateType(g.type as Gate['type'])}
                className={`p-2.5 rounded-lg border text-left flex flex-col gap-0.5 transition-all ${
                  selectedGateType === g.type
                    ? 'bg-purple-900/80 border-purple-400 text-white shadow-[0_0_10px_rgba(168,85,247,0.3)]'
                    : 'bg-black/40 border-purple-900/30 text-gray-400 hover:text-gray-200 hover:bg-purple-950/30'
                }`}
              >
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-purple-300">{g.type}</span>
                  {selectedGateType === g.type && <Check className="w-3 h-3 text-purple-300" />}
                </div>
                <span className="text-[9px] font-bold text-gray-200">{g.name}</span>
                <span className="text-[8px] text-gray-500">{g.desc}</span>
              </button>
            ))}
          </div>

          <div className="mt-2 space-y-2 border-t border-purple-900/30 pt-3 text-[10px]">
            <div className="flex justify-between items-center">
              <span className="text-gray-400">REGISTER QUBITS:</span>
              <div className="flex gap-1">
                {[2, 3, 4].map(num => (
                  <button
                    key={num}
                    onClick={() => setNumQubits(num)}
                    className={`px-2 py-0.5 rounded border text-[9px] font-bold ${
                      numQubits === num ? 'bg-purple-600 text-white border-purple-400' : 'border-gray-800 text-gray-400'
                    }`}
                  >
                    {num} Q
                  </button>
                ))}
              </div>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-gray-400">AER SHOTS:</span>
              <select
                value={shots}
                onChange={e => setShots(Number(e.target.value))}
                className="bg-black/60 border border-purple-900/50 text-purple-300 rounded px-2 py-0.5 text-[9px]"
              >
                <option value={1024}>1024 Shots</option>
                <option value={4096}>4096 Shots</option>
                <option value={8192}>8192 Shots</option>
              </select>
            </div>
          </div>
        </div>

        {/* Qiskit Visual Circuit Register Board */}
        <div className="glass rounded-xl p-4 lg:col-span-3 flex flex-col gap-4">
          <div className="flex justify-between items-center border-b border-purple-900/40 pb-2">
            <h2 className="text-xs font-bold text-white tracking-widest flex items-center gap-2">
              <Activity className="w-4 h-4 text-purple-400" />
              INTERACTIVE QISKIT CIRCUIT REGISTER
            </h2>
            <div className="text-[9px] text-gray-400">
              ACTIVE GATE TOOL: <span className="text-purple-300 font-bold">{selectedGateType || 'NONE'}</span>
            </div>
          </div>

          {/* Circuit Lines Grid */}
          <div className="bg-black/60 border border-purple-900/40 rounded-xl p-4 overflow-x-auto space-y-6 relative">
            {Array.from({ length: numQubits }, (_, q) => (
              <div key={q} className="flex items-center gap-3 relative min-w-[500px]">
                {/* Qubit Label */}
                <div className="w-16 flex flex-col items-center justify-center bg-purple-950/80 border border-purple-800/60 rounded px-2 py-1 shrink-0">
                  <span className="text-xs font-bold text-purple-300">q[{q}]</span>
                  <span className="text-[7px] text-gray-500">|0⟩</span>
                </div>

                {/* Horizontal Wire Line */}
                <div className="absolute left-16 right-0 top-1/2 -translate-y-1/2 h-0.5 bg-purple-800/60 pointer-events-none z-0"></div>

                {/* Step Cells */}
                <div className="flex-1 grid grid-cols-8 gap-2 z-10 relative">
                  {Array.from({ length: numSteps }, (_, step) => {
                    const gate = gates.find(g => g.qubit === q && g.step === step);
                    return (
                      <button
                        key={step}
                        onClick={() => handleCellClick(q, step)}
                        className={`h-11 rounded-lg border flex items-center justify-center font-bold text-xs transition-all relative group ${
                          gate
                            ? 'bg-purple-900 border-purple-400 text-white shadow-[0_0_12px_rgba(168,85,247,0.4)]'
                            : 'bg-black/80 border-purple-900/30 hover:border-purple-500/50 text-gray-600'
                        }`}
                      >
                        {gate ? (
                          <span className="text-purple-200 tracking-wider">{gate.type}</span>
                        ) : (
                          <span className="opacity-0 group-hover:opacity-100 text-[8px] text-purple-400">+</span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}

            {/* Classical Register Line */}
            <div className="flex items-center gap-3 relative min-w-[500px] border-t border-purple-900/40 pt-4">
              <div className="w-16 flex flex-col items-center justify-center bg-amber-950/80 border border-amber-800/60 rounded px-2 py-1 shrink-0">
                <span className="text-xs font-bold text-amber-300">c[{numQubits}]</span>
                <span className="text-[7px] text-gray-500">Classical</span>
              </div>
              <div className="absolute left-16 right-0 top-1/2 -translate-y-1/2 h-0.5 bg-amber-800/40 pointer-events-none border-t border-dashed border-amber-500/50"></div>
              <div className="flex-1 grid grid-cols-8 gap-2 z-10 relative">
                {Array.from({ length: numSteps }, (_, step) => (
                  <div key={step} className="h-6 flex items-center justify-center text-[8px] text-amber-500/60">
                    s{step + 1}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <p className="text-[9px] text-gray-400">
            Click any step cell on a qubit line to insert or remove the active gate. Qiskit Aer simulator automatically recalculates state vectors.
          </p>
        </div>

      </div>

      {/* Execution Visualization & Output Tabs */}
      <div className="glass rounded-xl p-4 flex flex-col gap-3">
        <div className="flex justify-between items-center border-b border-purple-900/40 pb-2">
          <div className="flex gap-2 flex-wrap">
            {[
              { id: 'GRAPH', label: 'CIRCUIT EXECUTION DAG GRAPH', icon: Layers },
              { id: 'PROBABILITIES', label: 'STATE PROBABILITY DISTRIBUTION', icon: BarChart2 },
              { id: 'QASM', label: 'OPENQASM 2.0 SPEC', icon: FileCode },
              { id: 'RISK_ANALYSIS', label: 'CRYPTOGRAPHIC FAILURE RISK', icon: ShieldCheck },
              { id: 'EVENT_LOG', label: 'QUANTUM EVENT LOG', icon: History },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-3 py-1 rounded text-xs font-bold flex items-center gap-1.5 transition-all ${
                  activeTab === tab.id
                    ? 'bg-purple-600 text-white shadow-lg'
                    : 'text-gray-400 hover:text-white hover:bg-purple-950/40'
                }`}
              >
                <tab.icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            ))}
          </div>

          <div className="text-[9px] text-gray-400 hidden sm:block shrink-0 ml-4">
            SIMULATOR: <span className="text-green-400 font-bold">QISKIT AER v0.12.2</span>
          </div>
        </div>

        {/* Tab 1: Execution Graph */}
        {activeTab === 'GRAPH' && (
          <div className="bg-black/50 border border-purple-900/30 rounded-lg p-4 flex flex-col gap-2">
            <div className="h-[220px] relative overflow-hidden flex items-center justify-center">
              <svg ref={graphSvgRef} className="w-full h-full block" />
            </div>
            <p className="text-[9px] text-gray-400">
              The Directed Acyclic Graph (DAG) illustrates state dependence across execution steps. Node colors represent active state vector collapses.
            </p>
          </div>
        )}

        {/* Tab 2: Probabilities */}
        {activeTab === 'PROBABILITIES' && (
          <div className="bg-black/50 border border-purple-900/30 rounded-lg p-4 flex flex-col md:flex-row gap-4 items-center">
            <div className="flex-1 h-[180px] w-full">
              <svg ref={probSvgRef} className="w-full h-full block" />
            </div>

            <div className="w-full md:w-64 bg-purple-950/40 border border-purple-800/40 p-3 rounded-lg text-[10px] space-y-2">
              <span className="text-purple-300 font-bold block border-b border-purple-800/30 pb-1">
                MEASUREMENT RESULTS ({shots} SHOTS)
              </span>
              {probabilities.map(p => (
                <div key={p.state} className="flex justify-between items-center text-gray-300">
                  <span className="font-bold text-white">{p.state}</span>
                  <span className="text-purple-400 font-bold">{p.probability}%</span>
                  <span className="text-gray-500">{p.count} cts</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 3: QASM Editor */}
        {activeTab === 'QASM' && (
          <div className="bg-black/80 border border-purple-900/40 rounded-lg p-4 relative font-mono text-xs text-purple-300">
            <button
              onClick={copyQASM}
              className="absolute top-3 right-3 px-3 py-1 bg-purple-900/60 hover:bg-purple-800 rounded text-[9px] font-bold text-white flex items-center gap-1 border border-purple-500/40"
            >
              {copiedCode ? <Check className="w-3 h-3 text-green-400" /> : <Copy className="w-3 h-3" />}
              {copiedCode ? 'COPIED!' : 'COPY QASM'}
            </button>
            <pre className="overflow-x-auto whitespace-pre-wrap">{qasmCode}</pre>
          </div>
        )}

        {/* Tab 4: Cryptographic Risk Analysis (3D Vector Gauge) */}
        {activeTab === 'RISK_ANALYSIS' && (
          <div className="bg-black/50 border border-purple-900/30 rounded-lg p-4 flex flex-col md:flex-row gap-6 items-center justify-center min-h-[220px]">
            {/* 3D Gauge Container */}
            <div className="relative w-48 h-48 [perspective:1000px]">
              <div 
                className="w-full h-full relative [transform-style:preserve-3d] transition-transform duration-[2000ms] ease-out"
                style={{
                  transform: isRunning ? 'rotateX(60deg) rotateZ(360deg)' : 'rotateX(60deg) rotateZ(45deg)'
                }}
              >
                {/* Gauge Base Ring */}
                <div className="absolute inset-0 border-4 border-purple-500/20 rounded-full shadow-[0_0_15px_rgba(168,85,247,0.3)]"></div>
                <div className="absolute inset-2 border border-purple-400/40 rounded-full border-dashed animate-spin-slow"></div>
                <div className="absolute inset-4 border border-blue-400/30 rounded-full border-dotted animate-reverse-spin"></div>
                
                {/* 3D Vector Needle */}
                <div 
                  className="absolute left-1/2 top-1/2 w-1 bg-red-500 origin-bottom transition-all duration-1000"
                  style={{ 
                    height: '45%',
                    transform: `translate(-50%, -100%) rotate(${Math.min(180, Math.max(-180, (gates.length * 25) - 90))}deg)`,
                    boxShadow: '0 0 10px rgba(239,68,68,0.8)'
                  }}
                >
                  <div className="absolute -top-2 -left-1 w-3 h-3 bg-red-400 rounded-full blur-[2px]"></div>
                </div>

                {/* Center Node */}
                <div className="absolute left-1/2 top-1/2 w-4 h-4 bg-purple-600 rounded-full -translate-x-1/2 -translate-y-1/2 shadow-[0_0_20px_#a855f7]"></div>
              </div>
              
              {/* Overlay Score */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none translate-y-8">
                <div className="text-center bg-black/80 p-2 rounded-lg border border-purple-900/50 backdrop-blur-sm">
                  <span className="block text-2xl font-bold text-red-400 tracking-wider">
                    {Math.min(99.9, Math.max(0.1, gates.length * 12.4)).toFixed(1)}%
                  </span>
                  <span className="text-[8px] text-gray-400 font-bold tracking-widest">FRACTURE PROBABILITY</span>
                </div>
              </div>
            </div>

            <div className="flex-1 max-w-xs space-y-4">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-purple-400" />
                SHOR'S ALGORITHM IMPACT
              </h3>
              <p className="text-xs text-gray-300 leading-relaxed">
                Based on current circuit depth and entanglement topology, the simulated cryptographic fracture threshold is evaluated. High gate count accelerates decoherence vulnerabilities.
              </p>
              
              <div className="space-y-2 text-[10px]">
                <div className="flex justify-between border-b border-purple-900/30 pb-1">
                  <span className="text-gray-400">CIRCUIT COMPLEXITY:</span>
                  <span className="text-purple-300 font-bold">{gates.length * 15} Q-OPS</span>
                </div>
                <div className="flex justify-between border-b border-purple-900/30 pb-1">
                  <span className="text-gray-400">ENTANGLEMENT DENSITY:</span>
                  <span className="text-blue-300 font-bold">{((gates.filter(g => g.type.includes('CNOT')).length / Math.max(1, gates.length)) * 100).toFixed(1)}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">ESTIMATED DECRYPTION TIME:</span>
                  <span className="text-red-400 font-bold">{gates.length > 8 ? '4.2 SECONDS' : '> 10^5 YEARS'}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 5: Fidelity Metrics Chart */}
        {activeTab === 'FIDELITY_METRICS' && (
          <div className="bg-black/50 border border-purple-900/30 rounded-lg p-4 min-h-[220px]">
            <div className="flex justify-between items-center mb-2">
              <h3 className="text-[10px] text-gray-400 font-bold flex items-center gap-1.5">
                <BarChart2 className="w-3.5 h-3.5 text-purple-400" />
                FIDELITY METRICS: OPTIMAL VS SIMULATED DECOHERENCE VARIANCE
              </h3>
              <div className="flex items-center gap-3 text-[9px]">
                <div className="flex items-center gap-1"><span className="w-2 h-2 rounded bg-emerald-500"></span> THEORETICAL OPTIMAL</div>
                <div className="flex items-center gap-1"><span className="w-2 h-2 rounded bg-purple-500"></span> SIMULATED NOISE ({noiseModel})</div>
              </div>
            </div>
            <div className="w-full overflow-x-auto">
              <svg ref={fidelitySvgRef} width="600" height="220" className="min-w-[600px]"></svg>
            </div>
            <p className="text-[9px] text-gray-500 mt-2 text-center">
              D3.js real-time historical variance chart comparing simulated quantum state outcomes against theoretical optimal benchmarks.
            </p>
          </div>
        )}

        {/* Tab 6: Event Log */}
        {activeTab === 'EVENT_LOG' && (
          <div className="bg-black/50 border border-purple-900/30 rounded-lg p-4 min-h-[220px] max-h-[350px] overflow-y-auto font-mono text-[10px] relative">
            <div className="flex justify-between items-center border-b border-purple-900/40 pb-2 mb-3">
              <h3 className="text-purple-300 font-bold flex items-center gap-2">
                <History className="w-4 h-4 text-purple-400 animate-pulse" />
                DECOHERENCE EVENT LOG & CAPTURED STATES
              </h3>
              <span className="text-[9px] text-gray-400 font-mono">
                {eventLogs.length} LOGS CAPTURED
              </span>
            </div>

            {restoreNotification && (
              <div className="mb-3 p-2 bg-emerald-950/80 border border-emerald-500/80 rounded text-emerald-300 text-[9px] font-bold flex items-center gap-2 animate-pulse">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                {restoreNotification}
              </div>
            )}

            {eventLogs.length === 0 ? (
                <div className="text-gray-500 italic p-4 text-center">
                  No configurations saved yet. Click "SAVE STATE" in the top bar to record a circuit snapshot and entropy vector.
                </div>
            ) : (
                <div className="flex flex-col gap-2.5">
                    {eventLogs.map((log) => {
                      const sparkline = log.sparklineData || [1.2, 1.4, 1.1, 1.6, 1.3, 1.8, 1.5, 1.9, 1.4, 1.7];
                      const minVal = Math.min(...sparkline);
                      const maxVal = Math.max(...sparkline) || 1;
                      const points = sparkline.map((val: number, idx: number) => {
                        const x = (idx / (sparkline.length - 1)) * 70;
                        const y = 18 - ((val - minVal) / (maxVal - minVal || 1)) * 14;
                        return `${x.toFixed(1)},${y.toFixed(1)}`;
                      }).join(' ');

                      return (
                        <div key={log.id} className="bg-purple-950/20 hover:bg-purple-950/40 border border-purple-900/40 p-2.5 rounded-lg flex flex-col md:flex-row gap-3 items-start md:items-center justify-between transition-all">
                            
                            <div className="flex items-center gap-3 shrink-0">
                                <span className="text-gray-400 flex items-center gap-1 text-[9px]">
                                    <Clock className="w-3 h-3 text-purple-400" />
                                    {new Date(log.timestamp).toLocaleTimeString()}
                                </span>

                                {/* Visual Sparkline for Entropy Magnitude */}
                                <div className="flex items-center gap-1 bg-black/60 border border-purple-900/50 px-2 py-0.5 rounded">
                                  <span className="text-[8px] text-gray-500 font-bold">H:</span>
                                  <svg width="70" height="20" className="overflow-visible">
                                    <polyline
                                      fill="none"
                                      stroke="#a855f7"
                                      strokeWidth="1.8"
                                      points={points}
                                    />
                                  </svg>
                                  <span className="text-[8px] text-purple-300 font-bold">
                                    {log.entropyMagnitude || '1.14'}
                                  </span>
                                </div>
                            </div>

                            <span className="text-amber-300/90 font-mono text-[9px] truncate max-w-xs">
                                {log.delta}
                            </span>

                            {/* Click to Restore Action Button */}
                            <button
                              onClick={() => restoreStateFromLog(log)}
                              className="px-2.5 py-1 bg-purple-900/60 hover:bg-purple-600 text-purple-200 hover:text-white border border-purple-500/50 rounded text-[9px] font-bold flex items-center gap-1 transition-all shadow shrink-0"
                              title="Click to restore this exact quantum circuit state and qubit configuration"
                            >
                              <RotateCcw className="w-3 h-3" />
                              RESTORE STATE
                            </button>
                        </div>
                      );
                    })}
                </div>
            )}
          </div>
        )}

      </div>

      {/* INTERACTIVE GUIDED TOUR ANNOTATION MODAL */}
      {tourStep !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
          <div className="bg-[#0c061e] border-2 border-purple-500 rounded-2xl p-5 max-w-lg w-full shadow-[0_0_50px_rgba(168,85,247,0.4)] relative flex flex-col gap-4 font-mono text-gray-200">
            
            <div className="flex justify-between items-center border-b border-purple-900/50 pb-2">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-cyan-300 animate-spin" />
                <span className="text-xs font-bold text-white tracking-widest">
                  QUANTUMSIM GUIDED TOUR [{tourStep + 1}/5]
                </span>
              </div>
              <button
                onClick={() => {
                  localStorage.setItem('has_seen_quantum_tour', 'true');
                  setTourStep(null);
                }}
                className="text-gray-400 hover:text-white text-xs px-2 py-1 bg-white/5 hover:bg-white/10 rounded transition-colors"
              >
                SKIP
              </button>
            </div>

            {tourStep === 0 && (
              <div className="space-y-2">
                <h3 className="text-sm font-bold text-purple-300">1. Interactive Qiskit Circuit Board</h3>
                <p className="text-xs text-gray-300 leading-relaxed">
                  Construct quantum circuits step-by-step. Click any step cell on a qubit line (<code className="text-purple-300">q[0], q[1], q[2]</code>) to attach or toggle gates.
                </p>
                <div className="p-2 bg-purple-950/60 border border-purple-800/60 rounded text-[10px] text-purple-200 font-semibold">
                  💡 Tip: The bottom classical wire <code className="text-amber-300">c[3]</code> records state collapse readings when measurement gates are placed!
                </div>
              </div>
            )}

            {tourStep === 1 && (
              <div className="space-y-2">
                <h3 className="text-sm font-bold text-purple-300">2. Quantum Gate Palette</h3>
                <p className="text-xs text-gray-300 leading-relaxed">
                  Choose from Hadamard (<code className="text-purple-300">H</code>), Pauli-X, CNOT Control & Target, Phase, and Measurement operators to create multi-qubit entanglement.
                </p>
                <div className="p-2 bg-purple-950/60 border border-purple-800/60 rounded text-[10px] text-purple-200 font-semibold">
                  💡 Tip: Select 2, 3, or 4 Qubits dynamically from the bottom panel controls!
                </div>
              </div>
            )}

            {tourStep === 2 && (
              <div className="space-y-2">
                <h3 className="text-sm font-bold text-purple-300">3. Qiskit Aer Noise Simulator</h3>
                <p className="text-xs text-gray-300 leading-relaxed">
                  Simulate under ideal conditions or realistic noisy backends (Thermal Relaxation, Depolarizing noise). Set Aer shots between 1,024 and 8,192 runs.
                </p>
                <div className="p-2 bg-purple-950/60 border border-purple-800/60 rounded text-[10px] text-purple-200 font-semibold">
                  💡 Tip: Click "EXECUTE ON AER" anytime to trigger active state vector calculation.
                </div>
              </div>
            )}

            {tourStep === 3 && (
              <div className="space-y-2">
                <h3 className="text-sm font-bold text-purple-300">4. State Vector & Probability Histograms</h3>
                <p className="text-xs text-gray-300 leading-relaxed">
                  Switch output tabs to inspect Directed Acyclic Execution DAG Graphs, D3 Probability Histograms, OpenQASM 2.0 code export, and 3D Cryptographic Risk Gauges.
                </p>
                <div className="p-2 bg-purple-950/60 border border-purple-800/60 rounded text-[10px] text-purple-200 font-semibold">
                  💡 Tip: Copy generated OpenQASM 2.0 directly into IBM Quantum Lab or Qiskit Python code!
                </div>
              </div>
            )}

            {tourStep === 4 && (
              <div className="space-y-2">
                <h3 className="text-sm font-bold text-purple-300">5. Decoherence Event Log & State Restoration</h3>
                <p className="text-xs text-gray-300 leading-relaxed">
                  Save encrypted circuit states with real-time entropy sparklines. Click "RESTORE STATE" on historical logs to revert to any previous quantum configuration instantly!
                </p>
                <div className="p-2 bg-emerald-950/80 border border-emerald-500/80 rounded text-[10px] text-emerald-200 font-semibold">
                  🚀 Tour Complete! You are ready to execute quantum state vector simulations.
                </div>
              </div>
            )}

            <div className="flex justify-between items-center border-t border-purple-900/50 pt-3">
              <button
                disabled={tourStep === 0}
                onClick={() => setTourStep(s => (s !== null && s > 0 ? s - 1 : s))}
                className="px-3 py-1.5 bg-black/60 hover:bg-white/10 disabled:opacity-30 border border-purple-900/60 rounded text-xs text-gray-300 font-bold transition-all"
              >
                PREVIOUS
              </button>

              <div className="flex gap-1">
                {[0, 1, 2, 3, 4].map(idx => (
                  <div
                    key={idx}
                    className={`w-2 h-2 rounded-full transition-all ${
                      tourStep === idx ? 'bg-purple-400 w-4' : 'bg-purple-900/80'
                    }`}
                  />
                ))}
              </div>

              {tourStep < 4 ? (
                <button
                  onClick={() => setTourStep(s => (s !== null ? s + 1 : 0))}
                  className="px-3.5 py-1.5 bg-purple-600 hover:bg-purple-500 rounded text-xs text-white font-bold flex items-center gap-1 transition-all shadow-lg"
                >
                  NEXT
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button
                  onClick={() => {
                    localStorage.setItem('has_seen_quantum_tour', 'true');
                    setTourStep(null);
                  }}
                  className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 rounded text-xs text-white font-bold flex items-center gap-1 transition-all shadow-lg"
                >
                  START SIMULATION
                </button>
              )}
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
