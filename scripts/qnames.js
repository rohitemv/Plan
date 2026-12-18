// Writes lib/qnames.json (question id -> question text) so the drop-off page can show the real question. Run by build.py.
const fs = require('fs'), vm = require('vm'), path = require('path');
const root = path.join(__dirname, '..');
const src = fs.readFileSync(path.join(root, 'src/data.js'), 'utf8');
const sb = { window: {}, document: { querySelector: () => null, getElementById: () => null }, console, localStorage: { getItem() { return null }, setItem() {} }, sessionStorage: { getItem() { return null }, setItem() {} }, location: { search: '' } };
vm.createContext(sb);
vm.runInContext(src + ';this.__Q=Q', sb);
const out = {};
Object.keys(sb.__Q || {}).forEach((id) => { let q = sb.__Q[id].q; try { if (typeof q === 'function') q = q(); } catch (e) { q = null; } if (typeof q === 'string') out[id] = q; });
fs.writeFileSync(path.join(root, 'lib/qnames.json'), JSON.stringify(out, null, 1) + '\n');
console.log('qnames.json:', Object.keys(out).length, 'questions');
