import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import { Network, Activity, RefreshCw, Zap, ShieldCheck, Info, X } from 'lucide-react';

interface GossipNode extends d3.SimulationNodeDatum {
  id: string;
  label: string;
  role: 'Validator' | 'Relay' | 'Edge' | 'Master';
  latency: number; // ms
  peersCount: number;
  ip: string;
  status: 'OPTIMAL' | 'DEGRADED' | 'SYNCING';
  packetLoss: string;
}

interface GossipLink extends d3.SimulationLinkDatum<GossipNode> {
  source: string | GossipNode;
  target: string | GossipNode;
  weight: number;
}

export function GossipNetworkMap() {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [selectedNode, setSelectedNode] = useState<GossipNode | null>(null);
  const [meshStatus, setMeshStatus] = useState<string>('SYNCHRONIZED');
  const [avgLatency, setAvgLatency] = useState<number>(1.42);

  // Initial Gossip Network Topology
  const initialNodes: GossipNode[] = [
    { id: 'node_master', label: 'CHIMERA-MASTER-01', role: 'Master', latency: 0.2, peersCount: 7, ip: '10.0.0.1', status: 'OPTIMAL', packetLoss: '0.00%' },
    { id: 'node_val_1', label: 'QISKIT-VAL-ALPHA', role: 'Validator', latency: 1.1, peersCount: 5, ip: '10.0.1.12', status: 'OPTIMAL', packetLoss: '0.01%' },
    { id: 'node_val_2', label: 'QISKIT-VAL-BETA', role: 'Validator', latency: 1.4, peersCount: 4, ip: '10.0.1.18', status: 'OPTIMAL', packetLoss: '0.00%' },
    { id: 'node_relay_1', label: 'RELAY-US-EAST', role: 'Relay', latency: 2.3, peersCount: 6, ip: '10.0.2.4', status: 'OPTIMAL', packetLoss: '0.04%' },
    { id: 'node_relay_2', label: 'RELAY-EU-CENTRAL', role: 'Relay', latency: 3.1, peersCount: 4, ip: '10.0.2.19', status: 'SYNCING', packetLoss: '0.12%' },
    { id: 'node_edge_1', label: 'EDGE-GOSSIP-101', role: 'Edge', latency: 1.8, peersCount: 3, ip: '192.168.1.50', status: 'OPTIMAL', packetLoss: '0.00%' },
    { id: 'node_edge_2', label: 'EDGE-GOSSIP-102', role: 'Edge', latency: 2.1, peersCount: 2, ip: '192.168.1.88', status: 'OPTIMAL', packetLoss: '0.02%' },
    { id: 'node_edge_3', label: 'QUANTUM-DECAY-OBSERVER', role: 'Edge', latency: 4.5, peersCount: 3, ip: '192.168.2.14', status: 'DEGRADED', packetLoss: '0.45%' },
  ];

  const initialLinks: GossipLink[] = [
    { source: 'node_master', target: 'node_val_1', weight: 1 },
    { source: 'node_master', target: 'node_val_2', weight: 1 },
    { source: 'node_master', target: 'node_relay_1', weight: 2 },
    { source: 'node_master', target: 'node_relay_2', weight: 2 },
    { source: 'node_val_1', target: 'node_edge_1', weight: 1 },
    { source: 'node_val_2', target: 'node_edge_2', weight: 1 },
    { source: 'node_relay_1', target: 'node_val_1', weight: 2 },
    { source: 'node_relay_2', target: 'node_edge_3', weight: 3 },
    { source: 'node_relay_1', target: 'node_relay_2', weight: 2 },
    { source: 'node_edge_1', target: 'node_edge_2', weight: 1 },
  ];

  useEffect(() => {
    if (!svgRef.current) return;

    const width = containerRef.current?.clientWidth || 550;
    const height = 240;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    // Create D3 Force Simulation
    const nodesData = JSON.parse(JSON.stringify(initialNodes)) as GossipNode[];
    const linksData = JSON.parse(JSON.stringify(initialLinks)) as GossipLink[];

    const simulation = d3.forceSimulation<GossipNode>(nodesData)
      .force('link', d3.forceLink<GossipNode, GossipLink>(linksData).id(d => d.id).distance(75))
      .force('charge', d3.forceManyBody().strength(-200))
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force('collision', d3.forceCollide().radius(25));

    // Container Group
    const g = svg.append('g');

    // Draw Links
    const link = g.append('g')
      .selectAll('line')
      .data(linksData)
      .enter()
      .append('line')
      .attr('stroke', d => (d.weight === 1 ? 'rgba(168, 85, 247, 0.6)' : 'rgba(139, 92, 246, 0.3)'))
      .attr('stroke-width', d => (4 - d.weight))
      .attr('stroke-dasharray', '4,4')
      .attr('class', 'animated-gossip-edge');

    // Animated Packet Flow along Gossip Links
    const packetsGroup = g.append('g');
    const packets = linksData.map((_, idx) => {
      return packetsGroup.append('circle')
        .attr('r', 3.5)
        .attr('fill', idx % 2 === 0 ? '#38bdf8' : '#eab308')
        .attr('filter', 'drop-shadow(0 0 5px #38bdf8)');
    });

    let packetProgress = 0;
    const packetTimer = d3.timer(() => {
      packetProgress = (packetProgress + 0.01) % 1.0;
      linksData.forEach((lk, i) => {
        const sourceNode = lk.source as GossipNode;
        const targetNode = lk.target as GossipNode;
        if (sourceNode.x != null && sourceNode.y != null && targetNode.x != null && targetNode.y != null) {
          const px = sourceNode.x + (targetNode.x - sourceNode.x) * packetProgress;
          const py = sourceNode.y + (targetNode.y - sourceNode.y) * packetProgress;
          packets[i].attr('cx', px).attr('cy', py);
        }
      });
    });

    // Draw Pulsing Ring behind nodes
    const pulseRing = g.append('g')
      .selectAll('circle')
      .data(nodesData)
      .enter()
      .append('circle')
      .attr('r', 16)
      .attr('fill', 'none')
      .attr('stroke', d => d.status === 'DEGRADED' ? '#ef4444' : d.status === 'SYNCING' ? '#f59e0b' : '#a855f7')
      .attr('stroke-width', 1.5)
      .attr('opacity', 0.6);

    // Animate pulse ring
    function repeatPulse() {
      pulseRing
        .attr('r', 12)
        .attr('opacity', 0.8)
        .transition()
        .duration(1800)
        .ease(d3.easeCubicOut)
        .attr('r', 26)
        .attr('opacity', 0)
        .on('end', repeatPulse);
    }
    repeatPulse();

    // Draw Node Circles
    const node = g.append('g')
      .selectAll('g')
      .data(nodesData)
      .enter()
      .append('g')
      .attr('cursor', 'pointer')
      .on('click', (_, d) => {
        setSelectedNode(d);
      })
      .call(
        d3.drag<SVGGElement, GossipNode>()
          .on('start', (event, d) => {
            if (!event.active) simulation.alphaTarget(0.3).restart();
            d.fx = d.x;
            d.fy = d.y;
          })
          .on('drag', (event, d) => {
            d.fx = event.x;
            d.fy = event.y;
          })
          .on('end', (event, d) => {
            if (!event.active) simulation.alphaTarget(0);
            d.fx = null;
            d.fy = null;
          })
      );

    node.append('circle')
      .attr('r', d => d.role === 'Master' ? 14 : d.role === 'Validator' ? 11 : 9)
      .attr('fill', d => d.role === 'Master' ? '#a855f7' : d.status === 'DEGRADED' ? '#ef4444' : d.status === 'SYNCING' ? '#f59e0b' : '#3b0764')
      .attr('stroke', d => d.role === 'Master' ? '#ffffff' : '#c084fc')
      .attr('stroke-width', 2);

    // Node Icons/Labels
    node.append('text')
      .text(d => d.role === 'Master' ? '★' : d.role === 'Validator' ? 'V' : 'G')
      .attr('text-anchor', 'middle')
      .attr('dy', 4)
      .attr('fill', '#ffffff')
      .attr('font-size', '10px')
      .attr('font-weight', 'bold');

    node.append('text')
      .text(d => d.label)
      .attr('text-anchor', 'middle')
      .attr('dy', 24)
      .attr('fill', '#e2e8f0')
      .attr('font-size', '8px')
      .attr('font-weight', 'bold')
      .attr('font-family', 'monospace');

    // Simulation Tick Updates
    simulation.on('tick', () => {
      link
        .attr('x1', d => (d.source as GossipNode).x || 0)
        .attr('y1', d => (d.source as GossipNode).y || 0)
        .attr('x2', d => (d.target as GossipNode).x || 0)
        .attr('y2', d => (d.target as GossipNode).y || 0);

      pulseRing
        .attr('cx', d => d.x || 0)
        .attr('cy', d => d.y || 0);

      node
        .attr('transform', d => `translate(${d.x || 0}, ${d.y || 0})`);
    });

    // Periodically update average latency for live feel
    const interval = setInterval(() => {
      const noise = (Math.random() - 0.5) * 0.15;
      setAvgLatency(prev => Math.max(0.8, parseFloat((prev + noise).toFixed(2))));
    }, 2000);

    // Periodically trigger a new packet glow
    const glowInterval = setInterval(() => {
      const randomNodeIndex = Math.floor(Math.random() * nodesData.length);
      const targetNode = nodesData[randomNodeIndex];
      node.filter(d => d.id === targetNode.id)
        .select('circle')
        .classed('node-glow-anim', true);
      
      // Remove class after animation ends
      setTimeout(() => {
        node.filter(d => d.id === targetNode.id)
          .select('circle')
          .classed('node-glow-anim', false);
      }, 800);
    }, 1500);

    return () => {
      simulation.stop();
      packetTimer.stop();
      clearInterval(interval);
      clearInterval(glowInterval);
    };
  }, []);

  return (
    <div className="glass rounded-xl p-4 flex flex-col gap-3 relative overflow-hidden font-mono" ref={containerRef}>
      <div className="flex justify-between items-center z-10 border-b border-purple-900/40 pb-2">
        <div>
          <h2 className="text-xs font-bold text-white tracking-widest flex items-center gap-2">
            <Network className="w-4 h-4 text-purple-400 animate-pulse" />
            LIVE GOSSIP PROTOCOL NETWORK GRAPH
          </h2>
          <p className="text-[9px] text-gray-400">P2P MESH NODE TOPOLOGY & REAL-TIME PULSE PROPAGATION</p>
        </div>

        <div className="flex items-center gap-2 text-[9px]">
          <span className="px-2 py-0.5 rounded bg-purple-950 border border-purple-700 text-purple-300 font-bold flex items-center gap-1">
            <Activity className="w-3 h-3 text-green-400 animate-pulse" />
            AVG LATENCY: {avgLatency}ms
          </span>
        </div>
      </div>

      {/* D3 Graph Container */}
      <div className="h-[240px] bg-black/60 border border-purple-900/40 rounded-xl relative overflow-hidden flex items-center justify-center">
        <svg ref={svgRef} className="w-full h-full block" />

        {/* Sync Latency Diagnostic Panel */}
        <div className="absolute top-2 right-2 bg-black/80 border border-purple-800/50 rounded-lg p-2 flex flex-col gap-1 z-10 w-48 shadow-xl pointer-events-none">
          <div className="text-[9px] text-gray-400 border-b border-purple-900/50 pb-1 mb-1 font-bold flex justify-between items-center">
            <span>SYNC LATENCY DIAGNOSTICS</span>
            <Activity className="w-3 h-3 text-purple-400 animate-pulse" />
          </div>
          
          <div className="flex justify-between items-center text-[9px]">
            <span className="text-gray-500">QUANTUM STATE LOCAL</span>
            <span className="text-purple-300">{(avgLatency * 0.2).toFixed(2)}ms</span>
          </div>
          <div className="flex justify-between items-center text-[9px]">
            <span className="text-gray-500">GOSSIP PROPAGATION</span>
            <span className="text-amber-400">{(avgLatency * 0.8).toFixed(2)}ms</span>
          </div>
          
          <div className="w-full h-1 bg-gray-900 rounded-full mt-1 overflow-hidden">
             <div className="h-full bg-gradient-to-r from-purple-500 to-amber-500" style={{ width: `${Math.min(100, avgLatency * 20)}%` }}></div>
          </div>
          
          <div className="mt-1 text-[8px] text-gray-400 text-center">
            {avgLatency > 3.0 ? <span className="text-red-400 font-bold">BOTTLENECK DETECTED</span> : <span className="text-green-400">OPTIMAL DATAPATH</span>}
          </div>
        </div>

        {/* Selected Node Details Modal Overlay */}
        {selectedNode && (
          <div className="absolute bottom-3 left-3 right-3 bg-black/90 border border-purple-500/80 rounded-lg p-3 text-[10px] shadow-2xl flex flex-col gap-2 z-20 animate-fade-in">
            <div className="flex justify-between items-center border-b border-purple-900/50 pb-1.5">
              <span className="text-white font-bold flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-purple-400" />
                {selectedNode.label} ({selectedNode.role})
              </span>
              <button onClick={() => setSelectedNode(null)} className="text-gray-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-4 gap-2 text-[9px]">
              <div className="bg-purple-950/40 p-1.5 rounded border border-purple-900/30">
                <span className="text-gray-500 block">IP ADDRESS</span>
                <span className="text-purple-200 font-bold">{selectedNode.ip}</span>
              </div>
              <div className="bg-purple-950/40 p-1.5 rounded border border-purple-900/30">
                <span className="text-gray-500 block">SYNC LATENCY</span>
                <span className="text-green-400 font-bold">{selectedNode.latency}ms</span>
              </div>
              <div className="bg-purple-950/40 p-1.5 rounded border border-purple-900/30">
                <span className="text-gray-500 block">CONNECTED PEERS</span>
                <span className="text-purple-300 font-bold">{selectedNode.peersCount} nodes</span>
              </div>
              <div className="bg-purple-950/40 p-1.5 rounded border border-purple-900/30">
                <span className="text-gray-500 block">PACKET LOSS</span>
                <span className="text-amber-300 font-bold">{selectedNode.packetLoss}</span>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="flex justify-between items-center text-[8px] text-gray-400">
        <div className="flex gap-3">
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-purple-500"></span> Master</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-purple-900 border border-purple-400"></span> Validator</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-500"></span> Degraded</span>
        </div>
        <span>CLICK OR DRAG NODES TO INSPECT MESH ROUTING</span>
      </div>
    </div>
  );
}
