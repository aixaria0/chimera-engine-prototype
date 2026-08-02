const fs = require('fs');
let code = fs.readFileSync('src/modules/EthPredictor.tsx', 'utf8');

code = code.replace(/setHistory/g, 'setPriceHistory');
code = code.replace(/history\.filter/g, 'priceHistory.filter');

fs.writeFileSync('src/modules/EthPredictor.tsx', code);
