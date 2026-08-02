const fs = require('fs');
let code = fs.readFileSync('src/modules/QuantumSim.tsx', 'utf8');

const replacement = `          <button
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
            onClick={clearCircuit}`;

code = code.replace(/<button\s*onClick=\{\(\) => \{\s*const dataStr[\s\S]*?EXPORT\s*<\/button>\s*<button\s*onClick=\{clearCircuit\}/m, replacement);
fs.writeFileSync('src/modules/QuantumSim.tsx', code);
