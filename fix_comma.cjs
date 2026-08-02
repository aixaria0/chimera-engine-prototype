const fs = require('fs');
let code = fs.readFileSync('src/modules/QuantumSim.tsx', 'utf8');
code = code.replace(/DownloadCloud[\s\S]*?Clock/, 'DownloadCloud,\n  Clock');
fs.writeFileSync('src/modules/QuantumSim.tsx', code);
