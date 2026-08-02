const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');
code = code.replace(/<Dashboard \/>/g, "<Dashboard tokenTimeLeft={tokenTimeLeft} />");
fs.writeFileSync('src/App.tsx', code);
