/**
 * SylhetiLang CLI Helper
 * Use `npm run dev` to launch the interactive 6-stage IDE Workbench.
 */
const fs = require('fs');
const path = require('path');

const examplesDir = path.join(__dirname, 'examples');
if (fs.existsSync(examplesDir)) {
  const files = fs.readdirSync(examplesDir).filter((f) => f.endsWith('.syl'));
  console.log('SylhetiLang v2.0 (Pratt Parser + Semantic Checker + TAC IR + CricketVM)');
  console.log(`Found ${files.length} .syl example(s) in examples/:`, files.join(', '));
  console.log('Run `npm run dev` and open http://localhost:3000 to compile and inspect TAC IR.');
} else {
  console.log('SylhetiLang v2.0 — Run `npm run dev` to start the IDE Workbench.');
}
