#!/usr/bin/env node
// Local stand-in for Netlify, for the browser tests:  node tests/serve.js [port]
// Serves dist/ with directory indexes and a real 404, and runs the two edge functions
// (netlify/edge-functions/*.js) in Node with the same Request/Response objects Deno uses.
const http = require('http');
const fs = require('fs');
const path = require('path');
const DIST = path.join(__dirname, '..', 'dist');
const PORT = Number(process.argv[2] || 8765);
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'application/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.xml': 'application/xml', '.txt': 'text/plain' };

function file(u) {
  let f = path.join(DIST, decodeURIComponent(u.pathname));
  if (!f.startsWith(DIST)) return null;
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
  return fs.existsSync(f) ? f : null;
}
function staticResponse(u) {
  const f = file(u);
  if (!f) return new Response(fs.readFileSync(path.join(DIST, '404.html')), { status: 404, headers: { 'content-type': TYPES['.html'] } });
  return new Response(fs.readFileSync(f), { headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
}
let edges = null;
async function loadEdges() {
  const dir = path.join(__dirname, '..', 'netlify', 'edge-functions');
  edges = [];
  for (const n of fs.readdirSync(dir).filter((x) => x.endsWith('.js'))) {
    const m = await import(path.join(dir, n));
    edges.push({ path: m.config.path, fn: m.default });
  }
}
http.createServer(async (req, res) => {
  try {
    if (!edges) await loadEdges();
    const u = new URL(req.url, `http://localhost:${PORT}`);
    const request = new Request(u.href, { method: req.method, headers: req.headers });
    const edge = edges.find((e) => e.path === u.pathname);
    const out = edge ? await edge.fn(request, { next: async () => staticResponse(u) }) : staticResponse(u);
    res.writeHead(out.status, Object.fromEntries(out.headers));
    res.end(Buffer.from(await out.arrayBuffer()));
  } catch (e) { res.writeHead(500); res.end(String(e.stack)); }
}).listen(PORT, () => console.log('serving dist on http://localhost:' + PORT));
