const { SourceMapConsumer } = require('source-map');
const fs = require('fs');
const path = require('path');

const mapPath = path.join(__dirname, '../dist/frontend/main.js.map');
if (!fs.existsSync(mapPath)) {
  console.error('Source map not found at', mapPath);
  process.exit(1);
}

const raw = JSON.parse(fs.readFileSync(mapPath, 'utf8'));
const positions = process.argv.slice(2);
if (!positions.length) {
  console.error('Usage: node tools/map-stack.js <line:column> [line:column]...');
  process.exit(1);
}

SourceMapConsumer.with(raw, null, consumer => {
  for (const p of positions) {
    const parts = p.split(':');
    const line = parseInt(parts[0], 10) || 1;
    const column = parseInt(parts[1], 10) || 0;
    const orig = consumer.originalPositionFor({ line, column });
    console.log(`${p} -> ${orig.source || '<?>'}:${orig.line || '?'}:${orig.column || '?'} name=${orig.name || '-'} `);
  }
}).catch(err => {
  console.error('Error processing source map:', err);
  process.exit(1);
});
