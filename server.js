import http from 'node:http';
import { createReadStream, existsSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import { cwd } from 'node:process';
import { URL } from 'node:url';

const root = cwd();
const port = Number(process.env.PORT || 4173);

const mimeTypes = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
};

function resolvePath(urlPath) {
  const pathnameOnly = String(urlPath || '/').split('?')[0];
  const pathname = pathnameOnly === '/' ? '/index.html' : pathnameOnly;
  const safePath = normalize(pathname).replace(/^(\.\.[/\\])+/, '');
  return join(root, safePath);
}

async function handleMoonApi(request, response) {
  const requestUrl = new URL(request.url || '/', `http://${request.headers.host || 'localhost'}`);
  const date = requestUrl.searchParams.get('date');
  const safeDate =
    date && /^\d{4}-\d{2}-\d{2}$/.test(date)
      ? date
      : new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Jakarta' });
  const upstreamUrl =
    `https://aa.usno.navy.mil/api/rstt/oneday?date=${safeDate}` +
    '&coords=-6.2088,106.8456&tz=7&id=SRID';

  try {
    const upstream = await fetch(upstreamUrl, {
      headers: {
        accept: 'application/json',
        'user-agent': 'SRID/1.0 (Schumann Resonance Live Indonesia)',
      },
    });

    if (!upstream.ok) {
      response.writeHead(upstream.status, { 'content-type': 'application/json; charset=utf-8' });
      response.end(JSON.stringify({ error: `Moon upstream gagal (${upstream.status})` }));
      return;
    }

    const payload = await upstream.text();
    response.writeHead(200, {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-cache',
    });
    response.end(payload);
  } catch {
    response.writeHead(502, { 'content-type': 'application/json; charset=utf-8' });
    response.end(JSON.stringify({ error: 'Moon upstream tidak bisa dijangkau' }));
  }
}

const server = http.createServer((request, response) => {
  if ((request.url || '').startsWith('/api/moon')) {
    handleMoonApi(request, response);
    return;
  }

  const filePath = resolvePath(request.url || '/');

  if (!existsSync(filePath)) {
    response.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
    response.end('404 - File tidak ditemukan');
    return;
  }

  const type = mimeTypes[extname(filePath)] || 'application/octet-stream';
  response.writeHead(200, {
    'content-type': type,
    'cache-control': 'no-store, no-cache, must-revalidate',
    pragma: 'no-cache',
    expires: '0',
  });
  createReadStream(filePath).pipe(response);
});

server.listen(port, () => {
  console.log(`Preview server aktif di http://localhost:${port}`);
});
