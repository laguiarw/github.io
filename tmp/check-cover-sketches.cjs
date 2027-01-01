const fs = require('node:fs');
const html = fs.readFileSync('research.html', 'utf8');
const refs = [...html.matchAll(/src="(assets\/[^"\s]+_cover-sketch\.jpg)"/g)].map(m => m[1]);
if (refs.length !== 15) throw new Error('Unexpected reference count: ' + refs.length);
for (const path of refs) if (!fs.existsSync(path)) throw new Error('Missing asset: ' + path);
console.log(`All ${refs.length} cover references resolve; ${new Set(refs).size} distinct assets.`);
