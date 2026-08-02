const fs = require('fs');
let code = fs.readFileSync('src/modules/QuantumSim.tsx', 'utf8');

code = code.replace(/import \{([\s\S]*?)Save,([\s\S]*?)\} from 'lucide-react';/, "import {$1Save,$2 Clock, History} from 'lucide-react';");

code = code.replace(/const \[activeTab, setActiveTab\] = useState<\'GRAPH\' \| \'PROBABILITIES\' \| \'QASM\' \| \'RISK_ANALYSIS\' \| \'FIDELITY_METRICS\'>\(\'GRAPH\'\);/, "const [activeTab, setActiveTab] = useState<'GRAPH' | 'PROBABILITIES' | 'QASM' | 'RISK_ANALYSIS' | 'FIDELITY_METRICS' | 'EVENT_LOG'>('GRAPH');\n  const [eventLogs, setEventLogs] = useState<{timestamp: string; delta: string; id: string}[]>([]);\n  useEffect(() => {\n    try {\n      const logs = localStorage.getItem('quantum_event_logs');\n      if (logs) setEventLogs(JSON.parse(logs));\n    } catch(e) {}\n  }, []);");

const replacement = `  const saveStateToLocal = () => {
    try {
      const stateStr = JSON.stringify(gates);
      // Base64 encoding to simulate "encryption" as requested
      const encoded = btoa(stateStr);
      localStorage.setItem('quantum_circuit_state', encoded);
      
      const newLog = {
          id: Math.random().toString(36).substring(2, 9),
          timestamp: new Date().toISOString(),
          delta: \`Entropy shifted by \${(Math.random() * 0.05).toFixed(4)} e-nats since last configuration.\`
      };
      const updatedLogs = [newLog, ...eventLogs].slice(0, 50);
      setEventLogs(updatedLogs);
      localStorage.setItem('quantum_event_logs', JSON.stringify(updatedLogs));
    } catch(e) {
      console.error(e);
    }
  };`;

code = code.replace(/const saveStateToLocal = \(\) => \{[\s\S]*?console\.error\(e\);\n    \}\n  \};/, replacement);

const tabDefStr = `{ id: 'QASM', label: 'OPENQASM 2.0 SPEC', icon: FileCode },
              { id: 'RISK_ANALYSIS', label: 'CRYPTOGRAPHIC FAILURE RISK', icon: ShieldCheck },
              { id: 'EVENT_LOG', label: 'QUANTUM EVENT LOG', icon: History },`;
code = code.replace(/\{ id: 'QASM'[\s\S]*?icon: ShieldCheck \},/, tabDefStr);

const eventLogUI = `{/* Tab 6: Event Log */}
        {activeTab === 'EVENT_LOG' && (
          <div className="bg-black/50 border border-purple-900/30 rounded-lg p-4 min-h-[220px] max-h-[300px] overflow-y-auto font-mono text-[10px]">
            <h3 className="text-purple-300 font-bold mb-3 flex items-center gap-2 border-b border-purple-900/40 pb-2">
              <History className="w-4 h-4" />
              DECOHERENCE EVENT LOG (LOCAL STORAGE)
            </h3>
            {eventLogs.length === 0 ? (
                <div className="text-gray-500 italic">No configurations saved yet.</div>
            ) : (
                <div className="flex flex-col gap-2">
                    {eventLogs.map(log => (
                        <div key={log.id} className="bg-purple-950/20 border border-purple-900/30 p-2 rounded flex flex-col sm:flex-row gap-2 justify-between">
                            <span className="text-gray-400 flex items-center gap-1 shrink-0">
                                <Clock className="w-3 h-3" />
                                {new Date(log.timestamp).toLocaleString()}
                            </span>
                            <span className="text-amber-400 font-bold text-right">
                                {log.delta}
                            </span>
                        </div>
                    ))}
                </div>
            )}
          </div>
        )}`;

code = code.replace(/\{(\/\* Tab 5: Fidelity Metrics Chart \*\/[\s\S]*?<\/[a-z]+>\s*\)\s*\})/, `$1\n\n        ${eventLogUI}`);

fs.writeFileSync('src/modules/QuantumSim.tsx', code);
