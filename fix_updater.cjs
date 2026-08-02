const fs = require('fs');
let code = fs.readFileSync('src/modules/EthPredictor.tsx', 'utf8');

const regex = /const interval = setInterval\(\(\) => \{[\s\S]*?return nextHistory;\n      \}\);\n    \}, 1500\);/;

const replacement = `const interval = setInterval(() => {
      setPriceHistory((prev) => {
        if (prev.length === 0) return prev;
        const last = prev[prev.length - 1];
        
        let delta = (Math.random() - 0.49) * 3.5;
        
        if (driftCompensation) {
          const calibrationScale = vectorCalibration / 100;
          const driftCorrection = (2000 - last.price) * (0.01 + 0.09 * calibrationScale);
          delta += driftCorrection;
          delta *= (0.8 - 0.7 * calibrationScale);
        }

        const livePrice = Math.max(1000, last.price + delta);

        const priceDiff = Math.abs(livePrice - last.price);
        const calculatedEntropy = Math.max(0.2, Math.min(3.0, 0.8 + (priceDiff / livePrice) * 3000 + (Math.random() - 0.5) * 0.1));
        const calculatedCoherence = Math.max(30, Math.min(100, 100 - calculatedEntropy * 22 + (Math.random() - 0.5) * 5));

        const nextHistory = [
          ...prev,
          {
            time: new Date(),
            price: livePrice,
            entropy: parseFloat(calculatedEntropy.toFixed(3)),
            coherence: parseFloat(calculatedCoherence.toFixed(1))
          }
        ];
        if (nextHistory.length > 70) nextHistory.shift();
        
        // Use a timeout to avoid calling setState inside an updater
        setTimeout(() => setCurrentPrice(livePrice), 0);
        
        return nextHistory;
      });
    }, 1500);`;

code = code.replace(regex, replacement);
fs.writeFileSync('src/modules/EthPredictor.tsx', code);
