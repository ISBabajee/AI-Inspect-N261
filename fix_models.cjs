const fs = require('fs');
let file = fs.readFileSync('server.ts', 'utf8');

file = file.replace(/const modelsToTry = \[.*?\];/, 'const modelsToTry = ["gemini-2.5-pro", "gemini-1.5-pro", "gemini-1.5-flash", "gemini-2.5-flash", "gemini-2.0-flash"];');
fs.writeFileSync('server.ts', file);
console.log('patched models in server.ts');
