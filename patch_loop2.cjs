const fs = require('fs');
let code = fs.readFileSync('src/modules/EthPredictor.tsx', 'utf8');

code = code.replace(/setPriceHistory\(prev => \{\n\s*if\(prev\.length === 0\) return prev;\n\s*const last = prev\[prev\.length - 1\];\n\s*const next = \[\.\.\.prev\];\n\s*next\[next\.length - 1\] = \{ \.\.\.last, confidenceDelta: parseFloat\(delta\.toFixed\(3\)\) \};\n\s*return next;\n\s*\}\);/, "setPriceHistory(prev => {\n        if(prev.length === 0) return prev;\n        const last = prev[prev.length - 1];\n        const newDelta = parseFloat(delta.toFixed(3));\n        if (last.confidenceDelta === newDelta) return prev;\n        const next = [...prev];\n        next[next.length - 1] = { ...last, confidenceDelta: newDelta };\n        return next;\n    });");

fs.writeFileSync('src/modules/EthPredictor.tsx', code);
