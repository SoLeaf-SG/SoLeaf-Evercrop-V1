/* Local dev server supporting static files + /api/chat with GROQ_API_KEY */
const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const PORT = Number(process.env.PORT) || 4173;
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2'
};

for (const name of ['.env', '.env.local']) {
  const envPath = path.join(ROOT, name);
  if (!fs.existsSync(envPath)) continue;
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/i);
    if (!m || process.env[m[1]] !== undefined) continue;
    process.env[m[1]] = m[2].replace(/^['"]|['"]$/g, '');
  }
}

const chatHandler = require('./api/chat.js');

function wrapResponse(res) {
  let code = 200;
  return {
    setHeader: (k, v) => res.setHeader(k, v),
    status: c => ({
      json: payload => {
        if (!res.headersSent) {
          res.writeHead(c || code, { 'Content-Type': 'application/json; charset=utf-8' });
        }
        res.end(JSON.stringify(payload));
      }
    }),
    json: payload => {
      if (!res.headersSent) {
        res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8' });
      }
      res.end(JSON.stringify(payload));
    }
  };
}

const server = http.createServer(async (req, res) => {
  const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
  if (urlPath === '/api/chat') {
    const chunks = [];
    let total = 0;
    req.on('data', chunk => {
      total += chunk.length;
      if (total <= 65536) chunks.push(chunk);
    });
    req.on('end', async () => {
      try {
        req.body = chunks.length ? JSON.parse(Buffer.concat(chunks).toString('utf8')) : {};
      } catch {
        req.body = {};
      }
      await chatHandler(req, wrapResponse(res));
    });
    return;
  }

  const rel = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '');
  const target = path.resolve(ROOT, rel);
  if (!target.startsWith(ROOT + path.sep) && target !== ROOT) {
    res.writeHead(403).end('Forbidden');
    return;
  }
  const file = fs.existsSync(target) && fs.statSync(target).isFile() ? target : null;
  if (!file) {
    res.writeHead(404).end('Not found');
    return;
  }
  const ext = path.extname(file).toLowerCase();
  res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});

server.listen(PORT, '127.0.0.1', () => {
  const hasKey = Boolean(process.env.GROQ_API_KEY);
  console.log(`EverCrop dev server listening on http://localhost:${PORT} (GROQ_API_KEY ${hasKey ? 'configured' : 'not set'})`);
});
