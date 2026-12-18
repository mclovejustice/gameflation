// Pulls JS array/object literals out of the legacy single-file index.html.
// Used only by migrate-legacy.js (one-off migration, kept for traceability).
const vm = require('vm');
function grab(src, name) {
  const re = new RegExp('(const|let) ' + name + '\\s*=\\s*');
  const m = re.exec(src);
  if (!m) return null;
  let i = m.index + m[0].length; const start = i; let depth = 0, q = null;
  for (; i < src.length; i++) {
    const c = src[i];
    if (q) { if (c === '\\') { i++; continue; } if (c === q) q = null; continue; }
    if (c === "'" || c === '"' || c === '`') { q = c; continue; }
    if (c === '/' && src[i + 1] === '/') { i = src.indexOf('\n', i); continue; }
    if (c === '[' || c === '{' || c === '(') depth++;
    if (c === ']' || c === '}' || c === ')') { depth--; if (depth === 0) { i++; break; } }
  }
  return { start: m.index, end: i, text: src.slice(start, i), value: vm.runInNewContext('(' + src.slice(start, i) + ')') };
}
module.exports = { grab };
