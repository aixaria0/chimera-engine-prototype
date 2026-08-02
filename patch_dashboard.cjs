const fs = require('fs');
let code = fs.readFileSync('src/modules/Dashboard.tsx', 'utf8');

code = code.replace(/import \{ EntropyHeatmap \} from '\.\.\/components\/EntropyHeatmap';/, "import { EntropyHeatmap } from '../components/EntropyHeatmap';\nimport { DecoherenceVisualizer } from '../components/DecoherenceVisualizer';");
code = code.replace(/export function Dashboard\(\) \{/, "export function Dashboard({ tokenTimeLeft }: { tokenTimeLeft?: number | null }) {");

code = code.replace(/<EntropyHeatmap \/>/, "<EntropyHeatmap />\n      <DecoherenceVisualizer tokenTimeLeft={tokenTimeLeft ?? null} />");

fs.writeFileSync('src/modules/Dashboard.tsx', code);
