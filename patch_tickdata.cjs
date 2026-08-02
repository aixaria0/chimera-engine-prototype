const fs = require('fs');
let code = fs.readFileSync('src/modules/EthPredictor.tsx', 'utf8');

code = code.replace(/interface TickData \{[\s\S]*?\}/, `interface TickData {
  time: Date;
  price: number;
  entropy: number;
  coherence: number;
  confidenceDelta?: number;
}`);

code = code.replace(/setConfidenceDelta\(parseFloat\(delta\.toFixed\(3\)\)\);/, `setConfidenceDelta(parseFloat(delta.toFixed(3)));
    
    // Also attach to the latest tick if it exists
    setHistory(prev => {
        if(prev.length === 0) return prev;
        const last = prev[prev.length - 1];
        const next = [...prev];
        next[next.length - 1] = { ...last, confidenceDelta: parseFloat(delta.toFixed(3)) };
        return next;
    });`);

fs.writeFileSync('src/modules/EthPredictor.tsx', code);
