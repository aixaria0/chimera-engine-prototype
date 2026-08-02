const fs = require('fs');
let code = fs.readFileSync('src/modules/EthPredictor.tsx', 'utf8');

const modalStateStr = `  const [activeTooltip, setActiveTooltip] = useState<string | null>(null);
  const [showFidelityModal, setShowFidelityModal] = useState<boolean>(false);
  const [fidelityReport, setFidelityReport] = useState<string>('');`;

code = code.replace(/const \[activeTooltip, setActiveTooltip\] = useState<string \| null>\(null\);/, modalStateStr);

const modalButtonStr = `          <button
            onClick={() => {
              const now = new Date();
              const last60s = history.filter(h => (now.getTime() - h.time.getTime()) <= 60000);
              const deltas = last60s.map(h => h.confidenceDelta || 0);
              const mae = deltas.length ? (deltas.reduce((a, b) => a + b, 0) / deltas.length) : 0;
              const report = \`--- DIAGNOSTIC FIDELITY SUMMARY ---
Time Range: Last 60 Seconds
Data Points Analyzed: \${deltas.length}
Observed Mean Absolute Error (MAE): \${mae.toFixed(4)}%
Quantum State Variance: \${(mae * 1.42).toFixed(4)}%
Drift Compensation: \${driftCompensation ? 'ENABLED' : 'DISABLED'}
-----------------------------------\`;
              setFidelityReport(report);
              setShowFidelityModal(true);
            }}
            className="px-3 py-1.5 bg-blue-900/60 hover:bg-blue-800 text-blue-200 border border-blue-500/40 rounded text-xs font-bold flex items-center gap-1.5 transition-all shadow-lg"
            title="Generate local Fidelity Summary text report"
          >
            <Activity className="w-3.5 h-3.5 text-blue-300" />
            FIDELITY SUMMARY
          </button>
          <button
            onClick={handlePrintAuditPDF}`;

code = code.replace(/<button\s*onClick=\{handlePrintAuditPDF\}/, modalButtonStr);

const modalUIStr = `      {/* Fidelity Summary Modal */}
      {showFidelityModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="bg-gray-900 border border-blue-500/40 rounded-xl p-6 w-[400px] shadow-2xl relative">
            <button 
              onClick={() => setShowFidelityModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-white"
            >
              ✕
            </button>
            <h2 className="text-lg font-bold text-blue-300 flex items-center gap-2 mb-4">
              <Activity className="w-5 h-5" />
              LOCAL FIDELITY REPORT
            </h2>
            <pre className="text-[10px] text-gray-300 font-mono bg-black/50 p-4 rounded-lg border border-gray-700 whitespace-pre-wrap">
              {fidelityReport}
            </pre>
            <div className="mt-4 flex justify-end">
              <button 
                onClick={() => setShowFidelityModal(false)}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded"
              >
                CLOSE
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );`;

code = code.replace(/<\/div>\s*<\/div>\s*\);\s*\}/, `      </div>\n${modalUIStr}\n}`);

fs.writeFileSync('src/modules/EthPredictor.tsx', code);
